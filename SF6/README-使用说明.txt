SF6 · Story Framework 6.0 文档离线镜像（中文版）
=================================================

来源
----
原站：https://visualonecompany.gitbook.io/storyframeworkdocs
（Fab 蓝图内容包 Story Framework 6.0 的官方说明文档）

本目录是原站的离线副本，并已整体翻译为中文：全部页面、图片、字体、样式与图标
都在本地，断网也能正常阅读；页面排版、暗/亮主题、侧边栏、右侧大纲与原站一致。


怎么用
------
直接双击 index.html 即可浏览，不需要服务器、不需要联网。

页面清单（共 52 页）
--------------------
（括注为文件名，标题即左侧目录与页面标题栏上显示的中文）
- 欢迎  (index.html)
入门指南/
  - 快速开始  (getting-started-quickstart.html)
    - 内容浏览器  (getting-started-quickstart-content-browser.html)
    - 通用工作流程  (getting-started-quickstart-general-workflow.html)
    - 框架配置  (getting-started-quickstart-framework-config.html)
核心组件/
  - 引用与通用信息  (core-components-referencing-and-general-info.html)
  - 交互系统  (core-components-editor.html)
    - 设置交互  (core-components-editor-setting-up-an-interaction.html)
    - 存储容器  (core-components-editor-storage-containers.html)
    - 自定义视图 Actor  (core-components-editor-custom-view-actors.html)
    - 快速操作  (core-components-editor-quick-actions.html)
      - 自定义快速操作  (core-components-editor-quick-actions-custom-quick-actions.html)
  - 过场动画工具  (core-components-cinematic-tooling.html)
    - 播放关卡序列  (core-components-cinematic-tooling-playing-level-sequences.html)
    - 带字幕音频  (core-components-cinematic-tooling-subtitled-sounds.html)
    - 技能检定 / QTE  (core-components-cinematic-tooling-skill-checks-qtes.html)
    - 自定义 Sequencer 轨道  (core-components-cinematic-tooling-custom-sequencer-tracks.html)
  - 对话框架  (core-components-dialogue-framework.html)
    - 创建对话  (core-components-dialogue-framework-creating-dialogue.html)
      - 使用对话图  (core-components-dialogue-framework-creating-dialogue-utilizing-the-dialogue-graph.html)
      - 添加 NPC Actor  (core-components-dialogue-framework-creating-dialogue-adding-an-npc-actor.html)
  - 任务系统  (core-components-questing.html)
    - 创建任务  (core-components-questing-creating-a-quest.html)
      - 使用任务编辑器  (core-components-questing-creating-a-quest-using-the-quest-editor.html)
      - 开始任务  (core-components-questing-creating-a-quest-starting-a-quest.html)
    - 目标完成规则  (core-components-questing-objective-completion-rules.html)
  - 物品栏管理器  (core-components-markdown.html)
    - 快捷物品栏  (core-components-markdown-quick-access-inventory.html)
    - 统一菜单容器  (core-components-markdown-unified-menu-container.html)
      - 玩家物品栏  (core-components-markdown-unified-menu-container-player-inventory.html)
      - 日志  (core-components-markdown-unified-menu-container-journal.html)
      - 任务日志  (core-components-markdown-unified-menu-container-quest-log.html)
      - 图鉴  (core-components-markdown-unified-menu-container-codex.html)
      - 自定义控件  (core-components-markdown-unified-menu-container-custom-widgets.html)
    - 数值条  (core-components-markdown-stat-bars.html)
  - 相机控制器  (core-components-images-and-media.html)
  - 存档 / 读档  (core-components-saving-loading.html)
    - 保存自定义数值  (core-components-saving-loading-saving-custom-values.html)
      - 保存 Actor 数据  (core-components-saving-loading-saving-custom-values-saving-actor-data.html)
用户界面/
  - SFUI 元素  (user-interface-sfui-elements.html)
  - 自定义设置菜单选项  (user-interface-custom-settings-menu-options.html)
更多功能/
  - 触发体积  (more-features-trigger-volumes.html)
  - 剧情世界效果器  (more-features-story-world-effectors.html)
  - 音频库  (more-features-sound-library.html)
  - 监听事件对象  (more-features-listen-for-event-objects.html)
  - 实用的 Actor 标签  (more-features-useful-actor-tags.html)
其他信息/
  - 集成 Story Framework  (other-information-integrating-story-framework-1.html)
  - 更新日志  (other-information-update-changelogs.html)
  - 更多主题  (other-information-more-topics.html)
    - 常见问题  (other-information-more-topics-faq.html)
    - StoryFlow 编辑器  (other-information-more-topics-storyflow-editor.html)

目录结构
--------
index.html                 首页（欢迎）
*.html                     其余 51 个页面，文件名由原站路径展开而来
                            例如 core-components/editor → core-components-editor.html
