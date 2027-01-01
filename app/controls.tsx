import { useEffect, useRef, useState } from "react";
import { Lang, ui } from "./content";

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

export function StylePicker({ lang }: { lang: Lang }) {
  const [dark,setDark]=useState(false);
  useEffect(()=>setDark(document.documentElement.dataset.theme==="dark"),[]);
  const next=dark?"light":"dark";
  const label=lang==="zh"?"切换至"+ui[next].zh+"模式":"Switch to "+next+" mode";
  return <button className="round theme-toggle" aria-label={label} title={label} onClick={()=>{
    document.documentElement.dataset.theme=next;
    setDark(!dark);
    try {localStorage.setItem("theme",next)} catch {}
  }}><span className="half-circle" aria-hidden="true"/></button>;
}

export function number(value: number) {
  return String(value).padStart(2, "0");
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
    const header = document.querySelector<HTMLElement>(".site-header");
    const syncHeader = () => {
      if (header) root.style.setProperty("--header-h", Math.ceil(header.getBoundingClientRect().height) + "px");
    };
    const headerSize = new ResizeObserver(syncHeader);
    if (header) {
      headerSize.observe(header);
      syncHeader();
    }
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
      headerSize.disconnect();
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
