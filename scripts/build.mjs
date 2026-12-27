import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const base = "web/wp-content/themes/viola";
const { theme, grid, palette, dark, light } = JSON.parse(readFileSync("src/tokens.json"));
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
 --breakpoint-pc: ${pc};
 --breakpoint-wide: ${grid.wide}px;
 ${properties(theme)}
 ${properties({ ...palette, ...dark }, "color-")}
}
:root[data-theme=light] { ${properties(light, "color-")} color-scheme: light; }
:root { --grid-tracks: ${grid.mobile}; --header:var(--spacing-nav); color-scheme: dark; }
@media (width >= ${pc}) { :root { --grid-tracks: ${grid.pc}; --header:var(--spacing-mast); } }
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
        layout: { contentSize: theme["spacing-prose"], wideSize: theme["spacing-wrap"] },
        color: {
          custom: false,
          defaultPalette: false,
          palette: Object.entries({ ...dark, accent: palette.accent }).map(([slug, color]) => ({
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
