/* 文档库 · 跨站深浅色主题桥（统一真源：localStorage["doc-theme"] = "paper" | "slate"）
   根首页与 UDS 原生就用这个键；本脚本把 SF6（GitBook）、SF（改版 mkdocs）、
   EDU（mkdocs-material）三套不同的主题机制接到同一个键上，跳站时不再重置。 */
(function () {
  var KEY = 'doc-theme';
  var root = document.documentElement;

  function readDoc() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === 'paper' || v === 'slate') return v;
    } catch (e) { }
    return null;
  }
  function writeDoc(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) { }
  }
  function paletteKey() {
    /* mkdocs-material 的键是「目录路径 + .palette」，如 /EDU/.palette */
    var p = location.pathname;
    if (!/\/$/.test(p)) p = p.replace(/[^\/]*$/, '');
    return p + '.palette';
  }

  /* 首次访问：把各站旧键迁移到统一键 */
  function migrate() {
    if (readDoc()) return;
    var v = null;
    try {
      var g = localStorage.getItem('@gitbook/theme');            /* SF6 · GitBook */
      if (g === 'dark' || g === 'light') v = g === 'dark' ? 'slate' : 'paper';
      if (!v) {
        var s = localStorage.getItem('sf-theme');                /* SF · 改版 mkdocs */
        if (s === 'slate' || s === 'default') v = s === 'slate' ? 'slate' : 'paper';
      }
      if (!v) {
        var p = localStorage.getItem(paletteKey());              /* EDU · mkdocs-material */
        if (p) {
          var o = JSON.parse(p);
          if (o && o.scheme) v = o.scheme === 'slate' ? 'slate' : 'paper';
        }
      }
    } catch (e) { }
    if (v) writeDoc(v);
  }

  /* 把统一键落到本站的机制上 */
  function apply(theme) {
    var dark = theme === 'slate';
    root.classList.toggle('dark', dark);
    root.classList.toggle('light', !dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1116' : '#f2eee5');
    if (document.body) {
      document.body.setAttribute('data-md-color-scheme', dark ? 'slate' : 'default');
    }
    /* 同步各站旧键，站内自己的切换逻辑不会和桥打架 */
    try {
      localStorage.setItem('@gitbook/theme', dark ? 'dark' : 'light');
      localStorage.setItem('sf-theme', dark ? 'slate' : 'default');
      var pk = paletteKey();
      var raw = localStorage.getItem(pk);
      if (raw) {
        var o = JSON.parse(raw);
        var want = dark ? 'slate' : 'default';
        if (o && o.scheme !== want) {
          o.scheme = want;
          localStorage.setItem(pk, JSON.stringify(o));
        }
      }
    } catch (e) { }
  }

  /* 用户点了站内的切换器之后，把结果回写到统一键 */
  function syncFromPage() {
    var dark = root.classList.contains('dark');
    var bodyScheme = document.body && document.body.getAttribute('data-md-color-scheme');
    if (bodyScheme === 'slate') dark = true;
    else if (bodyScheme === 'default') dark = false;
    var t = dark ? 'slate' : 'paper';
    if (readDoc() !== t) {
      writeDoc(t);
      apply(t);
    }
  }

  /* 第一次进站时以当前观感为准，并记下来，之后各站就都一致了 */
  function initialTheme() {
    var v = readDoc();
    if (v) return v;
    if (root.classList.contains('light')) return 'paper';
    if (root.classList.contains('dark')) return 'slate';
    var dt = root.getAttribute('data-theme');
    if (dt === 'slate' || dt === 'paper') return dt;
    return 'paper';
  }

  migrate();
  var theme = initialTheme();
  writeDoc(theme);
  apply(theme);

  function ready() {
    apply(theme);
    /* 站内脚本（mkdocs 水合、GitBook 局部脚本）可能晚一步把默认值写回来，这里再校一次 */
    setTimeout(function () { apply(readDoc() || theme); }, 120);
    /* 只认点击：避免站内脚本初始化时把默认值反写回来 */
    /* 各站的切换按钮都由站内自己的脚本处理，这里只负责在点击后把结果同步到统一键 */
    document.addEventListener('click', function (ev) {
      var el = ev.target;
      if (!el || !el.closest) return;
      if (el.closest('[data-dsx-theme-toggle],[aria-label="切换主题"],[aria-label="切换深浅主题"],[data-sf-theme],[data-theme-btn],[data-md-component="palette"],.md-header__option')) {
        setTimeout(syncFromPage, 150);
      }
    }, true);
    /* 其他标签页改了主题，这里跟着变 */
    window.addEventListener('storage', function (ev) {
      if (ev.key === KEY) {
        var t = readDoc();
        if (t) apply(t);
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
})();
