// Keep the regular export cacheable. Also offer one fully self-contained HTML file.
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
const dir = process.argv.includes("--wordpress") ? "snapshot" : "dist";
const read = (file) => readFileSync(dir + "/" + file, "utf8");
const types = {
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".avif": "image/avif",
  ".gif": "image/gif",
};
function inline(file) {
  const mime = types[extname(file).toLowerCase()];
  if (!mime || file.includes("..")) throw new Error("Unsupported asset: " + file);
  return "data:" + mime + ";base64," + readFileSync(dir + "/assets/" + file).toString("base64");
}
const css = read("assets/css/site.css").replace(
  /url\(["']?\.\.\/([^"')]+)["']?\)/g,
  (_, file) => "url(" + inline(file) + ")",
);
const js = read("assets/js/site.js").replace(/<\/script/gi, "<\\/script");
const html = read("index.html")
  .replace('<link rel="stylesheet" href="./assets/css/site.css">', () => "<style>" + css + "</style>")
  .replace('<script defer src="./assets/js/site.js"></script>', "")
  .replace(/(src|href|poster)="\.\/assets\/([^"]+)"/g, (_, attr, file) => attr + '="' + inline(file) + '"')
  .replace("</body>", () => "<script>" + js + "</script></body>");
writeFileSync(dir + "/viola.html", html);
