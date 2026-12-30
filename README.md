# Viola Huang 黄蕙 · Marketing Engineer

PRD v1.1 的中英双语作品集。WordPress 经典主题和多页 HTML 使用相同的 PHP 模板。初始为暖纸浅色，可切深色，访客可以跳过动画。

| 入口 | 页面 |
| --- | --- |
| / | 首屏、成果与项目、品牌画廊、工作台、迹测、Workspace、实验、关于与联系 |
| /work/spadenoir/ | 黑桃丝视觉、三版分镜、短片与制作流程 |
| /work/lunawell/#handoff | 迹测案例及四步对话示意 |
| /work/workspace/ | Workspace 演示和首发材料 |

## 先看静态版

使用 Node 22+、npm 和 PHP 8.2+ CLI。在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
npm run preview
```

浏览 [首页](http://127.0.0.1:3100/)、[网格](http://127.0.0.1:3100/?grid=1) 和 [英文案例](http://127.0.0.1:3100/work/lunawell/?lang=en#handoff)。开发时可改用 `npm run dev` 监听源码。预览服务器提供 206 字节范围读取、语言查询和自定义 404。部署时选择 dist 作为文档根目录，保留 assets 和 work。旧单文件版已退役，正片仅在主动请求后加载。

## WordPress 与 DDEV

安装 Docker 和 DDEV 后运行以下命令。仓库配置为 PHP 8.4、MariaDB 11.8、Node 24，文档根目录为 web。首次安装需要输入本地管理员名和邮箱，妥善保存随机密码。

```sh
ddev start
ddev viola-install
ddev launch
ddev launch /wp-admin/
```

已有 WordPress 时，先备份数据库和上传目录，再在「外观 → 主题」启用 Viola Portfolio。已有站点需要支持将 /work/* 请求交给 WordPress 的 index.php。三个案例由主题路由处理，避免再创建相同 slug 的普通页面。

```sh
ddev exec -d /var/www/html npm ci
ddev exec -d /var/www/html npm run build
ddev viola-export
```

后台「作品集内容」分成 15 个标签，保存仅影响当前分区。首页、三篇案例、补充项目、标签、媒体、顺序、时间点和联系方式都在这里改。完整操作见 [维护与验收说明](IMPLEMENTATION.md)。

- `npm run build` 使用 [默认内容](web/wp-content/themes/viola/data/content.json)，写入 dist，并更新仓库根目录的可预览 HTML。
- `ddev viola-export` 读取当前 WordPress 选项，发布快照写入 snapshot。旧版没有 .viola-build 标记，升级前请先将原 snapshot 和 dist 改名归档。新版构建会替换这两个生成目录，请勿在里面保存手工文件。
- 在后台保存到数据库的字段优先。构建不覆盖数据库。外站 URL 仍需联网，本站上传目录中的引用会按文件内容复制到快照。交付或部署时不要复制整个仓库。
- 样式令牌见 [src/tokens.json](src/tokens.json)，Tailwind 入口为 [src/site.css](src/site.css)。修改后重新构建 CSS、JS 和主题 theme.json。原 [设计规范](DESIGN.md) 供历史参考。

## 验收

```sh
# 另开终端，先安装 Python Playwright 和 Chromium
python tests/viewport.py http://127.0.0.1:3100/
python tests/viewport.py "$(ddev describe -j | jq -r .raw.primary_url)/"
```

可将第二个参数直接换成 DDEV 首页的完整 URL，以 / 结尾。环境变量 CHROMIUM 可指定系统 Chromium。发布前需用实际视频、授权截图、简历及两份终稿复测，并补 Safari、iOS、Android 和五人可用性任务。
