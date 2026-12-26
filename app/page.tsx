"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  capabilities,
  cases,
  Copy,
  credentials,
  experiments,
  hero,
  Lang,
  metrics,
  offers,
  pending,
  principles,
  profile,
  ui,
} from "./content";
import { Arrow, CaseStack, ChapterBar, Clock, Effects, number, StylePicker } from "./controls";

function Heading({ index, title, lang }: { index: number; title: Copy; lang: Lang }) {
  return (
    <div className="section-heading" data-reveal>
      <div className="kicker">
        <span>({number(index + 1)})</span> {title.en}
      </div>
      <h2>{title[lang]}</h2>
    </div>
  );
}

function Header({ lang, toggle }: { lang: Lang; toggle: () => void }) {
  return (
    <header className="site-header">
      <nav className="frame flex items-center justify-between">
        <a className="brand" href="#top" aria-label={profile.name + " · " + ui.home[lang]}>
          <span className="wordmark flex items-center">
            {profile.name}
            <span>{profile.chineseName}</span>
          </span>
          <span className="compact-role">AI / FDE · {profile.location[lang]}</span>
        </a>
        <span className="header-role">{profile.role[lang]}</span>
        <div className="location flex items-center gap-2">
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
        </div>
        <div className="nav-actions flex items-center">
          <button className="language" aria-label={ui.toggle[lang]} onClick={toggle}>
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

function Intro({ lang }: { lang: Lang }) {
  return (
    <section className="hero frame relative" id="top">
      <div className="hero-art">
        <Image src="/images/v.webp" width={1800} height={1640} alt="" preload unoptimized />
      </div>
      <div className="intro-copy relative">
        <div className="status flex items-center">
          <span className="status-dot" />
          {profile.status[lang]}
          <span className="status-rule" />
          <span className="kicker">{lang === "zh" ? profile.status.en : profile.location.en}</span>
        </div>
        <h1>
          {hero.lines[lang].map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p>{hero.intro[lang]}</p>
        <a href="#work" className="primary pill">
          {ui.explore[lang]}
          <Arrow angle={90} />
        </a>
      </div>
      <a className="scroll-link kicker" href="#outcomes" aria-label={ui.scroll[lang]}>
        <Arrow angle={90} />
        {ui.scroll.en}
      </a>
    </section>
  );
}

function Work({ lang }: { lang: Lang }) {
  return (
    <section id="work" className="section frame">
      <Heading index={1} title={ui.work} lang={lang} />
      <div className="projects">
        {cases.map((item, index) => (
          <article key={item.image} id={"case-" + index} className="project">
            <div className="project-media" data-reveal>
              <Image src={item.image} alt={item.alt[lang]} width={1800} height={880} unoptimized />
              {item.concept && <span className="placeholder-label">{ui.mock[lang]}</span>}
              <CaseStack lang={lang} mobileIndex={index} />
            </div>
            <div className="project-details" data-reveal>
              <div className="flex items-center justify-between gap-3">
                <span className="kicker">
                  ({number(index + 1)}) &nbsp; {item.category[lang]}
                </span>
                <span className="small">
                  {ui.client[lang]} · {item.client}
                </span>
              </div>
              <h3>{item.title[lang]}</h3>
              <dl>
                {(["problem", "role", "delivery"] as const).map((key) => (
                  <div key={key}>
                    <dt>{ui[key][lang]}</dt>
                    <dd>{item[key][lang]}</dd>
                  </div>
                ))}
                <div>
                  <dt>{ui.outcome[lang]}</dt>
                  <dd>
                    {item.metric[lang]} · {item.result}
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        ))}
        <CaseStack lang={lang} />
      </div>
    </section>
  );
}

function Contact({ lang }: { lang: Lang }) {
  const [draft, setDraft] = useState("");
  const configured = profile.email !== pending;
  useEffect(() => {
    if (draft) document.getElementById("draft-status")?.scrollIntoView({ block: "nearest" });
  }, [draft]);
  return (
    <footer id="collaboration">
      <div className="frame">
        <Heading title={ui.collaborate} index={6} lang={lang} />
        <div className="grid gap-8 md:grid-cols-3">
          {offers.map(([title, body]) => (
            <article className="offer" key={title.en}>
              <h3>{title[lang]}</h3>
              <p>{body[lang]}</p>
            </article>
          ))}
        </div>
        <form
          id="contact"
          onSubmit={(event) => {
            event.preventDefault();
            const message = String(new FormData(event.currentTarget).get("message")).trim();
            if (!message) return;
            if (!configured) return setDraft(message);
            window.location.href =
              "mailto:" +
              profile.email +
              "?subject=" +
              encodeURIComponent(ui.subject[lang]) +
              "&body=" +
              encodeURIComponent(message);
          }}
        >
          <label htmlFor="message">{ui.write[lang]}</label>
          <div className="flex items-center gap-4">
            <input
              required
              pattern=".*\S.*"
              type="text"
              id="message"
              name="message"
              maxLength={500}
              onChange={() => setDraft("")}
              placeholder={ui.placeholder[lang]}
            />
            <button className="pill">
              {ui.send[lang]} <Arrow angle={-45} />
            </button>
          </div>
          <p role="status" id="draft-status">
            {configured ? ui.mail[lang] : draft ? ui.draft[lang] : ui.preview[lang]}
            {draft && <q className="block">{draft}</q>}
          </p>
        </form>
        <div className="footline flex flex-wrap items-center gap-5 justify-between">
          <span className="wordmark">{profile.name}</span>
          <a href="#top" className="inline-flex items-center gap-2">
            {ui.top[lang]} <Arrow angle={-90} />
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
      <Effects lang={lang} />
      <Header lang={lang} toggle={toggle} />
      <main>
        <Intro lang={lang} />
        <section className="frame evidence" id="outcomes" aria-label={ui.evidence[lang]}>
          <dl className="grid grid-cols-3" data-reveal>
            {metrics.map(({ label, value }) => (
              <div key={label.en} className="flex flex-col-reverse justify-end">
                <dt>{label[lang]}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Work lang={lang} />
        <section className="frame section" id="method">
          <Heading index={2} title={ui.method} lang={lang} />
          <ol>
            {principles.map(([title, body], index) => (
              <li className="principle" key={title.en} data-reveal>
                <span className="kicker">{number(index + 1)}</span>
                <h3>{title[lang]}</h3>
                <p>{body[lang]}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="frame section" id="lab">
          <Heading index={3} title={ui.lab} lang={lang} />
          <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
            {experiments.map((item) => {
              const art = (
                <div className="relative overflow-hidden rounded-2xl">
                  <Image src={item.image} alt="" width={900} height={780} unoptimized />
                  <span className="placeholder-label">{item.tag[lang]}</span>
                </div>
              );
              return (
                <article key={item.image} className="experiment" data-reveal>
                  {item.url === pending ? (
                    art
                  ) : (
                    <a href={item.url} aria-label={item.title[lang]}>
                      {art}
                    </a>
                  )}
                  <h3>{item.title[lang]}</h3>
                  <p>{item.hypothesis[lang]}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="frame section" id="skills">
          <Heading index={4} title={ui.skills} lang={lang} />
          <div className="grid gap-12 md:grid-cols-2">
            {capabilities.map(({ title, items }) => (
              <div className="skill" key={title.en} data-reveal>
                <h3>{title[lang]}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item.en}>{item[lang]}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section className="frame section" id="about">
          <Heading index={5} title={ui.about} lang={lang} />
          <div className="about-grid grid items-center gap-10 md:grid-cols-2">
            <figure className="portrait relative" data-reveal>
              {profile.portrait === pending ? (
                <>
                  <span aria-hidden="true">VH</span>
                  <figcaption className="placeholder-label">{ui.portrait[lang]}</figcaption>
                </>
              ) : (
                <Image
                  src={profile.portrait}
                  alt={profile.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
            </figure>
            <div data-reveal>
              <h3>
                {profile.name} · {profile.chineseName}
              </h3>
              <span className="small">
                {profile.location[lang]} &nbsp; / &nbsp; {profile.languages[lang]}
              </span>
              {profile.bio.map((copy) => (
                <p key={copy.en}>{copy[lang]}</p>
              ))}
              <p className="small">
                {ui.previous[lang]} · {profile.pastEmployer}
              </p>
            </div>
          </div>
          <dl className="credits grid gap-6 sm:grid-cols-3">
            {credentials.map(({ label, detail, logo }) => (
              <div key={label.en}>
                <dt>{label[lang]}</dt>
                <dd>
                  {logo && logo !== pending ? (
                    <Image width={115} height={44} src={logo} alt={detail[lang]} unoptimized />
                  ) : (
                    detail[lang]
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Contact lang={lang} />
      <ChapterBar lang={lang} />
      <StylePicker lang={lang} />
    </>
  );
}
