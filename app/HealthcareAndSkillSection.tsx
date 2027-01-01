"use client";

import { useEffect, useRef, useState } from "react";
import { healthcareSection, ui, type Lang } from "./content";
import { StageBadge } from "./EvidenceBand";
import { mediaUrl } from "./media";

export default function HealthcareAndSkillSection({ lang }: { lang: Lang }) {
  const [handoffStep, setHandoffStep] = useState(1);
  const [rankOpen, setRankOpen] = useState(false);
  const rankDialogRef = useRef<HTMLDialogElement>(null);
  const rankTriggerRef = useRef<HTMLButtonElement>(null);

  const currentHandoff = healthcareSection.steps[handoffStep - 1];

  useEffect(() => {
    const dlg = rankDialogRef.current;
    if (!dlg) return;
    if (rankOpen) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
      rankTriggerRef.current?.focus({ preventScroll: true });
    }
  }, [rankOpen]);

  return (
    <section
      id="healthcare-agent"
      className="module frame"
      aria-labelledby="healthcare-heading"
      data-motion
    >
      <div id="growth-systems" className="anchor-offset" />
      <div id="lunawell" className="anchor-offset" />

      <div className="module-head">
        <span className="module-eyebrow">{healthcareSection.eyebrow[lang]}</span>
        <div className="brand-showcase-meta">
          <StageBadge stage="live" label={healthcareSection.stageLabel[lang]} />
        </div>
        <h2 id="healthcare-heading">{healthcareSection.title[lang]}</h2>
        <p>{healthcareSection.summary[lang]}</p>
      </div>

      <div className="healthcare-grid">
        <figure className="healthcare-visual">
          <div className="stage-frame healthcare-img-frame">
            <img
              src={mediaUrl(healthcareSection.image)}
              alt={healthcareSection.title[lang]}
              loading="lazy"
            />
          </div>
          <figcaption className="case-hint">{healthcareSection.disclaimer[lang]}</figcaption>
        </figure>

        <article className="growth-card" style={{ borderTop: 0, paddingTop: 0 }}>
          <ol className="pipeline-steps" aria-label={lang === "zh" ? "人机交接步骤" : "Handover steps"}>
            {healthcareSection.steps.map((s) => (
              <li key={s.step}>
                <button
                  type="button"
                  className="pipeline-btn"
                  aria-current={handoffStep === s.step ? "step" : undefined}
                  onClick={() => setHandoffStep(s.step)}
                  aria-label={`${s.step} / 4: ${s.short[lang]} — ${s.role[lang]}`}
                >
                  <span className="pipeline-num">{s.step}</span>
                  <span className="pipeline-label">{s.short[lang]}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="handoff-box" data-human={currentHandoff.speaker === "human"}>
            <div className="handoff-role-row">
              <span className="handoff-role">
                {currentHandoff.speaker === "human" && (
                  <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
                    <circle cx="8" cy="5" r="3" />
                    <path d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" />
                  </svg>
                )}
                {currentHandoff.role[lang]}
              </span>
              <span className="stage stage--concept">{currentHandoff.responsibility[lang]}</span>
            </div>
            {currentHandoff.userPrompt && (
              <p className="case-hint" style={{ color: "var(--body-copy)" }}>
                {currentHandoff.userPrompt[lang]}
              </p>
            )}
            <p className="handoff-message">{currentHandoff.message[lang]}</p>
            {currentHandoff.fields && (
              <dl className="pair-meta" style={{ margin: 0 }}>
                {currentHandoff.fields.map((f) => (
                  <div key={f.key.en}>
                    <dt style={{ fontWeight: 600, color: "var(--fg)", marginBottom: 2 }}>{f.key[lang]}</dt>
                    <dd style={{ margin: 0 }}>{f.value[lang]}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="handoff-note">{currentHandoff.systemNote[lang]}</p>
          </div>

          <div className="handoff-controls">
            <span className="sr-status" role="status" aria-live="polite">
              {lang === "zh"
                ? `第 ${handoffStep} 步，共 4 步 · ${currentHandoff.role.zh}`
                : `Step ${handoffStep} of 4 · ${currentHandoff.role.en}`}
            </span>
            <div className="stage-actions">
              <button
                type="button"
                className="pick"
                aria-disabled={handoffStep === 1}
                onClick={() => {
                  if (handoffStep > 1) setHandoffStep(handoffStep - 1);
                }}
              >
                {ui.prev[lang]}
              </button>
              <button
                type="button"
                className="pick"
                onClick={() => setHandoffStep(handoffStep < 4 ? handoffStep + 1 : 1)}
              >
                {handoffStep < 4 ? ui.next[lang] : ui.restart[lang]}
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* REDSkill Top50 light evidence card */}
      <article id="redskill" className="redskill-bar anchor-offset">
        <div className="redskill-thumb">
          <img
            src={mediaUrl(healthcareSection.redskill.image)}
            alt={healthcareSection.redskill.title[lang]}
            loading="lazy"
          />
        </div>
        <div className="redskill-info">
          <div className="growth-card-head">
            <h3 style={{ fontSize: "clamp(20px, 1.8vw, 28px)" }}>{healthcareSection.redskill.title[lang]}</h3>
            <StageBadge stage="historical" label={healthcareSection.redskill.stageLabel[lang]} />
          </div>
          <div className="redskill-stats">
            <span>{healthcareSection.redskill.rankText[lang]}</span>
            <span>{healthcareSection.redskill.usersText[lang]}</span>
            <span>{healthcareSection.redskill.callsText[lang]}</span>
            <span style={{ color: "var(--muted)", fontWeight: 400 }}>
              {healthcareSection.redskill.captureNote[lang]}
            </span>
          </div>
          <p className="growth-summary">{healthcareSection.redskill.summary[lang]}</p>
          <p className="case-hint">{healthcareSection.redskill.testDisclaimer[lang]}</p>
        </div>
        <button
          ref={rankTriggerRef}
          type="button"
          className="pick"
          onClick={() => setRankOpen(true)}
        >
          {healthcareSection.redskill.openButton[lang]}
        </button>
      </article>

      <dialog
        ref={rankDialogRef}
        className="sys-dialog"
        aria-label={healthcareSection.redskill.title[lang]}
        onCancel={() => setRankOpen(false)}
        onClick={(e) => {
          if (e.target === rankDialogRef.current) setRankOpen(false);
        }}
      >
        <div className="art-panel">
          <div className="art-heading">
            <b>{healthcareSection.redskill.title[lang]}</b>
            <button type="button" className="round" aria-label={ui.close[lang]} onClick={() => setRankOpen(false)}>
              ×
            </button>
          </div>
          <img src={mediaUrl(healthcareSection.redskill.image)} alt={healthcareSection.redskill.title[lang]} />
          <p>{healthcareSection.redskill.captureNote[lang]}</p>
        </div>
      </dialog>
    </section>
  );
}
