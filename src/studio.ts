import { runChoreography } from "./runChoreography";
import { agents, timing } from "./choreography";
import { motion } from "./tokens.json";

export function studio(reduce: MediaQueryList) {
  const root = document.querySelector<HTMLElement>("#collaboration")!;
  const videos = [...root.querySelectorAll("video")];
  const toggle = root.querySelector<HTMLButtonElement>("#films-toggle")!;
  const replay = root.querySelector<HTMLButtonElement>("#replay")!;
  for (const agent of Object.values(agents)) {
    const pointer = root.querySelector<HTMLElement>(`[data-part="${agent.name}"]`)!;
    pointer.style.color = agent.color;
    pointer.querySelector("span")!.style.backgroundColor = agent.color;
  }
  let visible = false,
    ready = false,
    paused = false;
  let cancel: (() => void) | undefined;
  function sync() {
    for (const video of videos) {
      if (visible && ready && !reduce.matches && !paused && !document.hidden)
        void video.play().catch(() => {});
      else video.pause();
    }
  }
  function finish() {
    cancel?.();
    cancel = undefined;
    root.dataset.scene = "done";
    ready = true;
    sync();
  }
  function start() {
    if (reduce.matches) return finish();
    cancel?.();
    root.dataset.scene = "playing";
    ready = false;
    sync();
    for (const video of videos) if (video.readyState) video.currentTime = 0;
    cancel = runChoreography(
      root,
      innerWidth < timing.mobileWidth,
      () => {
        ready = true;
        sync();
      },
      finish,
    );
  }
  toggle.onclick = () => {
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    sync();
  };
  replay.onclick = start;
  root.dataset.scene = "waiting";
  if (reduce.matches || root.getBoundingClientRect().bottom <= 0) finish();
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (root.dataset.scene === "waiting" && entry.intersectionRatio >= timing.threshold) {
        document.fonts.ready.then(() => {
          if (root.dataset.scene === "waiting" && visible) start();
        });
      } else if (!visible && root.dataset.scene === "playing") finish();
      sync();
    },
    { threshold: [0, timing.threshold] },
  ).observe(root);
  let y = scrollY,
    t = performance.now(),
    distance = 0;
  addEventListener(
    "scroll",
    () => {
      if (root.dataset.scene === "done") return;
      const now = performance.now(),
        delta = Math.abs(scrollY - y);
      distance = now - t < motion.swipeGap ? distance + delta : delta;
      const speed = delta / Math.max(12, now - t);
      y = scrollY;
      t = now;
      const box = root.getBoundingClientRect();
      if (
        box.bottom <= 0 ||
        (distance > innerHeight * motion.swipe &&
          speed > motion.speed &&
          box.top < innerHeight * motion.swipeEnd)
      )
        finish();
    },
    { passive: true },
  );
  let width = root.clientWidth,
    height = root.clientHeight;
  new ResizeObserver(() => {
    if (root.dataset.scene === "playing" && (root.clientWidth !== width || root.clientHeight !== height))
      finish();
    width = root.clientWidth;
    height = root.clientHeight;
  }).observe(root);
  reduce.addEventListener("change", finish);
  document.addEventListener("visibilitychange", sync);
}
