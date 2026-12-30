import {
  $,
  all,
  root,
  compact,
  reduced,
  still,
  save,
  settings,
  focusAt,
  keyIndex,
  cache,
} from "./common";
import { grid } from "./tokens.json";
import { portrait } from "./halftone";
import { gallery } from "./gallery";
import { studio } from "./studio";
import { media } from "./media";

// Mount images only as their card approaches the viewport. The templates
// keep dimensions stable and the noscript copies cover script-free visits.
const artwork = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        mount(target);
        artwork.unobserve(target);
      }
  },
  { rootMargin: "35% 0px" },
);
function mount(target: Element) {
  const source = target.querySelector<HTMLTemplateElement>(
    "template[data-artwork]",
  );
  if (source) source.replaceWith(source.content);
}
all("template[data-artwork]").forEach((t) => artwork.observe(t.parentElement!));
document.addEventListener(
  "click",
  (e) => {
    const card = (e.target as HTMLElement).closest("[data-card]");
    if (card) mount(card);
  },
  true,
);
const style = $("#style-toggle"),
  menu = $<HTMLDialogElement>("#menu"),
  openMenu = $("#menu-open");
const page = document.body.dataset.page || "home";
const language = $<HTMLAnchorElement>("#language");
function refresh() {
  style.setAttribute(
    "aria-label",
    root.dataset.theme === "dark" ? style.dataset.light! : style.dataset.dark!,
  );
}
style.onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
  refresh();
};
refresh();
openMenu.onclick = () => {
  menu.showModal();
  openMenu.ariaExpanded = "true";
};
menu.onclose = () => (openMenu.ariaExpanded = "false");
menu.onclick = (e) => {
  if (e.target === menu || (e.target as Element).closest("a,button"))
    menu.close();
};
compact.addEventListener("change", () => menu.close());

let message = 0;
all("[data-copy],[data-share]").forEach((btn) => {
  btn.onclick = async () => {
    const f = $("#feedback");
    clearTimeout(message);
    const url = new URL(location.href);
    url.search = "?lang=" + document.body.dataset.lang;
    const value = btn.dataset.copy || url.href;
    try {
      await navigator.clipboard.writeText(value);
      f.textContent = f.dataset.ok!;
      message = window.setTimeout(() => (f.hidden = true), settings.copy);
    } catch {
      f.textContent = f.dataset.fail!;
      const field = document.createElement("input");
      field.readOnly = true;
      field.value = value;
      field.className = "block w-full";
      f.append(field);
      f.hidden = false;
      field.select();
      field.onblur = () => (f.hidden = true);
    }
    f.hidden = false;
  };
});
const aliases: Record<string, string> = {
  outcomes: "results",
  collaboration: "results",
  method: "agents",
  "case-01": "projects",
  "case-02": "projects",
};
function jump(id: string, instant = false) {
  const dest = document.getElementById(aliases[id] || id) || $("#top");
  if (!dest) return;
  dest.scrollIntoView({ behavior: instant || still() ? "instant" : "auto" });
  focusAt(
    dest.matches("h1,h2")
      ? dest
      : dest.querySelector<HTMLElement>("h1,h2") || dest,
  );
}
const sections = all("main section[id],footer[id]");
const mast = $("#mast"),
  progress = $("#progress"),
  links = all("[data-nav]");
function current() {
  return sections
    .filter(
      (s) => s.getBoundingClientRect().top <= innerHeight * settings.focusLine,
    )
    .at(-1);
}
function scroll() {
  const bottom = root.scrollHeight - innerHeight;
  mast.classList.toggle("scrolled", scrollY > mast.offsetHeight);
  progress.style.transform =
    "scaleX(" + Math.min(1, scrollY / Math.max(1, bottom)) + ")";
  const id = current()?.id || "";
  const active =
    scrollY >= bottom - 2
      ? "about"
      : (
          {
            brand: "work",
            luna: "agents",
            lab: "products",
            contact: "about",
          } as Record<string, string>
        )[id] || id;
  for (const a of links)
    if (a.dataset.nav === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
}
addEventListener("scroll", scroll, { passive: true });
addEventListener("resize", scroll);
scroll();

const restoreLang = cache("translate");
if (
  restoreLang?.page === page &&
  restoreLang.lang === document.body.dataset.lang
) {
  save(restoreLang.state);
  cache("translate", null);
}
const from = cache("source");
if (
  page === "home" &&
  from &&
  new URLSearchParams(location.search).has("resume")
) {
  save(from.state);
  const url = new URL(location.href);
  url.searchParams.delete("resume");
  history.replaceState(history.state, "", url);
}
function remember(el?: HTMLElement) {
  save({
    width: innerWidth,
    y: scrollY,
    section: current()?.id,
    trigger: el
      ? all<HTMLAnchorElement>("main a").indexOf(el as HTMLAnchorElement)
      : -1,
    expanded: all<HTMLDetailsElement>("details").map((d) => d.open),
  });
}
function restore() {
  const s = history.state;
  if (s?.expanded)
    all<HTMLDetailsElement>("details").forEach(
      (d, i) => (d.open = s.expanded[i]),
    );
  if (s?.y != null) {
    const trigger = all("main a")[s.trigger];
    if (innerWidth === s.width) scrollTo({ top: s.y, behavior: "instant" });
    else if (trigger)
      trigger.scrollIntoView({ block: "center", behavior: "instant" });
    else if (s.section) jump(s.section, true);
    if (trigger) focusAt(trigger);
  } else if (location.hash) jump(location.hash.slice(1), true);
}
language.onclick = (e) => {
  e.preventDefault();
  remember();
  const lang = document.body.dataset.lang === "zh" ? "en" : "zh";
  cache("translate", { state: history.state, page, lang });
  const url = new URL(language.href);
  url.hash = location.hash;
  location.replace(url);
};
all<HTMLAnchorElement>("[data-return]").forEach((a) => {
  if (
    from &&
    document.referrer &&
    new URL(document.referrer).origin === location.origin
  ) {
    const url = new URL(a.href);
    url.searchParams.set("resume", "1");
    url.hash = from.hash;
    a.href = url.href;
  }
});
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const el = (e.target as HTMLElement).closest<HTMLAnchorElement>("a");
  if (!el) return;
  const href = el.getAttribute("href") || "";
  if (href.startsWith("#")) {
    e.preventDefault();
    remember();
    if (location.hash !== href)
      history.pushState(
        { ...history.state, y: null, section: null, trigger: -1 },
        "",
        href,
      );
    jump(href.slice(1));
  } else if (el.matches("[data-case],[data-card]:not([data-open])")) {
    remember(el);
    if (page === "home")
      cache("source", {
        state: history.state,
        hash: location.hash || "#" + (current()?.id || "top"),
      });
  }
});
addEventListener("popstate", () => {
  if (!$<HTMLDialogElement>("#viewer").open) requestAnimationFrame(restore);
});
if (aliases[location.hash.slice(1)])
  history.replaceState(
    history.state,
    "",
    "#" + aliases[location.hash.slice(1)],
  );

