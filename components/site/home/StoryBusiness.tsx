"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSite } from "../SiteChrome";

// "The 9 pm call": a pinned, scroll-driven story about an architecture studio that kept losing
// clients after hours. Scrolling scrubs through eleven illustrated scenes. A clock runs through the
// story's hours, the box turns to night for the after-hours scenes, and small cards fly in over
// each scene. Chapter buttons jump to their scene. Styles live in home.css (sb-*).

const ICONS: Record<string, ReactNode> = {
  team: <><circle cx="8" cy="8.5" r="2.6" /><circle cx="16" cy="8.5" r="2.6" /><path d="M3.5 19c.6-3.2 2.4-5 4.5-5s3.9 1.8 4.5 5M11.5 19c.6-3.2 2.4-5 4.5-5s3.9 1.8 4.5 5" /></>,
  missed: <><path d="M5 4.5h3.2l1.6 4-2.1 1.3a10 10 0 0 0 5.5 5.5l1.3-2.1 4 1.6V18a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 6.7a2 2 0 0 1 2-2.2z" /><path d="M15 3.5l5 5M20 3.5l-5 5" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" /></>,
  bot: <><rect x="4" y="7.5" width="16" height="11" rx="3.5" /><path d="M12 7.5V4.5" /><circle cx="12" cy="3.8" r=".9" /><path d="M9 12.5v1M15 12.5v1" /></>,
  check: <path d="M4.5 12.5l5 5 10-11" />,
  spark: <path d="M12 3.5l2 5.6 5.5 2.4-5.5 2.4-2 5.6-2-5.6-5.5-2.4 5.5-2.4z" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17" /></>,
  cal: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M9 14.5l2 2 4-4" /></>,
  doc: <><path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z" /><path d="M9.5 11.5h5M9.5 15h5" /></>,
  pen: <><path d="M4 20l1.2-4.6L15.8 4.8a2.2 2.2 0 0 1 3.2 3.2L8.4 18.6z" /><path d="M13.5 7l3.4 3.4" /></>,
  star: <path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />,
};
type Chip = { i: string; t: string; s?: string; tone?: "red" | "lime" | "lilac" | "dark" };
type Scene = { f: string; ch: number; t: string; c: string; at: number; when: string; night?: boolean; chips: Chip[] };

