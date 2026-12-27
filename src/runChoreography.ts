import { gsap } from "gsap";
import { motion } from "./tokens.json";
import {
  agents,
  creation,
  direction,
  editing,
  research,
  strategy,
  timeline,
  timing,
  type Anchor,
  type Waypoint,
} from "./choreography";

type Beat = [number, gsap.TweenVars];
type Point = [number, number];
const smooth = (t: number) => t * t * (3 - 2 * t);
const ease = motion.ease;
const crop = (right: number) =>
  `inset(-${motion.maskBleed}px ${right}% -${motion.maskBleed}px -${motion.maskBleed}px)`;

// Interpolate each gesture separately, with a soft stop at each waypoint.
function trajectory(path: Waypoint[], locate: (a: Anchor) => Point) {
  const frames: Beat[] = [];
  const [start, origin] = path[0];
  let [x, y] = locate(origin);
  let time = start;
  frames.push([time, { x, y }]);
  for (const [end, target, curve] of path.slice(1)) {
    const [u, v] = locate(target);
    const [a, b, c, d] = curve ?? [(u - x) / 3, (v - y) / 3, (x - u) / 3, (y - v) / 3];
    const count = Math.max(2, Math.ceil((end - time) / motion.agentSample));
    for (let j = 1; j <= count; j++) {
      const r = j / count,
        t = r * r * (3 - 2 * r),
        s = 1 - t;
      const px = s * s * s * x + 3 * s * s * t * (x + a) + 3 * s * t * t * (u + c) + t * t * t * u;
      const py = s * s * s * y + 3 * s * s * t * (y + b) + 3 * s * t * t * (v + d) + t * t * t * v;
      frames.push([time + r * (end - time), { x: px, y: py }]);
    }
    time = end;
    x = u;
    y = v;
  }
  return frames;
}

