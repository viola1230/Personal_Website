import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const base = "web/wp-content/themes/viola";
const { theme, grid, palette, dark, light } = JSON.parse(
  readFileSync("src/tokens.json"),
);
const properties = (entries, prefix = "") =>
  Object.entries(entries)
    .map(([key, value]) => `--${prefix}${key}: ${value};`)
    .join("\n");
const pc = grid.breakpoint + "px";
writeFileSync(
  "src/generated.css",
  `/* Generated from src/tokens.json */
@theme static {
 --color-*: initial;
 --color-transparent: transparent;
 --color-current: currentColor;
 --breakpoint-*: initial;
 --breakpoint-dual: ${grid.dual}px;
 --breakpoint-desktop: ${grid.desktop}px;
 --breakpoint-pc: ${pc};
 --breakpoint-wide: ${grid.wide}px;
 ${properties(theme)}
 ${properties({ ...palette, ...dark }, "color-")}
}
:root[data-theme=light] { ${properties(light, "color-")} color-scheme: light; }
:root { --grid-tracks: ${grid.mobile}; --header:var(--spacing-nav); color-scheme: dark; }
@media (width >= ${pc}) { :root { --grid-tracks: ${grid.pc}; --header:var(--spacing-mast); } }
@media (max-width: ${grid.narrow}px) { :root { --spacing-gutter: 1rem; } }
@custom-variant pin (@media (min-width:${grid.wide}px) and (min-height:${grid.pinHeight}px));
@custom-variant compact (@media (max-height:${grid.compact}px));
`,
);
writeFileSync(
  base + "/theme.json",
  JSON.stringify(
    {
      $schema: "https://schemas.wp.org/trunk/theme.json",
      version: 3,
      settings: {
        layout: {
          contentSize: theme["spacing-prose"],
          wideSize: theme["spacing-wrap"],
        },
        color: {
          custom: false,
          defaultPalette: false,
          palette: Object.entries({ ...light }).map(([slug, color]) => ({
            slug,
            name: slug,
            color,
          })),
        },
        typography: {
          fontFamilies: ["sans", "serif", "display"].map((slug) => ({
            slug,
            name: slug,
            fontFamily: theme["font-" + slug],
          })),
          fontSizes: ["note", "read", "sub", "head", "title"].map((slug) => ({
            slug,
            name: slug,
            size: theme["text-" + slug],
          })),
        },
      },
    },
    null,
    2,
  ) + "\n",
);
execFileSync(
  "node_modules/.bin/tailwindcss",
  ["-i", "src/site.css", "-o", base + "/assets/css/site.css", "--minify"],
  { stdio: "inherit" },
);
await build({
  entryPoints: ["src/site.ts"],
  outfile: base + "/assets/js/site.js",
  format: "iife",
  bundle: true,
  minify: true,
  legalComments: "inline",
  target: "es2022",
});

// No-script fallback, drawn from the same packed halftone plate as the canvas.
const plate = Buffer.from(
  JSON.parse(readFileSync("src/screen.json")),
  "base64",
);
const { printCols, printRows } = JSON.parse(
  readFileSync("src/tokens.json"),
).portrait;
let dots = "";
for (let y = 0; y < printRows; y += 2)
  for (let x = 0; x < printCols; x += 2) {
    const value = plate[(y * printCols + x) >> 1] >> 4;
    if (value > 3)
      dots +=
        "M" +
        x +
        " " +
        y +
        "h" +
        (value > 8 ? 2 : 1) +
        "v2h-" +
        (value > 8 ? 2 : 1) +
        "Z";
  }
writeFileSync(
  base + "/assets/fallback.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    printCols +
    " " +
    printRows +
    '"><path fill="' +
    light.accent +
    '" d="' +
    dots +
    '"/></svg>',
);