README-使用说明.txt        本文件
assets/
  css/                     原站三份样式表
    paper-theme.css        纸张色浅色主题（浅色模式专用）
    site-extra.css         离线补丁样式（搜索面板、抽屉、版式微调）
  font/                    Inter、IBM Plex Mono 等 37 个 woff2 字体分片
  font/misans/             MiSans 可变字体分片（56 个 woff2），中文正文用
  img/                     150 张正文截图（按原图哈希命名）
  icon/                    站点图标（深浅两套）+ fa/ 里的 FontAwesome 图标
  js/site.js               本地交互脚本
  js/search-index.js       中文全文搜索索引（52 页，随正文一起生成）


中文排版
--------
1. 字体：正文栈为 Inter → MiSans VF → 系统字体，中文由 MiSans 承担，
   中英混排时 MiSans 与 Inter 的字面高度、字重一致，不会一粗一细跳行；
   中文字距 .01em、行高 1.75（正文段落 1.9），比原站英文行距更松，长段更好读。
2. 粗体：全站 .font-bold / <b> / <strong> 的权重降到 600（semibold），
   不再是对原 700 的合成加粗，笔画更干净。改的是 CSS 变量 --font-weight-bold，
   没有动任何标记。
3. 代码与标识符保持原样：路径、类名、函数名、控制台变量、材质参数真名
   都不翻译，代码块内也不译。
4. 名称双写：正文小标题与参数面板字段用「中文(English)」，
   例如 对象 ID(Object ID)、交互距离(Interaction Distance)；
   左边的中文侧对应虚幻工程里 SF6 已有的中文显示名，方便对照编辑器界面。
5. 标点：中文句末不用句号「。」（沿用原站条列式写法），引号统一用「」。
6. 未翻译的词：Actor / Pawn / HUD / IK / Sequencer / Blueprint / QTE 等
   虚幻与框架专有名词保留英文，方便直接对上编辑器里的名字。
7. 字体是站外依赖：MiSans 分片放在同仓库的 ../assets/font/misans/ 下。
   只拷 SF6 这一个目录会掉字体（中文会退回系统字体，仍可阅读）。


已实现的功能
------------
1. 原站排版：正文字号、行距、代码块、提示框、表格、上下页导航全部保留。
2. 主题切换（页头月亮/太阳按钮）：
     · 深色  —— 原站默认的暗色主题，保持原样
     · 浅色  —— 纸张色底（#F0ECE4 / rgb 240 236 228），配暖灰文字与米色卡片
   选择记在 localStorage 的 doc-theme 键，重开页面保持。
   这个键与文档库首页、UDS、SF、EDU 共用（由 ../assets/doc-theme.js 桥接），
   所以在首页切成深色后进来还是深色，在这里切换也会带回首页，不会各站各自重置。
3. 全文搜索：点顶部搜索框、按 Ctrl+K 或 / 打开。
     · 检索全部 52 个页面的中文标题与正文
     · 关键词高亮、结果按相关度排序
     · ↑ ↓ 选择、Enter 打开、Esc 关闭
4. 左侧目录：完整的分组 → 子页树，可展开/折叠，当前页高亮，条目全为中文。
5. 右侧「本页内容」大纲：按小标题生成，点击跳转，滚动时联动高亮。
6. 图片点击放大（Esc 或再点一次关闭）。
7. 移动端：左侧目录与右侧大纲变为抽屉，点汉堡按钮或「本页内容」展开。
8. Tab 面板（首页 支持的引擎版本 / 支持的开发平台）可切换。
9. Copy 按钮：一键复制当前页的 Markdown 文本。
10. 页头「Support」下拉：Discord 社区 / Fab 主页 / 联系作者。


与原站的差异
------------
* 不含 GitBook 的 AI 问答、账号登录、评论、PDF 导出等需要后端的功能。
* 顶部搜索为本地离线检索（基于 search-index.js），不是原站的全文搜索服务。
* 「最新补丁」以及正文里的外链保持原样，点击会在浏览器里打开原站。
* 页面里的 YouTube / Discord / Fab / LinkedIn 等外链同样保持原样。
* 有 3 页原本嵌入 iframely 视频卡片（对话框架 / 任务系统 / 自定义设置菜单选项），
  已改为等价的视频卡片：显示视频标题，点击在浏览器中打开 YouTube 链接。
* 更新日志里「Update 6」等版本号与日期格式保持原样，仅正文说明译成中文。


最后更新
--------
正文翻译完成于 2026-11-28，52 页全量覆盖；
各页「最后更新」时间戳按抓取时原站显示保留。
英文原文备份在同仓库根目录的隐藏目录 .sf6-tr/orig/（52 页），需要对照或回滚时用；
不需要了可以整个 .sf6-tr 删掉，它不参与站点运行。
