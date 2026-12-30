import { $, all, keyIndex, settings, still, save } from "./common";
import { gsap } from "gsap";
export function gallery() {
  const track = $("#track"),
    cards = all<HTMLAnchorElement>("[data-card]");
  if (!track || !cards.length) return;
  const filters = all("button[data-filter]"),
    arrows = all("[data-move]");
  const display = $("#index");
  const number = (n: number) => String(n).padStart(2, "0");
  let items = cards,
    filter = "all",
    index = 0,
    stride = 1,
    slots = 0,
    loop = false;
  let x = 0,
    y = 0,
    dx = 0,
    drag = false,
    held = false,
    block = false,
    vert = false;
  let buffer: HTMLElement | undefined;
  track.parentElement!.classList.add("interactive");
  function reset() {
    gsap.killTweensOf(track);
    gsap.set(track, { x: 0 });
    buffer?.remove();
    buffer = undefined;
  }
  function draw() {
    reset();
    slots = Number(getComputedStyle(track).getPropertyValue("--visible"));
    loop = items.length > slots;
    if (!loop) index = 0;
    index = (index + items.length) % items.length;
    const order = items.slice(index).concat(items.slice(0, index));
    for (const [i, card] of order.entries()) {
      card.style.order = String(i);
      card.inert = i >= slots;
    }
    stride =
      items[0].getBoundingClientRect().width +
      parseFloat(getComputedStyle(track).columnGap);
    display.textContent = number(index + 1) + " / " + number(items.length);
    arrows.forEach((a) => (a.hidden = !loop));
    save({ gallery: { filter, first: items[index].dataset.card } });
  }
  function apply(name: string, first?: string) {
    filter = name;
    items = cards.filter((a) => name === "all" || a.dataset.kind === name);
    if (!items.length) {
      apply("all");
      return;
    }
    cards.forEach((card) => {
      const n = items.indexOf(card);
      card.hidden = n < 0;
      if (n >= 0) $(".sequence", card).textContent = number(n + 1);
    });
    filters.forEach(
      (btn) => (btn.ariaPressed = String(btn.dataset.filter === filter)),
    );
    index = Math.max(
      0,
      items.findIndex((c) => c.dataset.card === first),
    );
    draw();
  }
  function restore() {
    const saved = history.state?.gallery;
    apply(saved?.filter || "all", saved?.first);
  }
  function shift(n: number, offset = 0) {
    if (!loop) return;
    index += n;
    draw();
    if (!still()) {
      if (n === 1) lead();
      gsap.fromTo(
        track,
        { x: n * stride + offset },
        {
          x: 0,
          duration: settings.swap,
          ease: "power2.out",
          onComplete: () => reset(),
        },
      );
    }
  }
  function lead() {
    if (buffer) return;
    buffer = items[(index + items.length - 1) % items.length].cloneNode(
      true,
    ) as HTMLElement;
    buffer.inert = true;
    buffer.removeAttribute("data-card");
    buffer.removeAttribute("data-open");
    buffer.querySelector("video")?.remove();
    Object.assign(buffer.style, {
      position: "absolute",
      left: -stride + "px",
      top: "0",
      height: "100%",
    });
    track.appendChild(buffer);
  }
  filters.forEach((btn, i) => {
    btn.onclick = () => apply(btn.dataset.filter!);
    btn.onkeydown = (e) => {
      const n = keyIndex(e, i, filters.length);
      if (n != null) {
        filters[n].focus();
        filters[n].click();
      }
    };
  });
  arrows.forEach((btn) => (btn.onclick = () => shift(+btn.dataset.move!)));
  track.onkeydown = (e) => {
    const card = (e.target as Element).closest<HTMLAnchorElement>(
      "[data-card]",
    );
    if (!card) return;
    const current = items.indexOf(card),
      n = keyIndex(e, current, items.length);
    if (n == null) return;
    if (items[n].inert) {
      index = n;
      draw();
    }
    items[n].focus({ preventScroll: true });
  };
  track.onpointerdown = (e) => {
    if (!loop || e.button !== 0) return;
    reset();
    block = vert = drag = false;
    held = true;
    x = e.clientX;
    y = e.clientY;
    dx = 0;
  };
  track.onpointermove = (e) => {
    if (!held || vert) return;
    const d = e.clientX - x,
      h = e.clientY - y;
    if (!drag && Math.abs(h) > Math.abs(d) && Math.abs(h) >= settings.drag) {
      vert = true;
      return;
    }
    if (!drag && Math.abs(d) < settings.drag) return;
    if (!drag) {
      track.setPointerCapture(e.pointerId);
      lead();
    }
    drag = block = true;
    dx = Math.min(stride, Math.max(-stride, d));
    gsap.set(track, { x: dx });
  };
  function release(cancel = false) {
    held = false;
    if (drag) {
      drag = false;
      shift(
        !cancel && Math.abs(dx) > stride * settings.snap ? -Math.sign(dx) : 0,
        dx,
      );
      setTimeout(() => (block = false), settings.galleryPause);
    }
  }
  track.onpointerup = () => release();
  track.onpointercancel = () => release(true);
  track.onpointerleave = () => {
    if (!drag) held = false;
  };
  track.addEventListener(
    "click",
    (e) => {
      if (block) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  let wheel = 0,
    stamp = 0;
  track.addEventListener(
    "wheel",
    (e) => {
      if (!loop || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)))
        return;
      e.preventDefault();
      if (e.timeStamp - stamp > settings.galleryPause) wheel = 0;
      stamp = e.timeStamp;
      if (!Number.isFinite(wheel)) return;
      wheel += e.deltaX || e.deltaY;
      if (Math.abs(wheel) > stride * settings.snap) {
        shift(Math.sign(wheel));
        wheel = Infinity;
      }
    },
    { passive: false },
  );
  restore();
  new ResizeObserver(draw).observe(track);
  addEventListener("popstate", restore);
}
