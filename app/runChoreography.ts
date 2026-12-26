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

type Beat = [number, Keyframe];
type Point = [number, number];
const move = (x: number, y: number) => `translate3d(${x}px,${y}px,0)`;
const smooth = "cubic-bezier(.333333,0,.666667,1)";
const ease = "cubic-bezier(.3,0,.2,1)";
const crop = (right: number) => `inset(-6px ${right}% -6px -6px)`;

// Interpolate each gesture separately, with a soft stop at each waypoint.
function trajectory(path: Waypoint[], locate: (a: Anchor) => Point) {
  const frames: Beat[] = [];
  const [start, origin] = path[0];
  let [x, y] = locate(origin);
  let time = start;
  frames.push([time, { transform: move(x, y) }]);
  for (const [end, target, curve] of path.slice(1)) {
    const [u, v] = locate(target);
    const [a, b, c, d] = curve ?? [(u - x) / 3, (v - y) / 3, (x - u) / 3, (y - v) / 3];
    const count = Math.max(2, Math.ceil((end - time) / 24));
    for (let j = 1; j <= count; j++) {
      const r = j / count,
        t = r * r * (3 - 2 * r),
        s = 1 - t;
      const px = s * s * s * x + 3 * s * s * t * (x + a) + 3 * s * t * t * (u + c) + t * t * t * u;
      const py = s * s * s * y + 3 * s * s * t * (y + b) + 3 * s * t * t * (v + d) + t * t * t * v;
      frames.push([time + r * (end - time), { transform: move(px, py) }]);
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
  const animations: Animation[] = [];
  const animate = (el: HTMLElement, beats: Beat[]) => {
    const frames = beats.map(([time, frame]) => ({ ...frame, offset: time / timeline }));
    frames.unshift({ ...frames[0], offset: 0 });
    frames.push({ ...frames[frames.length - 1], offset: 1 });
    const animation = el.animate(frames, { duration, fill: "both" });
    animations.push(animation);
    return animation;
  };
  const fade = (id: string, start: number, end: number) =>
    animate(part(id), [
      [start, { opacity: 0, easing: ease }],
      [end, { opacity: 1 }],
    ]);
  const select = (id: string, from: number, to: number, clear: number, backwards = false) => {
    const el = part(id);
    el.style.transformOrigin = backwards ? "right" : "left";
    animate(el, [
      [from, { opacity: 1, transform: "scaleX(0)", easing: smooth }],
      [to, { opacity: 1, transform: "scaleX(1)" }],
      [clear - 65, { opacity: 1 }],
      [clear, { opacity: 0 }],
    ]);
  };
  for (const agent of Object.values(agents)) {
    if (mobile && !agent.mobile) continue;
    const el = part(agent.name);
    const path: Waypoint[] = [...agent.path];
    const [last, anchor] = path[path.length - 1];
    const leave = Math.max(5000, last) + 300;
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
      [path[0][0] + 105, { opacity: 1 }],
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
      [end + 80, { opacity: 0 }],
    ]);
    animate(part(target), [
      [end - 80, { color: "var(--fg)" }],
      [end + 80, { color: "var(--accent-purple)" }],
    ]);
  }
  animate(part("plain"), [
    [strategy.changes[0].end - 80, { opacity: 1 }],
    [strategy.changes[0].end + 80, { opacity: 0 }],
  ]);
  fade("italic", strategy.changes[0].end - 80, strategy.changes[0].end + 80);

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
    [drag, { transform: `scale(${direction.size})`, easing: smooth }],
    [release, { transform: "scale(1)" }],
  ]);
  animate(part("handles"), [
    [drop - 130, { opacity: 0 }],
    [drop, { opacity: 1 }],
    [direction.clear - 140, { opacity: 1 }],
    [direction.clear, { opacity: 0 }],
  ]);
  for (const handle of part("handles").children) {
    animate(handle as HTMLElement, [
      [drag, { transform: `scale(${zoom})` }],
      [release, { transform: "scale(1)" }],
    ]);
  }
  fade(creation.line, ...creation.reveal);
  fade(creation.window, ...creation.fade);
  animate(part(creation.window), [
    [creation.fade[0], { transform: "scale(.65)", easing: ease }],
    [creation.fade[1], { transform: "scale(1)" }],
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
      { clipPath: crop(i === 0 ? 105 : 100 - (width / wordWidth) * 100), easing: "steps(1,end)" },
    ]);
    caret.push([time, { transform: move(width, 0), easing: "steps(1,end)" }]);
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
    [editing.type[0], { color: "var(--fg)" }],
    [editing.type[1], { color: "var(--accent-purple)" }],
  ]);

  // A shared document timeline keeps callbacks in sync even on a throttled tab.
  const cue = new Animation(
    new KeyframeEffect(null, [], (creation.play * duration) / timeline),
    document.timeline,
  );
  cue.onfinish = preview;
  cue.play();
  animations[0].onfinish = complete;
  return () => {
    cue.onfinish = null;
    cue.cancel();
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
  };
}
