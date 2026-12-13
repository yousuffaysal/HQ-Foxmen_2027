"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// Hero corner on desktop: the fox shouts your business through a megaphone and the things an owner
// actually wants pop out of it: orders, bookings, reviews, messages, payments. Each one floats up
// and drifts away as the next arrives. Speaks to the result, not the code. Styles in home.css (hv-*).

const I = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = {
  bag: I(<><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>),
  cal: I(<><rect x="4" y="5" width="16" height="15" rx="2.5" /><path d="M4 10h16M9 3v4M15 3v4" /><path d="m9.5 15 1.8 1.8 3.4-3.6" /></>),
  star: I(<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" />),
  chat: I(<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12z" />),
  pin: I(<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>),
  card: I(<><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18M7 15h3" /></>),
};
type Ping = { t: string; d: string; ic: keyof typeof ICONS; bg: string; fg: string };
const PINGS: Ping[] = [
  { t: "New order", d: "2 × Rose bouquet · $96", ic: "bag", bg: "#D4E43A", fg: "#1F1712" },
  { t: "New booking", d: "Friday, 10:30 am", ic: "cal", bg: "#B86CF9", fg: "#1F1712" },
  { t: "New 5-star review", d: "“Ordering was so easy!”", ic: "star", bg: "#F2B33D", fg: "#1F1712" },
  { t: "New message", d: "“Do you deliver today?”", ic: "chat", bg: "#1F1712", fg: "#F3EEE4" },
  { t: "Found you on Google", d: "Searched “florist near me”", ic: "pin", bg: "#EF4335", fg: "#FAF7F1" },
  { t: "Payment received", d: "$240.00 · paid online", ic: "card", bg: "#F3EEE4", fg: "#1F1712" },
];
const EVERY = 2300, START = 3;

export default function HeroShout() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(START);

  useEffect(() => {
    const el = ref.current; if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      const on = seen && !document.hidden;
      if (on && !timer) timer = setInterval(() => setN(v => v + 1), EVERY);
      if (!on && timer) { clearInterval(timer); timer = undefined; }
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); clearInterval(timer); };
  }, []);

  const chips: ReactNode[] = [];
  for (let s = Math.max(0, n - 5); s < n; s++) {
    const p = PINGS[s % PINGS.length];
    chips.push(
      <div key={s} className="hv-chip" data-age={n - 1 - s} style={{ "--bg": p.bg, "--fg": p.fg } as CSSProperties}>
        <span className="hv-ic">{ICONS[p.ic]}</span>
        <span className="hv-tx"><b>{p.t}</b><small>{p.d}</small></span>
        <em>now</em>
      </div>,
    );
  }

  return (
    <div ref={ref} className="hv" aria-hidden="true">
      <span className="hv-shadow" />
      <div className="hv-fox" data-beat={n % 2}>
        <span className="hv-waves"><i /><i /><i /></span>
        <img
          src="/mascots/fox/05-announcement-sm.webp"
          srcSet="/mascots/fox/05-announcement-sm.webp 560w, /mascots/fox/05-announcement.webp 880w"
          sizes="(min-width: 1100px) 22vw, 1px" alt="" loading="lazy" decoding="async"
        />
      </div>
      {chips}
    </div>
  );
}
