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
