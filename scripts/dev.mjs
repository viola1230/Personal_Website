import { watch } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
let timer;
const rebuild = () => {
  try {
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });
  } catch {
    console.error("Build failed. Waiting for next edit.");
  }
};
rebuild();
for (const root of ["src", "web/wp-content/themes/viola"]) {
  watch(root, { recursive: true }, (_, name) => {
    if (
      !name ||
      name === "generated.css" ||
      name.endsWith("fallback.svg") ||
      name === "theme.json" ||
      /^assets\/(js|css)/.test(name)
    )
      return;
    clearTimeout(timer);
    timer = setTimeout(rebuild, 180);
  });
}
spawn("npm", ["run", "preview"], { stdio: "inherit" });
