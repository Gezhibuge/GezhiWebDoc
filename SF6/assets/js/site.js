/* SF6 离线镜像的本地脚本
   —— 恢复原站由 GitBook 前端（Next.js 水合）负责的交互，全部离线可用。
   功能：主题切换、侧栏分组折叠、目录抽屉、图片放大、右侧大纲、
         Tab 面板、一键复制、全文搜索（Ctrl+K）、页头下拉菜单。
*/
(function () {
  "use strict";

  var THEME_KEY = "@gitbook/theme";

  /* ==================== 主题 ==================== */
  function currentTheme() {
    return document.documentElement.classList.contains("light") ? "light" : "dark";
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { }
    syncThemeButtons();
    document.dispatchEvent(new CustomEvent("dsx:theme", { detail: theme }));
  }

  function syncThemeButtons() {
    var theme = currentTheme();
    document.querySelectorAll("[data-dsx-theme]").forEach(function (btn) {
      var active = btn.getAttribute("data-dsx-theme") === theme;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.setAttribute("aria-checked", active ? "true" : "false");
    });
    var toggle = document.querySelector("[data-dsx-theme-toggle]");
    if (toggle) {
      var next = theme === "dark" ? "浅色" : "深色";
      toggle.setAttribute("title", "切换到" + next + "主题");
      toggle.setAttribute("aria-label", "切换到" + next + "主题");
    }
  }

  function initTheme() {
    var toggle = document.querySelector("[data-dsx-theme-toggle]");
    if (toggle) {
      toggle.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        applyTheme(currentTheme() === "dark" ? "light" : "dark");
      });
    }
    document.querySelectorAll("[aria-label='Switch to light theme']").forEach(function (btn) {
      btn.setAttribute("data-dsx-theme", "light");
      btn.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation(); applyTheme("light");
      });
    });
    document.querySelectorAll("[aria-label='Switch to dark theme']").forEach(function (btn) {
      btn.setAttribute("data-dsx-theme", "dark");
      btn.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation(); applyTheme("dark");
      });
    });
    document.querySelectorAll("[aria-label='Switch to system theme']").forEach(function (btn) {
      btn.setAttribute("data-dsx-theme", "system");
      btn.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        applyTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      });
    });
    syncThemeButtons();
  }

  /* ==================== 侧栏分组折叠 ==================== */
  function initGroups() {
    document.querySelectorAll("[data-dsx-group]").forEach(function (wrap) {
      var li = wrap.closest("li");
      if (!li) return;
      var btn = li.querySelector("button[aria-expanded]");
      if (!btn) return;

      var open = wrap.getAttribute("data-dsx-group") !== "closed";

      function set(openNow) {
        wrap.setAttribute("data-dsx-group", openNow ? "open" : "closed");
        btn.setAttribute("aria-expanded", openNow ? "true" : "false");
        var icon = btn.querySelector("svg");
        if (icon) icon.classList.toggle("rotate-90", openNow);
      }
      set(open);

      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        set(wrap.getAttribute("data-dsx-group") === "closed");
      });
    });
  }

  /* ==================== 抽屉 ==================== */
  function closeSheets() {
    document.querySelectorAll("[data-dsx-toc], [data-dsx-outline]").forEach(function (el) {
      el.setAttribute("data-dsx-open", "false");
    });
    var ov = document.querySelector("[data-dsx-overlay]");
    if (ov) ov.setAttribute("hidden", "hidden");
    document.body.classList.remove("sheet-open");
  }

  function openSheet(el) {
    if (!el) return;
    closeSheets();
    el.setAttribute("data-dsx-open", "true");
    var ov = document.querySelector("[data-dsx-overlay]");
    if (!ov) {
      ov = document.createElement("div");
      ov.setAttribute("data-dsx-overlay", "true");
      ov.addEventListener("click", closeSheets);
      document.body.appendChild(ov);
    }
    ov.removeAttribute("hidden");
    document.body.classList.add("sheet-open");
  }

  function initSheets() {
    var toc = document.querySelector("[data-dsx-toc]");
    var outline = document.querySelector("[data-dsx-outline]");
    document.querySelectorAll("[aria-label='Open table of contents']").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.preventDefault(); openSheet(toc); });
    });
    document.querySelectorAll("[aria-label='On this page']").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.preventDefault(); openSheet(outline); });
    });
  }

  /* ==================== 图片放大 ==================== */
  function initLightbox() {
    var box = document.createElement("div");
    box.setAttribute("data-dsx-lightbox", "true");
    box.setAttribute("hidden", "hidden");
    box.addEventListener("click", function () {
      box.setAttribute("hidden", "hidden");
      box.innerHTML = "";
    });
    document.body.appendChild(box);

    document.addEventListener("click", function (ev) {
      if (!ev.target.closest) return;
      var img = ev.target.closest("main img");
      if (!img || img.closest("a")) return;
      if (img.closest("[data-cover-aware]")) return;
      ev.preventDefault();
      box.innerHTML = "";
      var big = document.createElement("img");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt || "";
      box.appendChild(big);
      box.removeAttribute("hidden");
    });
  }

  /* ==================== Tab 面板 ==================== */
  function initTabs() {
    document.querySelectorAll("[role='tablist']").forEach(function (bar) {
      var buttons = bar.querySelectorAll("button[role='tab']");
      var container = bar.parentElement;
      if (!container) return;

      function activate(id) {
        buttons.forEach(function (b) {
          var on = b.getAttribute("aria-controls") === id;
          b.setAttribute("aria-selected", on ? "true" : "false");
          b.setAttribute("tabindex", on ? "0" : "-1");
          var wrap = b.closest("div");
          if (wrap) wrap.classList.toggle("active-tab", on);
        });
        container.querySelectorAll("[data-select-option]").forEach(function (p) {
          p.style.display = p.getAttribute("data-select-option") === id ? "block" : "none";
        });
      }

      buttons.forEach(function (b) {
        b.addEventListener("click", function (ev) {
          ev.preventDefault();
          activate(b.getAttribute("aria-controls"));
        });
        b.addEventListener("keydown", function (ev) {
          if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
          ev.preventDefault();
          var list = Array.prototype.slice.call(buttons);
          var i = list.indexOf(b);
          var next = ev.key === "ArrowRight" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
          list[next].focus();
          activate(list[next].getAttribute("aria-controls"));
        });
      });

      var sel = bar.querySelector("button[aria-selected='true']") || bar.querySelector("button[aria-controls]");
      if (sel) activate(sel.getAttribute("aria-controls"));
    });
  }

  /* ==================== 复制 ==================== */
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { }
      document.body.removeChild(ta);
      done();
    }
  }

  function pageAsMarkdown() {
    var main = document.querySelector("main");
    if (!main) return "";
    var title = document.querySelector("main h1");
    var lines = [];
    if (title) lines.push("# " + title.textContent.trim(), "");
    main.querySelectorAll("h2, h3, p, ul, ol, pre, table").forEach(function (el) {
      if (el.closest("aside")) return;
      var txt = el.innerText.trim();
      if (!txt) return;
      if (el.tagName === "H2") lines.push("", "## " + txt, "");
      else if (el.tagName === "H3") lines.push("", "### " + txt, "");
      else if (el.tagName === "PRE") lines.push("```", txt, "```", "");
      else if (el.tagName === "UL" || el.tagName === "OL") {
        el.querySelectorAll("li").forEach(function (li) { lines.push("- " + li.innerText.trim()); });
        lines.push("");
      } else lines.push(txt, "");
    });
    return lines.join("\n");
  }

  function initCopy() {
    document.querySelectorAll("[aria-label='Copy']").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        copyText(pageAsMarkdown(), function () {
          var label = btn.querySelector(".button-content");
          if (!label) return;
          var old = label.textContent;
          label.textContent = "已复制";
          setTimeout(function () { label.textContent = old; }, 1400);
        });
      });
    });
    // Copy 右侧的下拉箭头：复制链接 / 复制 markdown
    document.querySelectorAll("[data-dsx-copy-more]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var menu = document.querySelector("[data-dsx-copy-menu]");
        if (menu) menu.hidden = !menu.hidden;
      });
    });
  }

  /* ==================== 右侧大纲跟随滚动 ==================== */
  function initOutlineSpy() {
    var links = document.querySelectorAll("[data-dsx-outline] a[href^='#']");
    if (!links.length) return;
    var targets = [];
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      var el = id && document.getElementById(id);
      if (el) targets.push({ a: a, el: el });
    });
    if (!targets.length) return;

    function onScroll() {
      var y = window.scrollY + 120;
      var active = targets[0];
      targets.forEach(function (t) {
        if (t.el.getBoundingClientRect().top + window.scrollY <= y) active = t;
      });
      links.forEach(function (a) {
        a.removeAttribute("data-active");
        a.classList.remove("text-tint-strong", "bg-tint-subtle");
      });
      if (active) {
        active.a.setAttribute("data-active", "true");
        active.a.classList.add("text-tint-strong", "bg-tint-subtle");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ==================== 页头下拉菜单 ==================== */
  function initHeaderMenus() {
    document.querySelectorAll("[data-dsx-menu-btn]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var menu = document.getElementById(btn.getAttribute("aria-controls"));
        if (!menu) return;
        var open = menu.hasAttribute("hidden");
        document.querySelectorAll("[data-dsx-menu]").forEach(function (m) { m.setAttribute("hidden", "hidden"); });
        document.querySelectorAll("[data-dsx-menu-btn]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
        if (open) {
          menu.removeAttribute("hidden");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    document.addEventListener("click", function () {
      document.querySelectorAll("[data-dsx-menu]").forEach(function (m) { m.setAttribute("hidden", "hidden"); });
      document.querySelectorAll("[data-dsx-menu-btn]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      var cm = document.querySelector("[data-dsx-copy-menu]");
      if (cm) cm.hidden = true;
    });
  }

  /* ==================== 全文搜索 ==================== */
  function initSearch() {
    var input = document.querySelector("[data-testid='search-input']");
    if (!input) return;

    var overlay = document.createElement("div");
    overlay.setAttribute("data-dsx-search", "true");
    overlay.setAttribute("hidden", "hidden");
    overlay.innerHTML =
      '<div data-dsx-search-box>' +
      '  <div data-dsx-search-head>' +
      '    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
      '         stroke-linecap="round" style="opacity:.55;flex:none"><circle cx="11" cy="11" r="7"/>' +
      '         <path d="m20 20-3.5-3.5"/></svg>' +
      '    <input data-dsx-search-input type="text" placeholder="搜索全部文档…" autocomplete="off" spellcheck="false">' +
      '    <button data-dsx-search-close type="button" aria-label="关闭">Esc</button>' +
      '  </div>' +
      '  <div data-dsx-search-body></div>' +
      '  <div data-dsx-search-foot>' +
      '    <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>' +
      '    <span><kbd>Enter</kbd> 打开</span>' +
      '    <span><kbd>Esc</kbd> 关闭</span>' +
      '  </div>' +
      "</div>";
    document.body.appendChild(overlay);

    var box = overlay.querySelector("[data-dsx-search-box]");
    var q = overlay.querySelector("[data-dsx-search-input]");
    var bodyEl = overlay.querySelector("[data-dsx-search-body]");

    var index = null, loading = false, results = [], cursor = 0;

    function load(cb) {
      if (index) return cb(index);
      if (window.SF6_SEARCH_INDEX) return cb((index = window.SF6_SEARCH_INDEX));
      if (loading) return;
      loading = true;
      var s = document.createElement("script");
      s.src = (window.SF6_SEARCH_BASE || "assets/js/") + "search-index.js";
      s.onload = function () { loading = false; index = window.SF6_SEARCH_INDEX || []; cb(index); };
      s.onerror = function () { loading = false; index = []; cb([]); };
      document.head.appendChild(s);
    }

    function esc(s) {
      return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function mark(text, terms) {
      var out = esc(text);
      terms.forEach(function (t) {
        if (!t) return;
        out = out.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"),
          "<mark>$1</mark>");
      });
      return out;
    }

    function score(entry, terms) {
      var title = entry.t.toLowerCase();
      var body = entry.x.toLowerCase();
      var s = 0;
      terms.forEach(function (t) {
        if (title === t) s += 100;
        else if (title.indexOf(t) === 0) s += 60;
        else if (title.indexOf(t) >= 0) s += 30;
        var n = body.split(t).length - 1;
        s += Math.min(n, 12) * 2;
      });
      return s;
    }

    function snippet(entry, terms) {
      var body = entry.x;
      var lower = body.toLowerCase();
      var pos = -1;
      terms.forEach(function (t) {
        var i = lower.indexOf(t);
        if (i >= 0 && (pos < 0 || i < pos)) pos = i;
      });
      if (pos < 0) return "";
      var start = Math.max(0, pos - 70);
      return (start > 0 ? "…" : "") + body.slice(start, pos + 130).trim() + "…";
    }

    function render() {
      var raw = q.value.trim();
      if (!raw) {
        bodyEl.innerHTML = '<div data-dsx-search-empty>输入关键字，检索全部 52 个页面的标题与正文。</div>';
        results = [];
        return;
      }
      load(function (data) {
        var terms = raw.toLowerCase().split(/\s+/).filter(Boolean);
        var hits = [];
        data.forEach(function (e) {
          var sc = score(e, terms);
          if (sc > 0) hits.push({ e: e, sc: sc });
        });
        hits.sort(function (a, b) { return b.sc - a.sc; });
        results = hits.map(function (h) { return h.e; });
        cursor = 0;
        if (!results.length) {
          bodyEl.innerHTML = '<div data-dsx-search-empty>没有找到与 “' + esc(raw) + '” 相关的内容。</div>';
          return;
        }
        var html = results.map(function (e, i) {
          var sn = snippet(e, terms);
          return '<a data-dsx-hit="' + i + '"' + (i === 0 ? ' data-cur="true"' : "") +
            ' href="' + e.u + '"><span data-dsx-hit-title>' + mark(e.t, terms) + "</span>" +
            (sn ? '<span data-dsx-hit-text>' + mark(sn, terms) + "</span>" : "") +
            "</a>";
        }).join("");
        bodyEl.innerHTML = '<div data-dsx-search-count>共 ' + results.length + " 个结果</div>" + html;
      });
    }

    function move(d) {
      if (!results.length) return;
      cursor = (cursor + d + results.length) % results.length;
      bodyEl.querySelectorAll("[data-dsx-hit]").forEach(function (a, i) {
        if (i === cursor) { a.setAttribute("data-cur", "true"); a.scrollIntoView({ block: "nearest" }); }
        else a.removeAttribute("data-cur");
      });
    }

    function open(seed) {
      overlay.removeAttribute("hidden");
      document.body.classList.add("dsx-search-open");
      if (seed !== undefined) q.value = seed;
      q.focus();
      q.select();
      render();
    }

    function close() {
      overlay.setAttribute("hidden", "hidden");
      document.body.classList.remove("dsx-search-open");
      input.blur();
    }

    input.addEventListener("focus", function () { open(""); });
    input.addEventListener("click", function () { open(""); });
    input.addEventListener("input", function () { if (overlay.hidden) open(input.value); });
    q.addEventListener("input", render);
    q.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); move(1); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); move(-1); }
      else if (ev.key === "Enter") {
        ev.preventDefault();
        if (results[cursor]) window.location.href = results[cursor].u;
      } else if (ev.key === "Escape") { ev.preventDefault(); close(); }
    });
    box.addEventListener("click", function (ev) { ev.stopPropagation(); });
    overlay.addEventListener("click", close);
    overlay.querySelector("[data-dsx-search-close]").addEventListener("click", close);
    bodyEl.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("[data-dsx-hit]");
      if (a) window.location.href = a.getAttribute("href");
    });

    document.addEventListener("keydown", function (ev) {
      var key = ev.key.toLowerCase();
      if ((ev.ctrlKey || ev.metaKey) && key === "k") {
        ev.preventDefault();
        overlay.hidden ? open("") : close();
      } else if (ev.key === "/" && !/input|textarea/i.test((ev.target.tagName || ""))) {
        ev.preventDefault();
        open("");
      } else if (ev.key === "Escape") {
        closeSheets();
        close();
      }
    });
  }

  /* ==================== 启动 ==================== */
  function boot() {
    initTheme();
    initGroups();
    initSheets();
    initLightbox();
    initTabs();
    initCopy();
    initHeaderMenus();
    initOutlineSpy();
    initSearch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
