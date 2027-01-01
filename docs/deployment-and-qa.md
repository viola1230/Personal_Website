# 部署手册与 Playwright 验收脚本

> 适用仓库：`Personal_Website`（Next.js 16 App Router，以群资料《现有仓库文案与配置快照》与《个人网站设计规划 v2》为准）  
> 已锁定决策：媒体走 **Vercel + 云存储 CDN**；本地 `/public/portfolio/` 继续留在 `.gitignore`；前端统一读 `NEXT_PUBLIC_MEDIA_BASE_URL`，未配置时回退 `/portfolio`。  
> 本文不含任何密钥、令牌或账号口令。实际上传前由仓库持有人在本机登录 Cloudflare / Vercel。

---

## 一、媒体部署手册（Vercel + Cloudflare R2 / Vercel Blob）

### 1.1 目标架构

```
浏览器
  ├─ HTML / JS / CSS  →  Vercel（Next.js）
  └─ 作品图 / 视频     →  CDN
        ├─ 首选：Cloudflare R2 自定义域（可配 CORS、Cache-Control、Range）
        └─ 备选：Vercel Blob 公开库（配置更少，自定义响应头能力弱）
```

约束：

- `/public/portfolio/` 与 `.cdn-staging/` 保持 gitignore，禁止把约 80MB 原片推进 Git。
- 页面里所有作品媒体 URL 只通过同一 helper 拼接，禁止组件内写死 CDN 域名。
- `NEXT_PUBLIC_*` 会打进浏览器包，只能放公开只读根地址，不能放写入密钥。

### 1.2 环境变量 `NEXT_PUBLIC_MEDIA_BASE_URL`

| 场景 | 取值 | 前端实际请求 |
|---|---|---|
| 本地开发，未配置 | 空 / 未设置 | `/portfolio/<file>`（Next 从 `public/portfolio` 提供） |
| 本地开发，要对 CDN 联调 | `https://media.example.com/portfolio` | `https://media.example.com/portfolio/<file>` |
| Vercel Preview | 与 Production 相同，或单独一套预览桶 | 同上 |
| Vercel Production | CDN 根地址，**不要**末尾 `/` | 同上 |

推荐 helper（`app/media.ts`，由项目主管在 M1 落地）：

```ts
const RAW = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.trim() ?? "";
const BASE = RAW.replace(/\/$/, "") || "/portfolio";

export function mediaUrl(file: string): string {
  const name = file.replace(/^\/+/, "").replace(/^portfolio\//, "");
  return `${BASE}/${name}`;
}
```

Vercel 配置步骤：

1. 打开项目 → **Settings → Environment Variables**。
2. 新增 `NEXT_PUBLIC_MEDIA_BASE_URL`。
3. 分别勾选 Production、Preview、Development。Preview 若用独立桶，填预览根地址。
4. 改完后必须 **Redeploy**。该变量在构建期写入客户端包，只重启不够。
5. 本地复制 `.env.example` 为 `.env.local`。未填时确认页面请求的是 `/portfolio/...`。

本地回退自检：

```bash
# 未配置 CDN 时，开发服应能直接打到本地文件
curl -I http://localhost:3000/portfolio/hero.jpg
```

若本地也 404，先把转码后的文件放到 `public/portfolio/`，再查 helper 是否把空值回退成了 `/portfolio`。

### 1.3 方案 A（首选）：Cloudflare R2 + 自定义域

#### 创建与公开访问

1. Cloudflare Dashboard → **R2** → Create bucket，名称例如 `viola-portfolio`。Location hint 可选 `apac`。
2. 桶默认私有。到 **Settings → Public access → Custom Domains** 绑定自有域名，例如 `media.example.com`。该域名必须已在同一 Cloudflare 账号下。
3. **不要**把 `*.r2.dev` 当生产地址：官方说明 r2.dev 不走缓存、WAF 与 Bot 管理，只适合临时联调。
4. 自定义域生效后，对象 URL 形如：  
   `https://media.example.com/portfolio/film.mp4`  
   此时 `NEXT_PUBLIC_MEDIA_BASE_URL=https://media.example.com/portfolio`。

#### CORS

作品站点与媒体域不同源。`<img>` / `<video src>` 一般不走 CORS，但画廊预加载、`fetch`、Canvas 读像素、部分浏览器的字幕/元数据请求会带 `Origin`。必须配 CORS。

把仓库持有人的生产域补进本目录 `cors.r2.json` 后执行：

```bash
# 先编辑 cors.r2.json，追加 https://你的生产域名
npx wrangler r2 bucket cors set viola-portfolio --file cors.r2.json
npx wrangler r2 bucket cors list viola-portfolio
```

规则要点：

- `AllowedOrigins` 必须是 `scheme://host[:port]`，不能带路径。`http://localhost:3000` 与 `http://127.0.0.1:3000` 要分开写。
- R2 允许一个 `*` 通配，例如 `https://*.vercel.app`，用于覆盖 Preview。
- 只开放 `GET`、`HEAD`。浏览器上传不走这个桶。
- `AllowedHeaders` 列入 `Range`、`If-Range`、`If-None-Match`。
- `ExposeHeaders` 列入 `Accept-Ranges`、`Content-Range`、`Content-Length`、`ETag`、`Cache-Control`。视频播放器若用 JS 读这些头，缺了会失败。
- 改 CORS 后，自定义域上的旧缓存不会自动带上新头，需要 **Purge Cache**。
- 用 curl 测 CORS 时必须加 `Origin` 请求头，否则看不到 `Access-Control-Allow-Origin`。

