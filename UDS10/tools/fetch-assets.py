# -*- coding: utf-8 -*-
"""Download the images and video posters referenced by the UDS 10.0 docs.

Run from anywhere:
    python tools/fetch-assets.py

Outputs:
    assets/img/<image-id>.<ext>     original Cloudflare Images assets
    assets/img/video-<youtube-id>.jpg
    tools/assets-manifest.json      dimensions + video titles/authors

The script is incremental: existing files are kept, network requests are only
made for missing entries.
"""
import json
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, 'tools', 'source-10-0.html')
IMG_DIR = os.path.join(ROOT, 'assets', 'img')
MANIFEST = os.path.join(ROOT, 'tools', 'assets-manifest.json')
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/125.0 Safari/537.36')
HEADERS = {'User-Agent': UA, 'Accept': '*/*'}

EXT_BY_TYPE = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
}


def load_json(path, default):
    try:
        with open(path, encoding='utf-8') as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return default


def save_json(path, data):
    with open(path, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write('\n')


def fetch(url, timeout=40):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read(), resp.headers.get('Content-Type', '')


def fetch_with_retry(url, timeout=40):
    last = None
    for attempt in range(3):
        try:
            return fetch(url, timeout)
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last = exc
            time.sleep(1.5 * (attempt + 1))
    raise last


def image_size(path):
    """Read width/height from PNG, JPEG, GIF or WebP without extra packages."""
    with open(path, 'rb') as fh:
        head = fh.read(32)
        if head.startswith(b'\x89PNG\r\n\x1a\n') and len(head) >= 24:
            w, h = struct.unpack('>II', head[16:24])
            return w, h
        if head[:6] in (b'GIF87a', b'GIF89a'):
            w, h = struct.unpack('<HH', head[6:10])
            return w, h
        if head[:4] == b'RIFF' and head[8:12] == b'WEBP':
            chunk = head[12:16]
            if chunk == b'VP8X' and len(head) >= 30:
                w = 1 + int.from_bytes(head[24:27], 'little')
                h = 1 + int.from_bytes(head[27:30], 'little')
                return w, h
            if chunk == b'VP8 ' and len(head) >= 30:
                w, h = struct.unpack('<HH', head[26:30])
                return w & 0x3FFF, h & 0x3FFF
        if head[:2] == b'\xff\xd8':
            fh.seek(2)
            while True:
                byte = fh.read(1)
                if not byte:
                    break
                if byte != b'\xff':
                    continue
                marker = fh.read(1)
                while marker == b'\xff':
                    marker = fh.read(1)
                if not marker:
                    break
                code = marker[0]
                if code in (0xD8, 0xD9) or 0xD0 <= code <= 0xD7:
                    continue
                size_bytes = fh.read(2)
                if len(size_bytes) < 2:
                    break
                seg_len = struct.unpack('>H', size_bytes)[0]
                if code in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                            0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    data = fh.read(5)
                    if len(data) >= 5:
                        h, w = struct.unpack('>HH', data[1:5])
                        return w, h
                    break
                fh.seek(seg_len - 2, os.SEEK_CUR)
    return None, None


def find_images(raw):
    seen = []
    for m in re.finditer(r'https://imagedelivery\.net/[A-Za-z0-9_-]+/([0-9a-f-]+)/[A-Za-z0-9_-]+', raw):
        url = m.group(0)
        if url not in seen:
            seen.append(url)
    return seen


def find_video_ids(raw):
    seen = []
    for m in re.finditer(r'youtube(?:-nocookie)?\.com/embed/([A-Za-z0-9_-]+)', raw):
        if m.group(1) not in seen:
            seen.append(m.group(1))
    return seen


def download_image(url, name_hint):
    name_base = name_hint or urllib.parse.urlparse(url).path.strip('/').split('/')[-2]
    known = None
    for ext in ('png', 'jpg', 'webp', 'gif', 'avif'):
        candidate = os.path.join(IMG_DIR, name_base + '.' + ext)
        if os.path.exists(candidate) and os.path.getsize(candidate) > 0:
            known = candidate
            break
    if known is None:
        data, ctype = fetch_with_retry(url)
        ctype = (ctype or '').split(';')[0].strip().lower()
        ext = EXT_BY_TYPE.get(ctype) or 'png'
        known = os.path.join(IMG_DIR, name_base + '.' + ext)
        with open(known, 'wb') as fh:
            fh.write(data)
    w, h = image_size(known)
    return {
        'file': 'assets/img/' + os.path.basename(known),
        'bytes': os.path.getsize(known),
        'width': w,
        'height': h,
        'source': url,
    }


def download_video_poster(video_id):
    dest = os.path.join(IMG_DIR, 'video-' + video_id + '.jpg')
    if not (os.path.exists(dest) and os.path.getsize(dest) > 0):
        last = None
        for quality in ('maxresdefault', 'sddefault', 'hqdefault'):
            url = 'https://i.ytimg.com/vi/%s/%s.jpg' % (video_id, quality)
            try:
                data, _ = fetch_with_retry(url)
                if len(data) > 2000:
                    with open(dest, 'wb') as fh:
                        fh.write(data)
                    break
            except Exception as exc:  # noqa: BLE001
                last = exc
        else:
            raise RuntimeError('poster download failed for %s: %s' % (video_id, last))
    w, h = image_size(dest)
    return {
        'poster': 'assets/img/' + os.path.basename(dest),
        'width': w,
        'height': h,
    }


def fetch_video_meta(video_id):
    url = 'https://www.youtube.com/oembed?url=' + urllib.parse.quote(
        'https://www.youtube.com/watch?v=' + video_id, safe='') + '&format=json'
    data, _ = fetch_with_retry(url)
    obj = json.loads(data.decode('utf-8'))
    return {
        'title': (obj.get('title') or '').strip(),
        'author': (obj.get('author_name') or '').strip(),
        'author_url': (obj.get('author_url') or '').strip(),
    }


def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    raw = open(SOURCE, encoding='utf-8').read()
    manifest = load_json(MANIFEST, {'images': {}, 'videos': {}})
    manifest.setdefault('images', {})
    manifest.setdefault('videos', {})

    urls = find_images(raw)
    print('images: %d' % len(urls))
    for url in urls:
        image_id = url.split('/')[-2]
        old = manifest['images'].get(image_id)
        if old and os.path.exists(os.path.join(ROOT, old.get('file', ''))) and old.get('width'):
            continue
        info = download_image(url, image_id)
        manifest['images'][image_id] = info
        print('  %s -> %s (%sx%s, %d bytes)' % (
            image_id, info['file'], info['width'], info['height'], info['bytes']))
        save_json(MANIFEST, manifest)

    ids = find_video_ids(raw)
    print('videos: %d' % len(ids))
    for vid in ids:
        old = manifest['videos'].get(vid) or {}
        need_meta = not (old.get('title') and old.get('author') is not None)
        need_poster = not (old.get('poster') and os.path.exists(os.path.join(ROOT, old['poster'])))
        if not need_meta and not need_poster:
            continue
        info = dict(old)
        if need_poster:
            info.update(download_video_poster(vid))
        if need_meta:
            try:
                info.update(fetch_video_meta(vid))
            except Exception as exc:  # noqa: BLE001
                print('  WARN oembed failed for %s: %s' % (vid, exc))
                info.setdefault('title', 'YouTube video')
                info.setdefault('author', '')
        info['url'] = 'https://www.youtube.com/watch?v=' + vid
        manifest['videos'][vid] = info
        save_json(MANIFEST, manifest)
        print('  %s %s - %s' % (vid, info.get('poster'), info.get('title')))

    save_json(MANIFEST, manifest)
    print('wrote %s' % os.path.relpath(MANIFEST, ROOT))


if __name__ == '__main__':
    main()
