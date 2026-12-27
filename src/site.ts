import { portrait } from "./halftone";
import { gsap } from "gsap";
import { wave } from "./wave";
import { studio } from "./studio";
import { motion, grid } from "./tokens.json";

const root = document.documentElement;
const byId = (id: string) => document.getElementById(id)!;
const all = (query: string) => [...document.querySelectorAll<HTMLElement>(query)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function preference(id: string, value?: string) {
  try {
    if (value) localStorage.setItem(id, value);
    return localStorage.getItem(id);
  } catch {
    return null;
  }
}
const homeTitle = document.title;
const meta = document.querySelector<HTMLMetaElement>("meta[name=description]")!;
const description = meta.content;
function translate(english: boolean) {
  root.lang = english ? "en" : "zh-CN";
  document.title = english ? document.body.dataset.title! : homeTitle;
  meta.content = english ? meta.dataset.english! : description;
  for (const attribute of ["", "aria-label", "placeholder", "alt"]) {
    const suffix = attribute ? "-" + attribute : "";
    for (const el of all("[data-en" + suffix + "]")) {
      if (!el.hasAttribute("data-zh" + suffix))
        el.setAttribute("data-zh" + suffix, attribute ? el.getAttribute(attribute)! : el.textContent!);
      const value = el.getAttribute("data-" + (english ? "en" : "zh") + suffix)!;
      if (attribute) el.setAttribute(attribute, value);
      else el.textContent = value;
    }
  }
  for (const button of all("[data-play-zh]")) {
    const update = () =>
      button.setAttribute(
        "aria-label",
        button.getAttribute(
          button.ariaPressed === "true"
            ? root.lang === "en"
              ? "data-play-en"
              : "data-play-zh"
            : root.lang === "en"
              ? "data-en-aria-label"
              : "data-zh-aria-label",
        )!,
      );
    if (!button.dataset.observed) {
      new MutationObserver(update).observe(button, { attributes: true, attributeFilter: ["aria-pressed"] });
      button.dataset.observed = "true";
    }
    update();
  }
  scrollState();
}
function preferences() {
  const toggle = byId("style-toggle"),
    menu = byId("styles");
  function expand(open: boolean) {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    for (const button of all("[data-mode]"))
      button.ariaPressed = String(button.dataset.mode === root.dataset.theme);
  }
  toggle.onclick = () => expand(menu.hidden);
  for (const button of all("[data-mode]"))
    button.onclick = () => {
      root.dataset.theme = button.dataset.mode;
      preference("theme", button.dataset.mode);
      expand(false);
      toggle.focus({ preventScroll: true });
    };
  for (const event of ["pointerdown", "focusin"])
    document.addEventListener(event, (e) => {
      if (!byId("style-choice").contains(e.target as Node)) expand(false);
    });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      expand(false);
      toggle.focus();
    }
  });
  byId("language").onclick = () => {
    const english = root.lang !== "en";
    preference("lang", english ? "en" : "zh");
    translate(english);
  };
  translate(preference("lang") === "en");
  const time = document.querySelector("time")!;
  const clock = new Intl.DateTimeFormat("en-GB", { timeZone: time.dataset.zone, timeStyle: "medium" });
  const tick = () => (time.textContent = clock.format(Date.now()));
  tick();
  setInterval(tick, 1000);
}
const sections = all("main>section,footer");
const items = all("#work article");
const links = all(".case-link");
const num = (n: number) => String(n).padStart(2, "0");
sections.forEach((section, i) => {
  const target = section.querySelector("[data-number]");
  if (target) target.textContent = num(i);
});
function scrollState() {
  const y = scrollY;
  const header = byId("mast").getBoundingClientRect().bottom;
  const boundary = Math.max(header, innerHeight * motion.scrollThreshold);
  const work = byId("work").getBoundingClientRect();
  const chapter = Math.max(
    0,
    sections.filter((el) => el.getBoundingClientRect().top <= boundary).length - 1,
  );
  const compact = innerWidth < grid.wide;
  const active =
    items.length &&
    work.top <= boundary &&
    work.bottom > (compact ? boundary : header + byId("stack").offsetHeight)
      ? Math.max(0, items.filter((el) => el.getBoundingClientRect().top <= boundary).length - 1)
      : -1;
  byId("progress").style.transform =
    "scaleX(" + Math.max(0, Math.min(1, y / Math.max(1, root.scrollHeight - innerHeight))) + ")";
  root.classList.toggle("at-end", byId("contact").getBoundingClientRect().top <= header);
  byId("count").textContent = num(chapter) + " / " + num(sections.length - 1);
  byId("current").textContent = sections[chapter].getAttribute("aria-label");
  byId("chapter").style.display = compact && y > motion.travel ? "flex" : "none";
  byId("count").hidden = byId("current").hidden = active >= 0;
  const stack = byId("stack");
  stack.style.display = active < 0 ? "none" : "flex";
  stack.style.transform = compact ? "" : `translateY(${Math.min(0, work.bottom - innerHeight)}px)`;
  links.forEach((el, i) => {
    if (i === active) el.setAttribute("aria-current", "location");
    else el.removeAttribute("aria-current");
  });
}
function cursor() {
  const dot = byId("pointer");
  const pointer = matchMedia("(pointer:fine) and (hover:hover)");
  const hide = () => {
    root.classList.remove("custom-cursor");
    dot.style.display = "none";
  };
  const x = gsap.quickTo(dot, "x", { duration: motion.cursor, ease: motion.ease }),
    y = gsap.quickTo(dot, "y", { duration: motion.cursor, ease: motion.ease });
  document.addEventListener("pointermove", (event) => {
    if (
      !pointer.matches ||
      navigator.maxTouchPoints ||
      event.pointerType !== "mouse" ||
      reduced.matches ||
      (event.target as Element).closest("button,a,textarea,input,label")
    )
      return hide();
    dot.style.display = "block";
    root.classList.add("custom-cursor");
    x(event.clientX);
    y(event.clientY);
  });
  root.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  reduced.addEventListener("change", hide);
}
function contact() {
  const form = document.querySelector<HTMLFormElement>("[data-recipient]")!;
  if (!form.dataset.recipient) return;
  form.onsubmit = (e) => {
    e.preventDefault();
    const fields = new FormData(form);
    const body = ["sender", "contact", "message"].map((key) => fields.get(key)).join("\n\n");
    const subject = root.lang === "en" ? form.dataset.subjectEn : form.dataset.subjectZh;
    location.href =
      "mailto:" +
      form.dataset.recipient +
      "?subject=" +
      encodeURIComponent(subject!) +
      "&body=" +
      encodeURIComponent(body);
  };
  form.querySelector("button")!.disabled = false;
}
function entrance() {
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    if (scrollY === 0)
      gsap.from("#mast nav,[data-opening]", {
        y: motion.travel,
        opacity: 0,
        stagger: motion.stagger,
        duration: motion.intro,
        ease: motion.ease,
        clearProps: "transform,opacity",
      });
    const observe = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observe.unobserve(target);
        if (!reduced.matches)
          gsap.from(target, {
            opacity: 0,
            y: motion.travel,
            duration: motion.reveal,
            ease: motion.ease,
            clearProps: "transform,opacity",
          });
      }
    });
    all("[data-reveal]").forEach((el) => observe.observe(el));
    return () => observe.disconnect();
  });
}
preferences();
contact();
cursor();
entrance();
studio(reduced);
if (byId("portrait")) portrait();
else wave(reduced);
new ResizeObserver(scrollState).observe(document.body);
addEventListener("scroll", scrollState, { passive: true });
addEventListener("resize", scrollState);

// Opt-in ruler shares the exact container, breakpoint and gap utilities of the content.
if (new URLSearchParams(location.search).get("grid") === "1") {
  const guide = document.createElement("div");
  guide.id = "layout-guide";
  guide.setAttribute("aria-hidden", "true");
  guide.className = "fixed inset-0 z-50 frame pointer-events-none";
  for (let i = 0; i < grid.pc; i++) {
    const track = document.createElement("div");
    track.className =
      "bg-accent/10 border-x border-accent/25 " + (i >= grid.mobile ? "hidden pc:block" : "");
    guide.append(track);
  }
  document.body.append(guide);
}
