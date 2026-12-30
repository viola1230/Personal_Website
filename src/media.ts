import { $, all, compact, focusAt, settings, still } from "./common";

export function media() {
  const dialog = $<HTMLDialogElement>("#viewer");
  if (!dialog?.showModal) return;
  const screen = $("#screen"),
    zoom = $("#zoom"),
    busy = $("#waiting"),
    failed = $("#failed"),
    choices = $("#choices");
  const previews = all<HTMLAnchorElement>("[data-preview]");
  const scores = new Map<HTMLElement, number>();
  let media: HTMLVideoElement | null = null,
    clip: HTMLVideoElement | null = null,
    trigger: HTMLAnchorElement | null = null;
  let token = 0,
    loading = 0,
    timeout = 0;
  function stop(video: HTMLVideoElement | null) {
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
  }
  function sync() {
    const offline = (
      navigator as Navigator & { connection?: { saveData: boolean } }
    ).connection?.saveData;
    const blocked =
      still() || offline || document.hidden || dialog.open || clip;
    const priority = (a: HTMLElement) =>
      a === document.activeElement
        ? 3
        : a.matches(":hover")
          ? 2
          : scores.get(a) || 0;
    const winners = blocked
      ? []
      : previews
          .filter((a) => {
            if (a.closest("[inert],[hidden]")) return false;
            const visible = scores.get(a) || 0;
            if (a.hasAttribute("data-card"))
              return visible > 0 && priority(a) > 1;
            return visible >= ($("video", a) ? settings.stop : settings.start);
          })
          .sort((a, b) => priority(b) - priority(a))
          .slice(0, compact.matches ? 1 : settings.slots);
    previews.forEach((a) => {
      if (!winners.includes(a)) stop($<HTMLVideoElement>("video", a));
    });
    for (const a of winners)
      if (!$("video", a)) {
        const v = document.createElement("video");
        v.muted = v.loop = v.playsInline = true;
        v.ariaHidden = "true";
        v.className = "absolute inset-0 size-full object-cover";
        v.src = a.dataset.preview!;
        a.prepend(v);
        v.play().catch(() => v.remove());
      }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) =>
        scores.set(e.target as HTMLElement, e.intersectionRatio),
      );
      sync();
    },
    { threshold: [0, settings.stop, settings.start, 1] },
  );
  previews.forEach((a) => {
    observer.observe(a);
    for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
      a.addEventListener(event, () => requestAnimationFrame(sync));
  });
  compact.addEventListener("change", sync);
  document.addEventListener("motionchange", sync);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      media?.pause();
      stopClip();
    }
    sync();
  });
  function clear() {
    token++;
    clearTimeout(loading);
    clearTimeout(timeout);
    busy.hidden = failed.hidden = true;
    stop(media);
    media = null;
    screen.replaceChildren();
    choices.replaceChildren();
    screen.classList.remove("zoomed");
  }
  function show(
    a: HTMLAnchorElement,
    at = Number(a.dataset.start || 0),
    play = true,
  ) {
    clear();
    const n = token,
      d = a.dataset;
    const film = d.film !== undefined;
    $("#viewer-title").textContent = d.label!;
    $("#info").textContent = d.info!;
    const post = $<HTMLAnchorElement>("#post");
    post.hidden = !d.source;
    if (d.source) post.href = d.source;
    else post.removeAttribute("href");
    zoom.hidden = film;
    const ready = () => {
      if (n !== token) return;
      clearTimeout(loading);
      clearTimeout(timeout);
      busy.hidden = true;
    };
    const fail = () => {
      if (n !== token) return;
      ready();
      token++;
      stop(media);
      media = null;
      if (d.cover) {
        const img = new Image();
        img.alt = d.label!;
        img.src = d.cover;
        screen.replaceChildren(img);
      }
      failed.hidden = false;
    };
    $("#failed button").onclick = () => show(a, at);
    loading = window.setTimeout(() => (busy.hidden = false), settings.busy);
    timeout = window.setTimeout(fail, settings.timeout);
    if (!film) {
      const svg = $<HTMLElement>("svg", a);
      if (svg) {
        screen.append(svg.cloneNode(true));
        ready();
        return;
      }
      const img = new Image();
      img.alt = d.label!;
      img.onload = ready;
      img.onerror = fail;
      img.src = a.href;
      screen.append(img);
      return;
    }
    const v = (media = document.createElement("video"));
    v.controls = v.playsInline = true;
    v.poster = d.cover!;
    v.muted = d.audio === "0";
    v.onerror = fail;
    v.oncanplay = ready;
    v.onloadedmetadata = () => {
      if (n === token && at) v.currentTime = at;
    };
    // Hosts without range support sometimes acknowledge a seek at zero.
    v.onplaying = () => {
      if (n === token && at && v.currentTime < at - 0.5 && !v.seeking)
        v.currentTime = at;
    };
    v.src = a.href;
    screen.append(v);
    if (play)
      v.play().catch(() => {
        /* The native play control remains available. */
      });
    const host = a.closest<HTMLElement>("[data-version]");
    if (!host) return;
    const versions = host.parentElement!;
    const points = (panel: HTMLElement) =>
      all<HTMLAnchorElement>("[data-start]", panel);
    const active = () =>
      points(host).filter(
        (p) => Number(p.dataset.start) <= v.currentTime + 0.01,
      ).length - 1;
    const buttons = points(host).map((p) => {
      const btn = document.createElement("button");
      btn.className = "pill";
      btn.textContent = p.textContent;
      btn.onclick = () => {
        v.currentTime = Number(p.dataset.start);
        v.play().catch(() => {});
      };
      choices.append(btn);
      return btn;
    });
    v.ontimeupdate = () =>
      buttons.forEach((b, i) => (b.ariaPressed = String(i === active())));
    const panels = all("[data-version]", versions);
    panels.forEach((panel, i) => {
      if (panel === host) return;
      const tab = all("[data-select]", versions)[i],
        btn = document.createElement("button");
      btn.className = "pill";
      btn.textContent = tab.textContent + " ⇄";
      btn.onclick = () => {
        const index = active(),
          time = index < 0 ? 0 : Number(points(panel)[index].dataset.start);
        tab.click();
        show($("a[data-film]", panel), time, !v.paused);
        focusAt($("[data-close]", dialog));
      };
      choices.append(btn);
    });
  }
  zoom.onclick = () => screen.classList.toggle("zoomed");
  function close() {
    if (!dialog.open) return;
    clear();
    dialog.close();
    const fallback = trigger
      ?.closest("section")
      ?.querySelector<HTMLElement>("h2");
    const target = trigger?.getClientRects().length
      ? trigger
      : fallback || $("#main");
    focusAt(target);
    requestAnimationFrame(() => {
      if (!dialog.open) focusAt(target);
    });
    trigger = null;
    sync();
  }
  const back = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (history.state?.viewer) history.back();
    else close();
  };
  dialog.oncancel = (e) => {
    e.preventDefault();
    back();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog || (e.target as Element).closest("[data-close]"))
      back();
  };
  addEventListener("popstate", () => {
    if (dialog.open) close();
  });
  addEventListener("pagehide", () => {
    close();
    stopClip();
  });
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
      "a[data-open]",
    );
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    e.preventDefault();
    stopClip();
    trigger = a;
    history.pushState({ ...history.state, viewer: true }, "");
    dialog.showModal();
    focusAt($("[data-close]", dialog));
    sync();
    show(a);
  });
  function stopClip() {
    stop(clip);
    clip = null;
  }
  all("[data-clip]").forEach((btn) => {
    btn.onclick = () => {
      stopClip();
      const [from, to] = btn.dataset.clip!.split(",").map(Number);
      const v = (clip = document.createElement("video"));
      v.playsInline = true;
      v.className = "max-h-evidence w-full";
      $("#listen").append(v);
      v.onloadedmetadata = () => {
        if (v === clip) v.currentTime = from;
      };
      v.onplaying = () => {
        if (
          v === clip &&
          from > 0.5 &&
          v.currentTime < from - 0.5 &&
          !v.seeking
        )
          stopClip();
      };
      v.onerror = () => {
        if (v === clip) {
          stopClip();
          sync();
        }
      };
      v.src = btn.dataset.src!;
      sync();
      v.play().catch(() => (v.controls = true));
      const tick = () => {
        if (v !== clip) return;
        if (v.currentTime >= to) {
          v.pause();
          v.currentTime = to;
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    };
    btn.closest("details")?.addEventListener("toggle", () => {
      stopClip();
      sync();
    });
  });
  document.addEventListener("click", (e) => {
    if (clip && !(e.target as Element).closest("[data-clip],#listen")) {
      stopClip();
      sync();
    }
  });
}
