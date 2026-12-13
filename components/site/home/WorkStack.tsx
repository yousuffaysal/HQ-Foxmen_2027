"use client";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Btn from "../Btn";
import { imgSet } from "@/lib/site/data";

// Home page "Selected work": large stacked project cards. Each card is a bezel (outer box) holding the
// cover screenshot, the next screenshot and an info panel. Cards stick and stack while scrolling; the
// card in front plays a slideshow of its screenshots. Styles live in home.css (wk-*).

export type WorkItem = {
  slug: string; name: string; type: string; url: string; desc: string; tags: string[]; latest: boolean;
  shots: string[]; open?: (e?: MouseEvent) => void;
};

const TONES = ["dark", "sand", "purple"] as const;
const MAX_SHOTS = 4;
const CYCLE_MS = 3200;
const pad = (n: number) => String(n).padStart(2, "0");

// Concave corner that joins the notch to the screenshot edge (filled with the card colour).
const Corner = ({ c }: { c: string }) => (
  <svg className={`cn ${c}`} viewBox="0 0 22 22" aria-hidden="true"><path d="M0 0H22A22 22 0 0 0 0 22Z" /></svg>
);

function Shot({ src, on, alt, sizes }: { src: string; on: boolean; alt: string; sizes: string }) {
  const s = imgSet(src);
  return <img className={on ? "on" : undefined} src={s.src} srcSet={s.srcSet} sizes={s.srcSet ? sizes : undefined} alt={on ? alt : ""} loading="lazy" decoding="async" draggable={false} />;
}

