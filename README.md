# Viola Huang · 黄蕙

这是一个 WordPress 经典主题和一份由同一套模板生成的单页静态站。默认黑紫配色，支持中英文、明暗模式、键盘操作和减少动态效果。默认首屏使用 GSAP 驱动的 Canvas 半调肖像，另有 WebGL 2 波动字标可选，第二屏用 GSAP 编排协作光标。站内没有外部 AI 服务调用。

## 查看静态版

克隆仓库后打开根目录的 [index.html](index.html)，请保留同级的 web 目录。也可以用静态服务器仅提供 dist 目录。需要把网站单独发给别人时，构建后取 dist/viola.html 即可，字体、脚本、图片和两段视频都已嵌入。

在装有 Node.js 22+、npm 和 PHP 8.2+ CLI 的环境中运行以下命令。

```sh
npm ci
npm run build
npm test
npm run preview
```

预览地址为 [localhost:3100](http://127.0.0.1:3100/)。使用 [网格检查模式](http://127.0.0.1:3100/?grid=1) 叠加真实的页面栏线。开发时可使用 `npm run dev` 监听模板、内容与前端源文件，构建后刷新浏览器。

## DDEV 本地开发

使用 Docker 和 DDEV，项目配置在 [.ddev/config.yaml](.ddev/config.yaml)。项目名为 viola，文档根目录为 web，PHP 8.4，MariaDB 11.8，Node 24。请在仓库根目录执行。

```sh
ddev start
ddev viola-install
ddev launch
ddev launch /wp-admin/
```

初次安装时按提示输入本地管理员名称和邮箱，保存 WP-CLI 输出的随机密码。安装命令仅初始化新站点。如果已有 WordPress，安装命令保留原有数据与主题，可在后台「外观 → 主题」中启用 Viola Portfolio。仓库已包含构建好的主题资源。修改样式和脚本时可在容器中构建。

```sh
ddev exec -d /var/www/html npm ci
ddev exec -d /var/www/html npm run build
ddev exec -d /var/www/html npm test
```

本地地址由 `ddev describe` 显示。WordPress 核心、配置、上传目录、数据库与本地凭据不进入 Git。换电脑前可用 `ddev export-db` 和媒体备份迁移自己的数据。

## 编辑网站

后台左侧「作品集内容」提供 12 个分区，需要主题编辑权限。每次保存当前分区。案例、方法、实验、能力、背书和合作列表可增删、排序。图片、肖像、视频和封面支持 WordPress 媒体库选择。网站使用主题的 front-page.php 展示首页，普通文章、其他页面由 index.php 和 WordPress 编辑器提供。

| 分区 | 维护项 |
| --- | --- |
| 身份与联系 | 姓名、所在地、时区、状态、关于、肖像、社交链接、邮箱、预计回复时间 |
| 首屏 | 默认勾选「使用半调肖像首屏」，取消后使用波动字标。可改字标、定位句、职业介绍与动效提示。肖像上的英文姓名取自「身份与联系」 |
| 协作动画 | 英文宣言按短语逐段编辑，协作者名称、重播文字、两组视频和封面均可替换 |
| 量化证据、背书 | 数值为空时隐藏。引言、姓名、职务和出处的两种语言齐备才展示背书 |
| 案例 | 标题、分类、问题、角色、交付、指标、配图。真实案例需要关闭概念标记，并填写客户类型、年份、双语结果和出处网址 |
| 方法、实验、能力、合作 | 操作原则、假设、项目链接、测试状态、服务清单和合作形式 |
| 导航、界面文字 | 导航目标和文字、章节标题、控件文案、表单提示、无障碍说明 |

首屏默认读取 [半调密度数据](src/screen.json)，不含原照。要换图，请在「首屏」中选一张可公开的竖版图片，上传后原文件会公开。清空图片即可恢复默认网点。

已有 GitHub 链接。收件邮箱未提供时发送按钮禁用。填入有效邮箱后通过 mailto 打开访客邮件客户端，访客确认后发出。实际数字、客户、背书、关于区头像和预计回复时间都需要本人提供。两组案例及三个实验仍按概念与设想标示。

## 导出当前后台内容

启用主题并保存修改后运行 `ddev viola-export`。它读取当前 WordPress 选项，将引用的本地上传文件复制到 snapshot/assets，输出 snapshot/index.html 和 snapshot/viola.html。站外媒体仍需联网。该目录不进入版本库。发布快照时只分发最新的单文件，或检查并移除历史媒体后再分发目录。

`npm run build` 读取 [主题默认内容](web/wp-content/themes/viola/data/content.json)，更新仓库首页和 dist。WP 后台的覆盖值只存数据库，构建不会覆盖后台数据。修改一组默认内容后，已在后台保存过的同组内容仍以后台为准。

## 代码入口

- [设计与交互规范](DESIGN.md) 、[栅格和交互说明](IMPLEMENTATION.md) 与 [设计令牌](src/tokens.json)
- [主题目录](web/wp-content/themes/viola) 的 style.css 存放主题元信息，functions.php 注册资源，inc 负责数据、转义和编辑界面，template-parts 负责分区渲染
- [Tailwind 入口](src/site.css)、[站点交互](src/site.ts)、[半调肖像](src/halftone.js)、[字标](src/wave.ts)、[协作编排](src/choreography.ts)
- [构建](scripts/build.mjs) 生成 Tailwind 变量、主题 theme.json 和 JS/CSS。直接修改编译产物会在下一次构建时被覆盖
- [导出器](scripts/export.php) 与 [单文件打包](scripts/portable.mjs)

## 回归检查

`npm test` 检查模板语法、页面锚点、资源路径、离线文件和设计令牌。在已配置 Python Playwright 和 Chromium 的环境中，可对启动后的站点执行 `python tests/viewport.py http://127.0.0.1:3100/`。如果使用系统 Chromium，可设置环境变量 CHROMIUM 指向其可执行文件。把参数换成 DDEV 的站点 URL 可以对同一组页面做检查。
