# Viola Huang · 黄蕙

中英双语、单页长滚动的个人网站原型。使用 Next.js App Router、React、TypeScript 和 Tailwind CSS。交互使用 CSS、IntersectionObserver 和浏览器原生事件，偏好设置保存在浏览器本地。

## 本地运行

使用 Node.js 20.9 或更新版本。本项目在 Node.js 24 上验证。

```sh
npm ci
npm run dev
```

访问 [localhost:3000](http://localhost:3000)。生产环境检查和运行命令如下。

```sh
npm run typecheck
npm run build
npm start
```

## 编辑

- [app/content.ts](app/content.ts) 集中管理文案、数据、图片路径及链接。使用 `pair("中文", "English")` 维护双语内容。首屏定位句在 `hero.tagline`，职业介绍在 `hero.intro`。换文案后请检查最窄手机屏幕的行宽。
- [app/globals.css](app/globals.css) 的 `:root` 定义默认色、字体与间距，`:root[data-theme="light"]` 定义浅色覆盖。首屏由 [Portrait](app/Portrait.tsx) 与 [halftone](app/halftone.js) 绘制。网点密度保存在 app/screen.json。滑过肖像会拨动局部网点，按住打散，松开回聚。系统开启减少动态效果时默认暂停。作品和项目卡使用原色满版封面。浅色默认，页头半圆按钮切换主题。
- [app/page.tsx](app/page.tsx) 组织页面结构与联系表单。[app/controls.tsx](app/controls.tsx) 管理样式菜单、时钟、显示模式、光标和进度线。
- 所有图片放在 [public/images](public/images)。可以直接覆盖同名 WebP 文件，也可以用新文件名并在内容文件中填写以 `/images/` 开头的路径。手机上案例图会从中心裁切，请把主体放在中央。
- [app/fonts](app/fonts) 内含从 Noto Serif SC Regular 提取的当前文案字形和 OFL 许可。新增文字会自动回退到本地打包的完整简体字体。

## 第二屏协作动画

- [app/choreography.ts](app/choreography.ts) 配置角色名、颜色、手机参与者、时间和路径。`path` 的每个节点依次指定时间（毫秒）、目标锚点、可选的贝塞尔控制柄。锚点按元素的宽高比例定位，最后两个可选值是像素偏移。控制柄依次为起点与终点的相对偏移。
- [app/Collaboration.tsx](app/Collaboration.tsx) 管理首次进入、快速滚动、减少动态效果、重播和视频暂停。[app/runChoreography.ts](app/runChoreography.ts) 在播放前测量排版，通过 Web Animations API 同步光标、选区和逐字输入。
- [app/collaboration.css](app/collaboration.css) 沿用全站主题变量。[app/content.ts](app/content.ts) 的 `studio` 提供固定英文宣言、双语控件说明与媒体路径。替换 [public/films](public/films) 中同名的静音 MP4 和 WebP 封面即可更新两段循环影像。

## 上线前待补清单

以下字段都在 [app/content.ts](app/content.ts)。`pending` 统一表示 TODO，请逐项替换字段的值，保留 `pending` 常量。

| 内容 | 字段 | 需要提供的资料 |
| --- | --- | --- |
| 收件地址 | `profile.email` | 可公开的邮箱。填入后表单会通过 mailto 打开访客的邮件客户端，仍需访客确认发送。未配置时禁用发送，并在表单下方解释原因。 |
| 社交与回复 | `profile.social / response / availability / workMode` | 默认链接指向仓库所有者的 GitHub 主页。请补充双语回复时间，并核对档期和远程合作方式。 |
| 数据条 | `metrics[].label / value` | 已交付项目数、工作流每月节省工时、团队持续使用率。指标名称为建议，请核对统计周期、样本和口径。没有已填数值时整段隐藏。 |
| 两个案例 | `cases[].title / category / clientType / year / problem / role / delivery / metric / result / source` | 真实项目名、客户类型、年份、问题、本人职责、交付物、指标、已核实结果及来源链接。信息不全时保留概念标签。 |
| 案例图 | `cases[].image / alt / concept` | 替换 `flow.webp` 和 `print.webp`，建议宽高比约 2:1。同步更新双语图片说明。仅在内容和图片均获得确认后，将对应的 `concept` 改为 `false`。 |
| 实验墙 | `experiments[].title / tag / hypothesis / image / url / tested` | 三项真实实验及假设、作品链接和封面。占位文件为 `signal.webp`、`letter.webp`、`form.webp`。缺链接时不会生成空跳转。实验运行后才将 `tested` 设为 `true`。 |
| 个人资料 | `profile.pastEmployer / portrait / bio / status` | 可公开的前雇主、近方形肖像、经历补充及可合作状态确认。肖像和前雇主未填时自动隐藏。 |
| 背书 | `testimonials[].quote / name / role / source / url` | 每条需有双语引言、姓名、职务或机构和出处，可另附来源链接。没有完整记录时隐藏整个板块。 |

仓库是公开的。请只提交可以公开展示的客户素材与联系方式。

## 作品画廊与项目卡

app/Collection.tsx 管理本地评审使用的创意作品、项目和媒体查看器。app/collection.css 提供主题与卡片规范。首次加入本地媒体时，将当前评审工作目录的 public/portfolio 复制到相同位置。该目录为个人作品素材，默认不纳入公开仓库。预览播放使用同名 -loop.mp4 文件。
