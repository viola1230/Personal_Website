"use client";
import { useEffect, useRef, useState } from "react";
import { mountPortrait } from "./halftone";
import screen from "./screen.json";
import { hero, type Lang } from "./content";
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

  return (
    <section id="top" className="press" data-motion>
      <h1>
        <canvas ref={canvas} aria-label="Viola Huang · 黄蕙">
          Viola Huang
        </canvas>
        <span>Viola Huang</span>
      </h1>
      <div className="press-copy">
        <strong>Marketing Engineer</strong>
        <p>{hero.tagline[lang]}</p>
        <div className="hero-links">
          <a className="chip solid" href="#brand-design">
            {hero.primaryCta[lang]} ↓
          </a>
          <a className="chip" href="#work">
            {hero.secondaryCta[lang]} ↓
          </a>
        </div>
      </div>
      <div className="press-tools">
        <span>{paused ? hero.still[lang] : hero.hint[lang]}</span>
        <button type="button" onClick={() => engine.current?.demo()}>
          {playing ? hero.stopDemo[lang] : hero.demo[lang]}
        </button>
        <button type="button" onClick={() => engine.current?.pause()}>
          {(paused ? hero.play : hero.pause)[lang]}
        </button>
      </div>
    </section>
  );
}
