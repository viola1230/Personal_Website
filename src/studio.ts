import { gsap } from "gsap";
import { $, all, compact, settings, still } from "./common";
// Times are in seconds on the six-second master timeline.
// Each target and its curved approach are measured again on replay.
import { motion } from "./tokens.json";
const cues = motion.pointerCues;
export function studio() {
  const section = $("#results");
  if (!section) return;
  const layer = $(".agents-layer"),
    pointers = all(".pointer"),
    replay = $("#replay"),
    finish = $("#finish");
  let played = false,
    timeline: gsap.core.Timeline | undefined;
  function end() {
    timeline?.kill();
    timeline = undefined;
    gsap.set(pointers, { opacity: 0 });
    gsap.set(all(".inline-preview"), { clearProps: "transform" });
    all(".selection", layer).forEach((el) => el.remove());
    section.dataset.scene = "done";
    finish.hidden = true;
  }
  function play() {
    end();
    played = true;
    const box = layer.getBoundingClientRect();
    const small = compact.matches;
    const total = small ? settings.demoMobile : settings.demoDesktop;
    const tl = (timeline = gsap.timeline({ onComplete: end }));
    finish.hidden = false;
    section.dataset.scene = "playing";
    cues.forEach(({ target, at, origin: from, bend }, i) => {
      const pointer = pointers[small ? i % 2 : i];
      const el =
        target === "film"
          ? $(".inline-preview")
          : $("[data-target=" + target + "]");
      if (!el || !pointer) return;
      const r = el.getBoundingClientRect(),
        x = r.left - box.left,
        y = r.top - box.top;
      const color = getComputedStyle(pointers[i]).color;
      if (!small) $("span", pointer).style.backgroundColor = color;
      else
        $("span", pointer).style.backgroundColor =
          getComputedStyle(pointer).color;
      const selection = document.createElement("div");
      selection.className = "selection";
      layer.append(selection);
      gsap.set(selection, {
        left: x,
        top: y,
        width: r.width,
        height: r.height,
        color,
        scaleX: 0,
      });
      const start = [from[0] * box.width, from[1] * box.height];
      const mid = [
        (start[0] + x) / 2 + bend[0] * box.width,
        (start[1] + y) / 2 + bend[1] * box.height,
      ];
      const path = { t: 0 };
      const point = (a: number, b: number, c: number) =>
        (1 - path.t) ** 2 * a + 2 * (1 - path.t) * path.t * b + path.t ** 2 * c;
      tl.set(pointer, { opacity: 1, x: start[0], y: start[1] }, at)
        .to(
          path,
          {
            t: 1,
            duration: 0.43,
            ease: "power2.inOut",
            onUpdate: () => {
              gsap.set(pointer, {
                x: point(start[0], mid[0], x),
                y: point(start[1], mid[1], y + r.height * 0.7),
              });
            },
          },
          at,
        )
        .to(
          selection,
          { scaleX: 1, duration: 0.46, ease: "power2.inOut" },
          at + 0.48,
        )
        .to(
          pointer,
          {
            x: Math.min(box.width - 76, x + r.width),
            y: y + r.height * 0.8,
            duration: 0.46,
            ease: "power2.inOut",
          },
          at + 0.48,
        )
        .to(selection, { opacity: 0, duration: 0.22 }, at + 1.05);
      if (!small)
        tl.to(
          pointer,
          {
            x: box.width * (0.1 + 0.19 * i),
            y: box.height * (i % 2 ? 0.94 : 0.15),
            duration: 0.58,
            ease: "power2.inOut",
          },
          at + 1.05,
        );
      if (target === "film" || target === "product") {
        const slot = all(".inline-preview")[target === "film" ? 0 : 1];
        if (slot)
          tl.fromTo(
            slot,
            { scale: 0.78 },
            {
              scale: 1,
              duration: 0.48,
              ease: "back.out",
              clearProps: "transform",
            },
            at + 0.35,
          );
      }
    });
    tl.to(
      pointers,
      { y: "+=16", opacity: 0, stagger: 0.065, duration: 0.32 },
      5.35,
    ).set(layer, { opacity: 1 }, 6);
    tl.timeScale(6 / total);
  }
  finish.onclick = end;
  replay.onclick = play;
  finish.hidden = true;
  section.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) end();
  });
  addEventListener("resize", end);
  document.addEventListener("motionchange", end);
  new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= settings.focusLine && !played) {
        played = true;
        if (
          still() ||
          (location.hash && section.getBoundingClientRect().top < 0)
        )
          end();
        else play();
      } else if (!entry.isIntersecting && timeline) end();
    },
    { threshold: [0, settings.focusLine] },
  ).observe(section);
}
