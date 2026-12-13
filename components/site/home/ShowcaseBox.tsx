"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// The dark box under the home hero: a "mission control" scene for an international store.
// An orbit of services around the studio mark, with live widgets around it: revenue that grows as
// orders arrive from different cities, PageSpeed gauges, an AI shop assistant and a deploy terminal.
// The ASCII wave (data-wave), scale-in (data-scale) and mouse parallax (data-depth) come from the
// site runtime. Styles live in home.css (sc-*). Every loop pauses while the box is off screen.

const ORDERS: [string, number][] = [
  ["London", 129], ["Toronto", 86.5], ["Dubai", 240], ["Sydney", 64.9], ["New York", 312], ["Berlin", 98], ["Singapore", 175], ["Paris", 142],
];
const BASE = 48920;
const CHAT = [
  { u: 1, t: "Hi! Do you ship to Canada?" },
  { u: 0, t: "Yes, tracked delivery in 3 to 5 days. Want the Linen Shirt in size M?" },
  { u: 1, t: "Yes please, add it to my cart." },
  { u: 0, t: "Done. Your cart is ready and checkout takes 30 seconds." },
];
// Chat timeline, one step per beat: message index shown, or -1 for "typing".
const CHAT_STEPS = [[0], [0, -1], [0, 1], [0, 1, 2], [0, 1, 2, -1], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]];
const CMD = "git push origin main";
const T_BUILD = 20, T_OK = 10, T_LIVE = 34;
const GAUGES = [{ v: 100, l: "Speed" }, { v: 100, l: "SEO" }, { v: 98, l: "Access" }];
const SPARK = [8, 14, 11, 19, 17, 25, 22, 31, 28, 36, 34, 43, 41, 52];

const ICONS: Record<string, ReactNode> = {
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17" /></>,
  spark: <path d="M12 3.5l2 5.6 5.5 2.4-5.5 2.4-2 5.6-2-5.6-5.5-2.4 5.5-2.4z" />,
  cube: <path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM12 12l7.5-4.3M12 12v8.5M12 12L4.5 7.7" />,
  bag: <><path d="M5.5 8.5h13l-1 11h-11z" /><path d="M9 8.5a3 3 0 0 1 6 0" /></>,
  app: <><rect x="7" y="3.5" width="10" height="17" rx="2.2" /><path d="M11 17h2" /></>,
  chart: <path d="M4 19.5h16M6.5 15l4-4.2 3 3 4.5-5.6" />,
};
const NODES = [
  { ring: 1, a: -150, t: "Websites", i: "globe" },
  { ring: 1, a: -30, t: "AI agents", i: "spark" },
  { ring: 1, a: 90, t: "3D web", i: "cube" },
  { ring: 2, a: -95, t: "Online stores", i: "bag" },
  { ring: 2, a: 25, t: "Apps", i: "app" },
  { ring: 2, a: 145, t: "Growth", i: "chart" },
];
const RINGS = [{ r: "33cqw", t: "70s", rev: false }, { r: "46cqw", t: "96s", rev: true }];
const v = (o: Record<string, string | number>) => o as CSSProperties;
const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

// Eases a displayed number toward its target whenever the target changes.
function useTween(target: number, ms = 1400) {
  const [val, setVal] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    const from = cur.current, t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      cur.current = from + (target - from) * e;
      setVal(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return val;
}

// Runs fn every ms while `on`.
function useTicker(on: boolean, ms: number, fn: () => void) {
  const f = useRef(fn);
  useEffect(() => { f.current = fn; });
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => f.current(), ms);
    return () => clearInterval(t);
  }, [on, ms]);
}

