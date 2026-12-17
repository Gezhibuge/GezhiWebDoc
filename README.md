# UE5 文档库

doc.gezhibuge.com 的备用仓库：存放旧版文档、特殊格式文档与部分新版离线文档。全部为静态页面，可直接双击 `index.html` 浏览。

## 站点结构

```
index.html            首页（UE5 文档库）
assets/
  site.css / site.js  首页样式与脚本
  doc-theme.js        全站主题桥 + 搜索索引解压器（localStorage["doc-theme"]）
  _D.css              旧版文档顶部的新版入口说明框（沿用首页公告框版式）
  md.css              裁剪后的 MkDocs Material 样式（SF5、EDU 共用）
  md-palette.css      pink 配色（SF5、EDU 共用）
  font/vivosans/      VivoSans 字体子集（4 个字重，授权见 LICENSE.txt）
UDS9.7/               Ultra Dynamic Sky 9.7 中文文档（18 页，旧版）
UDS10/                Ultra Dynamic Sky 10.0 中文文档（34 页，新版）
SF5/                  Story Framework 5.2 中文文档（36 页，旧版）
SF6/                  Story Framework 6.0 中文文档（52 页，新版）
EDU/                  Easy Game UI 3.0 中文文档（23 页）
LICENSE               MIT
```

## 文档关系

- **UDS9.7 → UDS10**、**SF5 → SF6**：旧版每个页面正文顶部都有一个与首页公告框同版式的「旧版文档」说明框，指向新版文档。
- UDS9.7 复用 UDS10 的 `assets/style.css` 与 `assets/app.js`。
- SF5 与 EDU 共用 `assets/md.css`、`assets/md-palette.css`。
- SF6 的 52 页只保留正文；页头、目录、页脚、搜索、标签页、灯箱由 `assets/js/site.js` 统一生成。

## 压缩方案

- **图片保持 PNG**：全部 677 张图片为 PNG，可在原位置直接编辑替换。
- **HTML**：删除所有 Tailwind 类与内联样式；页头、导航、页脚从每个页面移除，改由各文档的共享脚本按数据生成；再用 `htmlmin` 压缩空白与属性。
- **CSS**：按实际使用的类名裁剪 `md.css`（129 KB → 63 KB）与调色板（10.9 KB → 4.2 KB），并由 `csscompressor` 压缩。
- **类名混淆**：全站 212 个带连字符的类名（`md-*`、`sf-*`、`egui-*` 等）统一映射为 `_a` 形式的短标识符，HTML、CSS、JS 三处同步替换；改样式时请以实际输出为准。
- **JS**：`rjsmin` 压缩；页头/目录/页脚的模板与导航数据只存在于脚本中。
- **搜索索引**：5 份索引先 JSON 去冗余字段，再 gzip + base64 写入 `window.__SQ`，首次搜索时用 `DecompressionStream` 解压；体积约 32% 以下。
- **字体**：按全站实际用字裁剪 VivoSans 为 4 个 WOFF2，共约 0.65 MB；代码字体回退系统等宽字体。
- 已删除：重复的 `bundle.6e5f0216.min.js`、`egui-search.js`、旧版 Tailwind 样式表、旧字体文件，以及 `SF6备份.zip`。

## 验证

- Edge（Playwright）遍历 164 个页面 × 桌面/手机两种视口：328 次加载，控制台错误 0、本地资源失败 0、横向溢出 0。
- 修改前后的关键页面截图逐像素一致（主题、字体、类名混淆、样式裁剪均无视觉回归）。
- 全站本地链接与资源引用全部可解析。

## 字体与主题

- 全站正文字体为 **VivoSans**。
- 所有文档共用 `doc-theme` 主题键：任意一处切换主题，全站保持一致。

## 本地预览

直接双击 `index.html` 即可，无需服务器、无需联网（外部视频与链接需要网络）。

## 版权

- 站点与整理内容：MIT（见 `LICENSE`）。
- 首页版式取自 Black & White 主题（ThemeWagon，GPLv3），许可证见 `assets/theme-license.txt`。
- VivoSans 字体版权归 vivo 所有，授权文本见 `assets/font/vivosans/LICENSE.txt`。
- 各文档的原文、截图与视频版权归各自作者所有，本仓库仅提供非官方中文译本。
