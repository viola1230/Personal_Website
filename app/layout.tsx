import type { Metadata } from "next";
import "@fontsource/noto-serif-sc/chinese-simplified-400.css";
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
          root.dataset.font = localStorage.getItem("font") || "mix";
        } catch {}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
