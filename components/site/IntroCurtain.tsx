"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

// Opening titles on every full page load. The four arms of the Foxmen mark spin in from the dark
// and lock together, a light streak and a ring fire, the wordmark rises beside it, and then the
// dark window lifts away over a purple second layer to show the page.
// It is server-rendered and timed in CSS (intro.css), so it covers the page from the first paint,
// before any JavaScript runs. This script only tidies up: it lets the page's reveal animations
// start as the window lifts, removes the layer when it is done, and skips ahead on a click or key.

const ARMS = [
  "86.85 27.97 86.89 43.89 71.15 43.84 56.73 27.97 27.95 27.97 27.76 1.03 58.44 1 86.89 27.97 86.85 27.97",
  "113.86 58.46 86.94 86.79 86.94 87.06 71.84 87.17 71.82 71.42 86.85 56.91 86.85 28.01 113.83 27.83 113.86 58.46",
  "86.76 86.88 57.23 86.88 43.09 71.99 27.75 72 27.86 86.88 27.86 86.93 27.9 86.97 56.27 113.86 86.95 113.83 86.76 86.88",
  "28.02 57.23 28.13 86.84 1.15 87.13 1 56.49 27.77 28.12 27.87 28.01 27.91 28.01 42.49 27.91 42.5 43.25 28.02 57.23",
];
const NAME = "Foxmen";

// The Foxmen mark as four separately animatable arms (one svg each, sharing the mark's viewBox,
// so each rotates and scales around the centre of the mark). Also used by the page-change curtain.
export function MarkArms({ className }: { className: string }) {
  return ARMS.map((p, i) => (
    <svg key={i} className={className} style={{ "--i": i } as CSSProperties} viewBox="0 0 114.86 114.86">
      <polygon points={p} />
    </svg>
  ));
}
// Keep in step with intro.css: the window starts to lift at LIFT and everything is gone by END.
const LIFT = 1700, END = 2700;

export default function IntroCurtain() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    let released = false, t1: ReturnType<typeof setTimeout> | undefined, t2: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      if (released) return; released = true;
      el.removeAttribute("data-intro-hold");
      dispatchEvent(new Event("fx:reveal"));
    };
    const finish = () => { release(); setGone(true); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = setTimeout(finish, 0); return () => clearTimeout(t); }

    const anims = typeof el.getAnimations === "function" ? el.getAnimations({ subtree: true }) : [];
    // CSS animations started at the first paint, which may be well before hydration: read how far in we are.
    const elapsed = () => anims.reduce((m, a) => Math.max(m, Number(a.currentTime) || 0), 0);
    const plan = () => {
      clearTimeout(t1); clearTimeout(t2);
      const at = elapsed();
      t1 = setTimeout(release, Math.max(0, LIFT + 140 - at));
      t2 = setTimeout(finish, Math.max(0, END - at));
    };
    if (!anims.length) { t2 = setTimeout(finish, END); return () => clearTimeout(t2); }
    plan();

    const skip = () => {
      if (elapsed() >= LIFT) return;
      anims.forEach(a => { if ((Number(a.currentTime) || 0) < LIFT) a.currentTime = LIFT; });
      plan();
    };
    const opts = { passive: true } as const;
    addEventListener("pointerdown", skip, opts);
    addEventListener("keydown", skip);
    addEventListener("wheel", skip, opts);
    addEventListener("touchmove", skip, opts);
    return () => {
      clearTimeout(t1); clearTimeout(t2);
      removeEventListener("pointerdown", skip); removeEventListener("keydown", skip);
      removeEventListener("wheel", skip); removeEventListener("touchmove", skip);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={ref} className="fxi" data-intro-hold="" aria-hidden="true">
      <div className="fxi-under" />
      <div className="fxi-win">
        <div className="fxi-glow" />
        <div className="fxi-grain" />
        <div className="fxi-corners"><i /><i /><i /><i /></div>
        <div className="fxi-streak" />
        <div className="fxi-stage">
          <div className="fxi-lock">
            <div className="fxi-mark">
              <span className="fxi-ring" />
              <span className="fxi-flash" />
              <MarkArms className="fxi-arm" />
            </div>
            <div className="fxi-word">
              <span className="fxi-name">
                {NAME.split("").map((c, i) => <b key={i} style={{ "--i": i } as CSSProperties}>{c}</b>)}
              </span>
              <span className="fxi-sub">Studio</span>
            </div>
          </div>
        </div>
        <div className="fxi-hud">
          <span className="fxi-tag">Websites · Online stores · AI</span>
          <span className="fxi-count" />
        </div>
        <div className="fxi-bar" />
      </div>
    </div>
  );
}
