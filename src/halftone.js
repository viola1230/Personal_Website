import { gsap } from "gsap";
import screenData from "./screen.json";
import {
  grid,
  portrait as settings,
  palette,
  dark as night,
  light as day,
  theme as type,
} from "./tokens.json";

// Packed print densities only. The original photograph is not distributed.
function mountPortrait(canvas, packed, notify) {
  const dust = document.createElement("canvas");
  dust.width = dust.height = settings.grain;
  const noise = dust.getContext("2d"),
    data = noise.createImageData(settings.grain, settings.grain);
  for (let k = 0; k < data.data.length; k += 4) {
    data.data.fill(Math.random() * 255, k, k + 3);
    data.data[k + 3] = 190;
  }
  noise.putImageData(data, 0, 0);
  const grain = canvas.parentElement.querySelector("[data-grain]");
  grain.style.backgroundImage = "url(" + dust.toDataURL() + ")";
  grain.style.opacity = settings.opacity;
  const print = canvas.parentElement.querySelector("[data-print]");
  print.style.backgroundImage = `radial-gradient(circle,${palette.print} ${settings.dotSize}px,transparent 1px)`;
  print.style.backgroundSize = `${settings.dotStep}px ${settings.dotStep}px`;
  const texture = gsap.to(grain, {
    backgroundPosition: settings.grain + "px " + settings.grain + "px",
    duration: settings.drift,
    repeat: -1,
    ease: "steps(3)",
    paused: true,
  });
  let screen = atob(packed),
    ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const plate = document.createElement("canvas"),
    ink = plate.getContext("2d");
  let width, height, scale, step, dark, points, title, base, accent;
  const limited = () => reduced.matches || root.hasAttribute("data-still");
  let paused = limited(),
    visible = false,
    start = 0,
    last = 0;
  let x = -999,
    y = -999,
    down = 0,
    phase = 0,
    radius = 0,
    demo = 0;
  function compose() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    scale = Math.min(
      2,
      Math.max(1.5, devicePixelRatio),
      settings.maxResolution / width,
    );
    dark = root.dataset.theme !== "light";
    const colors = dark ? night : day;
    base = colors.portrait;
    accent = colors["portrait-type"];
    canvas.width = plate.width = width * scale;
    canvas.height = plate.height = height * scale;
    for (const g of [ink, ctx]) g.setTransform(scale, 0, 0, scale, 0, 0);
    const mobile = width < grid.desktop;
    const [ratio, cap, center, offset, fontSize] = mobile
      ? width >= grid.dual
        ? settings.tablet
        : settings.mobile
      : settings.desktop;
    const size = Math.min(width * ratio, height * cap);
    step = size / settings.printCols;
    const left = width * center - size * 0.49,
      top = mobile
        ? Math.max(
            canvas
              .closest("section")
              .querySelector("#byline")
              .getBoundingClientRect().bottom -
              canvas.getBoundingClientRect().top,
            height * offset,
          )
        : height * offset;
    points = [];
    let seed = 42;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const reverse = new Path2D(),
      dots = new Path2D();
    ink.fillStyle = colors["portrait-fill"];
    for (let k = 0; k < settings.printRows * settings.printCols; k++) {
      const v = screen.charCodeAt(k >> 1),
        darkness = (k % 2 ? v & 15 : v >> 4) / 15;
      if (!darkness) continue;
      const row = Math.floor(k / settings.printCols),
        col = (k % settings.printCols) + (row % 2) * 0.5;
      const u = col / settings.printCols,
        a = left + col * step,
        b = top + row * step;
      if (b > height + step || random() > u * 5) continue;
      const shade = dark ? 1 - (1 - darkness) * Math.min(1, u * 5) : darkness;
      if (shade > 0.55)
        reverse.rect(a - step * 0.6, b - step * 0.6, step * 1.2, step * 1.2);
      const r = step * (0.1 + 0.55 * shade + 0.06 * (random() - 0.5));
      ink.fillRect(a - step * 0.52, b - step * 0.52, step * 1.04, step * 1.04);
      dots.moveTo(a + r, b);
      dots.arc(a, b, r, 0, Math.PI * 2);
      if (random() < 0.16 + 0.63 * (1 - shade)) {
        points.push({
          a,
          b,
          dx: (random() - 0.55) * size * 1.9,
          dy: (random() - 0.57) * size * 1.25,
          z: random(),
          shade,
        });
      }
    }
    ink.fillStyle = colors["portrait-dot"];
    ink.fill(dots);
    const fadeEnd = Math.min(height, top + 1.5 * size);
    if (mobile || fadeEnd < height) {
      const fade = ink.createLinearGradient(
        0,
        fadeEnd - size * 0.23,
        0,
        fadeEnd,
      );
      fade.addColorStop(0, base + "00");
      fade.addColorStop(1, base);
      ink.fillStyle = fade;
      ink.fillRect(0, fadeEnd - size * 0.23, width, size * 0.24);
    }
    const head = canvas.closest("section").querySelector(".frame");
    const inset =
      (width - head.clientWidth) / 2 +
      parseFloat(getComputedStyle(head).paddingRight);
    const words = canvas.dataset.name.toUpperCase().trim().split(/\s+/);
    const lines =
      words.length > 1 ? [words.slice(0, -1).join(" "), words.at(-1)] : words;
    const family = type["font-sans"];
    let font = Math.min(width * fontSize, height * settings.titleCeiling);
    ink.font = settings.fontWeight + " " + font + "px " + family;
    const maxLine = Math.max(
      ...lines.map((word) => ink.measureText(word).width),
    );
    font *= Math.min(
      1,
      ((width - 2 * inset) * (mobile ? 1 : 0.58)) / Math.max(1, maxLine),
    );
    const baseline =
      height -
      Math.max(
        height * settings.titleInset,
        mobile
          ? height -
              document.querySelector("#portrait-tools").getBoundingClientRect()
                .top +
              canvas.getBoundingClientRect().top +
              settings.bottomGap
          : 0,
      );
    title = (g, color) => {
      g.font = settings.fontWeight + " " + font + "px " + family;
      g.letterSpacing = font * settings.tracking + "px";
      g.fillStyle = g.strokeStyle = color;
      g.lineWidth = font * settings.stroke;
      g.lineJoin = "round";
      const tx =
        width -
        inset -
        Math.max(...lines.map((word) => g.measureText(word).width));
      for (const [i, word] of lines.entries()) {
        const h =
          baseline - (lines.length - 1 - i) * font * settings.lineHeight;
        g.strokeText(word, tx, h);
        g.fillText(word, tx, h);
      }
    };
    title(ink, accent);
    ink.save();
    ink.clip(reverse);
    title(ink, palette.reverse);
    ink.restore();
    draw(0);
    canvas.dataset.ready = "true";
    canvas.nextElementSibling.hidden = true;
  }
  function draw(now) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1 - phase;
    ctx.drawImage(plate, 0, 0, width, height);
    ctx.globalAlpha = 1;
    if (radius > 1) {
      const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
      halo.addColorStop(0, base + "b3");
      halo.addColorStop(0.54, base + "88");
      halo.addColorStop(1, base + "00");
      ctx.fillStyle = halo;
      ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }
    if (radius > 1 || phase > 0) {
      ctx.fillStyle = accent;
      for (const p of points) {
        const dx = p.a - x,
          dy = p.b - y;
        const near =
          radius > 1
            ? Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius))
            : 0;
        if (!near && !phase) continue;
        const drift = phase * (1.25 - p.z * 0.5);
        const wave = Math.sin(now * 0.002 + p.z * 24);
        const a =
          p.a +
          p.dx * drift +
          wave * phase * 14 +
          near * (dx * 1.7 + wave * 12);
        const b = p.b + p.dy * drift + near * (dy * 1.7 + wave * 9);
        const r = step * (0.22 + p.z * 0.65);
        ctx.globalAlpha = (1 - 0.68 * p.shade) * Math.max(phase, near);
        ctx.fillRect(a, b, r, r);
      }
      ctx.globalAlpha = 1;
      ctx.globalAlpha = phase;
      title(ctx, accent);
      ctx.globalAlpha = 1;
    }
  }
  function release() {
    down = 0;
    x = y = -999;
    radius = 0;
  }
  function stopDemo() {
    if (demo && limited()) {
      paused = true;
      texture.pause();
      phase = 0;
    }
    demo = 0;
    release();
    notify(paused, false);
  }
  function tick(now) {
    if (paused || !visible || document.hidden) return;
    const dt = Math.min(settings.frameCap, now - last);
    last = now;
    if (demo) {
      const e = now - demo;
      const [hover, press, done] = settings.showcase;
      if (e < hover) {
        x = width * (0.59 - (0.25 * e) / hover);
        y = height * (0.45 + 0.12 * Math.sin(e * 0.003));
      } else if (e < press) {
        if (!down) down = now;
      } else if (e < done) release();
      else {
        stopDemo();
        if (limited()) {
          pause(true);
          return;
        }
      }
    }
    const old = phase,
      prior = radius;
    phase = clamp(
      phase +
        dt *
          (down && now - down > settings.pressDelay
            ? 1 / settings.scatter
            : -1 / settings.return),
    );
    radius +=
      ((x >= 0 ? Math.min(width * 0.17, height * 0.135) : 0) - radius) *
      (1 - Math.exp(-dt / settings.radiusTime));
    if (old || phase || prior || radius || start) {
      draw(now);
      start = 0;
    }
    if (!demo && !down && !phase && radius < 0.1) gsap.ticker.remove(frame);
  }
  function frame() {
    tick(performance.now());
  }
  function run() {
    gsap.ticker.remove(frame);
    const play = !paused && visible && !document.hidden;
    texture.paused(!play || limited());
    if (play) {
      start = 1;
      gsap.ticker.add(frame);
    }
  }
  function move(e) {
    if (paused || demo) return;
    if (e.pointerType === "touch" && e.type === "pointermove") {
      if (
        touch &&
        Math.hypot(e.clientX - touch.clientX, e.clientY - touch.clientY) >
          settings.touchTolerance
      )
        end();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    x = e.clientX - rect.left;
    y = e.clientY - rect.top;
    run();
  }
  function reset() {
    stopDemo();
    phase = 0;
    run();
  }
  function pause(flag) {
    paused = flag;
    canvas.parentElement.classList.toggle("still", paused);
    reset();
    draw(0);
  }
  let touch, timer;
  function end() {
    clearTimeout(timer);
    touch = null;
    if (!demo) {
      release();
      run();
    }
  }
  const events = {
    pointermove: move,
    pointerdown(e) {
      if (e.button !== 0 || paused) return;
      if (demo) stopDemo();
      canvas.setPointerCapture(e.pointerId);
      const activate = () => {
        move(e);
        down = performance.now() - settings.pressDelay;
        run();
      };
      if (e.pointerType === "touch") {
        touch = e;
        timer = setTimeout(activate, settings.pressDelay);
      } else activate();
    },
    pointercancel: end,
    pointerup: end,
    pointerleave: end,
    lostpointercapture: end,
    contextmenu: (e) => e.preventDefault(),
  };
  for (const [key, fn] of Object.entries(events))
    canvas.addEventListener(key, fn);
  const resize = new ResizeObserver(compose),
    theme = new MutationObserver(compose);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) reset();
    else run();
  });
  const change = () => pause(limited());
  document.addEventListener("motionchange", change);
  resize.observe(canvas);
  theme.observe(root, {
    attributes: true,
    attributeFilter: ["data-theme", "lang"],
  });
  view.observe(canvas);
  reduced.addEventListener("change", change);
  document.addEventListener("visibilitychange", reset);
  compose();
  pause(paused);
  const image = document.querySelector("[data-plate]");
  if (image)
    image
      .decode()
      .then(() => {
        const surface = document.createElement("canvas");
        surface.width = settings.printCols;
        surface.height = settings.printRows;
        const g = surface.getContext("2d");
        const zoom = Math.max(
          surface.width / image.naturalWidth,
          surface.height / image.naturalHeight,
        );
        const iw = image.naturalWidth * zoom,
          ih = image.naturalHeight * zoom;
        g.drawImage(
          image,
          (surface.width - iw) / 2,
          (surface.height - ih) / 2,
          iw,
          ih,
        );
        const pixels = g.getImageData(0, 0, surface.width, surface.height).data;
        const values = new Uint8Array((surface.width * surface.height) / 2);
        for (let i = 0; i < pixels.length; i += 4) {
          const value =
            15 -
            Math.round(
              (pixels[i] * 0.2126 +
                pixels[i + 1] * 0.7152 +
                pixels[i + 2] * 0.0722) /
                17,
            );
          values[i >> 3] |= value << (i & 4 ? 0 : 4);
        }
        screen = String.fromCharCode(...values);
        compose();
      })
      .catch(() => {});
  return {
    pause: () => pause(!paused),
    demo() {
      if (demo) {
        reset();
        return;
      }
      pause(false);
      demo = performance.now();
      notify(false, true);
      run();
    },
    dispose() {
      resize.disconnect();
      theme.disconnect();
      view.disconnect();
      gsap.ticker.remove(frame);
      texture.kill();
      reduced.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", reset);
      for (const [key, fn] of Object.entries(events))
        canvas.removeEventListener(key, fn);
    },
  };
}