const CHAPTERS = ["The problem", "The deal", "Delivery", "After hours", "The result", "The reaction"];
// at = minutes after midnight, for the clock hands.
const SCENES: Scene[] = [
  { f: "01-partners", ch: 0, at: 630, when: "10:30 am", t: "Three partners. One demand.", c: "“We design entire office buildings. Why is it so hard for a client to book a meeting with us?”",
    chips: [{ i: "team", t: "Architecture studio", s: "Three partners, one question" }] },
  { f: "02-missed-call", ch: 0, at: 1260, when: "9:00 pm", night: true, t: "The call came at 9 pm.", c: "“We called back in the morning. They’d already booked another firm.” The partners put the missed call on the table.",
    chips: [{ i: "missed", t: "Missed call", s: "New client · 9:00 pm", tone: "red" }, { i: "doc", t: "Next morning", s: "They booked another firm" }] },
  { f: "03-proposal", ch: 1, at: 660, when: "11:00 am", t: "Show the work. Answer the question.", c: "Foxmen proposes a searchable portfolio and an AI assistant. A visitor can see a similar project, ask about the service and book a call.",
    chips: [{ i: "grid", t: "Searchable portfolio" }, { i: "bot", t: "AI assistant", s: "Answers and books calls", tone: "lilac" }] },
  { f: "04-agreement", ch: 1, at: 705, when: "11:45 am", t: "The handshake.", c: "They agree on a simple test. Could a visitor find an office project and book a consultation after the team goes home?",
    chips: [{ i: "check", t: "The test", s: "Book a meeting after hours", tone: "lime" }] },
  { f: "05-departure", ch: 2, at: 730, when: "12:10 pm", t: "A confident goodbye.", c: "“That’s the plan we needed.” The partners leave smiling. Foxmen gets to work on the portfolio and booking system.",
    chips: [{ i: "spark", t: "Work starts", s: "Portfolio + booking system", tone: "dark" }] },
  { f: "06-delivery", ch: 2, at: 1020, when: "Launch day", t: "One site, ready for enquiries.", c: "Foxmen delivers a mobile-friendly site, connects the calendar and tests the chatbot. Pricing decisions go to a partner.",
    chips: [{ i: "globe", t: "Site is live", s: "Calendar connected", tone: "lime" }, { i: "bot", t: "Chatbot tested", tone: "lilac" }] },
  { f: "07-after-hours", ch: 3, at: 1260, when: "9:00 pm", night: true, t: "Another night. Another enquiry.", c: "“Can you redesign our office while we stay open?” The assistant shows a phased renovation and asks about the location and floor area.",
    chips: [{ i: "bot", t: "Assistant online", s: "“Can you redesign our office?”", tone: "lilac" }] },
  { f: "08-booking", ch: 3, at: 1264, when: "9:04 pm", night: true, t: "A meeting before morning.", c: "The visitor shares her brief and picks an open slot for 10 am. Both sides get confirmation. Nobody needs to trade emails about times.",
    chips: [{ i: "cal", t: "Meeting booked", s: "Tomorrow · 10:00 am", tone: "lime" }, { i: "check", t: "Confirmation sent", s: "To both sides" }] },
  { f: "09-brief", ch: 4, at: 570, when: "9:30 am", t: "The partners already know the brief.", c: "The calendar invite includes the space, location and question about staying open. The team brings a phased layout to the first meeting.",
    chips: [{ i: "doc", t: "Brief in the invite", s: "Space · location · timing" }] },
  { f: "10-new-project", ch: 4, at: 600, when: "10:00 am", t: "This time, they win the work.", c: "The client chooses the firm. A relevant project earned her interest. An immediate answer kept it. The architects closed the deal.",
    chips: [{ i: "pen", t: "Contract signed", s: "Project won", tone: "lime" }] },
  { f: "11-happy-clients", ch: 5, at: 690, when: "11:30 am", t: "“You kept the door open.”", c: "“Last time, we missed the call. This time, we met the client and won the project. Thank you, Foxmen!”",
    chips: [{ i: "star", t: "★★★★★", s: "“You kept the door open.”", tone: "dark" }] },
];
const N = SCENES.length;
const RANGES = CHAPTERS.map((_, c) => { const ix = SCENES.map((s, i) => (s.ch === c ? i : -1)).filter(i => i >= 0); return [ix[0], ix[ix.length - 1]]; });
// Clock hands only ever move forward: each scene's time is pushed on by 12 hours until it is later.
const HANDS = (() => { let prev = -1; return SCENES.map(s => { let m = s.at; while (m <= prev) m += 720; prev = m; return m; }); })();
const pad = (n: number) => String(n).padStart(2, "0");
const v = (o: Record<string, string | number>) => o as CSSProperties;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
// Positions of the purple glow behind the stage, one per scene.
// Stars for the night scenes: left %, top %, size px.
const STARS = [[4, 9, 2], [12, 22, 3], [22, 7, 2], [31, 17, 2], [8, 41, 2], [27, 33, 3], [36, 6, 2], [17, 56, 2], [3, 70, 3], [33, 62, 2], [24, 84, 2], [11, 90, 2], [38, 46, 2], [52, 3, 2], [70, 2.5, 3], [88, 4, 2]];
const GLOW = [[30, 60], [70, 40], [40, 30], [60, 65], [25, 45], [65, 55], [35, 35], [70, 60], [40, 65], [60, 35], [50, 50]];

function Icon({ i }: { i: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[i]}</svg>;
}

