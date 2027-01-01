import type { Metadata } from "next";
import "@fontsource/noto-serif-sc/chinese-simplified-400.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";
import "./collection.css";
import "./systems.css";
import { hero, profile } from "./content";

export const metadata: Metadata = {
  title: `${profile.chineseName} ${profile.name} — ${profile.role.zh}`,
  description: hero.intro.zh,
  openGraph: {
    title: `${profile.chineseName} ${profile.name} — ${profile.role.zh}`,
    description: hero.intro.zh,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html data-theme="light" lang="zh-CN" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const root = document.documentElement;
          root.dataset.theme = localStorage.getItem("theme") === "dark" ? "dark" : "light";
        } catch {}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