```bash
curl -I "https://media.example.com/portfolio/hero.jpg" \
  -H "Origin: http://localhost:3000"
```

期望出现：`access-control-allow-origin: http://localhost:3000`（或 `*`）。

#### 长缓存 `Cache-Control`

上传时写入对象元数据，不要指望桶有全局默认长缓存。

| 类型 | 建议头 | 原因 |
|---|---|---|
| 文件名带内容哈希，或路径含版本目录 | `public, max-age=31536000, immutable` | 一年强缓存 |
| 仍使用 `film.mp4` 这类稳定文件名 | `public, max-age=86400, stale-while-revalidate=604800` | 替换文件后最多一天看到新片；同时 Purge |
| HTML / JSON 清单（若有） | `public, max-age=60` | 避免清单被长缓存 |

Cloudflare 默认只缓存常见静态扩展名（含 jpg/png/webp/mp4 等）。自定义域绑定后才会走 CDN 缓存。单文件超过 512 MB 在非 Enterprise 计划上不会被缓存；本项目成片远小于此。

上传示例：

```bash
npx wrangler r2 object put viola-portfolio/portfolio/film.mp4 \
  --file .cdn-staging/out/film.mp4 \
  --content-type video/mp4 \
  --cache-control "public, max-age=86400, stale-while-revalidate=604800" \
  --remote

npx wrangler r2 object put viola-portfolio/portfolio/hero.webp \
  --file .cdn-staging/out/hero.webp \
  --content-type image/webp \
  --cache-control "public, max-age=31536000, immutable" \
  --remote
```

也可用 rclone / AWS CLI（S3 兼容端点 `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`）。密钥只放本机环境，不进 Git、不进群。

#### 视频 Byte-Range（206 Partial Content）

Safari 开播前会发 `Range: bytes=0-1`，拿不到 206 就可能黑屏。Chrome 无 Range 时能开播但不能拖动进度条。R2 自定义域原生支持 Range，验收时仍要实测，防止中间层把 Range 吃掉。

```bash
# 1) 声明支持分段
curl -sI "https://media.example.com/portfolio/film.mp4" | grep -i accept-ranges
# 期望：accept-ranges: bytes

# 2) 分段请求必须是 206，且带 Content-Range
curl -sI "https://media.example.com/portfolio/film.mp4" \
  -H "Range: bytes=0-1"
# 期望：
#   HTTP/2 206
#   content-range: bytes 0-1/<filesize>
#   content-length: 2
#   accept-ranges: bytes
```

同时确认转码使用了 `-movflags +faststart`，让 `moov` 在文件前部。否则即使 206 正常，首帧仍会慢。

Cloudflare 对 mp4 可打开 Cache Rule 的 **Origin Range Requests**，大文件分段回源更稳。本项目单文件目标 < 2.5MB，不是硬前置，但建议打开。

### 1.4 方案 B（备选）：Vercel Blob 公开库

适合已经全部放在 Vercel、暂时没有 Cloudflare 域名的情况。

```bash
# 在已 vercel link 的项目目录
vercel blob create-store viola-portfolio --access public --yes
```

上传（需本机已登录 Vercel CLI；token 不进文档）：

```bash
# cacheControlMaxAge 单位秒，最小 60，默认约 30 天
npx vercel blob put .cdn-staging/out/film.mp4 \
  --pathname portfolio/film.mp4 \
  --access public
```

公开 URL 形如：

`https://<store-id>.public.blob.vercel-storage.com/portfolio/film.mp4`

此时：

`NEXT_PUBLIC_MEDIA_BASE_URL=https://<store-id>.public.blob.vercel-storage.com/portfolio`

注意：

- 公开库任何人拿到 URL 即可读。作品素材按已确认可公开范围上传。
- Blob **没有**可编辑的桶 CORS 策略。成功响应通常带 `Access-Control-Allow-Origin: *`。前端 `fetch` 时不要自己加 CORS 请求头，否则预检失败。
- 缓存时长用 `cacheControlMaxAge`（秒）控制，不能任意写 `immutable` / `stale-while-revalidate`。覆盖同名文件后，CDN 最多约 60 秒仍可能返回旧内容；要立刻生效就换 pathname。
- 公开 Blob 支持 Range：`curl -r 0-1 <public-url>` 应返回部分内容。上线前仍用下面的 206 检查跑一遍。
- 超过 512 MB 的对象不会进 Vercel CDN 缓存。本项目不应出现这种文件。
- 若使用 `next/image`，把 Blob 主机名加进 `images.remotePatterns`。当前规划以原生 `<img>` / `<video>` 为主，可不启用。

### 1.5 转码与上传校验

规划口径：

| 产物 | 规格 | 体积上限 |
|---|---|---|
| `*-loop.mp4` 悬停预览 | 720p、无音轨、H.264、`yuv420p`、`+faststart` | 300KB |
| 完整影片 `.mp4` | H.264 + AAC、`+faststart` | 2.5MB |
| 静态图 | WebP（可留原 JPG 兜底）、宽边 ≤ 1600 | 250KB |

单条命令示例：

```bash
# 循环预览：去音轨
ffmpeg -y -i raw/aurora-loop.mp4 \
  -vf "scale='min(1280,iw)':-2" -an \
  -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 28 \
  -movflags +faststart \
  out/aurora-loop.mp4

# 完整影片
ffmpeg -y -i raw/film.mp4 \
  -vf "scale='min(1280,iw)':-2" \
  -c:v libx264 -pix_fmt yuv420p -crf 26 \
  -c:a aac -b:a 96k -movflags +faststart \
  out/film.mp4

# 封面 / 静帧
ffmpeg -y -i raw/hero.jpg -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 82 out/hero.webp
```

