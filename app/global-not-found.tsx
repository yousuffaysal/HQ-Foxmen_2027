import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/inter/400.css";
import "@fontsource/inter/800.css";
import "./(site)/site.css";

export const metadata: Metadata = { title: "Page not found · Foxmen Studio", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <style>{`
          .nf{min-height:100vh;box-sizing:border-box;max-width:1440px;margin:0 auto;padding:clamp(20px,4.5vw,64px);display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:clamp(24px,4vw,64px)}
          .nf-copy{display:flex;flex-direction:column;gap:28px}
          .nf-art{position:relative;justify-self:center;width:min(100%,520px)}
          .nf-art::before{content:"";position:absolute;inset:8% 6% 4%;border-radius:50%;background:radial-gradient(circle,rgba(184,108,249,.3),rgba(184,108,249,0) 66%)}
          .nf-art img{position:relative;display:block;width:100%;height:auto;animation:nffloat 6s ease-in-out infinite}
          .nf-star{position:absolute;width:10px;height:10px;border-radius:3px;background:#B86CF9;transform:rotate(45deg);animation:nftw 2.4s ease-in-out infinite}
          @keyframes nffloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-16px) rotate(2deg)}}
          @keyframes nftw{0%,100%{opacity:.25;transform:rotate(45deg) scale(.7)}50%{opacity:1;transform:rotate(45deg) scale(1)}}
          @media (max-width:899px){.nf{grid-template-columns:minmax(0,1fr);align-content:center}.nf-art{width:min(70%,300px);order:-1}}
          @media (prefers-reduced-motion:reduce){.nf-art img,.nf-star{animation:none}}
        `}</style>
        <main className="nf">
          <div className="nf-copy">
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13 }}>(404)</div>
            <h1 style={{ margin: 0, fontSize: "clamp(52px,9vw,164px)", fontWeight: 800, letterSpacing: "-0.068em", lineHeight: 0.9 }}>This page<br />is not here.</h1>
            <p style={{ margin: 0, maxWidth: 420, fontSize: 18, lineHeight: 1.55, color: "#5E5249" }}>Our fox went looking for it and ended up on the moon. Let&rsquo;s get you back to solid ground.</p>
            <div>
              <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "6px 6px 6px 26px", borderRadius: 999, background: "#1F1712", color: "#F3EEE4", fontWeight: 600, fontSize: 16 }}>
                Back home
                <span style={{ width: 44, height: 44, borderRadius: 999, background: "#F3EEE4", color: "#1F1712", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8"></path></svg>
                </span>
              </Link>
            </div>
          </div>
          <div className="nf-art" aria-hidden="true">
            <span className="nf-star" style={{ left: "6%", top: "14%" }} />
            <span className="nf-star" style={{ right: "4%", top: "6%", animationDelay: ".8s" }} />
            <span className="nf-star" style={{ right: "12%", bottom: "8%", animationDelay: "1.6s" }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mascots/fox/08-launch-sm.webp" srcSet="/mascots/fox/08-launch-sm.webp 480w, /mascots/fox/08-launch.webp 880w" sizes="(max-width: 899px) 300px, 520px" alt="" width={480} height={410} />
          </div>
        </main>
      </body>
    </html>
  );
}
