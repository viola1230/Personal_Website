"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow, number } from "./controls";
import { galleryMeta, ui, works, type Lang, type WorkEntry } from "./content";
import { mediaUrl } from "./media";

const src = (file: string) => mediaUrl(file);

function Cover({ entry, preview }: { entry: WorkEntry; preview: boolean }) {
  return (
    <>
      <img loading="lazy" draggable={false} alt="" src={src(entry.cover + ".jpg")} />
      {entry.movie && preview && (
        <video aria-hidden autoPlay playsInline muted loop src={src(entry.movie + "-loop.mp4")} />
      )}
    </>
  );
}

function Card({
  entry,
  lang,
  open,
  index,
  active = false,
}: {
  entry: WorkEntry;
  lang: Lang;
  open: () => void;
  index: number;
  active?: boolean;
}) {
  const [hover, setHover] = useState(false);
  const movie = entry.movie;
  return (
    <button
      type="button"
      className="print-card"
      onClick={(e) => {
        e.currentTarget.focus({ preventScroll: true });
        open();
      }}
      onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setHover(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => setHover(false)}
      aria-haspopup="dialog"
    >
      <Cover entry={entry} preview={hover && active} />
      <span className="print-number">{number(index + 1)}</span>
      <span className="print-action">
        {movie ? (
          <svg viewBox="0 0 24 24" width="19" fill="currentColor" aria-hidden>
            <path d="M6 3.8c0-1 1-1.5 1.9-1l13 8.2a1.2 1.2 0 0 1 0 2l-13 8.2C7 21.7 6 21.2 6 20Z" />
          </svg>
        ) : (
          <Arrow angle={-45} />
        )}
      </span>
      <span className="print-info">
        <strong>{entry.title[lang]}</strong>
        <span>
          {entry.label[lang]}
          {movie ? "　/　0:" + entry.duration : entry.images ? "　/　" + number(entry.images.length) : ""}
        </span>
      </span>
    </button>
  );
}