批量示例见 `scripts/optimize-media.example.sh`。Windows 可用同一套 ffmpeg 参数，不必强依赖 bash。

转码后校验：

```bash
ffprobe -v error -show_entries format=duration,size,bit_rate -show_streams out/film.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,pix_fmt out/film.mp4

# 确认 moov 在前：输出里 moov 应出现在 mdat 之前
ffprobe -v trace out/film.mp4 2>&1 | grep -E "type:'(moov|mdat)'" | head
```

上传完成后，用本目录脚本扫响应头：

```bash
MEDIA_BASE_URL=https://media.example.com/portfolio \
MEDIA_CHECK_ORIGIN=https://你的生产域名 \
MEDIA_CHECK_FILES=film.mp4,hero.jpg,aurora-loop.mp4,after.mp4,before.mp4 \
node scripts/check-media-headers.mjs
```

建议至少覆盖这些文件（来自快照清单）：

- 画廊：`hero.jpg` `film.mp4` `rain.jpg` `cream.jpg` `style.jpg` `camellia.jpg` `blue.mp4` `aurora.jpg` `after.mp4` `cafe.jpg` `cover-v7-hero.jpg` `product.jpg` `outfit.jpg` `mood.jpg`
- 案例：`before.mp4` `luna.jpg` `wsH.mp4` `wsV.mp4` `wsHcover.jpg` `wsVcover.jpg` `team.jpg` `stack.jpg` `rank.jpg` `spectrum-of-noir.jpg`
- 若有循环预览：对应 `*-loop.mp4`

### 1.6 上线前部署检查清单

复制到发布记录里逐项勾选。

**仓库与构建**

- [ ] `public/portfolio/`、`.cdn-staging/`、`.env.local` 仍被 gitignore
- [ ] 仓库中无 R2 / Blob / Vercel 写入密钥
- [ ] `npm run typecheck` 通过
- [ ] `npm run build` 通过
- [ ] 默认语言为英文：`layout` 输出 `lang="en"`，`document.title` 含 `Marketing Engineer`

**环境变量**

- [ ] Production / Preview / Development 都已设置 `NEXT_PUBLIC_MEDIA_BASE_URL`
- [ ] 值为 CDN 根地址，无末尾斜杠，无密钥
- [ ] 设置后已重新部署
- [ ] 本地不设该变量时，页面请求 `/portfolio/...`

**CDN**

- [ ] 生产使用 R2 自定义域或 Blob 公开 URL，不用 r2.dev 当生产
- [ ] 抽检 3 个以上对象 HTTP 200，Content-Type 正确（`video/mp4`、`image/webp` 或 `image/jpeg`）
- [ ] `Cache-Control` 含 `max-age`
- [ ] 带 `Origin` 的请求返回允许的 `Access-Control-Allow-Origin`（R2）
- [ ] 视频 `Range: bytes=0-1` 返回 **206**、`Accept-Ranges: bytes`、合法 `Content-Range`
- [ ] 浏览器打开 Lightbox 能播、能拖动进度；Safari 单独看一眼
- [ ] 替换过的稳定文件名已 Purge 或已换 pathname

**页面与口径**

- [ ] 黑桃丝对外口径为 `50K / 5/day`（中文 `5 万粉 / 日均 5 条`）
- [ ] 首页无 6 行大厂履历表
- [ ] 无手机号、无未公开合同细节
- [ ] 可选媒体 404 已清零，或已登记为已知告警

**自动化**

- [ ] 本地 `BASE_URL=http://localhost:3000 npx playwright test` 通过
- [ ] Preview URL 再跑一遍：`BASE_URL=https://<preview>.vercel.app npx playwright test`

---

## 二、Playwright 验收测试脚本

### 2.1 文件

| 路径 | 用途 |
|---|---|
| `tests/e2e/site.spec.ts` | 主脚本（TypeScript） |
| `tests/e2e/site.spec.mjs` | 同等用例的 ESM 版，免编译 |
| `playwright.config.mjs` | 默认跑 `.ts`；`PLAYWRIGHT_SPEC=mjs` 时跑 `.mjs` |
| `package.json` | 仅含验收依赖 `@playwright/test` |

脚本按群资料快照中的 DOM 约定编写：

- `html[lang]`、`button.language`、`button.theme-toggle`、`data-theme`
- `#work`、`button.print-card`、`dialog.art-view`
- 协作屏若从 `#collaboration` 改到 `#system-loop`，本脚本不依赖该 id，避免集成期误伤

### 2.2 本机运行（对 localhost:3000）

先在 **Personal_Website** 目录启动站点：

```bash
npm install
npm run dev
# 确认 http://localhost:3000 可打开
```

再在本验收目录执行：

```bash
npm install
npx playwright install chromium
npx playwright test
# 或显式指定
BASE_URL=http://localhost:3000 npx playwright test
```

Windows PowerShell：

```powershell
$env:BASE_URL="http://localhost:3000"
npx playwright test
```

对 Preview / 生产：

```bash
BASE_URL=https://your-preview.vercel.app npx playwright test
```

只跑 mjs 版：

```bash
PLAYWRIGHT_SPEC=mjs npx playwright test
```

查看报告：`npx playwright show-report`

### 2.3 覆盖范围

