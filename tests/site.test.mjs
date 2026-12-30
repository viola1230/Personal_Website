import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { execFileSync } from "node:child_process";
const theme = "web/wp-content/themes/viola";
const read = (p) => readFileSync(p, "utf8");
const pages = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
);
test("all theme templates parse", () => {
  for (const f of readdirSync(theme, { recursive: true }).filter((f) =>
    f.endsWith(".php"),
  ))
    execFileSync("php", ["-l", theme + "/" + f]);
});
test("four bilingual pages and two localized missing project pages", () => {
  assert.equal(pages.length, 10);
  for (const file of pages) {
    const path = "dist/" + file,
      html = read(path);
    assert.match(
      html,
      file.includes(".en.") ? /<html lang="en"/ : /<html lang="zh-CN"/,
    );
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    assert.doesNotMatch(
      html,
      /TODO|Warning:|Fatal error:|<\?php|Next\.js|<form|data:video|\.mp4|\/workspace\/scratch/,
    );
    assert.match(html, /mailto:viola1230@foxmail.com/);
    for (const [, asset] of html.matchAll(
      /(?:href|src|poster|data-cover)="([^"]+)"/g,
    )) {
      if (/^(mailto|https?):/.test(asset)) continue;
      const [base, id] = asset.split("#"),
        local = base.split("?")[0];
      let dest = local ? resolve(dirname(path), local) : path;
      if (local.endsWith("/")) dest += "/index.html";
      assert(existsSync(dest), file + " > " + asset);
      if (id)
        assert(read(dest).includes('id="' + id + '"'), file + " > " + asset);
    }
  }
});
test("approved material and project IDs, no mock video or hidden evidence", () => {
  const data = JSON.parse(read(theme + "/data/content.json"));
  const ids = data.media.map((m) => m.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(data.gallery.length, 8);
  for (const { ref } of [...data.gallery, ...data.launch])
    assert(ids.includes(ref));
  const home = read("dist/index.html");
  for (const key of [
    "top",
    "results",
    "projects",
    "work",
    "brand",
    "agents",
    "luna",
    "products",
    "workspace",
    "lab",
    "about",
    "contact",
  ])
    assert(home.includes('id="' + key + '"'));
  assert(!home.includes('data-card="seoul"'));
  assert.equal((home.match(/data-card="/g) || []).length, 7);
  assert(!home.includes("992"));
  assert(!existsSync("dist/assets/films"));
  assert(!existsSync("dist/viola.html"));
  assert.deepEqual(data.clips, {
    initial: "0.12,2.42",
    aurora: "4.74,8.52",
    wide: "10,14.5,28.5",
    tall: "7,10,20",
  });
});
test("grid and colors come from design tokens", () => {
  const tokens = JSON.parse(read("src/tokens.json")),
    config = JSON.parse(read(theme + "/theme.json"));
  const css = read("dist/assets/css/site.css");
  assert.equal(tokens.grid.mobile, 4);
  assert.equal(tokens.grid.pc, 12);
  for (const item of config.settings.color.palette)
    assert.equal(item.color, tokens.light[item.slug]);
  for (const count of [4, 12]) assert(css.includes("--grid-tracks:" + count));
  assert.match(css, /grid-template-columns:repeat\(var\(--grid-tracks\)/);
});