export function WorkCard({ p, i, count, at = 0, playing = false }: { p: WorkItem; i: number; count: number; at?: number; playing?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const shots = p.shots.slice(0, MAX_SHOTS);
  const n = shots.length;
  const cur = n ? at % n : 0;
  const next = n > 1 ? (cur + 1) % n : -1;
  // Only fetch a screenshot once the slideshow is about to show it.
  const load = (k: number) => at >= n - 1 || k <= at + 1;
  return (
    <a className="wk-card" data-tone={TONES[i % TONES.length]} href={`/work/${p.slug}`} onClick={p.open}>
      <div className="wk-main">
        <div className="wk-shots" data-wk-shots="">
          {shots.map((s, k) => (load(k) ? <Shot key={s + k} src={s} on={k === cur} alt={`${p.name} website`} sizes="(min-width:1100px) 62vw, 94vw" /> : null))}
          {!n ? <div className="wk-empty">{p.url || p.name}</div> : null}
        </div>
        <div className="wk-notch">
          <span className="wk-num">{pad(i + 1)}<em> / {pad(count)}</em></span>
          {n > 1 ? <span className="wk-dots" aria-hidden="true">{shots.map((_, k) => <i key={k} className={k === cur ? "on" : undefined} />)}</span> : null}
          {p.latest ? <span className="wk-new">Latest</span> : null}
          <Corner c="cn-l" /><Corner c="cn-t" />
        </div>
        <span className={p.url ? "wk-live" : "wk-live off"}><i /><span>{p.url || "Private build"}</span></span>
      </div>
      <div className="wk-side">
        <div className="wk-sub">
          {n > 1 ? (
            <>
              {shots.map((s, k) => (load(k) ? <Shot key={s + k} src={s} on={k === next} alt="" sizes="(min-width:1100px) 31vw, 94vw" /> : null))}
              <span className="wk-next">Next{playing ? <b key={at}><i /></b> : null}</span>
            </>
          ) : (
            <div className="wk-deco">
              <svg className="wk-grid" aria-hidden="true">
                <defs><pattern id={`wkp${uid}`} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" /></pattern></defs>
                <rect width="100%" height="100%" fill={`url(#wkp${uid})`} />
              </svg>
              <svg className="wk-star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C53 35 65 47 100 50C65 53 53 65 50 100C47 65 35 53 0 50C35 47 47 35 50 0Z" /></svg>
              <p>{p.desc}</p>
            </div>
          )}
        </div>
        <div className="wk-info">
          <svg className="wk-arcs" viewBox="0 0 200 200" aria-hidden="true">
            {[44, 78, 112, 146, 180].map((r, k) => <circle key={r} cx="200" cy="200" r={r} className={k % 2 ? "d" : undefined} />)}
          </svg>
          <div className="wk-top">
            <div className="wk-tags">{p.tags.slice(0, 3).map(t => <span key={t}>{t}</span>)}</div>
            <span className="wk-disc" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
            </span>
          </div>
          <div className="wk-text">
            <h3 className="wk-name">{p.name}</h3>
            {p.type ? <p className="wk-type">{p.type}</p> : null}
          </div>
        </div>
      </div>
      <span className="wk-shade" aria-hidden="true" />
    </a>
  );
}

export default function WorkStack({ items, total, onAll }: { items: WorkItem[]; total: number; onAll?: (e?: MouseEvent) => void }) {
  const ref = useRef<HTMLElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number[]>([]);
  const [active, setActive] = useState(-1);

  // Scroll-driven stack: cards tilt up into place, then shrink and dim as the next card covers them.
  useEffect(() => {
    const sec = ref.current;
    if (!sec) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lis = [...sec.querySelectorAll<HTMLElement>("[data-wk-item]")];
    const parts = lis.map(li => ({ card: li.querySelector<HTMLElement>(".wk-card")!, shade: li.querySelector<HTMLElement>(".wk-shade")!, shots: li.querySelector<HTMLElement>("[data-wk-shots]")!, last: "" }));
    let tops: number[] = [];
    const measure = () => { tops = lis.map(li => parseFloat(getComputedStyle(li).top) || 0); parts.forEach(p => (p.last = "")); };
    measure();
    let raf = 0, vis = false, act = -1;
    const cl = (v: number) => Math.max(0, Math.min(1, v));
    const tick = () => {
      raf = vis ? requestAnimationFrame(tick) : 0;
      const vh = innerHeight, r = lis.map(li => li.getBoundingClientRect()), n = r.length;
      let depth = 0, a = -1;
      for (let i = n - 1; i >= 0; i--) {
        if (i < n - 1) depth += cl((r[i].bottom - r[i + 1].top) / Math.max(1, r[i].height));
        if (a < 0 && r[i].top < vh * 0.5) a = i;
        if (reduce) continue;
        const enter = cl((r[i].top - tops[i]) / (vh * 0.9));
        const s = 1 - 0.045 * Math.min(depth, 3);
        const key = enter.toFixed(3) + "|" + s.toFixed(4);
        const p = parts[i];
        if (key === p.last) continue;
        p.last = key;
        if (enter > 0.001) {
          p.card.style.transformOrigin = "50% 100%";
          p.card.style.transform = `perspective(1800px) rotateX(${(enter * 9).toFixed(2)}deg) scale(${(1 - enter * 0.05).toFixed(4)})`;
          p.shots.style.transform = `translate3d(0,${(enter * -3).toFixed(2)}%,0) scale(${(1 + enter * 0.12).toFixed(4)})`;
        } else {
          p.card.style.transformOrigin = "50% 0%";
          p.card.style.transform = s < 0.9999 ? `scale(${s.toFixed(4)})` : "none";
          p.shots.style.transform = "none";
        }
        p.shade.style.opacity = (Math.min(depth, 2) * 0.24).toFixed(3);
      }
      if (a !== act) { act = a; setActive(a); }
    };
    const io = new IntersectionObserver(([e]) => {
      vis = e.isIntersecting;
      if (vis && !raf) raf = requestAnimationFrame(tick);
      if (!vis && act !== -1) { act = -1; setActive(-1); }
    }, { rootMargin: "120px 0px" });
    io.observe(sec);
    addEventListener("resize", measure);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("resize", measure); };
  }, [items.length]);

  // The card in front plays through its screenshots. Keyed on plain values: the parent re-renders
  // often (hero word rotation) with a fresh items array, which must not restart the timer.
  const count = items.length;
  const frontShots = active >= 0 ? Math.min(items[active]?.shots.length ?? 0, MAX_SHOTS) : 0;
  useEffect(() => {
    if (active < 0 || frontShots < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt(a => { const b = Array.from({ length: count }, (_, i) => a[i] ?? 0); b[active]++; return b; }), CYCLE_MS);
    return () => clearInterval(t);
  }, [active, frontShots, count]);

  // "View case study" bubble that follows a mouse pointer over the cards.
  useEffect(() => {
    const sec = ref.current, el = cursor.current;
    if (!sec || !el || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const loop = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const hit = !!(e.target as Element | null)?.closest?.(".wk-card");
      if (hit !== on) { if (hit && !on) { x = tx; y = ty; } on = hit; el.classList.toggle("on", on); }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => { on = false; el.classList.remove("on"); };
    sec.addEventListener("pointermove", move);
    sec.addEventListener("pointerleave", leave);
    return () => { sec.removeEventListener("pointermove", move); sec.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  if (!items.length) return null;
  return (
    <section ref={ref} className="wk" aria-labelledby="wk-title">
      <div className="wk-wrap">
        <div className="wk-head">
          <div>
            <div data-reveal="1" className="wk-eyebrow"><i />Selected work</div>
            <h2 id="wk-title" data-reveal="1" className="wk-title">Work we&rsquo;re<br /><mark>proud of.</mark></h2>
          </div>
          <div data-reveal="1" data-delay="120" className="wk-aside">
            <p>Online stores, platforms and AI products, designed and coded by hand. Scroll through a few recent launches.</p>
            <div className="wk-count"><b>{pad(items.length)}</b> of {pad(total)} projects</div>
          </div>
        </div>
        <ol className="wk-list wk-cq">
          {items.map((p, i) => (
            <li key={p.slug} data-wk-item="" className="wk-item" style={{ ["--i" as string]: i }}>
              <WorkCard p={p} i={i} count={items.length} at={at[i] ?? 0} playing={i === active} />
            </li>
          ))}
        </ol>
        <div className="wk-foot">
          <Btn label={`All ${total} projects`} variant="dark" href="/work" onClick={onAll} />
        </div>
      </div>
      <div ref={cursor} className="wk-cursor" aria-hidden="true"><span>View<br />case study</span></div>
    </section>
  );
}
