import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const theme = "web/wp-content/themes/viola";
const read = (path) => readFileSync(path, "utf8");
const html = read("dist/index.html");
test("PHP templates and editor parse", () => {
  for (const file of readdirSync(theme, { recursive: true }).filter((file) => file.endsWith(".php"))) {
    execFileSync("php", ["-l", theme + "/" + file]);
  }
});
test("one page with valid anchors, matching local media and no unpublished values", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(id), id);
  for (const [, asset] of html.matchAll(/(?:href|src|poster)="(\.\/assets\/[^"]+)"/g))
    assert(existsSync("dist/" + asset), asset);
  assert.doesNotMatch(html, /TODO|Next\.js|<\?php|Warning:|Fatal error:/);
  assert.deepEqual(
    ids.filter((id) => /^case-/.test(id)),
    ["case-01", "case-02"],
  );
  assert(!ids.includes("testimonials") && !ids.includes("outcomes"));
  assert.match(html, /aria-describedby="send-note" disabled/);
});
test("portable build embeds fonts, motion code, two films and artwork", () => {
  const portable = read("dist/viola.html");
  assert.doesNotMatch(portable, /(src|href|poster)="\.\/assets|url\(\.\.\//);
  assert.equal(portable.match(/data:video\/mp4;base64/g)?.length, 2);
  assert.equal(portable.match(/data:font\/woff2;base64/g)?.length, 3);
  assert.match(portable, /data:image\/webp;base64/);
});
test("WordPress presets and compiled CSS come from the design tokens", () => {
  const tokens = JSON.parse(read("src/tokens.json"));
  const config = JSON.parse(read(theme + "/theme.json"));
  const css = read("dist/assets/css/site.css");
  assert.equal(tokens.grid.mobile, 4);
  assert.equal(tokens.grid.pc, 12);
  for (const item of config.settings.color.palette)
    assert.equal(item.color, tokens.dark[item.slug] ?? tokens.palette[item.slug]);
  for (const count of [4, 12]) assert(css.includes("--grid-tracks:" + count));
  assert.match(css, /grid-template-columns:subgrid/);
  assert.match(css, /grid-template-columns:repeat\(var\(--grid-tracks\)/);
});