1. **目标地址**：`BASE_URL`，默认 `http://localhost:3000`。
2. **五视口**：`320×568`、`390×844`、`768×1024`、`1024×768`、`1440×900`。每个视口检查默认英文、标题、无横向溢出、零硬错误。
3. **默认英文**：`html[lang="en"]`，`document.title` 含 `Marketing Engineer`。
4. **切中文**：点击 `button.language` 后 `html[lang="zh-CN"]`。
5. **主题**：点击 `button.theme-toggle` 后 `data-theme` 在 `light` / `dark` 间切换，再点一次回到原值。
6. **无横向溢出**：滚动全页后断言 `scrollWidth <= innerWidth + 1`。
7. **零 Console Error、零 Page Error、零 HTTP ≥ 400**。`/portfolio/`、常见图片视频扩展名、Blob / R2 主机上的失败记为 **optional-media 告警**，打印但不单独因此失败。页面自身 JS/CSS/HTML 的 404 仍失败。
8. **`prefers-reduced-motion: reduce`**：媒体查询生效；正文仍出现 Marketing Engineer；`document.getAnimations()` 中不得有时长 > 50ms 的无限循环动画。
9. **画廊 Lightbox**：`#work` 内点击 `button.print-card` 打开 `dialog.art-view`；`Escape` 关闭；焦点回到原触发卡片。

### 2.4 集成时注意

- 本机项目主管正在做 M1。若当前 localhost 仍是旧 DOM（没有 `button.language` / `button.print-card` / `dialog.art-view`），对应用例会失败，这是在等集成，不是脚本定位写错。
- 公开 GitHub `origin/main` 目前仍是另一套静态页结构，与群资料快照中的 Next.js 工作副本不是同一套 DOM。验收以快照与 v2 规划为准。
- 语言切换若改成整页跳转而非改 `lang`，需保持最终 `html[lang="zh-CN"]`。
- 主题属性需落在 `html` 或 `body` 的 `data-theme`。
- Lightbox 必须用原生 `<dialog class="art-view">`，关闭后把焦点还回触发按钮，否则第 9 条失败。
- 可选媒体告警在 CDN 接通前可能出现；接通后应清零。

### 2.5 建议合入仓库的方式

把下列文件拷进 `Personal_Website`：

- `tests/e2e/site.spec.ts`
- `playwright.config.mjs`（或改名为项目现有风格）
- `package.json` 的 `devDependencies` 增加 `@playwright/test`，scripts 增加 `"test:e2e": "playwright test"`

不要把本验收目录的 `node_modules` 提交进仓库。

脚本自检：在符合快照 DOM 约定的本地夹具页上，`.ts` 与 `.mjs` 两套各 9 条用例均已通过。这台电脑没有 Personal_Website 工程，也没有正在运行的项目 `localhost:3000`，因此尚未对真实站点跑通。项目主管在本机 `npm run dev` 后，用同一脚本对 `http://localhost:3000` 复跑即可。

---

## 三、脚本正文

以下文件与本目录源文件一致。其他电脑请直接复制使用，不要只依赖本地路径。

### tests/e2e/site.spec.ts

