"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  capabilities,
  cases,
  Copy,
  experiments,
  hero,
  Lang,
  metrics,
  navLinks,
  offers,
  pending,
  principles,
  profile,
  testimonials,
  ui,
} from "./content";
import { Arrow, Clock, Effects, number, StylePicker, ScrollTools } from "./controls";

function ready(value: string) {
  return value.trim() !== "" && value !== pending;
}
const evidence = metrics.filter((item) => ready(item.value));
const quotes = testimonials.filter((item) =>
  [item.quote, item.name, item.role, item.source].every((field) => ready(field.zh) && ready(field.en)),
);
const chapters = [
  ui.intro,
  ...(evidence.length ? [ui.evidence] : []),
  ui.work,
  ui.method,
  ui.lab,
  ui.skills,
  ui.about,
  ...(quotes.length ? [ui.quotes] : []),
  ui.collaborate,
];

function Heading({ title, lang }: { title: Copy; lang: Lang }) {
  return (
    <div className="section-heading" data-reveal>
      <div className="kicker">
        <span>({number(chapters.indexOf(title))})</span> {title.en}
      </div>
      <h2>{title[lang]}</h2>
    </div>
  );
}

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

function Monogram({ id }: { id: string }) {
  return (
    <svg className="mark" viewBox="0 0 112 82" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop stopColor="var(--accent-purple)" />
          <stop offset=".52" stopColor="var(--accent-magenta)" />
          <stop offset="1" stopColor="var(--accent-orange)" />
        </linearGradient>
      </defs>
      <g stroke={"url(#" + id + ")"} strokeLinecap="round">
        <path strokeWidth="3.3" d="M4 30 C24 -8 29 21 36 56 S53 75 64 54 S86 11 107 4" />
        <path strokeWidth="1.6" d="M4 30 C19 7 24 20 30 55 S49 86 67 55 S91 13 107 4" />
        <path strokeWidth="1.3" d="M4 30 C27 -12 36 18 42 51 S52 68 60 52 S80 11 107 4" />
      </g>
    </svg>
  );
}