export default function ShowcaseBox() {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);
  const [orders, setOrders] = useState({ n: 0, sum: 0 });
  const [chat, setChat] = useState(0);
  const [term, setTerm] = useState(0);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setSeen(true);
      setLive(e.isIntersecting && !reduce);
      setStill(reduce);
    }, { threshold: 0.2 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useTicker(live, 3400, () => setOrders(o => ({ n: o.n + 1, sum: o.sum + ORDERS[o.n % ORDERS.length][1] })));
  useTicker(live, 1500, () => setChat(c => (c + 1) % CHAT_STEPS.length));
  useTicker(live, 95, () => setTerm(t => (t + 1) % (CMD.length + T_BUILD + T_OK + T_LIVE)));

  const revenue = useTween(seen ? BASE + orders.sum : 0, seen && orders.n === 0 ? 1800 : 900);
  const gauge = useTween(seen ? 1 : 0, 1700);
  const last = orders.n > 0 ? ORDERS[(orders.n - 1) % ORDERS.length] : null;

  const steps = still ? CHAT_STEPS[CHAT_STEPS.length - 1] : CHAT_STEPS[chat];
  const t = still ? CMD.length + T_BUILD + T_OK : term;
  const typed = CMD.slice(0, Math.min(t, CMD.length));
  const pct = Math.max(0, Math.min(1, (t - CMD.length) / T_BUILD));
  const blocks = Math.round(pct * 12);

  const max = Math.max(...SPARK), W = 260, H = 56;
  const pts = SPARK.map((y, k) => [(k / (SPARK.length - 1)) * W, H - 4 - (y / max) * (H - 10)]);
  const line = pts.map((p, k) => (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");

  return (
    <section data-scale="1" className="sc-sec">
      <div ref={box} className={seen ? "sc-box sc-seen" : "sc-box"}>
        <pre data-wave="1" aria-hidden="true" className="sc-wave"></pre>
        <div className="sc-glow" aria-hidden="true"></div>

        <div className="sc-orbit" aria-hidden="true">
          <div className="sc-sweep" />
          <svg className="sc-rings" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="20" /><circle cx="50" cy="50" r="33" className="dash" /><circle cx="50" cy="50" r="46" />
          </svg>
          <div className="sc-ring" style={v({ "--t": "12s" })}>
            <div className="sc-node" style={v({ "--a": "0deg", "--r": "20cqw" })}><span className="sc-comet" /></div>
            <div className="sc-node" style={v({ "--a": "180deg", "--r": "20cqw" })}><span className="sc-comet" /></div>
          </div>
          {RINGS.map((ring, ri) => (
            <div key={ri} className={ring.rev ? "sc-ring rev" : "sc-ring"} style={v({ "--t": ring.t })}>
              {NODES.filter(n => n.ring === ri + 1).map(n => (
                <div key={n.t} className="sc-node" style={v({ "--a": n.a + "deg", "--r": ring.r })}>
                  <span className="sc-chip-c"><span className="sc-chip">
                    <i><svg viewBox="0 0 24 24">{ICONS[n.i]}</svg></i>{n.t}
                  </span></span>
                </div>
              ))}
            </div>
          ))}
          <div className="sc-core">
            <span className="sc-pulse" /><span className="sc-pulse d2" />
            <img src="/assets/logo.png" alt="" />
          </div>
        </div>

        <div className="sc-stage">
          {/* Revenue + incoming orders */}
          <div data-depth="18" className="sc-pos sc-a">
            <div className="sc-card sc-cream">
              <div className="sc-row"><span className="sc-dot" />Online store<span className="sc-badge">+38%</span></div>
              <div className="sc-big">{money(revenue)}</div>
              <div className="sc-sub">Revenue this month</div>
              <div className="sc-spark">
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                  <defs><linearGradient id="sc-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#B86CF9" stopOpacity=".45" /><stop offset="1" stopColor="#B86CF9" stopOpacity="0" /></linearGradient></defs>
                  <path className="ar" d={`${line}L${W} ${H}L0 ${H}Z`} />
                  <path className="ln" d={line} pathLength={1} vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="sc-end" style={v({ left: "100%", top: (pts[pts.length - 1][1] / H) * 100 + "%" })} />
              </div>
              <div className="sc-order">
                {last ? (
                  <div key={orders.n} className="sc-order-in">
                    <span className="sc-oi"><svg viewBox="0 0 24 24">{ICONS.bag}</svg></span>
                    <span><span className="sc-pre">Order from </span><b>{last[0]}</b></span>
                    <b className="sc-amt">+${last[1].toFixed(2)}</b>
                  </div>
                ) : (
                  <div className="sc-order-in sc-wait"><span className="sc-oi"><svg viewBox="0 0 24 24">{ICONS.globe}</svg></span>Selling worldwide</div>
                )}
              </div>
            </div>
          </div>

          {/* PageSpeed gauges */}
          <div data-depth="-26" className="sc-pos sc-b">
            <div className="sc-card sc-purple">
              <div className="sc-row">PageSpeed<span className="sc-tag">mobile</span></div>
              <div className="sc-gauges">
                {GAUGES.map(g => (
                  <div key={g.l} className="sc-g">
                    <svg viewBox="0 0 48 48"><circle className="tr" cx="24" cy="24" r="20" /><circle className="fg" cx="24" cy="24" r="20" pathLength={100} style={v({ strokeDashoffset: 100 - g.v * gauge })} /></svg>
                    <b>{Math.round(g.v * gauge)}</b>
                    <span>{g.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI shop assistant */}
          <div data-depth="24" className="sc-pos sc-c">
            <div className="sc-card sc-paper">
              <div className="sc-row">
                <img src="/assets/isaac.svg" alt="" className="sc-av" />Store assistant<span className="sc-dot sc-r" />
              </div>
              <div className="sc-msgs">
                {steps.map((k, j) => (k < 0
                  ? <div key={"typing" + j} className="sc-msg sc-typing"><i /><i /><i /></div>
                  : <div key={k} className={CHAT[k].u ? "sc-msg me fx-msg" : "sc-msg fx-msg"}>{CHAT[k].t}</div>))}
              </div>
            </div>
          </div>

          {/* Deploy terminal */}
          <div data-depth="34" className="sc-pos sc-d">
            <div className="sc-card sc-paper sc-term">
              <div className="sc-tbar"><i /><i /><i /><span>deploy</span></div>
              <div><span className="sc-mut">~/yourbrand $</span> {typed}{t < CMD.length ? <span className="sc-caret" /> : null}</div>
              <div style={v({ visibility: t >= CMD.length ? "visible" : "hidden" })}>build <span className="sc-bar">{"█".repeat(blocks)}<span>{"░".repeat(12 - blocks)}</span></span> {Math.round(pct * 100)}%</div>
              <div className="sc-ok" style={v({ visibility: t >= CMD.length + T_BUILD ? "visible" : "hidden" })}>✓ 42 pages built in 38s</div>
              <div className="sc-ok" style={v({ visibility: t >= CMD.length + T_BUILD + T_OK ? "visible" : "hidden" })}><i className="sc-sq" />Live on yourbrand.com</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