`ts
import { expect, test, type ConsoleMessage, type Page, type Response } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const VIEWPORTS = [
  { name: "320x568", width: 320, height: 568 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
] as const;

type IssueLog = {
  consoleErrors: string[];
  pageErrors: string[];
  httpErrors: string[];
  optionalMediaWarnings: string[];
};

function isOptionalMedia(url: string): boolean {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.toLowerCase();
    if (path.includes("/portfolio/") || path.includes("/films/")) return true;
    if (/\.(mp4|webm|mov|m4v|jpg|jpeg|png|webp|gif|avif|svg)(?:$|\?)/i.test(path)) return true;
    if (
      /(?:^|\.)blob\.vercel-storage\.com$|(?:^|\.)r2\.dev$|r2\.cloudflarestorage\.com$/i.test(
        parsed.hostname,
      )
    ) {
      return true;
    }
    return false;
  } catch {
    return /portfolio|\/films\/|\.(mp4|webm|jpg|jpeg|png|webp)/i.test(url);
  }
}

function attachIssueCollectors(page: Page, log: IssueLog) {
  page.on("console", (msg: ConsoleMessage) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    const locationUrl = msg.location()?.url || "";
    const combined = `${text} ${locationUrl}`;
    if (isOptionalMedia(combined) || /Failed to load resource/i.test(text) && isOptionalMedia(locationUrl)) {
      log.optionalMediaWarnings.push(`console: ${text}${locationUrl ? ` @ ${locationUrl}` : ""}`);
      return;
    }
    log.consoleErrors.push(text);
  });

  page.on("pageerror", (error) => {
    log.pageErrors.push(error.message);
  });

  page.on("response", (response: Response) => {
    const status = response.status();
    if (status < 400) return;
    const url = response.url();
    const line = `${status} ${url}`;
    if (isOptionalMedia(url)) {
      log.optionalMediaWarnings.push(`http: ${line}`);
      return;
    }
    log.httpErrors.push(line);
  });

  page.on("requestfailed", (request) => {
    const url = request.url();
    const failure = request.failure()?.errorText || "requestfailed";
    const line = `${failure} ${url}`;
    if (isOptionalMedia(url)) {
      log.optionalMediaWarnings.push(`requestfailed: ${line}`);
      return;
    }
    log.httpErrors.push(line);
  });
}

function assertNoHardFailures(log: IssueLog) {
  if (log.optionalMediaWarnings.length) {
    console.warn(
      `[optional-media] ${log.optionalMediaWarnings.length} 条媒体告警（不阻断）：\n- ${log.optionalMediaWarnings.join("\n- ")}`,
    );
  }
  expect(log.pageErrors, `Page Error:\n${log.pageErrors.join("\n")}`).toEqual([]);
  expect(log.consoleErrors, `Console Error:\n${log.consoleErrors.join("\n")}`).toEqual([]);
  expect(log.httpErrors, `HTTP >= 400:\n${log.httpErrors.join("\n")}`).toEqual([]);
}

async function openHome(page: Page) {
  const response = await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  expect(response, `无法打开 ${BASE_URL}`).toBeTruthy();
  expect(response!.status(), `首页 HTTP ${response!.status()}`).toBeLessThan(400);
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.locator("body").waitFor({ state: "visible" });
}

async function assertNoHorizontalOverflow(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(240, Math.floor(window.innerHeight * 0.8));
    const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    window.scrollTo(0, 0);
  });

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    return {
      scrollWidth: Math.max(doc.scrollWidth, body.scrollWidth),
      innerWidth: window.innerWidth,
    };
  });

  expect(
    metrics.scrollWidth,
    `横向溢出：scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`,
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

async function readTheme(page: Page): Promise<string> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return (
      root.getAttribute("data-theme") ||
      root.dataset.theme ||
      document.body.getAttribute("data-theme") ||
      ""
    );
  });
}

test.describe("Marketing Engineer 站点验收", () => {
  test.use({ baseURL: BASE_URL });

  for (const viewport of VIEWPORTS) {
    test(`视口 ${viewport.name}：默认英文、无横向溢出、零硬错误`, async ({ page }) => {
      const log: IssueLog = {
        consoleErrors: [],
        pageErrors: [],
        httpErrors: [],
        optionalMediaWarnings: [],
      };
      attachIssueCollectors(page, log);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await openHome(page);

      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page).toHaveTitle(/Marketing Engineer/);
      await assertNoHorizontalOverflow(page);
      assertNoHardFailures(log);
    });
  }

  test("语言：默认英文，点击 button.language 切到 zh-CN", async ({ page }) => {
    const log: IssueLog = {
      consoleErrors: [],
      pageErrors: [],
      httpErrors: [],
      optionalMediaWarnings: [],
    };
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle(/Marketing Engineer/);

    const languageButton = page.locator("button.language").first();
    await expect(languageButton, "缺少 button.language").toBeVisible();
    await languageButton.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

    assertNoHardFailures(log);
  });

  test("主题：button.theme-toggle 切换 data-theme", async ({ page }) => {
    const log: IssueLog = {
      consoleErrors: [],
      pageErrors: [],
      httpErrors: [],
      optionalMediaWarnings: [],
    };
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const toggle = page.locator("button.theme-toggle").first();
    await expect(toggle, "缺少 button.theme-toggle").toBeVisible();

    const before = (await readTheme(page)) || "light";
    await toggle.click();
    await expect
      .poll(async () => readTheme(page), { message: "点击后 data-theme 应发生变化" })
      .not.toBe(before);

    const after = await readTheme(page);
    expect(["light", "dark"]).toContain(after);

    await toggle.click();
    await expect.poll(async () => readTheme(page)).toBe(before);

    assertNoHardFailures(log);
  });

  test("prefers-reduced-motion: reduce 时页面可读且无持续装饰动画", async ({ page }) => {
    const log: IssueLog = {
      consoleErrors: [],
      pageErrors: [],
      httpErrors: [],
      optionalMediaWarnings: [],
    };
    attachIssueCollectors(page, log);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const reduced = await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    expect(reduced, "reduced-motion 媒体查询未生效").toBe(true);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("body")).toContainText(/Marketing Engineer/i);

    const looping = await page.evaluate(() => {
      return document.getAnimations().filter((animation) => {
        const timing = animation.effect?.getComputedTiming();
        const duration = typeof timing?.duration === "number" ? timing.duration : 0;
        const iterations = timing?.iterations ?? 1;
        return animation.playState === "running" && duration > 50 && iterations === Infinity;
      }).length;
    });
    expect(looping, `reduced-motion 下仍有 ${looping} 条无限循环动画`).toBe(0);

    await assertNoHorizontalOverflow(page);
    assertNoHardFailures(log);
  });

  test("画廊 Lightbox：打开 dialog.art-view，Escape 关闭后焦点回到原卡片", async ({ page }) => {
    const log: IssueLog = {
      consoleErrors: [],
      pageErrors: [],
      httpErrors: [],
      optionalMediaWarnings: [],
    };
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const work = page.locator("#work");
    await expect(work, "缺少 #work 画廊").toBeVisible();
    await work.scrollIntoViewIfNeeded();

    const card = work.locator("button.print-card").first();
    await expect(card, "缺少 #work button.print-card").toBeVisible();
    await card.focus();
    await card.click();

    const dialog = page.locator("dialog.art-view");
    await expect(dialog, "缺少 dialog.art-view").toBeVisible();
    await expect.poll(async () => dialog.evaluate((node: HTMLDialogElement) => node.open)).toBe(true);

    await page.keyboard.press("Escape");
    await expect.poll(async () => dialog.evaluate((node: HTMLDialogElement) => node.open)).toBe(false);
    await expect(card).toBeFocused();

    assertNoHardFailures(log);
  });
});
`

### tests/e2e/site.spec.mjs