export function runChoreography(
  root: HTMLElement,
  mobile: boolean,
  preview: () => void,
  complete: () => void,
) {
  const part = (id: string) => root.querySelector<HTMLElement>(`[data-part="${id}"]`)!;
  const origin = root.getBoundingClientRect();
  const rects = new Map<string, DOMRect>();
  root
    .querySelectorAll<HTMLElement>("[data-part]")
    .forEach((el) => rects.set(el.dataset.part!, el.getBoundingClientRect()));
  const locate = ([id, u, v, dx = 0, dy = 0]: Anchor): Point => {
    const rect = id === "paper" ? origin : rects.get(id)!;
    return [rect.left - origin.left + rect.width * u + dx, rect.top - origin.top + rect.height * v + dy];
  };
  const duration = mobile ? timing.mobileDuration : timing.desktopDuration;
  const tl = gsap.timeline({ paused: true, defaults: { ease: "none" }, onComplete: complete });
  const sec = (ms: number) => ms / 1000;
  function animate(el: HTMLElement, beats: Beat[]) {
    const remaining = beats.slice(1);
    const [start, { easing, ...initial }] = beats[0];
    tl.set(el, initial, 0);
    let from = start,
      curve = easing;
    for (const [end, { easing: next, ...vars }] of remaining) {
      if (vars.clipPath === "none") tl.set(el, vars, sec(end));
      else tl.to(el, { ...vars, duration: sec(end - from), ease: curve || "none" }, sec(from));
      from = end;
      curve = next;
    }
  }
  const fade = (id: string, start: number, end: number) =>
    animate(part(id), [
      [start, { opacity: 0, easing: ease }],
      [end, { opacity: 1 }],
    ]);
  const select = (id: string, from: number, to: number, clear: number, backwards = false) => {
    const el = part(id);
    el.style.transformOrigin = backwards ? "right" : "left";
    animate(el, [
      [from, { opacity: 1, scaleX: 0, easing: smooth }],
      [to, { opacity: 1, scaleX: 1 }],
      [clear - motion.selectionFade, { opacity: 1 }],
      [clear, { opacity: 0 }],
    ]);
  };
  for (const agent of Object.values(agents)) {
    if (mobile && !agent.mobile) continue;
    const el = part(agent.name);
    const path: Waypoint[] = [...agent.path];
    const [last, anchor] = path[path.length - 1];
    const leave = Math.max(motion.alignPause, last) + motion.hold;
    const finish = agent.exit[0];
    const cursorPoint = (a: Anchor): Point => {
      const [x, y] = locate(a);
      if (a[0] === "paper") return [x, y];
      if (mobile && "mobileRest" in agent && a[0] === "first") return locate(agent.mobileRest);
      if ((a[0] === "first" && a[1] === 1) || a[0] === "word") return [x, y];
      // Keep parked labels inside the stage even on narrow screens.
      return [Math.max(6, Math.min(x, origin.width - el.offsetWidth - 6)), y];
    };
    animate(el, trajectory([...path, [leave, anchor], agent.exit], cursorPoint));
    animate(el, [
      [path[0][0], { opacity: 0 }],
      [path[0][0] + motion.pointerFade, { opacity: 1 }],
      [leave + 70, { opacity: 1 }],
      [finish, { opacity: 0 }],
    ]);
  }
  // The line mask and DOM-sized selection share the same drag.
  const [begin, end] = research.drag;
  animate(part(research.target), [
    [begin, { clipPath: crop(101), easing: smooth }],
    [end, { clipPath: crop(-2) }],
    [end + 40, { clipPath: "none" }],
  ]);
  select("lineBox", begin, end, research.clear);
  for (const { target, start, end } of strategy.changes) {
    select(target + "Box", start, end, end + 180, target === "create");
    animate(part(target + "Caret"), [
      [start, { opacity: 0 }],
      [start + 15, { opacity: 1 }],
      [end + 50, { opacity: 1 }],
      [end + motion.styleChange, { opacity: 0 }],
    ]);
    animate(part(target), [
      [end - motion.styleChange, { color: "var(--color-ink)" }],
      [end + motion.styleChange, { color: "var(--color-accent)" }],
    ]);
  }
  animate(part("plain"), [
    [strategy.changes[0].end - motion.styleChange, { opacity: 1 }],
    [strategy.changes[0].end + motion.styleChange, { opacity: 0 }],
  ]);
  fade(
    "italic",
    strategy.changes[0].end - motion.styleChange,
    strategy.changes[0].end + motion.styleChange,
  );

  // Fly in with the director attached to the centre, then resize from the top left.
  const [left, top] = locate(direction.to);
  const [start, drop] = direction.move,
    [drag, release] = direction.scale;
  const offset = (a: Anchor): Point => {
    const [x, y] = locate(a);
    return [x - left, y - top];
  };
  const travel = trajectory(
    [
      [start, direction.from],
      [drop, direction.to, [...direction.handles]],
    ],
    offset,
  );
  animate(part("window"), travel);
  const zoom = 1 / direction.size;
  animate(part("film1"), [
    [drag, { scale: direction.size, easing: smooth }],
    [release, { scale: 1 }],
  ]);
  animate(part("handles"), [
    [drop - 130, { opacity: 0 }],
    [drop, { opacity: 1 }],
    [direction.clear - 140, { opacity: 1 }],
    [direction.clear, { opacity: 0 }],
  ]);
  for (const handle of part("handles").children) {
    animate(handle as HTMLElement, [
      [drag, { scale: zoom }],
      [release, { scale: 1 }],
    ]);
  }
  fade(creation.line, ...creation.reveal);
  fade(creation.window, ...creation.fade);
  animate(part(creation.window), [
    [creation.fade[0], { scale: 0.65, easing: ease }],
    [creation.fade[1], { scale: 1 }],
  ]);
  fade(editing.line, ...editing.reveal);
  select("editBox", ...editing.select, editing.erase);
  animate(part("draft"), [
    [editing.erase - 35, { opacity: 1 }],
    [editing.erase, { opacity: 0 }],
  ]);
  // Measure each actual glyph, including kerning, instead of assuming a monospaced word.
  const wordWidth = rects.get(editing.target)!.width;
  const text = part("final").firstChild as Text;
  const range = document.createRange();
  range.setStart(text, 0);
  const typing: Beat[] = [],
    caret: Beat[] = [];
  for (let i = 0; i <= text.length; i++) {
    range.setEnd(text, i);
    const width = range.getBoundingClientRect().width;
    const [start, end] = editing.type;
    const time = start + ((end - start) * i) / text.length;
    typing.push([
      time,
      { clipPath: crop(i === 0 ? 105 : 100 - (width / wordWidth) * 100), easing: "steps(1)" },
    ]);
    caret.push([time, { x: width, easing: "steps(1)" }]);
  }
  animate(part("final"), typing);
  animate(part("typing"), caret);
  animate(part("typing"), [
    [editing.erase - 10, { opacity: 0 }],
    [editing.erase, { opacity: 1 }],
    [editing.clear - 70, { opacity: 1 }],
    [editing.clear, { opacity: 0 }],
  ]);
  animate(part(editing.highlight), [
    [editing.type[0], { color: "var(--color-ink)" }],
    [editing.type[1], { color: "var(--color-accent)" }],
  ]);

  tl.call(preview, [], sec(creation.play));
  tl.timeScale(timeline / duration).play();
  return () => tl.revert();
}
