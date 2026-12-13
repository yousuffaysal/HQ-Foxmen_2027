"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSite } from "../SiteChrome";

// "The coffee shop": how we take a small business from orders in the inbox to an online store,
// in six steps of four illustrated scenes each. The scenes of the step in view play by themselves
// (or on click), a small animated card over each step shows the system at work, and a delivery
// tracker docked at the bottom of the screen follows the scroll, with the paper fox riding along
// on his scooter. Styles live in home.css (ss-*).

type Fx = "chaos" | "plan" | "brand" | "flow" | "tests" | "orders";
type Step = { key: string; name: string; head: string; sum: string; fx: Fx; tone: string; scenes: [string, string, string][] };

const STEPS: Step[] = [
  {
    key: "Discover", name: "Discovery", fx: "chaos", tone: "light",
    head: "Find where the orders get lost.",
    sum: "A coffee roaster takes orders by phone, chat and paper slips. We sit with the owners and follow one real order from start to finish.",
    scenes: [
      ["01-inbox", "Orders everywhere.", "A coffee shop takes orders by phone, chat and paper slip. Two people are trying to remember who paid and which bag goes where."],
      ["02-hello", "Meet the owners.", "The founders bring Foxmen a bag of their coffee and a question. Can we sell online without spending all day in our inbox?"],
      ["03-listen", "Start with a real order.", "We ask them to walk us through yesterday’s busiest hour. One customer changed the delivery address in a message nobody saw."],
      ["04-audit", "Find the missing link.", "The same order gets copied three times. Every copy is a chance to miss a change. We mark the steps that should share one record."],
    ],
  },
  {
    key: "Plan", name: "Proposal", fx: "plan", tone: "purple",
    head: "Plan the store around real orders.",
    sum: "A storefront, an order dashboard and a mobile checkout. Each part answers a problem we saw in the shop.",
    scenes: [
      ["05-website", "Give every roast a home.", "A clear storefront lets buyers compare roasts, choose a grind and check delivery costs before paying."],
      ["06-software", "One place for every order.", "The team can see what’s paid, what needs packing and what’s out for delivery. An address change follows the order."],
      ["07-mobile", "Make the next bag easy.", "Start with a mobile checkout. If regulars need saved preferences and quick reorders, a dedicated app can come next."],
      ["08-identity", "Make it unmistakable.", "A cream bean on violet becomes the shop’s signature. The same mark travels from the bag to the checkout screen."],
    ],
  },
  {
    key: "Brand", name: "Identity & agreement", fx: "brand", tone: "sand",
    head: "Give it a face. Agree on the finish line.",
    sum: "A brand that works on the shelf, the feed and the checkout, and a written plan with costs, dates and a first milestone.",
    scenes: [
      ["09-posters", "Take it to the street.", "A launch poster turns a familiar cup into an invitation. A second design puts the new roast front and centre."],
      ["10-social", "From a post to a purchase.", "We pair each launch post with a link to the featured roast. Buyers can go straight from a photo to the right bag."],
      ["11-proposal", "What comes first?", "The proposal sets out costs, dates and responsibilities. Storefront and order tracking come first. The app stays optional."],
      ["12-handshake", "Agree on the finish line.", "Together we define the first milestone. A customer can place an order and the shop can fulfil it without retyping a thing."],
    ],
  },
  {
    key: "Build", name: "Build & automation", fx: "flow", tone: "dark",
    head: "Connect checkout, stock and dispatch.",
    sum: "Every paid order reserves the right bag, prints a packing slip and answers simple questions on its own.",
    scenes: [
      ["13-build", "Connect the moving parts.", "We connect checkout, stock and dispatch. Each paid order reserves the right bag and creates one packing task."],
      ["14-updates", "See the work each week.", "The owners try a working preview and flag a missing grind option. We show the change at the next check-in."],
      ["15-assistant", "Which roast works iced?", "An AI assistant answers from the approved product guide. A refund request goes to a person with the conversation attached."],
      ["16-automation", "Let the order do the admin.", "Payment confirmation triggers a receipt and a packing slip. A missing address pauses the order for the team to review."],
    ],
  },
  {
    key: "Handover", name: "Handover", fx: "tests", tone: "light",
    head: "Test it, teach it, hand over the keys.",
    sum: "We try the awkward cases, train the team and open the store with a real test order.",
    scenes: [
      ["17-testing", "Try the awkward cases.", "We test a failed payment, a double tap and the last bag in stock on phones and laptops. Each should leave a clear order history."],
      ["18-training", "Let the team take over.", "The owners practise adding a roast, correcting an address and issuing a refund before serving a real customer."],
      ["19-handover", "Hand over the keys.", "The owners receive admin access, design files, a short operating guide and a clear way to reach support."],
      ["20-launch", "Open the doors.", "We put the store live, place a test order and check that payment, stock and confirmation all match."],
    ],
  },
  {
    key: "Grow", name: "After launch", fx: "orders", tone: "purple",
    head: "Watch real orders. Improve one thing at a time.",
    sum: "Customers order, share and come back. We review what they do with the owners and keep making it simpler.",
    scenes: [
      ["21-feedback", "The parcel arrives.", "Imagine a customer opening the coffee they chose and sharing a photo. What made ordering easy? What could be clearer?"],
      ["22-recognition", "That’s the purple bag.", "A shopper recognises the bean from the launch poster. The same visual cue connects the shelf, the feed and the store."],
      ["23-care", "What should change next?", "We review checkout drop-offs and support questions with the owners, then test one improvement at a time."],
      ["24-partnership", "More time for coffee.", "Now the owners can follow an order from the first click to the final delivery. What would you like to make simpler in your business?"],
    ],
  },
];
const HOLD = 4600;
const pad = (n: number) => String(n).padStart(2, "0");
const v = (o: Record<string, string | number>) => o as CSSProperties;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