`js
/**
 * 可直接运行的 Playwright 验收脚本（无需 TypeScript 编译）。
 *
 *   npm install
 *   npx playwright install chromium
 *   npx playwright test tests/e2e/site.spec.mjs
 *
 * 目标地址：BASE_URL，默认 http://localhost:3000
 */
import { expect, test } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const VIEWPORTS = [
  { name: "320x568", width: 320, height: 568 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
];

function isOptionalMedia(url) {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.toLowerCase();
    if (path.includes("/portfolio/") || path.includes("/films/")) return true;
    if (/\.(mp4|webm|mov|m4v|jpg|jpeg|png|webp|gif|avif|svg)(?:$|\?)/i.test(path)) return true;
    if (
      /(?:^|\.)blob\.vercel-storage\.com$|(?:^|\.)r2\.dev$|r2\.cloudflarestorage\.com$/i.test(
        parsed.hostname,
      )
    ) {
      return true;
    }
    return false;
  } catch {
    return /portfolio|\/films\/|\.(mp4|webm|jpg|jpeg|png|webp)/i.test(url);
  }
}

function attachIssueCollectors(page, log) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    const locationUrl = msg.location()?.url || "";
    if (isOptionalMedia(`${text} ${locationUrl}`)) {
      log.optionalMediaWarnings.push(`console: ${text}${locationUrl ? ` @ ${locationUrl}` : ""}`);
      return;
    }
    log.consoleErrors.push(text);
  });

  page.on("pageerror", (error) => {
    log.pageErrors.push(error.message);
  });

  page.on("response", (response) => {
    const status = response.status();
    if (status < 400) return;
    const url = response.url();
    const line = `${status} ${url}`;
    if (isOptionalMedia(url)) {
      log.optionalMediaWarnings.push(`http: ${line}`);
      return;
    }
    log.httpErrors.push(line);
  });

  page.on("requestfailed", (request) => {
    const url = request.url();
    const failure = request.failure()?.errorText || "requestfailed";
    const line = `${failure} ${url}`;
    if (isOptionalMedia(url)) {
      log.optionalMediaWarnings.push(`requestfailed: ${line}`);
      return;
    }
    log.httpErrors.push(line);
  });
}

function assertNoHardFailures(log) {
  if (log.optionalMediaWarnings.length) {
    console.warn(
      `[optional-media] ${log.optionalMediaWarnings.length} 条媒体告警（不阻断）：\n- ${log.optionalMediaWarnings.join("\n- ")}`,
    );
  }
  expect(log.pageErrors, `Page Error:\n${log.pageErrors.join("\n")}`).toEqual([]);
  expect(log.consoleErrors, `Console Error:\n${log.consoleErrors.join("\n")}`).toEqual([]);
  expect(log.httpErrors, `HTTP >= 400:\n${log.httpErrors.join("\n")}`).toEqual([]);
}

async function openHome(page) {
  const response = await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  expect(response, `无法打开 ${BASE_URL}`).toBeTruthy();
  expect(response.status(), `首页 HTTP ${response.status()}`).toBeLessThan(400);
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.locator("body").waitFor({ state: "visible" });
}

async function assertNoHorizontalOverflow(page) {
  await page.evaluate(async () => {
    const step = Math.max(240, Math.floor(window.innerHeight * 0.8));
    const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    window.scrollTo(0, 0);
  });

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    return {
      scrollWidth: Math.max(doc.scrollWidth, body.scrollWidth),
      innerWidth: window.innerWidth,
    };
  });

  expect(
    metrics.scrollWidth,
    `横向溢出：scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`,
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

async function readTheme(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return (
      root.getAttribute("data-theme") ||
      root.dataset.theme ||
      document.body.getAttribute("data-theme") ||
      ""
    );
  });
}

function emptyLog() {
  return {
    consoleErrors: [],
    pageErrors: [],
    httpErrors: [],
    optionalMediaWarnings: [],
  };
}

test.describe("Marketing Engineer 站点验收", () => {
  test.use({ baseURL: BASE_URL });

  for (const viewport of VIEWPORTS) {
    test(`视口 ${viewport.name}：默认英文、无横向溢出、零硬错误`, async ({ page }) => {
      const log = emptyLog();
      attachIssueCollectors(page, log);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await openHome(page);

      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page).toHaveTitle(/Marketing Engineer/);
      await assertNoHorizontalOverflow(page);
      assertNoHardFailures(log);
    });
  }

  test("语言：默认英文，点击 button.language 切到 zh-CN", async ({ page }) => {
    const log = emptyLog();
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle(/Marketing Engineer/);

    const languageButton = page.locator("button.language").first();
    await expect(languageButton, "缺少 button.language").toBeVisible();
    await languageButton.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

    assertNoHardFailures(log);
  });

  test("主题：button.theme-toggle 切换 data-theme", async ({ page }) => {
    const log = emptyLog();
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const toggle = page.locator("button.theme-toggle").first();
    await expect(toggle, "缺少 button.theme-toggle").toBeVisible();

    const before = (await readTheme(page)) || "light";
    await toggle.click();
    await expect
      .poll(async () => readTheme(page), { message: "点击后 data-theme 应发生变化" })
      .not.toBe(before);

    const after = await readTheme(page);
    expect(["light", "dark"]).toContain(after);

    await toggle.click();
    await expect.poll(async () => readTheme(page)).toBe(before);

    assertNoHardFailures(log);
  });

  test("prefers-reduced-motion: reduce 时页面可读且无持续装饰动画", async ({ page }) => {
    const log = emptyLog();
    attachIssueCollectors(page, log);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const reduced = await page.evaluate(
      () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    expect(reduced, "reduced-motion 媒体查询未生效").toBe(true);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("body")).toContainText(/Marketing Engineer/i);

    const looping = await page.evaluate(() => {
      return document.getAnimations().filter((animation) => {
        const timing = animation.effect?.getComputedTiming();
        const duration = typeof timing?.duration === "number" ? timing.duration : 0;
        const iterations = timing?.iterations ?? 1;
        return animation.playState === "running" && duration > 50 && iterations === Infinity;
      }).length;
    });
    expect(looping, `reduced-motion 下仍有 ${looping} 条无限循环动画`).toBe(0);

    await assertNoHorizontalOverflow(page);
    assertNoHardFailures(log);
  });

  test("画廊 Lightbox：打开 dialog.art-view，Escape 关闭后焦点回到原卡片", async ({ page }) => {
    const log = emptyLog();
    attachIssueCollectors(page, log);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);

    const work = page.locator("#work");
    await expect(work, "缺少 #work 画廊").toBeVisible();
    await work.scrollIntoViewIfNeeded();

    const card = work.locator("button.print-card").first();
    await expect(card, "缺少 #work button.print-card").toBeVisible();
    await card.focus();
    await card.click();

    const dialog = page.locator("dialog.art-view");
    await expect(dialog, "缺少 dialog.art-view").toBeVisible();
    await expect.poll(async () => dialog.evaluate((node) => node.open)).toBe(true);

    await page.keyboard.press("Escape");
    await expect.poll(async () => dialog.evaluate((node) => node.open)).toBe(false);
    await expect(card).toBeFocused();

    assertNoHardFailures(log);
  });
});
`

