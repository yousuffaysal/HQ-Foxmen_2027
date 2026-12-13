"use client";
import { useEffect, useRef, useState } from "react";

// Hero corner on desktop: a code editor that types itself while the detective fox reads every
// line through his magnifier. When the last line lands, the build passes and the fox reports
// no bugs, then it starts over. Pauses off screen and in background tabs. Styles in home.css (hc-*).

type Tok = [string, string];
const LINES: Tok[][] = [
  [["// handmade at foxmen.studio", "c"]],
  [["export default ", "k"], ["function ", "k"], ["Shop", "f"], ["() {", "p"]],
  [["  const ", "k"], ["cart", "p"], [" = ", "p"], ["useCart", "f"], ["();", "p"]],
  [["  return ", "k"], ["<Checkout ", "t"], ["cart", "f"], ["={cart} ", "p"], ["/>", "t"], [";", "p"]],
  [["}", "p"]],
  [["await ", "k"], ["deploy", "f"], ["(", "p"], ["\"yourbrand.com\"", "s"], [");", "p"]],
];
const TOTAL = LINES.reduce((n, l) => n + l.reduce((m, [t]) => m + t.length, 0) + 1, 0);
const TYPE_MS = 42, HOLD_MS = 3200;

export default function HeroCode() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [live, setLive] = useState(false);
  const [reduce] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const shown = reduce ? TOTAL : n;
  const done = shown >= TOTAL;
  useEffect(() => {
    if (!live || reduce) return;
    const t = setTimeout(() => { if (!document.hidden) setN(x => (x >= TOTAL ? 0 : x + 1)); }, done ? HOLD_MS : TYPE_MS);
    return () => clearTimeout(t);
  }, [live, reduce, n, done]);

  // Cut the tokens down to the characters typed so far; the caret follows the last one.
  const rows: Tok[][] = [];
  let left = shown, caretLine = -1;
  for (let li = 0; li < LINES.length; li++) {
    const out: Tok[] = [];
    for (const [t, c] of LINES[li]) {
      if (left <= 0) break;
      out.push([t.slice(0, left), c]);
      left -= t.length;
    }
    if (out.length) caretLine = li;
    left -= 1; // the line break
    rows.push(out);
  }

  return (
    <div ref={ref} className={"hc" + (done ? " is-done" : "")} aria-hidden="true">
      <div className="hc-win">
        <div className="hc-bar"><i /><i /><i /><span>shop.tsx</span><em>{done ? "Deployed" : "Writing"}</em></div>
        <pre className="hc-code">
          {rows.map((r, i) => (
            <div key={i} className="hc-line">
              <span className="hc-ln">{i + 1}</span>
              {r.map(([t, c], j) => <span key={j} className={"hc-" + c}>{t}</span>)}
              {i === caretLine && !done && <span className="hc-cur" />}
            </div>
          ))}
        </pre>
        <div className="hc-ok"><b>✓</b> Build passed · live on yourbrand.com</div>
      </div>
      <img className="hc-fox" src="/mascots/fox/07-debugging-sm.webp" alt="" width={280} height={239} decoding="async" />
      <div className="hc-chip"><span />{done ? "0 bugs found" : "Reading every line…"}</div>
    </div>
  );
}
