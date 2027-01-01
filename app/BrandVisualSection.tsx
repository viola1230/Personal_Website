"use client";

import { useState } from "react";
import { brandVisual, type Lang } from "./content";
import { StageBadge } from "./EvidenceBand";
import { mediaUrl } from "./media";

export default function BrandVisualSection({ lang }: { lang: Lang }) {
  const [activeId, setActiveId] = useState<"daynight" | "book">("daynight");
  const current = brandVisual.visuals.find((v) => v.id === activeId) ?? brandVisual.visuals[0];

  return (
    <section
      id="brand-design"
      className="module frame brand-showcase"
      aria-labelledby="brand-design-heading"
      data-motion
    >
      <div id="creative-engine" className="anchor-offset" />
      <div className="brand-showcase-grid">
        <div className="brand-showcase-copy">
          <span className="module-eyebrow">{brandVisual.eyebrow[lang]}</span>
          <div className="brand-showcase-meta">
            <span className="brand-kicker">{brandVisual.brandName[lang]}</span>
            <StageBadge stage="live" label={brandVisual.stageLabel[lang]} />
          </div>
          <h2 id="brand-design-heading">{brandVisual.title[lang]}</h2>
          <p className="brand-showcase-lead">{brandVisual.narrative[lang]}</p>

          <dl className="brand-stats">
            {brandVisual.stats.map((s) => (
              <div key={s.label.en}>
                <dt>{s.value[lang]}</dt>
                <dd>{s.label[lang]}</dd>
              </div>
            ))}
          </dl>

          <div className="engine-thesis">
            <span className="engine-thesis-label">{brandVisual.keyPointLabel[lang]}</span>
            <p>{brandVisual.keyPoint[lang]}</p>
          </div>

          <div className="engine-cta-row">
            <a className="pick" href="#workbench">
              {brandVisual.nextWorkbenchCta[lang]} ↓
            </a>
            <a className="inline-link" href="#work">
              {brandVisual.browseWorksCta[lang]} →
            </a>
          </div>
        </div>

        <figure className="brand-showcase-stage">
          <div className="brand-visual-switch" role="group" aria-label={brandVisual.brandName[lang]}>
            {brandVisual.visuals.map((v) => (
              <button
                key={v.id}
                type="button"
                className="pick"
                aria-pressed={activeId === v.id}
                onClick={() => setActiveId(v.id)}
              >
                {v.label[lang]}
              </button>
            ))}
          </div>
          <div className="brand-hero-frame">
            <img
              src={mediaUrl(current.file)}
              alt={current.alt[lang]}
              loading="lazy"
            />
          </div>
          <figcaption className="case-hint">{current.caption[lang]}</figcaption>
        </figure>
      </div>
    </section>
  );
}