export function portrait() {
  const canvas = document.getElementById("portrait");
  const toggle = document.getElementById("wave-toggle"),
    demo = document.getElementById("demo");
  const engine = mountPortrait(canvas, screenData, (paused, playing) => {
    toggle.ariaPressed = String(paused);
    demo.ariaPressed = String(playing);
    document.querySelector("[data-hint]").hidden = paused;
    toggle.hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  toggle.onclick = rootToggle;
  function rootToggle() {
    const root = document.documentElement;
    root.toggleAttribute("data-still", toggle.ariaPressed !== "true");
    try {
      localStorage.motion = root.hasAttribute("data-still") ? "off" : "on";
    } catch {}
    document.dispatchEvent(new Event("motionchange"));
  }
  demo.onclick = engine.demo;
  if (
    !location.hash &&
    !document.documentElement.hasAttribute("data-still") &&
    performance.getEntriesByType("navigation")[0]?.type === "navigate" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const reveal = gsap.fromTo(
      canvas,
      { clipPath: "inset(43% 0)" },
      {
        clipPath: "inset(0% 0)",
        duration: settings.unfold,
        ease: "power3.inOut",
        clearProps: "clipPath",
      },
    );
    toggle.addEventListener("click", () => reveal.progress(1), { once: true });
  }
}
