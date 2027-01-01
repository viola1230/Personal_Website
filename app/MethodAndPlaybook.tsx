"use client";

import { useState } from "react";
import { methodTracks, playbookPrinciples, type Lang } from "./content";

export default function MethodAndPlaybook({ lang }: { lang: Lang }) {
  const [openIds, setOpenIds] = useState<string[]>([]);

  function togglePrinciple(id: string) {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  return (
    <section id="method" className="module frame" aria-labelledby="method-heading" data-motion>
      <div className="module-head">
        <span className="module-eyebrow">{methodTracks.eyebrow[lang]}</span>
        <h2 id="method-heading">{methodTracks.title[lang]}</h2>
        <p>{methodTracks.subtitle[lang]}</p>
      </div>

      <div className="tracks-grid">
        <div className="track-col">
          <h3>{methodTracks.marketTitle[lang]}</h3>
          <p className="case-hint" style={{ marginBottom: 12 }}>{methodTracks.marketCaption[lang]}</p>
          <ol className="track-list">
            {methodTracks.market.map((item) => (
              <li key={item.code}>
                <span className="track-code">{item.code}</span>
                <div>
                  <strong>{item.title[lang]}</strong>
                  <p>{item.detail[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="track-col">
          <h3>{methodTracks.systemTitle[lang]}</h3>
          <p className="case-hint" style={{ marginBottom: 12 }}>{methodTracks.systemCaption[lang]}</p>
          <ol className="track-list">
            {methodTracks.system.map((item) => (
              <li key={item.code}>
                <span className="track-code">{item.code}</span>
                <div>
                  <strong>{item.title[lang]}</strong>
                  <p>{item.detail[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div aria-label={methodTracks.playbookHeading[lang]}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ font: "500 clamp(22px, 2vw, 30px)/1.25 var(--heading)", color: "var(--fg)" }}>
            {methodTracks.playbookHeading[lang]}
          </h3>
          <p className="case-hint" style={{ marginTop: 6 }}>{methodTracks.playbookSubtitle[lang]}</p>
        </div>
        {playbookPrinciples.map((item) => {
          const isOpen = openIds.includes(item.id);
          const panelId = `principle-panel-${item.id}`;
          return (
            <div className="accordion-item" key={item.id}>
              <h3>
                <button
                  type="button"
                  className="accordion-trigger accordion-trigger--numbered"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => togglePrinciple(item.id)}
                >
                  <span className="accordion-num">{item.number}</span>
                  <span>{item.title[lang]}</span>
                  <span className="accordion-icon" aria-hidden="true" />
                </button>
              </h3>
              <div id={panelId} className="accordion-body" data-open={isOpen} hidden={!isOpen}>
                <div className="accordion-inner">
                  <div className="accordion-content">
                    <div className="principles-grid">
                      <div className="principles-col">
                        <h4>{lang === "zh" ? "判断" : "Belief"}</h4>
                        <p>{item.belief[lang]}</p>
                      </div>
                      <div className="principles-col">
                        <h4>{lang === "zh" ? "怎么落地" : "Practice"}</h4>
                        <p>{item.practice[lang]}</p>
                      </div>
                      <div className="principles-col principles-col--breaks">
                        <h4>{lang === "zh" ? "失效边界" : "Where it breaks"}</h4>
                        <p>{item.breaks[lang]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