### playwright.config.mjs

`js
import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  // 默认跑 TypeScript 版；若只要 .mjs：PLAYWRIGHT_SPEC=mjs npx playwright test
  testMatch: process.env.PLAYWRIGHT_SPEC === "mjs" ? /site\.spec\.mjs/ : /site\.spec\.ts/,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    locale: "en-US",
    colorScheme: "light",
    ignoreHTTPSErrors: true,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
`

### package.json

`json
{
  "name": "viola-site-ops-acceptance",
  "private": true,
  "type": "module",
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "check:media": "node scripts/check-media-headers.mjs"
  },
  "engines": {
    "node": ">=20"
  },
  "devDependencies": {
    "@playwright/test": "^1.57.0"
  }
}
`

### cors.r2.json

`json
[
  {
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://*.vercel.app"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": [
      "Range",
      "Content-Type",
      "If-None-Match",
      "If-Range",
      "If-Modified-Since"
    ],
    "ExposeHeaders": [
      "Accept-Ranges",
      "Content-Length",
      "Content-Range",
      "Content-Type",
      "ETag",
      "Cache-Control",
      "cf-cache-status"
    ],
    "MaxAgeSeconds": 86400
  }
]
`

### .env.example

`bash
# 本地开发：不设或留空时，前端回退到 /portfolio
# NEXT_PUBLIC_MEDIA_BASE_URL=

# 生产 / 预览：填 CDN 根地址，不要末尾斜杠
# Cloudflare R2 自定义域示例：
# NEXT_PUBLIC_MEDIA_BASE_URL=https://media.example.com/portfolio
# Vercel Blob 示例：
# NEXT_PUBLIC_MEDIA_BASE_URL=https://<store-id>.public.blob.vercel-storage.com/portfolio

# Playwright 验收目标地址，默认 http://localhost:3000
# BASE_URL=http://localhost:3000
`

### scripts/check-media-headers.mjs