for (const host of all("[data-steps]")) {
  const buttons = all("[data-select]", host),
    panels = all("[data-panel]", host);
  const name = host.dataset.steps!;
  let choice =
    history.state?.[name] ??
    (name === "versions" && compact.matches && panels.length > 1 ? 1 : 0);
  function choose(i: number | string, user = false) {
    choice = i;
    panels.forEach((p, j) => (p.hidden = i !== "all" && j !== i));
    buttons.forEach(
      (b) => (b.ariaPressed = String(b.dataset.select === String(i))),
    );
    const prev = $('[data-delta="-1"]', host),
      next = $('[data-delta="1"]', host);
    const last = i === panels.length - 1;
    if (prev) prev.hidden = i === 0 || i === "all";
    if (next) next.hidden = last || i === "all";
    const reset = $("[data-reset]", host);
    if (reset) reset.hidden = !last && i !== "all";
    const count = $("[data-count]", host);
    if (count) count.textContent = Number(i) + 1 + " / " + panels.length;
    if (user) save({ [name]: choice });
  }
  buttons.forEach((b, i) => {
    b.onclick = () => choose(b.dataset.select === "all" ? "all" : i, true);
    b.onkeydown = (e) => {
      const n = keyIndex(e, i, buttons.length);
      if (n != null) {
        buttons[n].focus();
        buttons[n].click();
      }
    };
  });
  all("[data-delta],[data-reset]", host).forEach(
    (b) =>
      (b.onclick = () => {
        choose(
          b.dataset.delta ? Number(choice) + Number(b.dataset.delta) : 0,
          true,
        );
        if (b.hidden) focusAt(buttons[Number(choice)]);
      }),
  );
  if (name === "versions")
    compact.addEventListener("change", () => {
      if (history.state?.versions == null)
        choose(compact.matches && panels.length > 1 ? 1 : 0);
    });
  choose(choice);
  addEventListener("popstate", () => choose(history.state?.[name] ?? choice));
}
if ($("#portrait")) {
  if ($<HTMLCanvasElement>("#portrait").getContext("2d")) portrait();
  else $("#portrait-tools").hidden = true;
}
studio();
gallery();
media();
reduced.addEventListener("change", () =>
  document.dispatchEvent(new Event("motionchange")),
);
const pinned = $("[data-sticky]");
if (pinned) {
  const figures = all("figure", pinned),
    blocks = all(".reading");
  const pin = matchMedia(
    "(min-width:" + grid.wide + "px) and (min-height:" + grid.pinHeight + "px)",
  );
  const relocate = () =>
    figures.forEach((f, i) => {
      if (pin.matches) {
        pinned.append(f);
        f.hidden = i !== 0;
      } else {
        blocks[i]?.prepend(f);
        f.hidden = false;
      }
    });
  const swap = () => {
    if (!pin.matches) return;
    const index =
      blocks.filter(
        (b) => b.getBoundingClientRect().top < innerHeight * settings.pinLine,
      ).length - 1;
    figures.forEach(
      (f, i) =>
        (f.hidden = i !== Math.max(0, Math.min(index, figures.length - 1))),
    );
  };
  relocate();
  pin.onchange = () => {
    relocate();
    swap();
  };
  addEventListener("scroll", swap, { passive: true });
  swap();
}
addEventListener("pageshow", () => requestAnimationFrame(restore));
if (
  new URLSearchParams(location.search).get("grid") === "1" &&
  !$("#layout-guide")
) {
  const guide = document.createElement("div");
  guide.id = "layout-guide";
  guide.className = "fixed inset-0 z-40 frame pointer-events-none";
  for (let i = 0; i < grid.pc; i++) {
    const track = document.createElement("div");
    track.className =
      "bg-accent/10 border-x border-accent/25 " +
      (i >= grid.mobile ? "hidden pc:block" : "");
    guide.append(track);
  }
  document.body.append(guide);
}
