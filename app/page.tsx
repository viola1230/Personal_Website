"use client";

import { useEffect, useState } from "react";
import BrandVisualSection from "./BrandVisualSection";
import Collaboration from "./Collaboration";
import Collection from "./Collection";
import EvidenceBand from "./EvidenceBand";
import FdeSpaceSection from "./FdeSpaceSection";
import HealthcareAndSkillSection from "./HealthcareAndSkillSection";
import MethodAndPlaybook from "./MethodAndPlaybook";
import Portrait from "./Portrait";
import WorkbenchSection from "./WorkbenchSection";
import { hero, navLinks, offers, profile, ui, type Lang } from "./content";
import { Arrow, Clock, Effects, StylePicker } from "./controls";

function Header({ lang, toggle }: { lang: Lang; toggle: () => void }) {
  return (
    <header className="site-header">
      <nav className="frame">
        <a className="brand" href="#top" aria-label={profile.name + " · " + ui.home[lang]}>
          <span className="wordmark">
            {profile.name} <span>{profile.chineseName}</span>
          </span>
        </a>
        <span className="header-role">{profile.role[lang]}</span>
        <div className="nav-links">
          {navLinks.map((link) => (
            <a href={"#" + link.id} key={link.id}>
              {link.label[lang]}
            </a>
          ))}
        </div>
        <span className="location">
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8.5" />
            <ellipse cx="10" cy="10" rx="4" ry="8.5" />
            <path d="M1.5 10h17" />
          </svg>
          {profile.location[lang]} <Clock />
        </span>
        <div className="nav-actions">
          <StylePicker lang={lang} />
          <button type="button" className="language" aria-label={ui.toggle[lang]} onClick={toggle}>
            <span aria-current={lang === "zh"}>中</span>
            <i>/</i>
            <span aria-current={lang === "en"}>EN</span>
          </button>
          <a className="nav-contact pill" href="#contact">
            {ui.contact[lang]}
            <Arrow angle={-45} />
          </a>
        </div>
      </nav>
    </header>
  );
}

function Contact({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  function copyAddress() {
    navigator.clipboard?.writeText(profile.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }
  return (
    <footer id="connect">
      <div className="frame">
        <div className="section-heading" data-reveal>
          <div className="kicker">(10) CONTACT</div>
          <h2>{ui.collaborate[lang]}</h2>
          <p style={{ marginTop: 12, maxWidth: "56ch", color: "var(--body-copy)" }}>{ui.collaborateSub[lang]}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {offers.map((offer) => (
            <article className="offer" key={offer.id}>
              <h3>{offer.title[lang]}</h3>
              <p>{offer.summary[lang]}</p>
              <p className="small" style={{ marginTop: 12 }}>{offer.scope[lang]}</p>
            </article>
          ))}
        </div>
        <div id="contact" className="contact-grid">
          <div>
            <h3>{ui.write[lang]}</h3>
            <a className="direct" href={"mailto:" + profile.email}>
              {profile.email}
              <Arrow angle={-45} />
            </a>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12, alignItems: "center" }}>
              <button type="button" className="pick" onClick={copyAddress}>
                {copied ? ui.copiedEmail[lang] : ui.copyEmail[lang]}
              </button>
              <a className="inline-link" href={profile.social.href}>
                {profile.social.name} ↗
              </a>
            </div>
            <p className="small" style={{ marginTop: 12 }}>{profile.response[lang]}</p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const body = [
                ui.sender[lang] + " · " + data.get("name"),
                ui.contactInfo[lang] + " · " + data.get("reply"),
                "",
                data.get("message"),
              ].join("\n");
              window.location.href =
                "mailto:" +
                profile.email +
                "?subject=" +
                encodeURIComponent(ui.subject[lang]) +
                "&body=" +
                encodeURIComponent(body);
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                {ui.sender[lang]}
                <input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90} />
              </label>
              <label>
                {ui.contactInfo[lang]}
                <input
                  name="reply"
                  required
                  pattern=".*\S.*"
                  placeholder={ui.emailOrPhone[lang]}
                  maxLength={120}
                />
              </label>
            </div>
            <label>
              {ui.message[lang]}
              <textarea
                rows={3}
                name="message"
                required
                maxLength={1000}
                placeholder={ui.placeholder[lang]}
              />
            </label>
            <div className="flex items-center gap-5 justify-between">
              <p id="send-note">{ui.mail[lang]}</p>
              <button type="submit" className="pill" aria-describedby="send-note">
                {ui.send[lang]}
                <Arrow angle={-45} />
              </button>
            </div>
          </form>
        </div>
        <div className="footline flex flex-wrap items-center gap-4 justify-between">
          <div>
            <span className="wordmark">{profile.wordmark}</span>
            <p className="small" style={{ marginTop: 6 }}>{ui.copyright[lang]} · {ui.colophon[lang]}</p>
          </div>
          <a href="#top" className="inline-flex items-center gap-2">
            {ui.top[lang]}
            <Arrow angle={-90} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("zh");

  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search).get("lang");
      if (param === "zh" || param === "en") {
        setLang(param);
        localStorage.setItem("lang", param);
        return;
      }
      if (localStorage.getItem("lang") === "en") setLang("en");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = profile.name + " — " + profile.role[lang];
    document.querySelector('meta[name="description"]')?.setAttribute("content", hero.intro[lang]);
  }, [lang]);

  function toggle() {
    const next = lang === "zh" ? "en" : "zh";
    setLang(next);
    try {
      localStorage.setItem("lang", next);
    } catch {}
  }

  return (
    <>
      <Effects />
      <Header lang={lang} toggle={toggle} />
      <main>
        <Portrait lang={lang} />
        <div id="system-loop" className="anchor-offset" />
        <Collaboration lang={lang} />
        <EvidenceBand lang={lang} />
        <BrandVisualSection lang={lang} />
        <WorkbenchSection lang={lang} />
        <Collection lang={lang} />
        <FdeSpaceSection lang={lang} />
        <HealthcareAndSkillSection lang={lang} />
        <MethodAndPlaybook lang={lang} />
        <section className="frame section module" id="about">
          <div className="module-head">
            <span className="module-eyebrow">10 / ABOUT</span>
            <h2>{ui.about[lang]}</h2>
          </div>
          <div className="about-grid" data-reveal>
            <div>
              <h3>
                {profile.name} · {profile.chineseName}
              </h3>
              <p className="small">
                {profile.location[lang]} / {profile.languages[lang]}
              </p>
              <p className="small" style={{ marginTop: 6 }}>{profile.toolkit[lang]}</p>
              <div className="resume-row">
                <strong style={{ font: "600 14px/1.4 var(--sans)", color: "var(--fg)" }}>
                  {profile.resume.heading[lang]}
                </strong>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {profile.resume.available ? (
                    <>
                      <a className="pick" href={profile.resume.en.href} download>
                        {profile.resume.en.label[lang]}
                      </a>
                      <a className="pick" href={profile.resume.zh.href} download>
                        {profile.resume.zh.label[lang]}
                      </a>
                    </>
                  ) : (
                    <>
                      <button type="button" className="pick" aria-disabled="true" disabled>
                        {profile.resume.en.label[lang]}
                      </button>
                      <button type="button" className="pick" aria-disabled="true" disabled>
                        {profile.resume.zh.label[lang]}
                      </button>
                    </>
                  )}
                </div>
                <p className="resume-note">{profile.resume.note[lang]}</p>
              </div>
            </div>
            <div>
              {profile.bio.map((copy) => (
                <p key={copy.en}>{copy[lang]}</p>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Contact lang={lang} />
    </>
  );
}