`js
#!/usr/bin/env node
/**
 * 校验 CDN / 本地媒体的状态码、Cache-Control、CORS 与视频 Byte-Range。
 *
 * 用法：
 *   MEDIA_BASE_URL=https://media.example.com/portfolio node scripts/check-media-headers.mjs
 *   MEDIA_BASE_URL=http://localhost:3000/portfolio node scripts/check-media-headers.mjs
 *
 * 可选：
 *   MEDIA_CHECK_FILES=film.mp4,hero.jpg,aurora-loop.mp4
 *   MEDIA_CHECK_ORIGIN=http://localhost:3000
 */

const base = (process.env.MEDIA_BASE_URL || process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").replace(
  /\/$/,
  "",
);
const origin = process.env.MEDIA_CHECK_ORIGIN || "http://localhost:3000";
const files = (process.env.MEDIA_CHECK_FILES || "film.mp4,hero.jpg,aurora-loop.mp4,after.mp4")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (!base) {
  console.error("请设置 MEDIA_BASE_URL 或 NEXT_PUBLIC_MEDIA_BASE_URL");
  process.exit(2);
}

const failures = [];
const warnings = [];

function header(res, name) {
  return res.headers.get(name) || "";
}

async function checkFile(name) {
  const url = `${base}/${name.replace(/^\//, "")}`;
  const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(name);

  const head = await fetch(url, {
    method: "HEAD",
    headers: { Origin: origin },
    redirect: "follow",
  });

  if (head.status === 405 || head.status === 501) {
    warnings.push(`${name}: HEAD 不被支持（${head.status}），改用 GET`);
  } else if (head.status >= 400) {
    failures.push(`${name}: HEAD ${head.status} ${url}`);
    return;
  }

  const probe = await fetch(url, {
    method: "GET",
    headers: { Origin: origin, Range: "bytes=0-1" },
    redirect: "follow",
  });

  const cache = header(probe, "cache-control");
  const acceptRanges = header(probe, "accept-ranges");
  const contentRange = header(probe, "content-range");
  const acao = header(probe, "access-control-allow-origin");
  const type = header(probe, "content-type");

  console.log(`\n== ${name}`);
  console.log(`URL            ${url}`);
  console.log(`GET Range      ${probe.status}`);
  console.log(`Content-Type   ${type || "(missing)"}`);
  console.log(`Cache-Control  ${cache || "(missing)"}`);
  console.log(`Accept-Ranges  ${acceptRanges || "(missing)"}`);
  console.log(`Content-Range  ${contentRange || "(missing)"}`);
  console.log(`ACAO           ${acao || "(none; non-CORS or same-origin)"}`);

  if (probe.status !== 206 && probe.status !== 200) {
    failures.push(`${name}: Range GET 期望 206 或 200，实际 ${probe.status}`);
  }

  if (!cache) {
    warnings.push(`${name}: 缺少 Cache-Control`);
  } else if (!/max-age=\d+/i.test(cache) && !/s-maxage=\d+/i.test(cache)) {
    warnings.push(`${name}: Cache-Control 未声明 max-age/s-maxage → ${cache}`);
  }

  if (isVideo) {
    if (probe.status !== 206) {
      failures.push(`${name}: 视频 Range 请求必须返回 206 Partial Content，实际 ${probe.status}`);
    }
    if (!/bytes/i.test(acceptRanges) && probe.status !== 206) {
      failures.push(`${name}: 视频响应缺少 Accept-Ranges: bytes`);
    }
    if (probe.status === 206 && !/^bytes\s+\d+-\d+\/\d+/i.test(contentRange)) {
      failures.push(`${name}: 206 响应缺少合法 Content-Range，实际 "${contentRange}"`);
    }
    if (type && !/^video\//i.test(type) && !/octet-stream/i.test(type)) {
      warnings.push(`${name}: Content-Type 不是 video/* → ${type}`);
    }
  }
}

for (const file of files) {
  try {
    await checkFile(file);
  } catch (error) {
    failures.push(`${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (warnings.length) {
  console.log("\n告警：");
  for (const item of warnings) console.log(`- ${item}`);
}

if (failures.length) {
  console.error("\n失败：");
  for (const item of failures) console.error(`- ${item}`);
  process.exit(1);
}

console.log("\n媒体头校验通过。");
`

### scripts/optimize-media.example.sh

`bash
#!/usr/bin/env bash
# 作品媒体转码示例。在仓库根目录执行。
# 输入：.cdn-staging/raw/   输出：.cdn-staging/out/
# 依赖：ffmpeg、ffprobe
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RAW="${RAW_DIR:-$ROOT/.cdn-staging/raw}"
OUT="${OUT_DIR:-$ROOT/.cdn-staging/out}"
mkdir -p "$OUT"

need() { command -v "$1" >/dev/null 2>&1 || { echo "缺少 $1"; exit 1; }; }
need ffmpeg
need ffprobe

shopt -s nullglob

echo "== 循环预览 *-loop.mp4：720p、无音轨、H.264、目标 < 300KB"
for src in "$RAW"/*-loop.mp4 "$RAW"/*loop*.mov; do
  [ -f "$src" ] || continue
  base="$(basename "$src")"
  name="${base%.*}-loop.mp4"
  ffmpeg -y -i "$src" \
    -vf "scale='min(1280,iw)':-2" \
    -an -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.0 \
    -preset slow -crf 28 -movflags +faststart \
    "$OUT/$name"
done

echo "== 完整影片：H.264 + faststart，目标 < 2.5MB"
for src in "$RAW"/*.mp4 "$RAW"/*.mov; do
  [ -f "$src" ] || continue
  base="$(basename "$src")"
  case "$base" in
    *-loop.mp4|*loop*.mov) continue ;;
  esac
  name="${base%.*}.mp4"
  ffmpeg -y -i "$src" \
    -vf "scale='min(1280,iw)':-2" \
    -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.1 \
    -preset slow -crf 26 -c:a aac -b:a 96k -ac 2 \
    -movflags +faststart \
    "$OUT/$name"
done

echo "== 静态图：WebP，宽边不超过 1600，目标 < 250KB"
for src in "$RAW"/*.{jpg,jpeg,png,webp}; do
  [ -f "$src" ] || continue
  base="$(basename "$src")"
  name="${base%.*}.webp"
  ffmpeg -y -i "$src" \
    -vf "scale='min(1600,iw)':-2" \
    -c:v libwebp -quality 82 \
    "$OUT/$name"
done

echo "== 体积与 faststart 抽检"
fail=0
for f in "$OUT"/*; do
  [ -f "$f" ] || continue
  size=$(wc -c < "$f" | tr -d ' ')
  base="$(basename "$f")"
  echo "$size  $base"
  case "$base" in
    *-loop.mp4)
      if [ "$size" -gt 307200 ]; then echo "  ! 循环预览超过 300KB"; fail=1; fi
      ;;
    *.mp4)
      if [ "$size" -gt 2621440 ]; then echo "  ! 完整影片超过 2.5MB"; fail=1; fi
      ;;
    *.webp|*.jpg|*.jpeg|*.png)
      if [ "$size" -gt 256000 ]; then echo "  ! 静态图超过 250KB"; fail=1; fi
      ;;
  esac
  if [[ "$base" == *.mp4 ]]; then
    # moov 应位于 mdat 之前
    python3 - "$f" <<'PY' || fail=1
import sys
path = sys.argv[1]
with open(path, "rb") as fh:
    data = fh.read(1024 * 256)
moov = data.find(b"moov")
mdat = data.find(b"mdat")
if moov == -1 or (mdat != -1 and moov > mdat):
    print(f"  ! {path} 未检测到 faststart（moov 不在文件前部）")
    sys.exit(1)
PY
  fi
done

exit "$fail"
`
