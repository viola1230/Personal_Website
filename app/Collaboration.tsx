import { useEffect, useRef, useState } from "react";
import { agents, timing } from "./choreography";
import { Lang, studio, ui } from "./content";
import { runChoreography } from "./runChoreography";
import "./collaboration.css";

function Film({ index }: { index: number }) {
  const src = studio.films[index];
  return (
    <span aria-hidden="true" className="studio-movie" style={{ backgroundImage: `url(${src}.webp)` }}>
      <video muted playsInline loop preload="none" poster={src + ".webp"} src={src + ".mp4"} />
    </span>
  );
}

function SentenceArt() {
  const { first, second, third } = studio;
  return (
    <h2 lang="en" data-part="copy" className="studio-copy">
      <span data-part="first" className="studio-line">
        <span
          aria-hidden="true"
          className="studio-selection"
          data-part="lineBox"
          style={{ color: agents.researcher.color }}
        />
        {first.start}{" "}
        <span className="studio-word" data-part="create">
          <em data-part="italic">{first.verb}</em>
          <span className="studio-draft" aria-hidden="true" data-part="plain">
            {first.verb}
          </span>
          <Marks id="create" />
        </span>{" "}
        <span className="studio-slot" data-part="slot" aria-hidden="true">
          <span data-part="window">
            <span data-part="film1">
              <Film index={0} />
              <span
                data-part="handles"
                className="studio-handles"
                style={{ color: agents.director.color }}
              >
                <i />
                <i />
                <i />
                <i />
              </span>
            </span>
          </span>
        </span>{" "}
        {first.with}{" "}
        <span className="studio-word" data-part="ai">
          {first.keyword}
          <Marks id="ai" />
        </span>
        .
      </span>{" "}
      <span className="studio-line" data-part="second">
        {second.start} <em>{second.verb}</em> {second.middle}{" "}
        <span className="studio-slot" data-part="film2">
          <Film index={1} />
        </span>{" "}
        {second.end}
      </span>{" "}
      <span className="studio-line" data-part="third">
        {third.start} <em data-part="help">{third.verb}</em> {third.middle}{" "}
        <span className="studio-phrase">
          {third.end}{" "}
          <span data-part="word" className="studio-word">
            <span data-part="final">{third.final}</span>
            <span aria-hidden="true" className="studio-draft" data-part="draft">
              {third.draft}
            </span>
            <span
              aria-hidden="true"
              className="studio-selection"
              data-part="editBox"
              style={{ color: agents.editor.color }}
            />
            <span
              aria-hidden="true"
              className="studio-caret"
              data-part="typing"
              style={{ color: agents.editor.color }}
            />
          </span>
          .
        </span>
      </span>
    </h2>
  );
}

function Marks({ id }: { id: string }) {
  return (
    <span aria-hidden="true" style={{ color: agents.strategist.color }}>
      <span className="studio-selection" data-part={id + "Box"} />
      <span className="studio-caret" data-part={id + "Caret"} />
    </span>
  );
}

export default function Collaboration({ lang }: { lang: Lang }) {
  const stage = useRef<HTMLElement>(null);
  const replay = useRef(() => {});
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const syncVideo = useRef(() => {});
  useEffect(() => {
    const root = stage.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const movies = Array.from(root.querySelectorAll("video"));
    let state: "waiting" | "playing" | "done" = "waiting";
    let cancel: (() => void) | undefined;
    let visible = false,
      ready = false,
      disposed = false;
    function sync() {
      const play = visible && ready && !reduce.matches && !pausedRef.current && !document.hidden;
      root.classList.toggle("preview", ready && !reduce.matches);
      for (const movie of movies) {
        if (play)
          void movie.play().catch(() => {
            /* The poster remains visible when autoplay is blocked. */
          });
        else movie.pause();
      }
    }
    syncVideo.current = sync;
    function finish() {
      cancel?.();
      cancel = undefined;
      state = "done";
      root.dataset.scene = state;
      ready = true;
      sync();
    }
    function start() {
      if (reduce.matches) return finish();
      cancel?.();
      state = "playing";
      root.dataset.scene = state;
      ready = false;
      sync();
      for (const movie of movies) if (movie.readyState) movie.currentTime = 0;
      cancel = runChoreography(
        root,
        innerWidth <= timing.mobileWidth,
        () => {
          ready = true;
          sync();
        },
        finish,
      );
    }
    replay.current = start;
    root.dataset.scene = state;
    if (reduce.matches || root.getBoundingClientRect().bottom <= 0) finish();
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (state === "waiting" && entry.intersectionRatio >= timing.threshold) {
          document.fonts.ready.then(() => {
            if (!disposed && state === "waiting" && visible) start();
          });
        } else if (!visible && state === "playing") finish();
        sync();
      },
      { threshold: [0, timing.threshold] },
    );
    watch.observe(root);

    // Skip a fly-by without hijacking the wheel, touch gestures or anchor navigation.
    let y = scrollY,
      t = performance.now(),
      distance = 0;
    function scroll() {
      const now = performance.now();
      const delta = Math.abs(scrollY - y);
      distance = now - t < 115 ? distance + delta : delta;
      const speed = delta / Math.max(12, now - t);
      y = scrollY;
      t = now;
      if (state === "done") return;
      const box = root.getBoundingClientRect();
      if (
        box.bottom <= 0 ||
        (distance > innerHeight * 0.72 && speed > 3.5 && box.top < innerHeight * 0.19)
      )
        finish();
    }
    let width = root.clientWidth,
      height = root.clientHeight;
    const resize = new ResizeObserver(() => {
      if (state === "playing" && (root.clientWidth !== width || root.clientHeight !== height)) finish();
      width = root.clientWidth;
      height = root.clientHeight;
    });
    resize.observe(root);
    window.addEventListener("scroll", scroll, { passive: true });
    reduce.addEventListener("change", finish);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      cancel?.();
      watch.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      reduce.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", sync);
      for (const movie of movies) movie.pause();
    };
  }, []);
  return (
    <section id="collaboration" className="studio" aria-label={ui.team[lang]} ref={stage}>
      <SentenceArt />
      <div className="studio-pointers" aria-hidden="true">
        {Object.values(agents).map((agent) => (
          <div
            key={agent.name}
            className="studio-pointer"
            data-part={agent.name}
            data-role={agent === agents.researcher ? "research" : undefined}
            style={{ color: agent.color }}
          >
            <svg
              viewBox="0 0 23 26"
              width="23"
              height="26"
              fill="currentColor"
              stroke="var(--bg)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            >
              <path d="M1.3 1.2 21 13.9l-9 1.5-4.7 9.1z" />
            </svg>
            <span>{agent.name}</span>
          </div>
        ))}
      </div>
      <div className="studio-tools">
        <button onClick={() => replay.current()} aria-label={studio.replay[lang]}>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path d="M3 11a9 9 0 1 1 2 7M3 4v7h7" />
          </svg>
          Replay
        </button>
        <button
          aria-label={(paused ? studio.play : studio.pause)[lang]}
          onClick={() => {
            pausedRef.current = !paused;
            setPaused(!paused);
            syncVideo.current();
          }}
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            {paused ? <path d="M4 2 14 8 4 14Z" /> : <path d="M4 2h2.5v12H4zm5.5 0H12v12H9.5z" />}
          </svg>
        </button>
      </div>
    </section>
  );
}
