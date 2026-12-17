# -*- coding: utf-8 -*-
"""Static completeness and integrity checks for the generated UDS10 site."""
import importlib.util
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, 'tools')
SOURCE = os.path.join(TOOLS, 'source-10-0.html')

spec = importlib.util.spec_from_file_location('build_site', os.path.join(TOOLS, 'build-site.py'))
B = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B)

MANIFEST = json.load(open(os.path.join(TOOLS, 'assets-manifest.json'), encoding='utf-8'))


class TextCollector(HTMLParser):
    BLOCKS = {'p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'figcaption', 'div', 'br',
              'section', 'article', 'td', 'th', 'pre', 'blockquote'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.ids = []
        self.srcs = []
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if d.get('id'):
            self.ids.append(d['id'])
        for k in ('src',):
            if d.get(k):
                self.srcs.append((tag, d[k]))
        if d.get('href'):
            self.hrefs.append((tag, d['href']))
        if tag in self.BLOCKS:
            self.parts.append(' ')

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag in self.BLOCKS:
            self.parts.append(' ')

    def handle_data(self, data):
        self.parts.append(data)

    def text(self):
        return B.clean_text(''.join(self.parts))


def parse_html(text):
    p = TextCollector()
    p.feed(text)
    p.close()
    return p


def article_inner(raw):
    m = re.search(r'<article\b[^>]*>(.*?)</article>', raw, re.S)
    return m.group(1) if m else ''


def expected_blocks(nodes):
    """Return (paragraphs, captions, images, videos, headings) for source nodes."""
    paras, caps, images, videos, heads = [], [], [], [], []
    i = 0
    while i < len(nodes):
        n = nodes[i]
        if n.tag in ('h3', 'h4'):
            heads.append(B.clean_text(B.text_content(n)))
        elif n.tag == 'p' and B.has_class(n, 'image-caption'):
            pass
        elif n.tag == 'p':
            t = B.text_content(n)
            if B.list_kind(n) == 'ul':
                t = B.DASH_RE.sub('', t, count=1)
            elif B.list_kind(n) == 'ol':
                t = B.NUM_RE.sub('', t, count=1)
            t = B.clean_text(t)
            if t:
                paras.append(t)
        elif n.tag == 'img':
            images.append(B.image_id(B.attr(n, 'src') or ''))
            if (i + 1 < len(nodes) and nodes[i + 1].tag == 'p'
                    and B.has_class(nodes[i + 1], 'image-caption')):
                cap = B.clean_text(B.text_content(nodes[i + 1]))
                caps.append(cap)
                i += 1
        elif n.tag == 'iframe':
            src = B.attr(n, 'src') or ''
            m = re.search(r'youtube(?:-nocookie)?\.com/embed/([A-Za-z0-9_-]+)', src)
            if m:
                videos.append(m.group(1))
        i += 1
    return paras, caps, images, videos, heads


raw_source = open(SOURCE, encoding='utf-8').read()
a = raw_source.index('<h1>Sky</h1>')
b = raw_source.index('<main>', a)
source_groups = B.split_source(raw_source[a:b])

errors = []
warnings = []
checked = 0
total_paras = total_caps = total_imgs = total_vids = total_heads = 0

html_files = sorted(f for f in os.listdir(ROOT) if f.endswith('.html'))
expected_slugs = {'index.html'}
for g in B.GROUPS:
    expected_slugs.add(g['slug'])
    for c in g['chapters']:
        expected_slugs.add(c[1])
if set(html_files) != expected_slugs:
    errors.append('HTML file set mismatch: extra=%r missing=%r'
                  % (sorted(set(html_files) - expected_slugs), sorted(expected_slugs - set(html_files))))

page_data = {}
all_ids = {}
for fn in html_files:
    raw = open(os.path.join(ROOT, fn), encoding='utf-8').read()
    art = article_inner(raw)
    parser = parse_html(art)
    text = parser.text()
    page_data[fn] = {
        'raw': raw, 'article': art, 'text': text, 'ids': parser.ids,
        'srcs': parser.srcs, 'hrefs': parser.hrefs,
    }
    checked += 1
    # unique ids
    dup = sorted({i for i in parser.ids if parser.ids.count(i) > 1})
    if dup:
        errors.append('%s: duplicate ids: %r' % (fn, dup))
    all_ids[fn] = set(parser.ids)
    # title / meta / structure
    if '<title>' not in raw or 'name="description"' not in raw:
        errors.append('%s: missing title/description' % fn)
    if raw.count('<main') != 1 or raw.count('</main>') != 1:
        errors.append('%s: main element count' % fn)
    if '<article' not in raw or raw.count('<article') != 1:
        errors.append('%s: article element count' % fn)
    for bad in ('</p class=', '</img>', 'cf_email', '/cdn-cgi/', 'data-cfemail'):
        if bad in raw:
            errors.append('%s: leftover source artifact %r' % (fn, bad))
    if '<iframe' in raw:
        errors.append('%s: raw iframe in HTML' % fn)
    if 'imagedelivery.net' in raw:
        errors.append('%s: remote image URL remains' % fn)
    # h1 exactly one in article
    if art.count('<h1') != 1:
        errors.append('%s: article h1 count %d' % (fn, art.count('<h1')))
    # right TOC covers every h2/h3 in the article
    in_article_ids = re.findall(r'<h[23]\b[^>]*\bid="([^"]+)"', art)
    toc_ids = re.findall(r'data-toc="([^"]+)"', raw)
    if toc_ids != in_article_ids:
        errors.append('%s: TOC/order mismatch (%d toc vs %d headings)' % (fn, len(toc_ids), len(in_article_ids)))
    # every local ref exists
    for tag, src in parser.srcs:
        if re.match(r'^(https?:)?//', src) or src.startswith('data:'):
            continue
        full = os.path.normpath(os.path.join(ROOT, src.split('#')[0].split('?')[0]))
        if not os.path.exists(full):
            errors.append('%s: missing src %s -> %s' % (fn, tag, src))
    for tag, href in parser.hrefs:
        if href.startswith(('http://', 'https://', 'mailto:', 'tel:', 'data:')):
            continue
        path, _, frag = href.partition('#')
        if path:
            full = os.path.normpath(os.path.join(ROOT, path))
            if not os.path.exists(full):
                errors.append('%s: missing href target %s' % (fn, href))
                continue
            if frag and full.endswith('.html'):
                target = os.path.basename(full)
                if target in all_ids and frag not in all_ids[target]:
                    warnings.append('%s: anchor %s not found (checked early order?)' % (fn, href))
        elif frag and frag not in all_ids[fn]:
            errors.append('%s: missing local anchor #%s' % (fn, frag))
    # script/style refs in head
    for src in re.findall(r'<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"', raw):
        if src.startswith(('http://', 'https://')):
            errors.append('%s: remote script/style %s' % (fn, src))
            continue
        if not os.path.exists(os.path.normpath(os.path.join(ROOT, src))):
            errors.append('%s: missing head asset %s' % (fn, src))

# Per-page content parity against source
for gsrc, gcfg in zip(source_groups, B.GROUPS):
    pages = [(gcfg['slug'], gsrc['intro'], 'group')]
    for ssrc, ccfg in zip(gsrc['sections'], gcfg['chapters']):
        pages.append((ccfg[1], ssrc['nodes'], 'chapter'))
    for slug, nodes, kind in pages:
        paras, caps, images, videos, heads = expected_blocks(nodes)
        total_paras += len(paras)
        total_caps += len(caps)
        total_imgs += len(images)
        total_vids += len(videos)
        total_heads += len(heads)
        pd = page_data[slug]
        hay = pd['text']
        for t in paras:
            if t not in hay:
                errors.append('%s (%s): missing paragraph: %r' % (slug, kind, t[:120]))
        for t in caps:
            if t not in hay:
                errors.append('%s (%s): missing caption: %r' % (slug, kind, t[:120]))
        for h in heads:
            if h not in hay:
                errors.append('%s (%s): missing heading: %r' % (slug, kind, h))
        # figure count / video count in the article
        actual_figs = len(re.findall(r'<figure\b', pd['article']))
        if actual_figs != len(images):
            errors.append('%s: figure count %d != source images %d' % (slug, actual_figs, len(images)))
        actual_videos = re.findall(r'data-yt="([^"]+)"', pd['article'])
        if actual_videos != videos:
            errors.append('%s: video ids mismatch: %r vs %r' % (slug, actual_videos, videos))
        # every figure image exists and is local
        for m in re.finditer(r'<figure\b.*?</figure>', pd['article'], re.S):
            for src in re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', m.group(0)):
                if src.startswith('http'):
                    errors.append('%s: external figure %s' % (slug, src))
                elif not os.path.exists(os.path.join(ROOT, src)):
                    errors.append('%s: missing figure image %s' % (slug, src))
        # every video poster exists
        for vid in actual_videos:
            info = MANIFEST['videos'].get(vid)
            if not info or not os.path.exists(os.path.join(ROOT, info.get('poster', ''))):
                errors.append('%s: missing poster for %s' % (slug, vid))

# logo image on index
if not re.search(r'<img class="hero-logo"[^>]+src="assets/img/ff740d0e-3ba4-4669-3669-74774bb56d00.png"', page_data['index.html']['article']):
    errors.append('index: hero logo missing')

# search index
search_js = open(os.path.join(ROOT, 'assets', 'search-data.js'), encoding='utf-8').read()
m = re.match(r'window\.DOC_SEARCH = (.*);\s*$', search_js, re.S)
if not m:
    errors.append('search-data.js: unexpected format')
else:
    data = json.loads(m.group(1))
    if len(data) != len(html_files):
        errors.append('search index page count %d != %d' % (len(data), len(html_files)))
    n_entries = 0
    for page in data:
        if page['u'] not in page_data:
            errors.append('search index points to missing page %s' % page['u'])
            continue
        for h in page['h']:
            n_entries += 1
            if h['i'] and h['i'] not in all_ids[page['u']]:
                errors.append('search index anchor missing: %s#%s' % (page['u'], h['i']))
    print('search index: %d pages, %d entries' % (len(data), n_entries))

# footer previous/next chain sanity
for fn in html_files:
    raw = page_data[fn]['raw']
    m = re.search(r'<footer class="md-footer">.*?</footer>', raw, re.S)
    if not m:
        errors.append('%s: no footer' % fn)
        continue
    for href in re.findall(r'class="md-footer__link[^"]*" href="([^"]+)"', m.group(0)):
        if href not in page_data:
            errors.append('%s: footer link target missing %s' % (fn, href))

print('pages checked: %d' % checked)
print('source content compared: %d paragraphs, %d captions, %d headings, %d images, %d videos'
      % (total_paras, total_caps, total_heads, total_imgs, total_vids))
print('manifest: images=%d videos=%d' % (len(MANIFEST['images']), len(MANIFEST['videos'])))
print('errors: %d, warnings: %d' % (len(errors), len(warnings)))
for e in errors[:80]:
    print('ERROR:', e)
for w in warnings[:20]:
    print('WARN:', w)
if errors:
    sys.exit(1)