function Intro({ lang }: { lang: Lang }) {
  return (
    <section className="hero frame" id="top">
      <div className="intro-copy">
        <h1 aria-label={hero.lines[lang].join(lang === "zh" ? "" : " ")}>
          {(["lines", "compact"] as const).map((size) => (
            <span className={size} key={size} aria-hidden="true">
              {hero[size][lang].map((line, index) => (
                <span key={index} className="line-window">
                  <span className="rise">
                    {index === 0 && <Monogram id={"ink-" + size} />}
                    {line}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <div className="line-window summary">
          <p className="rise">{hero.intro[lang]}</p>
        </div>
        <div className="line-window action">
          <a href="#work" className="primary pill rise">
            {ui.explore[lang]}
            <Arrow angle={90} />
          </a>
        </div>
      </div>
      <div className="line-window status-window">
        <div className="status rise">
          {[profile.status, profile.services, profile.availability, profile.workMode].map(
            (item, index) => (
              <span key={index}>{item[lang]}</span>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

function Work({ lang }: { lang: Lang }) {
  return (
    <section id="work" className="section frame">
      <Heading title={ui.work} lang={lang} />
      {cases.map((item, index) => {
        const id = number(index + 1);
        const verified =
          !item.concept &&
          [item.clientType[lang], item.year, item.result[lang], item.source].every(ready);
        return (
          <article className="project" key={id}>
            <div className="project-heading" id={"case-" + id}>
              <span className="kicker">
                {id} &nbsp; / &nbsp; {item.category[lang]}
              </span>
              <div className="project-name">
                <h3>{item.title[lang]}</h3>
                {verified ? (
                  <span className="small">
                    {item.clientType[lang]} · {item.year}
                  </span>
                ) : (
                  <span className="badge">{ui.concept[lang]}</span>
                )}
              </div>
            </div>
            <a
              className="project-media"
              href={"#details-" + id}
              aria-label={ui.view[lang] + " · " + item.title[lang]}
            >
              <Image src={item.image} alt={item.alt[lang]} width={1800} height={880} unoptimized />
              <span className="view-badge" aria-hidden="true">
                {ui.view[lang]}
              </span>
            </a>
            <dl id={"details-" + id} className="project-details" data-reveal>
              {(["problem", "role", "delivery"] as const).map((key) => (
                <div key={key}>
                  <dt>{ui[key][lang]}</dt>
                  <dd>{item[key][lang]}</dd>
                </div>
              ))}
              <div>
                <dt>{verified ? ui.outcome[lang] : ui.target[lang]}</dt>
                <dd>
                  {item.metric[lang]}
                  {verified && (
                    <>
                      {" "}
                      · {item.result[lang]}{" "}
                      <a className="inline-flex items-center" href={item.source}>
                        {ui.source[lang]}
                        <Arrow angle={-45} />
                      </a>
                    </>
                  )}
                </dd>
              </div>
            </dl>
          </article>
        );
      })}
    </section>
  );
}

function Testimonials({ lang }: { lang: Lang }) {
  if (!quotes.length) return null;
  return (
    <section id="testimonials" className="section frame">
      <Heading title={ui.quotes} lang={lang} />
      {quotes.map((item) => (
        <figure className="testimonial" key={item.name.en + item.source.en}>
          <blockquote cite={item.url}>{item.quote[lang]}</blockquote>
          <figcaption>
            {item.name[lang]} · {item.role[lang]} ·{" "}
            <cite>{item.url ? <a href={item.url}>{item.source[lang]} ↗</a> : item.source[lang]}</cite>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}

function Contact({ lang }: { lang: Lang }) {
  const configured = ready(profile.email);
  return (
    <footer id="collaboration">
      <div className="frame">
        <Heading title={ui.collaborate} lang={lang} />
        <div className="grid gap-6 md:grid-cols-3">
          {offers.map(([title, body]) => (
            <article className="offer" key={title.en}>
              <h3>{title[lang]}</h3>
              <p>{body[lang]}</p>
            </article>
          ))}
        </div>
        <div id="contact" className="contact-grid">
          <div>
            <h3>{ui.write[lang]}</h3>
            {configured && (
              <a className="direct" href={"mailto:" + profile.email}>
                {profile.email}
                <Arrow angle={-45} />
              </a>
            )}
            <a className="direct" href={profile.social.href}>
              {profile.social.name}
              <Arrow angle={-45} />
            </a>
            <p>
              {ui.response[lang]} ·{" "}
              {ready(profile.response[lang]) ? profile.response[lang] : ui.unconfirmed[lang]}
            </p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!configured) return;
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
              <p id="send-note">{configured ? ui.mail[lang] : ui.unavailable[lang]}</p>
              <button className="pill" disabled={!configured} aria-describedby="send-note">
                {ui.send[lang]}
                <Arrow angle={-45} />
              </button>
            </div>
          </form>
        </div>
        <div className="footline flex items-center gap-4 justify-between">
          <span className="wordmark">{profile.name}</span>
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
        <Intro lang={lang} />
        {evidence.length > 0 && (
          <section className="frame evidence" id="outcomes" aria-label={ui.evidence[lang]}>
            <dl className="grid grid-cols-3" data-reveal>
              {evidence.map(({ label, value }) => (
                <div key={label.en} className="flex flex-col-reverse justify-end">
                  <dt>{label[lang]}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <Work lang={lang} />
        <section className="frame section" id="method">
          <Heading title={ui.method} lang={lang} />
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
          <Heading title={ui.lab} lang={lang} />
          <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
            {experiments.map((item) => {
              const art = (
                <div className="relative overflow-hidden rounded-2xl">
                  <Image src={item.image} alt="" width={900} height={780} unoptimized />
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
                  <div className="experiment-caption">
                    {item.tag[lang]}
                    {!item.tested && <span className="badge">{ui.proposal[lang]}</span>}
                  </div>
                  <h3>{item.title[lang]}</h3>
                  <p>{item.hypothesis[lang]}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="frame section" id="skills">
          <Heading title={ui.skills} lang={lang} />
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
          <Heading title={ui.about} lang={lang} />
          <div className="about-grid" data-reveal>
            <div>
              {ready(profile.portrait) && (
                <Image
                  src={profile.portrait}
                  width={160}
                  height={180}
                  alt={profile.name}
                  unoptimized
                  className="rounded-xl mb-5"
                />
              )}
              <h3>
                {profile.name} · {profile.chineseName}
              </h3>
              <p className="small">
                {profile.location[lang]} / {profile.languages[lang]}
              </p>
              {ready(profile.pastEmployer) && (
                <p className="small">
                  {ui.previous[lang]} · {profile.pastEmployer}
                </p>
              )}
            </div>
            <div>
              {profile.bio.map((copy) => (
                <p key={copy.en}>{copy[lang]}</p>
              ))}
            </div>
          </div>
        </section>
        <Testimonials lang={lang} />
      </main>
      <Contact lang={lang} />
      <ScrollTools lang={lang} chapters={chapters} />
      <StylePicker lang={lang} />
    </>
  );
}
