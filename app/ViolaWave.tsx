import { useEffect, useRef, useState } from "react";
import { hero, Lang } from "./content";

// Coordinates are in the type study's 1,000-unit design space, centred on y = 0.
// Cache the original paths so only their vertical displacement changes per frame.
function sample(points: number[]) {
  const result = points.slice(0, 2);
  for (let i = 2; i < points.length; i += 2) {
    const u = points[i - 2],
      v = points[i - 1];
    const dx = points[i] - u,
      dy = points[i + 1] - v;
    const steps = Math.ceil(Math.hypot(dx, dy) / 4);
    for (let j = 1; j <= steps; j++) {
      result.push(u + (dx * j) / steps, v + (dy * j) / steps);
    }
  }
  return new Float32Array(result);
}

function makeLines() {
  return Array.from({ length: 25 }, (_, index) => {
    const a = index / 24;
    const oval = [];
    for (let j = 0; j <= 240; j++) {
      const angle = (j * Math.PI) / 120;
      oval.push(470 + (128 - 72 * a) * Math.cos(angle), (121 - 61 * a) * Math.sin(angle));
    }
    return {
      v: sample([
        2 + 79 * a,
        -116,
        89 + 41 * a,
        115 - 69 * a,
        171 - 41 * a,
        115 - 69 * a,
        253 - 82 * a,
        -116,
      ]),
      i: sample([262 + 70 * a, -116, 262 + 70 * a, 116]),
      o: sample(oval),
      l: sample([608 + 71 * a, -116, 608 + 71 * a, 114 - 57 * a, 766, 114 - 57 * a]),
      a: sample([
        744 + 78 * a,
        116,
        830 + 41 * a,
        -116 + 69 * a,
        912 - 41 * a,
        -116 + 69 * a,
        998 - 78 * a,
        116,
      ]),
      bar: sample([810, 28 + 53 * a, 930, 28 + 53 * a]),
    };
  });
}

export default function ViolaWave({ lang }: { lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = useRef<() => void>(() => {});
  useEffect(() => {
    const surface = canvas.current!;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    const context = ctx;
    const heroArea = surface.closest("section")!;
    const lines = makeLines();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = reduce.matches;
    let inView = false;
    let frameId = 0,
      previous = 0,
      elapsed = 0;
    let x = 490,
      aim = 490,
      lastInput = -Infinity;
    let held: number | null = null;
    let scale = 1,
      ink = "";
    setPaused(stopped);

    function paint() {
      const amplitude = held === null ? 32 : 52;
      const phase = elapsed * 0.002;
      function stroke(points: Float32Array, width: number, close = false) {
        context.beginPath();
        context.lineWidth = width;
        for (let j = 0; j < points.length; j += 2) {
          const u = points[j],
            v = points[j + 1],
            p = (u - x) / 144;
          const y = v + amplitude * Math.exp(-p * p * 0.55) * Math.sin(p * 3.2 + phase + v * 0.006);
          if (j === 0) context.moveTo(u, y);
          else context.lineTo(u, y);
        }
        if (close) context.closePath();
        context.stroke();
      }
      context.clearRect(0, 0, surface.width, surface.height);
      context.save();
      context.translate(surface.width / 2 - 500 * scale, surface.height / 2);
      context.scale(scale, scale);
      context.lineJoin = "round";
      context.strokeStyle = ink;
      const wi = 1.45 + 2.1 * Math.min(1, Math.abs(x - 300) / 360);
      const wo = 1.35 + 2 * Math.min(1, Math.abs(x - 472) / 380);
      const wl = 1.5 + 2 * Math.min(1, Math.abs(x - 651) / 330);
      for (const line of lines) {
        stroke(line.v, 3.6);
        stroke(line.a, 3.6);
        stroke(line.bar, 3.6);
        stroke(line.i, wi);
        stroke(line.o, wo, true);
        stroke(line.l, wl);
      }
      context.restore();
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      const bounds = surface.getBoundingClientRect();
      surface.width = Math.round(bounds.width * ratio);
      surface.height = Math.round(bounds.height * ratio);
      scale = Math.min(surface.width / 1000, surface.height / 350);
      ink = getComputedStyle(surface).color;
      paint();
      surface.dataset.ready = "true";
    }
    function frame(now: number) {
      const dt = Math.min(40, now - previous);
      previous = now;
      elapsed += dt;
      if (now - lastInput > 2200 && held === null) aim = 500 + 355 * Math.sin(elapsed * 0.0008);
      x += (aim - x) * (1 - Math.exp(-dt / 120));
      paint();
      frameId = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(frameId);
      if (!stopped && inView && !document.hidden) {
        previous = performance.now();
        frameId = requestAnimationFrame(frame);
      }
    }
    function pause(value: boolean) {
      stopped = value;
      held = null;
      setPaused(value);
      sync();
    }
    toggle.current = () => pause(!stopped);
    const motionChange = () => pause(reduce.matches);
    function move(e: PointerEvent) {
      if (stopped || !e.isPrimary || !scale) return;
      const bounds = surface.getBoundingClientRect();
      lastInput = performance.now();
      aim = 500 + ((e.clientX - bounds.left - bounds.width / 2) * surface.width) / bounds.width / scale;
    }
    function press(e: PointerEvent) {
      if (stopped || !e.isPrimary || e.button !== 0) return;
      move(e);
      held = e.pointerId;
      surface.setPointerCapture(e.pointerId);
    }
    function release(e: PointerEvent) {
      if (e.pointerId === held) held = null;
    }
    const size = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(resize);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    resize();
    size.observe(surface);
    visibility.observe(surface);
    reduce.addEventListener("change", motionChange);
    document.addEventListener("visibilitychange", sync);
    heroArea.addEventListener("pointermove", move);
    surface.addEventListener("pointerdown", press);
    surface.addEventListener("lostpointercapture", release);
    return () => {
      cancelAnimationFrame(frameId);
      size.disconnect();
      visibility.disconnect();
      theme.disconnect();
      reduce.removeEventListener("change", motionChange);
      document.removeEventListener("visibilitychange", sync);
      heroArea.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerdown", press);
      surface.removeEventListener("lostpointercapture", release);
    };
  }, []);
  return (
    <div className="wave">
      <h1 aria-label={hero.name}>
        <canvas ref={canvas} aria-hidden="true" />
        <span aria-hidden="true">{hero.name}</span>
      </h1>
      <div className="wave-controls">
        <span>{paused ? hero.still[lang] : hero.hint[lang]}</span>
        <button onClick={() => toggle.current()} aria-label={(paused ? hero.play : hero.pause)[lang]}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
            {paused ? <path d="M4 2 14 8 4 14Z" /> : <path d="M4 2h2.5v12H4zm5.5 0H12v12H9.5z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
