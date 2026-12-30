// Serve only the generated multi-page build. Byte ranges are required for video chapters.
import { createServer } from "node:http";
import { createReadStream, readFileSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
const dir = resolve("dist");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".mov": "video/quicktime",
};
const port = Number(process.argv[2] || 3100);
createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const en = url.searchParams.get("lang") === "en";
    let filename = resolve(dir, "." + url.pathname);
    if (filename !== dir && !filename.startsWith(dir + sep)) {
      res.writeHead(404).end();
      return;
    }
    if (statSync(filename, { throwIfNoEntry: false })?.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        res
          .writeHead(308, {
            Location: url.pathname.replace(/^\/+/, "/") + "/" + url.search,
          })
          .end();
        return;
      }
      filename = resolve(filename, en ? "index.en.html" : "index.html");
    }
    const info = statSync(filename, { throwIfNoEntry: false });
    const type = mime[extname(filename).toLowerCase()];
    if (!info?.isFile() || !type) {
      const html = readFileSync(
        resolve(dir, en ? "404.en.html" : "404.html"),
        "utf8",
      );
      res
        .writeHead(404, { "Content-Type": mime[".html"] })
        .end(html.replace("<head>", '<head><base href="/">'));
      return;
    }
    const headers = {
      "Content-Type": type,
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-cache",
    };
    const parts = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    const start = parts ? Number(parts[1]) : 0;
    const end = Math.min(
      info.size - 1,
      parts?.[2] ? Number(parts[2]) : info.size - 1,
    );
    if (end < start) {
      res.writeHead(416, { "Content-Range": "bytes */" + info.size }).end();
      return;
    }
    if (parts)
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + info.size;
    res.writeHead(parts ? 206 : 200, {
      ...headers,
      "Content-Length": end - start + 1,
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const file = createReadStream(filename, { start, end });
    res.on("close", () => file.destroy());
    file.on("error", () => res.destroy());
    file.pipe(res);
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, process.argv[3] || "127.0.0.1", () =>
  console.log("Portfolio preview on port " + port),
);