const I: Record<string, ReactNode> = {
  phone: <path d="M5 4.5h3.2l1.6 4-2.1 1.3a10 10 0 0 0 5.5 5.5l1.3-2.1 4 1.6V18a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 6.7a2 2 0 0 1 2-2.2z" />,
  chat: <path d="M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z" />,
  slip: <><path d="M6.5 3.5h11v17l-2.2-1.6-2.2 1.6-2.2-1.6-2.2 1.6-2.2-1.6z" /><path d="M9.5 8.5h5M9.5 12h5" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  bag: <><path d="M5.5 8.5h13l-1 11h-11z" /><path d="M9 8.5a3 3 0 0 1 6 0" /></>,
};
const Ico = ({ i }: { i: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[i]}</svg>;

// The small animated card over each step's scenes.
function FxCard({ fx }: { fx: Fx }) {
  const d = (n: number) => v({ "--d": n * 0.45 + "s" });
  if (fx === "chaos") return (
    <div className="ss-fx ss-chaos">
      <div className="ss-fx-t">Today’s orders <em>3 unread</em></div>
      {[["phone", "Phone", "2 bags, pay later?"], ["chat", "Chat", "Change my address!"], ["slip", "Paper slip", "Who paid for this?"]].map(([i, a, b], n) => (
        <div key={a} className="ss-row" style={d(n)}><span className="ss-ri"><Ico i={i} /></span><span><b>{a}</b><small>{b}</small></span><i className="ss-dot" /></div>
      ))}
    </div>
  );
  if (fx === "plan") return (
    <div className="ss-fx ss-plan">
      <div className="ss-fx-t">The plan</div>
      {["Storefront", "Order dashboard", "Mobile checkout", "Brand mark"].map((t, n) => (
        <div key={t} className="ss-row" style={d(n)}><span className="ss-tick"><Ico i="check" /></span>{t}</div>
      ))}
    </div>
  );
  if (fx === "brand") return (
    <div className="ss-fx ss-brand">
      <div className="ss-fx-t">Brand kit</div>
      <div className="ss-sw">{["#6B3FB8", "#F1E5CC", "#D4E43A", "#1F1712"].map((c, n) => <i key={c} style={v({ background: c, "--d": n * 0.15 + "s" })} />)}</div>
      <div className="ss-row ss-ok" style={d(2)}><span className="ss-tick"><Ico i="check" /></span>Milestone 1 agreed</div>
    </div>
  );
  if (fx === "flow") return (
    <div className="ss-fx ss-flow">
      <div className="ss-fx-t">Every paid order</div>
      <div className="ss-pipe">
        {["Paid", "Receipt", "Packing slip", "Dispatched"].map((t, n) => (
          <span key={t} className="ss-node" style={v({ "--d": n * 0.7 + "s" })}>{t}</span>
        ))}
      </div>
    </div>
  );
  if (fx === "tests") return (
    <div className="ss-fx ss-tests">
      <div className="ss-fx-t">Launch checks</div>
      {["Failed payment", "Double tap", "Last bag in stock", "Phone and laptop"].map((t, n) => (
        <div key={t} className="ss-row" style={d(n)}><span className="ss-spin"><Ico i="check" /></span>{t}</div>
      ))}
    </div>
  );
  return (
    <div className="ss-fx ss-orders">
      <div className="ss-fx-t">New orders <em className="ss-live">Live</em></div>
      <div className="ss-feed">
        {[["House Blend", "250 g"], ["Ethiopia Natural", "500 g"], ["Decaf Colombia", "250 g"], ["Espresso Roast", "1 kg"]].map(([a, b], n) => (
          <div key={a} className="ss-toast" style={v({ "--d": n * 1.5 + "s" })}><span className="ss-ri"><Ico i="bag" /></span><span><b>{a}</b><small>{b} · just now</small></span></div>
        ))}
      </div>
    </div>
  );
}

export default function StoryShop() {
  const site = useSite();
  const wrapRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const routeRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(-1);
  const [sel, setSel] = useState<number[]>(() => STEPS.map(() => 0));
  const [held, setHeld] = useState(false);
  const [near, setNear] = useState<boolean[]>(() => STEPS.map(() => false));
  const [seen, setSeen] = useState<boolean[]>(() => STEPS.map(() => false));
  // Safe to read on first render: nothing in the first markup depends on it (no step is active yet).
  const [reduce] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Which step is in the middle of the screen, how far along the route we are, and lazy images.
  useEffect(() => {
    const wrap = wrapRef.current; if (!wrap) return;
    let raf = 0, vis = false, last = -2;
    const tick = () => {
      raf = 0;
      const mid = innerHeight * 0.5;
      const els = stepRefs.current;
      let c = -1;
      els.forEach((el, i) => { if (el && el.getBoundingClientRect().top < mid) c = i; });
      const first = els[0]?.getBoundingClientRect(), lastEl = els[els.length - 1]?.getBoundingClientRect();
      if (first && lastEl) {
        const p = clamp((mid - first.top) / Math.max(1, lastEl.bottom - first.top));
        routeRef.current?.style.setProperty("--p", p.toFixed(4));
        if (lastEl.bottom < mid * 0.6) c = -1;
      }
      if (c !== last) { last = c; setCur(c); setHeld(false); }
      if (vis) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: "20% 0px" });
    io.observe(wrap);
    // Load a step's pictures well before it scrolls in; play its entrance once it is on screen.
    const mark = (set: typeof setNear) => (es: IntersectionObserverEntry[]) => es.forEach(e => {
      const i = stepRefs.current.indexOf(e.target as HTMLElement);
      if (i >= 0 && e.isIntersecting) set(n => (n[i] ? n : n.map((x, k) => x || k === i)));
    });
    const io2 = new IntersectionObserver(mark(setNear), { rootMargin: "90% 0px" });
    const io3 = new IntersectionObserver(mark(setSeen), { threshold: 0.12 });
    stepRefs.current.forEach(el => { if (el) { io2.observe(el); io3.observe(el); } });
    return () => { io.disconnect(); io2.disconnect(); io3.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // Play the scenes of the step in view.
  const curSel = cur >= 0 ? sel[cur] : 0;
  useEffect(() => {
    if (cur < 0 || reduce) return;
    const t = setTimeout(() => { setHeld(false); setSel(s => s.map((x, i) => (i === cur ? (x + 1) % 4 : x))); }, held ? HOLD * 2 : HOLD);
    return () => clearTimeout(t);
  }, [cur, curSel, held, reduce]);

  const pick = (i: number, k: number) => { setSel(s => s.map((x, j) => (j === i ? k : x))); setHeld(true); };
  const jump = (i: number) => {
    const el = stepRefs.current[i]; if (!el) return;
    site.scrollTo(Math.round(el.getBoundingClientRect().top + scrollY - Math.min(120, innerHeight * 0.14)));
  };
  const step = cur >= 0 ? STEPS[cur] : STEPS[0];

  return (
    <section className="ss" aria-labelledby="ss-title">
      <div className="wk-wrap wk-head">
        <div>
          <div data-reveal="1" className="wk-eyebrow"><i />An online store story</div>
          <h2 id="ss-title" data-reveal="1" className="wk-title">From a busy inbox<br />to a <mark>busy store.</mark></h2>
        </div>
        <div data-reveal="1" data-delay="120" className="wk-aside">
          <p>How we help a small shop sell online, step by step: from orders lost in chat to a store that takes payment, tracks stock and books the delivery.</p>
          <div className="wk-count">Illustrated story · <b>{pad(STEPS.length)}</b> steps</div>
        </div>
      </div>

      <div ref={wrapRef} className="ss-steps">
        {STEPS.map((st, i) => {
          const k = sel[i], on = cur === i;
          return (
            <article key={st.key} ref={el => { stepRefs.current[i] = el; }} className={`ss-step t-${st.tone}${on ? " is-cur" : ""}${seen[i] ? " is-seen" : ""}`} aria-labelledby={`ss-h-${i}`}>
              <header className="ss-head">
                <div>
                  <div className="ss-n"><b>Step {pad(i + 1)}</b><span>{st.name}</span></div>
                  <h3 id={`ss-h-${i}`}>{st.head}</h3>
                </div>
                <p>{st.sum}</p>
              </header>
              <div className="ss-body">
                <div className="ss-vis">
                <div className="ss-stage">
                  {st.scenes.map(([f, t], j) => (
                    <img key={f} className={"ss-img" + (j === k ? " is-on" : "")} alt={j === k ? t : ""} aria-hidden={j !== k}
                      src={near[i] ? `/mascots/story-shop/${f}.webp` : undefined}
                      srcSet={near[i] ? `/mascots/story-shop/${f}-sm.webp 640w, /mascots/story-shop/${f}.webp 1088w` : undefined}
                      sizes="(max-width: 1099px) 92vw, 54vw" decoding="async" draggable={false} />
                  ))}
                  <div className="ss-seg" role="tablist" aria-label={`${st.name} scenes`}>
                    {st.scenes.map(([f, t], j) => (
                      <button key={f} type="button" role="tab" aria-selected={j === k} aria-label={t} onClick={() => pick(i, j)} className={j === k ? "is-on" : j < k ? "is-past" : ""}>
                        <span key={on && j === k ? `${k}-${held}` : "x"} style={v({ animationDuration: (held ? HOLD * 2 : HOLD) + "ms" })} className={on && j === k && !reduce ? "is-run" : ""} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className={"ss-fxwrap" + (on ? " is-live" : "")}><FxCard fx={st.fx} /></div>
                </div>
                <ol className="ss-list">
                  {st.scenes.map(([f, t, c], j) => (
                    <li key={f} className={j === k ? "is-on" : ""}>
                      <button type="button" onClick={() => pick(i, j)} aria-expanded={j === k}>
                        <span className="ss-ln">{pad(i * 4 + j + 1)}</span>
                        <span className="ss-lt">{t}</span>
                      </button>
                      <div className="ss-lc"><div><p>{c}</p></div></div>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          );
        })}

        <div className={"ss-dock" + (cur >= 0 ? " is-on" : "")} aria-label="Project progress">
          <div className="ss-dock-in">
            <img className="ss-dock-ic" src="/mascots/glass/02-ecommerce.webp" alt="" width={40} height={45} loading="lazy" />
            <div className="ss-dock-txt" aria-live="polite">
              <small>Step {pad((cur >= 0 ? cur : 0) + 1)} of {pad(STEPS.length)}</small>
              <b><span className="ss-full">{step.name}</span><span className="ss-short">{step.key}</span></b>
            </div>
            <div className="ss-route" ref={routeRef}>
              <div className="ss-line"><i /></div>
              {STEPS.map((st, i) => (
                <button key={st.key} type="button" onClick={() => jump(i)} className={"ss-stop" + (cur >= i ? " is-done" : "") + (cur === i ? " is-cur" : "")} style={v({ left: (i / (STEPS.length - 1)) * 100 + "%" })} aria-label={`Go to step ${i + 1}: ${st.name}`}>
                  <span className="ss-pin" /><span className="ss-stop-l">{st.key}</span>
                </button>
              ))}
              <img className="ss-rider" src="/mascots/paper/02-ecommerce-sm.webp" alt="" width={66} height={67} loading="lazy" draggable={false} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
