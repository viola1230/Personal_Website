import type { Metadata } from "next";
import "@fontsource/noto-serif-sc/chinese-simplified-400.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";
import { hero, profile } from "./content";

export const metadata: Metadata = {
  title: profile.name + " " + profile.chineseName + " — " + profile.role.zh,
  description: hero.intro.zh,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const root = document.documentElement;
          root.dataset.theme = localStorage.getItem("theme") || "dark";
        } catch {}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
