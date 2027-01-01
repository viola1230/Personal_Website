"use client";

import { evidenceItems, outcomesMeta, type Lang, type StageKind } from "./content";

export function StageIcon({ stage }: { stage: StageKind }) {
  if (stage === "live") {
    return (
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <circle cx="5" cy="5" r="4" fill="currentColor" />
      </svg>
    );
  }
  if (stage === "pilot") {
    return (
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 1a4 4 0 0 0 0 8Z" fill="currentColor" />
      </svg>
    );
  }
  if (stage === "historical") {
    return (
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 2.7V5l1.8 1.2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true">
      <path d="M5 1 9 5 5 9 1 5Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function StageBadge({ stage, label }: { stage: StageKind; label: string }) {
  return (
    <span className={`stage stage--${stage}`}>
      <StageIcon stage={stage} />
      <span>{label}</span>
    </span>
  );
}

export default function EvidenceBand({ lang }: { lang: Lang }) {
  return (
    <section
      id="outcomes"
      className="module frame evidence-band"
      aria-labelledby="outcomes-heading"
      data-motion
    >
      <div className="module-head">
        <span className="module-eyebrow">{outcomesMeta.eyebrow[lang]}</span>
        <h2 id="outcomes-heading">{outcomesMeta.heading[lang]}</h2>
        <p>{outcomesMeta.subtitle[lang]}</p>
      </div>
      <ol className="evidence-grid">
        {evidenceItems.map((item) => (
          <li className="evidence-item" key={item.id}>
            <div className="evidence-project">{item.project[lang]}</div>
            <div className="evidence-stage-wrap">
              <StageBadge stage={item.stage} label={item.stageLabel[lang]} />
            </div>
            <div className="evidence-value">{item.value[lang]}</div>
            <div className="evidence-unit">{item.unit[lang]}</div>
            <div className="evidence-secondary">{item.secondary[lang]}</div>
            <ul className="evidence-bullets">
              {item.bullets.map((b) => (
                <li key={b.en}>{b[lang]}</li>
              ))}
            </ul>
            <p className="evidence-footnote">{item.footnote[lang]}</p>
            <a className="inline-link evidence-link" href={item.href}>
              {item.linkLabel[lang]} ↓
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
