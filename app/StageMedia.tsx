"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ui, type Lang } from "./content";
import { mediaUrl } from "./media";

export type VideoPhase = "poster" | "loading" | "playing" | "paused" | "ended" | "error";

export function StageVideo({
  movie,
  poster,
  label,
  lang,
  isVisible = true,
  onExpand,
}: {
  movie: string;
  poster: string;
  label: string;
  lang: Lang;
  isVisible?: boolean;
  onExpand?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const requestId = useRef(0);
  const [activated, setActivated] = useState(false);
  const [phase, setPhase] = useState<VideoPhase>("poster");

  useEffect(() => {
    requestId.current += 1;
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
    setActivated(false);
    setPhase("poster");
  }, [movie]);

  useEffect(() => {
    if (!isVisible && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, [isVisible]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const pauseOnHidden = () => {
      if (document.hidden && !vid.paused) vid.pause();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !vid.paused) vid.pause();
      },
      { threshold: 0.1 },
    );
    io.observe(vid);
    document.addEventListener("visibilitychange", pauseOnHidden);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", pauseOnHidden);
    };
  }, [activated]);

  function startOrToggle() {
    const req = ++requestId.current;
    if (!activated) {
      setActivated(true);
      setPhase("loading");
      requestAnimationFrame(() => {
        const vid = videoRef.current;
        if (!vid || requestId.current !== req) return;
        void vid
          .play()
          .then(() => {
            if (requestId.current === req) setPhase("playing");
          })
          .catch(() => {
            if (requestId.current === req) setPhase("paused");
          });
      });
      return;
    }
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      void vid
        .play()
        .then(() => {
          if (requestId.current === req) setPhase("playing");
        })
        .catch(() => {
          if (requestId.current === req) setPhase("paused");
        });
    } else {
      vid.pause();
      setPhase("paused");
    }
  }

  function retry() {
    const req = ++requestId.current;
    setPhase("loading");
    setActivated(true);
    const vid = videoRef.current;
    if (!vid) return;
    vid.load();
    void vid
      .play()
      .then(() => {
        if (requestId.current === req) setPhase("playing");
      })
      .catch(() => {
        if (requestId.current === req) setPhase("paused");
      });
  }

  return (
    <div>
      <div className="stage-frame">
        {activated ? (
          <video
            ref={videoRef}
            controls
            playsInline
            preload="auto"
            poster={mediaUrl(poster)}
            src={mediaUrl(movie)}
            aria-label={label}
            onPlaying={() => setPhase("playing")}
            onPause={() => setPhase((p) => (p === "error" || p === "ended" ? p : "paused"))}
            onEnded={() => setPhase("ended")}
            onWaiting={() => setPhase("loading")}
            onError={() => setPhase("error")}
          />
        ) : (
          <img
            src={mediaUrl(poster)}
            alt={label}
            loading="lazy"
            onClick={startOrToggle}
            style={{ cursor: "pointer" }}
          />
        )}
        {phase === "error" && (
          <div className="stage-overlay-msg" role="alert">
            <span>{lang === "zh" ? "视频加载失败" : "Video failed to load."}</span>
            <button type="button" className="pick" onClick={retry}>
              {ui.retry[lang]}
            </button>
          </div>
        )}
      </div>
      <div className="stage-status">
        <span>
          {phase === "loading"
            ? ui.loading[lang]
            : phase === "playing"
              ? lang === "zh"
                ? "正在播放"
                : "Playing"
              : phase === "paused"
                ? lang === "zh"
                  ? "已暂停（点击可继续）"
                  : "Paused (click to play)"
                : phase === "ended"
                  ? lang === "zh"
                    ? "播放完成"
                    : "Ended"
                  : ""}
        </span>
        <div className="stage-actions">
          <button type="button" className="pick" onClick={startOrToggle}>
            {phase === "playing" ? ui.pauseVideo[lang] : ui.playVideo[lang]}
          </button>
          {onExpand && (
            <button type="button" className="pick" onClick={onExpand}>
              {ui.enlarge[lang]}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function handleManualTabKey<T extends string>(
  e: KeyboardEvent<HTMLButtonElement>,
  ids: readonly T[],
  index: number,
  onCommit: (id: T) => void,
) {
  let next = -1;
  if (e.key === "ArrowRight") next = (index + 1) % ids.length;
  else if (e.key === "ArrowLeft") next = (index - 1 + ids.length) % ids.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = ids.length - 1;
  if (next >= 0) {
    e.preventDefault();
    const list = e.currentTarget.parentElement;
    list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    onCommit(ids[index]);
  }
}
