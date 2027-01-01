"use client";

import { useEffect, useRef, useState } from "react";
import { ui, workbenchSection, type Lang } from "./content";
import { StageBadge } from "./EvidenceBand";
import { mediaUrl } from "./media";
import { StageVideo, handleManualTabKey } from "./StageMedia";

type NodeId = "home" | "intel" | "assets" | "studio" | "review";
type ProofId = "boards" | "revision" | "preflight";

export default function WorkbenchSection({ lang }: { lang: Lang }) {
  const [nodeId, setNodeId] = useState<NodeId>("home");
  const [expandedImg, setExpandedImg] = useState<{ title: string; file: string; alt: string; note: string } | null>(null);
  const expandTriggerRef = useRef<HTMLButtonElement>(null);
  const imgDialogRef = useRef<HTMLDialogElement>(null);

  const [openProofs, setOpenProofs] = useState<ProofId[]>([]);
  const [boardId, setBoardId] = useState<"shade" | "styling" | "mood">("shade");
  const [revId, setRevId] = useState<"v1" | "v2">("v1");
  const [preflightChoice, setPreflightChoice] = useState<"rewrite" | "swap" | "keep">("rewrite");

  const [wsFormat, setWsFormat] = useState<"portrait" | "landscape">("portrait");
  const [mediaDialog, setMediaDialog] = useState<{ title: string; movie: string; poster: string } | null>(null);
  const mediaDialogRef = useRef<HTMLDialogElement>(null);

  const currentNode = workbenchSection.nodes.find((n) => n.id === nodeId) ?? workbenchSection.nodes[0];
  const currentBoard = workbenchSection.storyboards.find((b) => b.id === boardId) ?? workbenchSection.storyboards[0];
  const currentRev = workbenchSection.revisions.find((r) => r.id === revId) ?? workbenchSection.revisions[0];
  const currentPreflight =
    workbenchSection.japanPreflight.options.find((o) => o.id === preflightChoice) ??
    workbenchSection.japanPreflight.options[0];
  const currentWs =
    workbenchSection.workspace.formats.find((f) => f.id === wsFormat) ?? workbenchSection.workspace.formats[0];

  const allProofIds: ProofId[] = ["boards", "revision", "preflight"];
  const allProofsOpen = openProofs.length === allProofIds.length;
  const nodeIds = workbenchSection.nodes.map((n) => n.id);
  const boardIds = workbenchSection.storyboards.map((b) => b.id);
  const revIds = workbenchSection.revisions.map((r) => r.id);
  const wsIds = workbenchSection.workspace.formats.map((f) => f.id);

  function toggleProof(id: ProofId) {
    setOpenProofs((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  useEffect(() => {
    const dlg = imgDialogRef.current;
    if (!dlg) return;
    if (expandedImg) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
      expandTriggerRef.current?.focus({ preventScroll: true });
    }
  }, [expandedImg]);

  useEffect(() => {
    const dlg = mediaDialogRef.current;
    if (!dlg) return;
    if (mediaDialog) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [mediaDialog]);

  return (
    <section
      id="workbench"
      className="module frame workbench-section"
      aria-labelledby="workbench-heading"
      data-motion
    >
      <div className="module-head">
        <span className="module-eyebrow">{workbenchSection.eyebrow[lang]}</span>
        <div className="brand-showcase-meta">
          <StageBadge stage="pilot" label={workbenchSection.stageLabel[lang]} />
        </div>
        <h2 id="workbench-heading">{workbenchSection.title[lang]}</h2>
        <p>{workbenchSection.subtitle[lang]}</p>
      </div>

      {/* 5-step interactive workflow strip */}
      <div
        role="tablist"
        aria-label={workbenchSection.title[lang]}
        className="wb-steps"
      >
        {workbenchSection.nodes.map((node, idx) => (
          <button
            key={node.id}
            id={`wb-tab-${node.id}`}
            type="button"
            role="tab"
            className="wb-step-btn"
            aria-selected={nodeId === node.id}
            aria-controls={`wb-panel-${node.id}`}
            tabIndex={nodeId === node.id ? 0 : -1}
            onClick={() => setNodeId(node.id)}
            onKeyDown={(e) => handleManualTabKey(e, nodeIds, idx, setNodeId)}
          >
            <span className="wb-step-code">{node.code}</span>
            <span className="wb-step-label">{node.short[lang]}</span>
          </button>
        ))}
      </div>

      {/* Large screenshot stage */}
      <div
        id={`wb-panel-${currentNode.id}`}
        role="tabpanel"
        aria-labelledby={`wb-tab-${currentNode.id}`}
        className="wb-stage"
      >
        <div className="wb-screen-wrap">
          <div className="wb-screen-frame">
            <img
              src={mediaUrl(currentNode.file)}
              alt={currentNode.alt[lang]}
              loading="lazy"
              onClick={() =>
                setExpandedImg({
                  title: currentNode.title[lang],
                  file: currentNode.file,
                  alt: currentNode.alt[lang],
                  note: currentNode.screenNote[lang],
                })
              }
            />
          </div>
          <div className="wb-screen-bar">
            <span className="case-hint">{currentNode.screenNote[lang]}</span>
            <button
              ref={expandTriggerRef}
              type="button"
              className="pick"
              onClick={() =>
                setExpandedImg({
                  title: currentNode.title[lang],
                  file: currentNode.file,
                  alt: currentNode.alt[lang],
                  note: currentNode.screenNote[lang],
                })
              }
            >
              {workbenchSection.expandLabel[lang]}
            </button>
          </div>
        </div>

        <aside className="wb-detail-panel" aria-live="polite">
          <h3>{currentNode.title[lang]}</h3>
          <p className="growth-summary">{currentNode.summary[lang]}</p>
          <dl className="wb-io-list">
            <div>
              <dt>{workbenchSection.inputLabel[lang]}</dt>
              <dd>{currentNode.input[lang]}</dd>
            </div>
            <div>
              <dt>{workbenchSection.outputLabel[lang]}</dt>
              <dd>{currentNode.output[lang]}</dd>
            </div>
            <div className="wb-io-gate">
              <dt>{workbenchSection.gateLabel[lang]}</dt>
              <dd>{currentNode.gate[lang]}</dd>
            </div>
          </dl>
          <div className="stage-actions" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="pick"
              aria-disabled={nodeIds.indexOf(nodeId) === 0}
              onClick={() => {
                const i = nodeIds.indexOf(nodeId);
                if (i > 0) setNodeId(nodeIds[i - 1]);
              }}
            >
              {ui.prev[lang]}
            </button>
            <button
              type="button"
              className="pick"
              onClick={() => {
                const i = nodeIds.indexOf(nodeId);
                setNodeId(nodeIds[(i + 1) % nodeIds.length]);
              }}
            >
              {nodeIds.indexOf(nodeId) < nodeIds.length - 1 ? ui.next[lang] : ui.restart[lang]}
            </button>
          </div>
        </aside>
      </div>

      {/* Collapsible deep-dive proofs */}
      <div className="case-block" style={{ marginTop: "clamp(32px, 4vw, 52px)" }}>
        <div className="case-block-head">
          <div>
            <h4>{workbenchSection.proofsHeading[lang]}</h4>
            <p className="case-hint" style={{ marginTop: 6 }}>
              {workbenchSection.proofsHint[lang]}
            </p>
          </div>
          <button
            type="button"
            className="pick"
            aria-expanded={allProofsOpen}
            onClick={() => setOpenProofs(allProofsOpen ? [] : allProofIds)}
          >
            {allProofsOpen ? workbenchSection.collapseAllProofs[lang] : workbenchSection.expandAllProofs[lang]}
          </button>
        </div>

        <div>
          {/* Proof 01: Three-angle storyboards */}
          <div className="accordion-item">
            <h5>
              <button
                type="button"
                className="accordion-trigger accordion-trigger--numbered"
                aria-expanded={openProofs.includes("boards")}
                aria-controls="proof-panel-boards"
                onClick={() => toggleProof("boards")}
              >
                <span className="accordion-num">01</span>
                <span className="proof-trigger-copy">
                  <span>{workbenchSection.storyboardDrawerTitle[lang]}</span>
                  <small>{workbenchSection.storyboardDrawerMeta[lang]}</small>
                </span>
                <span className="accordion-icon" aria-hidden="true" />
              </button>
            </h5>
            <div
              id="proof-panel-boards"
              className="accordion-body"
              data-open={openProofs.includes("boards")}
              hidden={!openProofs.includes("boards")}
            >
              <div className="accordion-inner">
                <div className="accordion-content">
                  <p className="case-hint">{workbenchSection.storyboardHint[lang]}</p>
                  <div
                    role="tablist"
                    aria-label={workbenchSection.storyboardHeading[lang]}
                    className="tablist-row"
                  >
                    {workbenchSection.storyboards.map((board, idx) => (
                      <button
                        key={board.id}
                        id={`board-tab-${board.id}`}
                        type="button"
                        role="tab"
                        className="pick"
                        aria-selected={boardId === board.id}
                        aria-controls={`board-panel-${board.id}`}
                        tabIndex={boardId === board.id ? 0 : -1}
                        onClick={() => setBoardId(board.id)}
                        onKeyDown={(e) => handleManualTabKey(e, boardIds, idx, setBoardId)}
                      >
                        {board.label[lang]}
                      </button>
                    ))}
                  </div>
                  <div
                    id={`board-panel-${currentBoard.id}`}
                    role="tabpanel"
                    aria-labelledby={`board-tab-${currentBoard.id}`}
                  >
                    <div className="stage-frame">
                      <img src={mediaUrl(currentBoard.file)} alt={currentBoard.alt[lang]} loading="lazy" />
                    </div>
                    <div className="pair-meta" style={{ marginTop: 12 }}>
                      <div>
                        <strong>{ui.kept[lang]}</strong>
                        {currentBoard.kept[lang]}
                      </div>
                      <div>
                        <strong>{ui.changed[lang]}</strong>
                        {currentBoard.changed[lang]}
                      </div>
                    </div>
                    <p className="case-hint" style={{ marginTop: 8 }}>
                      <strong style={{ color: "var(--fg)" }}>{ui.viewerQuestion[lang]}: </strong>
                      {currentBoard.viewerQuestion[lang]}
                    </p>
                    <p className="case-hint" style={{ marginTop: 4 }}>
                      {currentBoard.caption[lang]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Proof 02: V1 -> V2 revision compare */}
          <div className="accordion-item">
            <h5>
              <button
                type="button"
                className="accordion-trigger accordion-trigger--numbered"
                aria-expanded={openProofs.includes("revision")}
                aria-controls="proof-panel-revision"
                onClick={() => toggleProof("revision")}
              >
                <span className="accordion-num">02</span>
                <span className="proof-trigger-copy">
                  <span>{workbenchSection.revisionDrawerTitle[lang]}</span>
                  <small>{workbenchSection.revisionDrawerMeta[lang]}</small>
                </span>
                <span className="accordion-icon" aria-hidden="true" />
              </button>
            </h5>
            <div
              id="proof-panel-revision"
              className="accordion-body"
              data-open={openProofs.includes("revision")}
              hidden={!openProofs.includes("revision")}
            >
              <div className="accordion-inner">
                <div className="accordion-content">
                  <p className="case-hint">{workbenchSection.revisionDisclaimer[lang]}</p>
                  <div
                    role="tablist"
                    aria-label={workbenchSection.revisionHeading[lang]}
                    className="tablist-row"
                  >
                    {workbenchSection.revisions.map((rev, idx) => (
                      <button
                        key={rev.id}
                        id={`rev-tab-${rev.id}`}
                        type="button"
                        role="tab"
                        className="pick"
                        aria-selected={revId === rev.id}
                        aria-controls={`rev-panel-${rev.id}`}
                        tabIndex={revId === rev.id ? 0 : -1}
                        onClick={() => setRevId(rev.id)}
                        onKeyDown={(e) => handleManualTabKey(e, revIds, idx, setRevId)}
                      >
                        {rev.label[lang]}
                      </button>
                    ))}
                  </div>
                  <div
                    id={`rev-panel-${currentRev.id}`}
                    role="tabpanel"
                    aria-labelledby={`rev-tab-${currentRev.id}`}
                    style={{ display: "grid", gap: 12 }}
                  >
                    <StageVideo
                      movie={currentRev.movie}
                      poster={currentRev.poster}
                      label={currentRev.label[lang]}
                      lang={lang}
                      isVisible={openProofs.includes("revision")}
                    />
                    <div className="pair-meta">
                      <div>
                        <strong>{ui.hook[lang]}</strong>
                        {currentRev.hook[lang]}
                      </div>
                      <div>
                        <strong>{ui.reviewCall[lang]}</strong>
                        {currentRev.review[lang]}
                      </div>
                    </div>
                    <p className="case-hint">
                      <strong style={{ color: "var(--fg)" }}>{ui.ruleSaved[lang]}: </strong>
                      {currentRev.note[lang]}
                    </p>
                  </div>
                  <div className="revision-compare">
                    {workbenchSection.revisions.map((rev) => (
                      <div key={rev.id} data-active={revId === rev.id}>
                        <strong>{rev.label[lang]}</strong>
                        <span>{rev.hook[lang]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Proof 03: Japan preflight concept */}
          <div className="accordion-item">
            <h5>
              <button
                type="button"
                className="accordion-trigger accordion-trigger--numbered"
                aria-expanded={openProofs.includes("preflight")}
                aria-controls="japan-preflight-panel"
                onClick={() => toggleProof("preflight")}
              >
                <span className="accordion-num">03</span>
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
                  <span>{workbenchSection.japanPreflight.title[lang]}</span>
                  <StageBadge stage="concept" label={workbenchSection.japanPreflight.badge[lang]} />
                </span>
                <span className="accordion-icon" aria-hidden="true" />
              </button>
            </h5>
            <div
              id="japan-preflight-panel"
              className="accordion-body"
              data-open={openProofs.includes("preflight")}
              hidden={!openProofs.includes("preflight")}
            >
              <div className="accordion-inner">
                <div className="accordion-content">
                  <p className="growth-summary">{workbenchSection.japanPreflight.intro[lang]}</p>
                  <div className="preflight-prompt" lang="ja">
                    {workbenchSection.japanPreflight.samplePrompt}
                  </div>
                  <p className="case-hint">{workbenchSection.japanPreflight.sampleGloss[lang]}</p>
                  <p className="case-hint">{workbenchSection.japanPreflight.sampleConflict[lang]}</p>
                  <div className="tablist-row" role="group" aria-label={workbenchSection.japanPreflight.title[lang]}>
                    {workbenchSection.japanPreflight.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className="pick"
                        aria-pressed={preflightChoice === opt.id}
                        onClick={() => setPreflightChoice(opt.id)}
                      >
                        {opt.label[lang]}
                      </button>
                    ))}
                  </div>
                  <div className="pair-meta">
                    <div>
                      <strong>{lang === "zh" ? "示例输出（日文）" : "Simulated Japanese output"}</strong>
                      <span lang="ja">{currentPreflight.preview}</span>
                    </div>
                    <div>
                      <strong>{lang === "zh" ? "系统动作说明" : "Proposed behavior"}</strong>
                      {currentPreflight.outcome[lang]}
                    </div>
                  </div>
                  <p className="handoff-note">{workbenchSection.japanPreflight.boundaryNote[lang]}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace toB GTM demo extension */}
      <article id="workspace" className="wb-workspace anchor-offset">
        <div className="wb-workspace-copy">
          <span className="module-eyebrow">{workbenchSection.workspace.eyebrow[lang]}</span>
          <div className="growth-card-head">
            <h3>{workbenchSection.workspace.title[lang]}</h3>
            <StageBadge stage="pilot" label={workbenchSection.workspace.stageLabel[lang]} />
          </div>
          <p className="growth-summary">{workbenchSection.workspace.summary[lang]}</p>
          <p className="case-hint">{workbenchSection.workspace.boundary[lang]}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {workbenchSection.workspace.kitItems.map((item) => (
              <span key={item.en} className="stage stage--historical">
                <span>{item[lang]}</span>
              </span>
            ))}
          </div>
          <div
            role="tablist"
            aria-label={workbenchSection.workspace.title[lang]}
            className="tablist-row"
            style={{ maxWidth: 360 }}
          >
            {workbenchSection.workspace.formats.map((fmt, idx) => (
              <button
                key={fmt.id}
                id={`ws-tab-${fmt.id}`}
                type="button"
                role="tab"
                className="pick"
                aria-selected={wsFormat === fmt.id}
                aria-controls={`ws-panel-${fmt.id}`}
                tabIndex={wsFormat === fmt.id ? 0 : -1}
                onClick={() => setWsFormat(fmt.id)}
                onKeyDown={(e) => handleManualTabKey(e, wsIds, idx, setWsFormat)}
              >
                {fmt.label[lang]}
              </button>
            ))}
          </div>
          <p className="case-hint">{currentWs.note[lang]}</p>
        </div>

        <div
          id={`ws-panel-${currentWs.id}`}
          role="tabpanel"
          aria-labelledby={`ws-tab-${currentWs.id}`}
        >
          <StageVideo
            movie={currentWs.movie}
            poster={currentWs.poster}
            label={currentWs.label[lang]}
            lang={lang}
            onExpand={() =>
              setMediaDialog({
                title: `${workbenchSection.workspace.title[lang]} — ${currentWs.label[lang]}`,
                movie: currentWs.movie,
                poster: currentWs.poster,
              })
            }
          />
        </div>
      </article>

      {/* Expand screenshot dialog */}
      <dialog
        ref={imgDialogRef}
        className="sys-dialog"
        aria-label={expandedImg?.title || "Workbench preview"}
        onCancel={() => setExpandedImg(null)}
        onClick={(e) => {
          if (e.target === imgDialogRef.current) setExpandedImg(null);
        }}
      >
        {expandedImg && (
          <div className="art-panel">
            <div className="art-heading">
              <b>{expandedImg.title}</b>
              <button
                type="button"
                className="round"
                aria-label={ui.close[lang]}
                onClick={() => setExpandedImg(null)}
              >
                ×
              </button>
            </div>
            <img src={mediaUrl(expandedImg.file)} alt={expandedImg.alt} />
            <p>{expandedImg.note}</p>
          </div>
        )}
      </dialog>

      {/* Expand Workspace video dialog */}
      <dialog
        ref={mediaDialogRef}
        className="sys-dialog"
        aria-label={mediaDialog?.title || "Video preview"}
        onCancel={() => setMediaDialog(null)}
        onClick={(e) => {
          if (e.target === mediaDialogRef.current) setMediaDialog(null);
        }}
      >
        {mediaDialog && (
          <div className="art-panel">
            <div className="art-heading">
              <b>{mediaDialog.title}</b>
              <button
                type="button"
                className="round"
                aria-label={ui.close[lang]}
                onClick={() => setMediaDialog(null)}
              >
                ×
              </button>
            </div>
            <video
              controls
              autoPlay
              playsInline
              poster={mediaUrl(mediaDialog.poster)}
              src={mediaUrl(mediaDialog.movie)}
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