function Lightbox({ entry, close, lang }: { entry: WorkEntry | null; close: () => void; lang: Lang }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [slide, setSlide] = useState(0);
  const [failed, setFailed] = useState(false);
  const zh = lang === "zh";

  useEffect(() => {
    const box = dialog.current;
    if (!box) return;
    const pause = () => {
      if (document.hidden) box.querySelector("video")?.pause();
    };
    document.addEventListener("visibilitychange", pause);
    if (entry) {
      openerRef.current = document.activeElement as HTMLElement | null;
      setSlide(0);
      setFailed(false);
      document.body.style.overflow = "hidden";
      if (!box.open) box.showModal();
    } else {
      if (box.open) box.close();
      document.body.style.overflow = "";
      openerRef.current?.focus({ preventScroll: true });
      openerRef.current = null;
    }
    return () => {
      document.removeEventListener("visibilitychange", pause);
    };
  }, [entry]);

  return (
    <dialog
      className="art-view"
      ref={dialog}
      aria-label={entry?.title[lang] ?? ui.work[lang]}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      {entry && (
        <div className="art-panel">
          <div className="art-heading">
            <b>{entry.title[lang]}</b>
            <button type="button" className="round" aria-label={ui.close[lang]} onClick={close}>
              ×
            </button>
          </div>
          {entry.movie && !failed ? (
            <video
              autoPlay
              playsInline
              controls
              poster={src(entry.cover + ".jpg")}
              src={src(entry.movie + ".mp4")}
              onError={() => setFailed(true)}
            />
          ) : (
            <img alt={entry.title[lang]} src={src((entry.images?.[slide] ?? entry.cover) + ".jpg")} />
          )}
          {failed && (
            <button type="button" className="chip" onClick={() => setFailed(false)}>
              {ui.retry[lang]}
            </button>
          )}
          {entry.images && (
            <div className="tabs" style={{ flexWrap: "wrap" }}>
              {entry.images.map((s, i) => (
                <button
                  type="button"
                  className="chip"
                  key={s}
                  aria-pressed={slide === i}
                  onClick={() => setSlide(i)}
                >
                  {entry.imageLabels?.[i]?.[lang] ?? (zh ? ["色泽", "搭配", "氛围"] : ["Shade", "Styling", "Mood"])[i] ?? number(i + 1)}
                </button>
              ))}
            </div>
          )}
          <p>{entry.description[lang]}</p>
          <div className="art-meta">
            <div>
              <strong>{ui.myRole[lang]}</strong>
              {entry.myRole[lang]}
            </div>
            <div>
              <strong>{ui.aiRole[lang]}</strong>
              {entry.aiRole[lang]}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Rail({
  entries,
  lang,
  open,
  children,
  active,
}: {
  entries: WorkEntry[];
  lang: Lang;
  open: (entry: WorkEntry) => void;
  children: ReactNode;
  active: boolean;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const step = useRef((_: number) => {});
  const [first, setFirst] = useState(0);
  const [canMove, setCanMove] = useState(false);
  const [preview, setPreview] = useState(false);
  const n = entries.length;
  const zh = lang === "zh";

  useEffect(() => {
    const el = rail.current!;
    const cards = Array.from(el.querySelectorAll("button"));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0,
      target = 0,
      pitch = 0,
      loop = false,
      anim = 0,
      timer = 0,
      previous = 0;
    let start: number | null = null,
      origin = 0,
      dragged = false;
    const mod = (v: number) => ((v % n) + n) % n;

    function paint() {
      const offset = loop ? Math.floor(current) : 0;
      cards.forEach((card, i) => {
        const pos = loop ? mod(i - offset) + offset - current : i;
        card.style.transform = "translate3d(" + pos * pitch + "px,0,0)";
        card.tabIndex =
          pos >= -0.01 && (pos + 1) * pitch <= el.clientWidth + pitch - card.offsetWidth + 1
            ? 0
            : -1;
      });
      setFirst(mod(Math.round(current)));
    }
    function draw(t: number) {
      const elapsed = previous ? Math.min(48, t - previous) : 16;
      previous = t;
      current += (target - current) * (1 - Math.exp(-elapsed / 72));
      if (Math.abs(current - target) < 0.002 || reduce.matches) {
        current = target;
        anim = 0;
        previous = 0;
      } else anim = requestAnimationFrame(draw);
      paint();
    }
    function run() {
      if (!anim) anim = requestAnimationFrame(draw);
    }
    function move(delta: number) {
      if (!loop) return;
      clearTimeout(timer);
      target = Math.round(target) + delta;
      run();
    }
    step.current = move;
    function resize() {
      if (!cards.length) return;
      pitch = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
      loop = n * pitch > el.clientWidth + pitch - cards[0].offsetWidth + 2;
      setCanMove(loop);
      if (!loop) current = target = 0;
      paint();
    }
    function wheel(e: WheelEvent) {
      if (!loop || e.ctrlKey || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY))) return;
      e.preventDefault();
      const amount = (e.deltaX || e.deltaY) * (e.deltaMode === 1 ? 16 : 1);
      target += amount / pitch;
      run();
      clearTimeout(timer);
      timer = window.setTimeout(() => move(0), 115);
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      dragged = false;
      if (!loop) return;
      clearTimeout(timer);
      start = e.clientX;
      origin = current;
      cancelAnimationFrame(anim);
      anim = previous = 0;
      target = current;
    }
    function drag(e: PointerEvent) {
      if (start === null || !e.isPrimary) return;
      if (!dragged && Math.abs(start - e.clientX) < 7) return;
      dragged = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
      current = target = origin + (start - e.clientX) / pitch;
      paint();
    }
    function up(e: PointerEvent) {
      if (start === null || !e.isPrimary) return;
      start = null;
      el.classList.remove("dragging");
      const change = current - origin;
      if (dragged && Math.abs(change) > 0.13 && Math.abs(change) < 0.5)
        target = Math.round(origin) + Math.sign(change);
      move(0);
    }
    function click(e: MouseEvent) {
      if (dragged && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
      dragged = false;
    }
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let visible = false;
    const sync = () => setPreview(visible && !document.hidden && !reduce.matches);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(anim);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, [n]);

  return (
    <div
      className="showcase"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          rail.current?.focus({ preventScroll: true });
          step.current(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="rail-tools">
        {children}
        <div className="paging">
          <span aria-live="polite">
            {number(first + 1)}　/　{number(n)}
          </span>
          {canMove && (
            <>
              <button
                type="button"
                className="round"
                onClick={() => step.current(-1)}
                aria-label={zh ? "上一件" : "Previous work"}
              >
                <Arrow angle={180} />
              </button>
              <button
                type="button"
                className="round"
                onClick={() => step.current(1)}
                aria-label={zh ? "下一件" : "Next work"}
              >
                <Arrow />
              </button>
            </>
          )}
        </div>
      </div>
      <div
        ref={rail}
        className="rail"
        data-count={n}
        role="group"
        aria-label={zh ? "精选作品，左右方向键切换" : "Selected work, use arrow keys"}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === rail.current) open(entries[first]);
        }}
      >
        {entries.map((entry, i) => (
          <Card
            key={entry.cover}
            entry={entry}
            index={i}
            lang={lang}
            open={() => open(entry)}
            active={active && preview}
          />
        ))}
      </div>
    </div>
  );
}

export default function Collection({ lang }: { lang: Lang }) {
  const [selected, select] = useState<WorkEntry | null>(null);
  const [group, filter] = useState(0);
  const zh = lang === "zh";
  const entries = works.filter((w) => !group || group === (w.kind === "renewal" ? 1 : 2));

  return (
    <section id="work" className="collection" aria-label={ui.work[lang]} data-motion>
      <div className="frame collection-title">
        <div className="eyeline">{galleryMeta.eyebrow[lang]}</div>
        <h2>
          {galleryMeta.heading[lang]}
          {zh && <em>Selected work</em>}
        </h2>
        <p style={{ marginTop: 12, maxWidth: "56ch", color: "var(--body-copy)" }}>{galleryMeta.subtitle[lang]}</p>
      </div>
      <Rail entries={entries} lang={lang} open={select} active={!selected}>
        <div className="tabs">
          {(zh ? ["全部", "品牌升级", "短片"] : ["All", "Brand Renewal", "Films"]).map(
            (name, i) => (
              <button
                type="button"
                key={i}
                className="chip"
                aria-pressed={group === i}
                onClick={() => filter(i)}
              >
                {name}
              </button>
            ),
          )}
        </div>
      </Rail>
      <Lightbox entry={selected} lang={lang} close={() => select(null)} />
    </section>
  );
}
