# UDS 10.0 中文文档（离线整理版）

Ultra Dynamic Sky 10.0 官方文档的中文整理版，正文与界面均已译为中文并保留英文参数名以便对照，版式沿用仓库中 `UDS9.7/`（9.7 中文文档）的纸张 / 石板双主题。

- 官方来源：<https://www.ultradynamicsky.com/Documentation/V10/10-0>
- 快照日期：2026-12-16
- 内容规模：4 个栏目、29 个章节页、4 个栏目总览页 + 1 个首页，共 34 个 HTML 页面
- 原文内容：859 段正文、18 条图片说明、246 个三级 / 四级标题、18 张正文图片；27 个官方视频已替换为对应的 B 站中文视频
- 本地资源：19 张图片（含页头 Logo）、27 张视频封面；字体统一使用 `../assets/font/vivosans/`

## 目录结构

```
UDS10/
  index.html                首页导读
  sky.html / weather.html   栏目总览
  issues.html / technical.html
  *.html                    29 个章节页
  assets/
    style.css               纸张 / 石板主题（UDS9.7 与 UDS10 共用）
    app.js                  抽屉、搜索、视频门面、图片灯箱、目录高亮（UDS9.7 与 UDS10 共用）
    search-data.js          由 tools/build-search-index.py 生成的站内搜索索引
    favicon.svg
    img/                    正文图片与视频封面
  tools/
    source-10-0.html        官方页面快照（原样保存，仅供重新构建）
    fetch-assets.py         下载图片与视频封面、抓取视频标题元数据
    build-site.py           拆分原文、生成全部页面
    build-search-index.py   扫描生成页面，重建站内搜索索引
    verify-site.py          静态核对正文、标题、图片、视频、链接与搜索索引
    assets-manifest.json    图片尺寸、视频标题 / 作者等缓存
```

## 页面组织

原始文档是一张很长的单页。本目录按官方层级拆分：

- `Sky`（13 章）：`sky-setup.html`、`clouds.html`、`lighting.html` …
- `Weather`（10 章）：`weather-setup.html`、`weather-state.html` …
- `Common Issues`（4 章）：`issues-lighting.html`、`issues-clouds.html` …
- `Technical Notes`（2 章）：`tech-uds.html`、`tech-udw.html`

每个栏目有独立的总览页，包含原文的栏目引言和章节卡片。章节页的标题层级向上移动一级：原文的 `h3` 变为页面内的 `h2`，`h4` 变为 `h3`，方便右侧目录与站内搜索。

## 已做的修复与优化

- 修正原文中 375 处非法闭合标签（`</p class="special-indent">`）、`</img>`、重复的 `<main>` 以及标签层级问题。
- 用标准 `ul` / `ol` 替换原文里用 `- `、`1. ` 手写的缩进段落（179 个列表项），保留文本内容不变。
- 移除 Cloudflare 邮件混淆脚本，直接输出可点击的 `mailto:` 邮箱地址。
- 原文没有 `id`，原来靠脚本按顺序生成 `section-N` 锚点，刷新后也不稳定；现在为每个二、三级标题生成稳定、唯一、可读的锚点，并静态输出完整目录。
- 把原文 27 个立即加载的 YouTube iframe 改为点击后加载的门面（本地封面 + 标题），并全部替换为对应的 B 站中文视频；点击封面后才加载 B 站播放器。
- 19 张图片全部下载到本地并写入宽高，避免布局抖动；原文图片说明统一转为 `figure` / `figcaption`，并接入图片灯箱。
- 修复原视频封面样式引用缺失 `img/video-poster.png` 导致的 404；去掉外部背景图引用。
- 增加分组侧栏、上一篇 / 下一篇、首页栏目卡片、站内搜索、Esc / ←→ / Ctrl+K 快捷键、跳转到正文链接与焦点样式。
- 沿用仓库的 `../assets/doc-theme.js` 主题桥，深浅主题与本仓库其他文档共用 `localStorage["doc-theme"]`。
- 响应式适配：桌面三栏、窄屏抽屉导航；所有页面在 390px 与 1440px 宽度下均无横向溢出。

## 本地预览

直接双击 `index.html` 即可；页面、字体、图片与搜索索引都在本地，无需服务器。B 站视频需要联网，点击封面后才会加载播放器。

也可以用本地静态服务器：

```powershell
cd C:\Users\MR\Documents\GitHub\GezhiWebDoc
python -m http.server 8000 --bind 127.0.0.1
# 打开 http://127.0.0.1:8000/UDS10/index.html
```

## 重新构建

需要 Python 3.10+，无第三方依赖。

```powershell
cd C:\Users\MR\Documents\GitHub\GezhiWebDoc\UDS10
python tools/fetch-assets.py     # 已有资源会跳过；可重新抓取缺失资源与视频元数据
python tools/build-site.py       # 生成 34 个页面并重建搜索索引
python tools/verify-site.py      # 可选：核对内容完整性与内部链接
```

只修改 `assets/style.css`、`assets/app.js` 时无需重新构建页面。

## 验证记录（2026-12-16）

- 静态核对：34 个页面，859 段正文、18 条图片说明、246 个标题、18 张正文图片、27 个视频全部与快照对应；内部链接、锚点、资源引用全部有效。
- 浏览器核对（Playwright + Edge）：34 个页面逐一加载，无控制台错误；图片、搜索、主题切换、视频门面、图片灯箱、目录高亮、移动端抽屉均通过。
- `file://` 直接打开验证：图片全部加载，站内搜索可用。

## 版权

正文、图片与视频版权归 Ultra Dynamic Sky 原作者（Everett Gunther）与 Very Interactive 所有。本目录为非官方离线整理版，正文为中文译文；页面样式与脚本沿用本仓库 UDS 9.7 文档的主题实现。
