"use client";

import { useEffect, useRef, useState } from "react";
import { fdeSpaceSection, ui, type Lang } from "./content";
import { StageBadge } from "./EvidenceBand";
import { mediaUrl } from "./media";

export default function FdeSpaceSection({ lang }: { lang: Lang }) {
  const [selectedId, setSelectedId] = useState(fdeSpaceSection.cards[0].id);
  const [useSecondary, setUseSecondary] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const current =
    fdeSpaceSection.cards.find((c) => c.id === selectedId) ?? fdeSpaceSection.cards[0];
  const displayFile = useSecondary && current.secondaryFile ? current.secondaryFile : current.file;
  const displayAlt =
    useSecondary && current.secondaryAlt ? current.secondaryAlt[lang] : current.alt[lang];

  useEffect(() => {
    setUseSecondary(false);
  }, [selectedId]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (modalOpen) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
      expandBtnRef.current?.focus({ preventScroll: true });
    }
  }, [modalOpen]);

  return (
    <section
      id="fde-space"
      className="module frame fde-section"
      aria-labelledby="fde-space-heading"
      data-motion
    >
      <div className="module-head">
        <span className="module-eyebrow">{fdeSpaceSection.eyebrow[lang]}</span>
        <div className="brand-showcase-meta">
          <StageBadge stage="live" label={fdeSpaceSection.stageLabel[lang]} />
        </div>
        <h2 id="fde-space-heading">{fdeSpaceSection.title[lang]}</h2>
        <p>{fdeSpaceSection.subtitle[lang]}</p>
        <ul className="fde-palette" aria-label={lang === "zh" ? "品牌角色语义色板" : "Role-coded color palette"}>
          {fdeSpaceSection.palette.map((sw) => (
            <li key={sw.hex} className="fde-swatch">
              <span className="fde-swatch-dot" style={{ background: sw.hex }} aria-hidden="true" />
              <span>{sw.name[lang]}</span>
              <code>{sw.hex}</code>
            </li>
          ))}
        </ul>
      </div>

      <div className="fde-layout">
        <div className="fde-cards" role="list" aria-label={lang === "zh" ? "FDE Space 设计细节卡片" : "FDE Space detail cards"}>
          {fdeSpaceSection.cards.map((card) => {
            const active = card.id === selectedId;
            return (
              <button
                key={card.id}
                type="button"
                className="fde-card"
                aria-pressed={active}
                onClick={() => setSelectedId(card.id)}
              >
                <div className="fde-card-top">
                  <span className="fde-card-code">{card.code}</span>
                  <span className="fde-card-tag">{card.tag[lang]}</span>
                </div>
                <strong>{card.title[lang]}</strong>
                <p>{card.brief[lang]}</p>
              </button>
            );
          })}
        </div>

        <article className="fde-preview" aria-live="polite">
          <div className="fde-preview-head">
            <div>
              <span className="fde-card-tag">{current.code} · {current.tag[lang]}</span>
              <h3>{current.title[lang]}</h3>
            </div>
            <button
              ref={expandBtnRef}
              type="button"
              className="pick"
              onClick={() => setModalOpen(true)}
            >
              {fdeSpaceSection.expandLabel[lang]}
            </button>
          </div>

          {current.secondaryFile && (
            <div className="stage-actions" role="group" aria-label={current.title[lang]}>
              <button
                type="button"
                className="pick"
                aria-pressed={!useSecondary}
                onClick={() => setUseSecondary(false)}
              >
                {current.primaryLabel?.[lang]}
              </button>
              <button
                type="button"
                className="pick"
                aria-pressed={useSecondary}
                onClick={() => setUseSecondary(true)}
              >
                {current.secondaryLabel?.[lang]}
              </button>
            </div>
          )}

          <div className="fde-stage-frame">
            <img
              src={mediaUrl(displayFile)}
              alt={displayAlt}
              loading="lazy"
              onClick={() => setModalOpen(true)}
            />
          </div>

          <p className="growth-summary">{current.detail[lang]}</p>
          <div className="fde-rule-box">
            <strong>{fdeSpaceSection.ruleLabel[lang]}</strong>
            <span>{current.designRule[lang]}</span>
          </div>
        </article>
      </div>

      <dialog
        ref={dialogRef}
        className="sys-dialog"
        aria-label={current.title[lang]}
        onCancel={() => setModalOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setModalOpen(false);
        }}
      >
        <div className="art-panel">
          <div className="art-heading">
            <b>{current.title[lang]}</b>
            <button
              type="button"
              className="round"
              aria-label={ui.close[lang]}
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
          </div>
          <img src={mediaUrl(displayFile)} alt={displayAlt} />
          <p>{current.designRule[lang]}</p>
        </div>
      </dialog>
    </section>
  );
}
