"use client";
import { useEffect, useRef, useState } from "react";
import { mountPortrait } from "./halftone";
import screen from "./screen.json";
import { hero, Lang, ui } from "./content";
import "./portrait.css";

export default function Portrait({ lang }: { lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof mountPortrait> | null>(null);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const animation = mountPortrait(canvas.current!, screen, (still: boolean, demo: boolean) => {
      setPaused(still);
      setPlaying(demo);
    });
    engine.current = animation;
    return () => animation.dispose();
  }, []);
  const zh = lang === "zh";
  return (
    <section id="top" className="press">
      <h1><canvas ref={canvas} aria-label="Viola Huang · 黄蕙">Viola Huang</canvas><span>Viola Huang</span></h1>
      <div className="press-copy">
        <strong>Creative GenAI</strong>
        <p>{hero.tagline[lang]}</p>
        <a href="#work">{ui.explore[lang]} ↓</a>
      </div>
      <div className="press-tools">
        <span>{paused ? hero.still[lang] : hero.hint[lang]}</span>
        <button onClick={() => engine.current?.demo()}>{playing ? (zh ? "结束演示" : "Stop demo") : (zh ? "演示交互" : "Demo")}</button>
        <button onClick={() => engine.current?.pause()}>{(paused ? hero.play : hero.pause)[lang]}</button>
      </div>
    </section>
  );
}
