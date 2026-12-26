import { useEffect, useRef, useState } from "react";
import { cases, Lang, ui } from "./content";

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
const fonts = ["serif", "mix", "sans"] as const;

export function StylePicker({ lang }: { lang: Lang }) {
  const [theme, setTheme] = useState("dark");
  const [font, setFont] = useState("mix");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const { theme, font } = document.documentElement.dataset;
    if (theme) setTheme(theme);
    if (font) setFont(font);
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
  function select(key: "theme" | "font", value: string) {
    document.documentElement.dataset[key] = value;
    if (key === "theme") setTheme(value);
    else setFont(value);
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
  return (
    <div className="style-picker" ref={box}>
      {open && (
        <div id="preferences" className="settings">
          <div className="flex items-center justify-between">
            <span>{ui.style[lang]}</span>
            <button
              aria-label={ui.close[lang]}
              onClick={() => {
                setOpen(false);
                toggle.current?.focus();
              }}
            >
              ×
            </button>
          </div>
          <fieldset>
            <legend>{ui.color[lang]}</legend>
            {themes.map((value) => (
              <button key={value} aria-pressed={theme === value} onClick={() => select("theme", value)}>
                {ui[value][lang]}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>{ui.font[lang]}</legend>
            {fonts.map((value) => (
              <button key={value} aria-pressed={font === value} onClick={() => select("font", value)}>
                {ui[value][lang]}
              </button>
            ))}
          </fieldset>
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

export function CaseStack({ lang, mobileIndex }: { lang: Lang; mobileIndex?: number }) {
  const [current, setCurrent] = useState(0);
  const index = mobileIndex ?? current;
  useEffect(() => {
    if (mobileIndex !== undefined) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".project"));
    const update = () => {
      const visible = sections.filter(
        (el) => el.getBoundingClientRect().top < window.innerHeight * 0.78,
      );
      setCurrent(Math.max(0, visible.length - 1));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [mobileIndex]);
  const item = cases[index];
  const next = (index + 1) % cases.length;
  return (
    <div className={mobileIndex === undefined ? "case-stack desktop-stack" : "case-stack mobile-stack"}>
      <a href={"#case-" + next} aria-label={ui.next[lang] + " · " + cases[next].title[lang]}>
        <div key={index} className="stack-inner">
          <span className="index">{number(index + 1)}</span>
          <span>
            <strong>{item.title[lang]}</strong>
            <small>{item.category[lang]}</small>
          </span>
          <Arrow angle={next > index ? 90 : -90} />
        </div>
      </a>
    </div>
  );
}

const chapters = [
  ui.intro,
  ui.evidence,
  ui.work,
  ui.method,
  ui.lab,
  ui.skills,
  ui.about,
  ui.collaborate,
];

export function ChapterBar({ lang }: { lang: Lang }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main > section, footer"));
    const update = () => {
      const active = sections.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.5);
      setCurrent(Math.max(0, active.length - 1));
    };
    const viewport = matchMedia("(max-width: 900px)");
    function listen() {
      if (viewport.matches) {
        update();
        window.addEventListener("scroll", update, { passive: true });
      } else window.removeEventListener("scroll", update);
    }
    listen();
    viewport.addEventListener("change", listen);
    return () => {
      window.removeEventListener("scroll", update);
      viewport.removeEventListener("change", listen);
    };
  }, []);
  return (
    <div className="chapter-bar" aria-hidden="true">
      <span className="kicker">
        {number(current)} / {number(chapters.length - 1)}
      </span>
      {chapters[current][lang]}
    </div>
  );
}

export function Effects({ lang }: { lang: Lang }) {
  const cursor = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    function update() {
      const proportion = scrollY / Math.max(1, root.scrollHeight - innerHeight);
      progress.current!.style.transform = "scaleX(" + Math.min(1, Math.max(0, proportion)) + ")";
      root.classList.toggle("scrolled", scrollY > 25);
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
      if (target.closest("input,textarea")) return hide();
      root.classList.add("custom-cursor");
      const dot = cursor.current!;
      dot.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      dot.classList.toggle("magnify", !!target.closest("a,button"));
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
      <div className="cursor" ref={cursor} aria-hidden="true">
        <span>{ui.view[lang]}</span>
      </div>
    </>
  );
}