export default function StoryBusiness() {
  const site = useSite();
  const secRef = useRef<HTMLElement>(null);
  const fillRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [reach, setReach] = useState(-1);

  useEffect(() => {
    const sec = secRef.current; if (!sec) return;
    let raf = 0, vis = false, last = -1;
    const tick = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const span = r.height - innerHeight;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      const f = p * N;
      const idx = Math.min(N - 1, Math.floor(f));
      if (idx !== last) { last = idx; setActive(idx); setReach(x => Math.max(x, idx + 2)); }
      sec.style.setProperty("--sb-k", clamp(f - idx).toFixed(3));
      RANGES.forEach(([a, b], c) => { const el = fillRefs.current[c]; if (el) el.style.transform = `scaleX(${clamp((f - a) / (b - a + 1)).toFixed(3)})`; });
      if (vis) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      vis = e.isIntersecting;
      if (vis) { setReach(x => Math.max(x, 1)); if (!raf) raf = requestAnimationFrame(tick); }
    }, { rootMargin: "60% 0px" });
    io.observe(sec);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const jump = (c: number) => {
    const sec = secRef.current; if (!sec) return;
    const top = sec.getBoundingClientRect().top + scrollY;
    const span = sec.offsetHeight - innerHeight;
    site.scrollTo(Math.round(top + ((RANGES[c][0] + 0.2) / N) * span));
  };

  const s = SCENES[active];
  const state = (i: number) => (i === active ? " is-on" : i < active ? " is-past" : "");
  const g = GLOW[active];

  return (
    <>
      <section className="sb-intro" aria-labelledby="sb-title">
        <div className="wk-wrap wk-head">
          <div>
            <div data-reveal="1" className="wk-eyebrow"><i />A business story</div>
            <h2 id="sb-title" data-reveal="1" className="wk-title">From a missed call<br />to a <mark>won project.</mark></h2>
          </div>
          <div data-reveal="1" data-delay="120" className="wk-aside">
            <p>An architecture studio kept losing new clients after office hours. Scroll through how we fixed it, one scene at a time.</p>
            <div className="wk-count">Illustrated story · <b>{pad(N)}</b> scenes</div>
          </div>
        </div>
      </section>
      <section ref={secRef} className="sb-sec" style={v({ height: `${N * 46 + 100}vh` })} aria-label="The 9 pm call, an illustrated client story">
        <div className="sb-pin">
          <div className={"sb-box" + (s.night ? " sb-night" : "")} style={v({ "--gx": g[0] + "%", "--gy": g[1] + "%" })}>
            <div className="sb-stars" aria-hidden="true">
              {STARS.map(([x, y, r], i) => <i key={i} style={v({ left: x + "%", top: y + "%", width: r, height: r, animationDelay: `${(i * 0.37) % 2.4}s` })} />)}
              <svg className="sb-moon" viewBox="0 0 40 40"><path d="M27 6.5A14 14 0 1 0 33.5 27 11.5 11.5 0 0 1 27 6.5z" /></svg>
            </div>

            <div className="sb-copy">
              <div className="sb-top">
                <span className="sb-pill"><i />The 9 pm call</span>
                <span className="sb-num"><b>{pad(active + 1)}</b> / {pad(N)}</span>
              </div>
              <div className="sb-texts">
                {SCENES.map((x, i) => (
                  <div key={x.f} className={"sb-text" + state(i)} aria-hidden={i !== active}>
                    <div className="sb-ch"><b>{pad(x.ch + 1)}</b>{CHAPTERS[x.ch]}</div>
                    <h3>{x.t}</h3>
                    <p>{x.c}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="sb-stage">
              <div className="sb-stage-in">
                <div className="sb-glow" />
                {SCENES.map((x, i) => (
                  <img key={x.f} className={"sb-img" + state(i)} alt={i === active ? x.t : ""} aria-hidden={i !== active}
                    src={i <= reach ? `/mascots/story-business/${x.f}.webp` : undefined}
                    srcSet={i <= reach ? `/mascots/story-business/${x.f}-sm.webp 640w, /mascots/story-business/${x.f}.webp 1088w` : undefined}
                    sizes="(max-width: 1099px) 92vw, 52vw" decoding="async" draggable={false} />
                ))}
                <div className="sb-chips">
                  {SCENES.map((x, i) => (
                    <div key={x.f} className={"sb-chipset" + state(i)} aria-hidden={i !== active}>
                      {x.chips.map((c, j) => (
                        <div key={j} className={"sb-chip" + (c.tone ? " t-" + c.tone : "")} style={v({ "--d": j * 140 + 260 + "ms" })}>
                          <span className="sb-ic"><Icon i={c.i} /></span>
                          <span><b>{c.t}</b>{c.s && <small>{c.s}</small>}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="sb-clock" aria-label={`Time in the story: ${s.when}`}>
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r="18" className="sb-face" />
                  {Array.from({ length: 12 }, (_, i) => <path key={i} d="M20 4.5v2.6" transform={`rotate(${i * 30} 20 20)`} className="sb-tick" />)}
                  <path d="M20 20V11" className="sb-hand sb-h" style={v({ transform: `rotate(${HANDS[active] * 0.5}deg)` })} />
                  <path d="M20 20V7" className="sb-hand sb-m" style={v({ transform: `rotate(${HANDS[active] * 6}deg)` })} />
                  <circle cx="20" cy="20" r="1.8" className="sb-pinc" />
                </svg>
                <span><small>{s.night ? "After hours" : "Office hours"}</small><b>{s.when}</b></span>
              </div>
            </div>
            <nav className="sb-rail" aria-label="Story chapters">
              {CHAPTERS.map((c, i) => (
                <button key={c} type="button" onClick={() => jump(i)} className={s.ch === i ? "is-on" : s.ch > i ? "is-past" : ""} aria-current={s.ch === i ? "step" : undefined}>
                  <span className="sb-bar"><span ref={el => { fillRefs.current[i] = el; }} /></span>
                  <span className="sb-lab">{c}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
