import { useEffect, useRef, useState } from "react";
import { cases, Copy, Lang, ui } from "./content";

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      className="arrow"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Shanghai", timeStyle: "medium" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return <time className="tabular-nums">{time}</time>;
}

const themes = ["dark", "light"] as const;
export function StylePicker({ lang }: { lang: Lang }) {
  const [theme, setTheme] = useState("dark");

  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const { theme } = document.documentElement.dataset;
    if (theme) setTheme(theme);

    function close(event: Event) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && box.current?.contains(document.activeElement)) {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  function select(value: string) {
    document.documentElement.dataset.theme = value;
    setTheme(value);
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
    try {
      localStorage.setItem("theme", value);
    } catch {}
  }
  return (
    <div className="style-picker" ref={box}>
      {open && (
        <div id="preferences" className="settings">
          {themes.map((value) => (
            <button key={value} aria-pressed={theme === value} onClick={() => select(value)}>
              {ui[value][lang]}
            </button>
          ))}
        </div>
      )}
      <button
        className="style-toggle"
        ref={toggle}
        aria-label={ui.style[lang]}
        aria-expanded={open}
        aria-controls={open ? "preferences" : undefined}
        onClick={() => setOpen(!open)}
      >
        <span className="half-circle" aria-hidden="true" />
        Style
      </button>
    </div>
  );
}

export function number(value: number) {
  return String(value).padStart(2, "0");
}

export function ScrollTools({ lang, chapters }: { lang: Lang; chapters: Copy[] }) {
  const [chapter, setChapter] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main > section, footer"));
    const work = document.getElementById("work")!;
    const header = document.querySelector("header")!;
    const projects = Array.from(work.querySelectorAll("article"));
    const footer = document.querySelector("footer")!;
    function update() {
      const y = header.offsetHeight;
      const boundary = Math.max(y + 40, innerHeight * 0.43);
      const bounds = work.getBoundingClientRect();
      const current = sections.filter((el) => el.getBoundingClientRect().top <= boundary).length - 1;
      setChapter(Math.max(0, current));
      // The desktop stack follows the lower edge of the case section as it leaves.
      const desktop = innerWidth > 900;
      const offset = desktop ? Math.max(0, innerHeight - bounds.bottom) : 0;
      document.documentElement.style.setProperty("--stack-offset", offset + "px");
      setActive(
        bounds.top <= boundary && bounds.bottom > (desktop ? y + 190 : boundary)
          ? Math.max(0, projects.filter((el) => el.getBoundingClientRect().top <= boundary).length - 1)
          : null,
      );
      document.documentElement.classList.toggle("at-footer", footer.getBoundingClientRect().top <= y);
    }
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <>
      <div className="chapter-bar" aria-hidden="true">
        {active === null && (
          <>
            <span className="kicker">
              {number(chapter)} / {number(chapters.length - 1)}
            </span>
            {chapters[chapter][lang]}
          </>
        )}
      </div>
      {active !== null && (
        <nav className="case-stack" aria-label={ui.work[lang]}>
          {cases.map((item, index) => (
            <a
              key={index}
              href={"#case-" + number(index + 1)}
              aria-current={active === index ? "location" : undefined}
              aria-label={number(index + 1) + " " + item.title[lang]}
            >
              <span>{number(index + 1)}</span>
              <strong>{item.title[lang]}</strong>
            </a>
          ))}
        </nav>
      )}
    </>
  );
}

export function Effects() {
  const cursor = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    function update() {
      const proportion = scrollY / Math.max(1, root.scrollHeight - innerHeight);
      progress.current!.style.transform = "scaleX(" + Math.min(1, Math.max(0, proportion)) + ")";
      root.classList.toggle("scrolled", scrollY > 25);
      if (scrollY > 25) root.classList.add("intro-seen");
    }
    const size = new ResizeObserver(update);
    size.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
    const pointer = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    function hide() {
      root.classList.remove("custom-cursor");
    }
    function move(e: PointerEvent) {
      if (!pointer.matches || e.pointerType !== "mouse" || navigator.maxTouchPoints) return hide();
      const target = e.target as Element;
      if (target.closest("input,textarea,a,button,label")) return hide();
      root.classList.add("custom-cursor");
      const dot = cursor.current!;
      dot.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    }
    pointer.addEventListener("change", hide);
    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      size.disconnect();
      reveal.disconnect();
      window.removeEventListener("scroll", update);
      pointer.removeEventListener("change", hide);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      hide();
    };
  }, []);
  return (
    <>
      <div className="progress" ref={progress} aria-hidden="true" />
      <div className="cursor" ref={cursor} aria-hidden="true" />
    </>
  );
}
