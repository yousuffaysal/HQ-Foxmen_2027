"use client";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { S } from "../style";
import { field, label } from "./ui";
import { imgSet } from "@/lib/site/data";

// One ordered list of project screenshots: the first is the cover. Add many at once by choosing
// files, dropping them, or pasting (Cmd/Ctrl+V); drag tiles (or use the arrows) to reorder.
// Uploads go to /api/upload (Cloudinary), three at a time, and keep the order they were chosen in.

export const MAX_SHOTS = 15; // cover + screenshot 2 + screenshot 3 + 12 more, as the API stores them
const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024;

async function uploadOne(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/upload", { method: "POST", body: fd });
  if (r.status === 401 || r.status === 403) { window.location.href = "/login?from=/admin"; throw new Error("auth"); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.url) throw new Error(d.error ? "Upload failed: " + String(d.error).slice(0, 120) : "Upload failed");
  return d.url as string;
}

type Pending = { id: number; preview: string; file: File };
const mini = "border:none;cursor:pointer;height:30px;min-width:30px;padding:0 9px;border-radius:999px;font-size:12.5px;font-weight:600;background:#EAE3D6;color:#1F1712;";

export default function ScreenshotManager({ shots, update, onError, onBusy }: {
  shots: string[];
  update: (fn: (prev: string[]) => string[]) => void;
  onError: (m: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [over, setOver] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [link, setLink] = useState("");
  const seq = useRef(0);

  useEffect(() => { onBusy(pending.length > 0); }, [pending.length, onBusy]);

  const addFiles = async (all: File[]) => {
    const ok = all.filter(f => TYPES.includes(f.type) && f.size <= MAX_BYTES);
    if (ok.length < all.length) onError("Some files were skipped: use PNG, JPG or WebP images under 20 MB.");
    const room = MAX_SHOTS - shots.length - pending.length;
    const batch = ok.slice(0, Math.max(0, room));
    if (ok.length > batch.length) onError(`A project can have up to ${MAX_SHOTS} screenshots.`);
    if (!batch.length) return;
    const items = batch.map(file => ({ id: ++seq.current, preview: URL.createObjectURL(file), file }));
    setPending(p => [...p, ...items]);
    const urls: (string | null)[] = items.map(() => null);
    let next = 0;
    const worker = async () => {
      while (next < items.length) {
        const k = next++;
        try { urls[k] = await uploadOne(items[k].file); } catch (e) { if ((e as Error).message !== "auth") onError((e as Error).message); }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    update(prev => [...prev, ...urls.filter((u): u is string => !!u)].slice(0, MAX_SHOTS));
    setPending(p => p.filter(x => !items.some(i => i.id === x.id)));
    items.forEach(i => URL.revokeObjectURL(i.preview));
  };

  // Paste screenshots straight from the clipboard while the form is open.
  const addRef = useRef(addFiles);
  useEffect(() => { addRef.current = addFiles; });
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])].filter(f => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      addRef.current(files);
    };
    addEventListener("paste", onPaste);
    return () => removeEventListener("paste", onPaste);
  }, []);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= shots.length || from === to) return;
    update(s => { const n = [...s]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n; });
  };
  const remove = (i: number) => update(s => s.filter((_, j) => j !== i));

  const drop = (e: DragEvent, at?: number) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    if (e.dataTransfer.files?.length) addFiles([...e.dataTransfer.files]);
    else if (drag !== null && at !== undefined) move(drag, at);
    setDrag(null);
  };

  const addLink = () => {
    const u = link.trim();
    if (!/^(https:\/\/|\/)\S+$/.test(u)) { onError("Paste a full image link that starts with https://"); return; }
    if (shots.length >= MAX_SHOTS) { onError(`A project can have up to ${MAX_SHOTS} screenshots.`); return; }
    update(s => [...s, u]);
    setLink("");
  };

  const full = shots.length + pending.length >= MAX_SHOTS;
  return (
    <div onDragOver={e => { e.preventDefault(); if (e.dataTransfer.types.includes("Files")) setOver(true); }} onDragLeave={e => { if (e.currentTarget === e.target) setOver(false); }} onDrop={e => drop(e)}>
      <div style={S("display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px;")}>
        <div style={S("font-size:14px;font-weight:600;")}>Screenshots</div>
        <div style={S("font-size:13px;color:#5E5249;")}>{shots.length} of {MAX_SHOTS} · the first one is the cover</div>
      </div>

      {!full ? (
        <label style={S(`display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;cursor:pointer;padding:22px 16px;border-radius:18px;border:1.5px dashed ${over ? "#B86CF9" : "rgba(31,23,18,.25)"};background:${over ? "rgba(184,108,249,.12)" : "#F3EEE4"};transition:background .2s,border-color .2s;`)}>
          <span style={S("width:44px;height:44px;border-radius:999px;background:#1F1712;color:#B86CF9;display:grid;place-items:center;")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
          </span>
          <span style={S("font-size:15px;font-weight:600;")}>{over ? "Drop to upload" : "Drop screenshots here, or click to choose several"}</span>
          <span style={S("font-size:13px;color:#5E5249;")}>You can also paste a screenshot with Cmd+V / Ctrl+V. PNG, JPG or WebP, 16:10 looks best (e.g. a 1440×900 browser capture).</span>
          <input type="file" multiple accept={TYPES.join(",")} hidden onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) addFiles(f); }} />
        </label>
      ) : null}

      {shots.length || pending.length ? (
        <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:12px;margin-top:14px;")}>
          {shots.map((src, i) => {
            const r = ratios[src];
            const off = r !== undefined && Math.abs(r - 1.6) > 0.1;
            return (
              <div key={src + i} draggable onDragStart={e => { setDrag(i); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => setDrag(null)} onDragOver={e => e.preventDefault()} onDrop={e => drop(e, i)}
                style={S(`display:flex;flex-direction:column;gap:8px;padding:8px;border-radius:16px;background:#F3EEE4;cursor:grab;opacity:${drag === i ? ".4" : "1"};box-shadow:inset 0 0 0 ${i === 0 ? "2px #B86CF9" : "1px rgba(31,23,18,.1)"};`)}>
                <div style={S("position:relative;aspect-ratio:16/10;border-radius:10px;overflow:hidden;background:#EAE3D6;")}>
                  <img src={imgSet(src).src} alt="" draggable={false} onLoad={e => { const im = e.currentTarget; if (im.naturalHeight) setRatios(m => ({ ...m, [src]: im.naturalWidth / im.naturalHeight })); }} style={S("width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block;")} />
                  <span style={S(`position:absolute;left:6px;top:6px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;${i === 0 ? "background:#B86CF9;color:#1F1712;" : "background:rgba(31,23,18,.7);color:#F3EEE4;"}`)}>{i === 0 ? "Cover" : i + 1}</span>
                  {off ? <span title="This image is not 16:10, so the cards will crop it." style={S("position:absolute;right:6px;top:6px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#FFE3B3;color:#6B4300;")}>Not 16:10</span> : null}
                </div>
                <div style={S("display:flex;gap:5px;")}>
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move earlier" style={S(mini + `opacity:${i === 0 ? ".35" : "1"};`)}>←</button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === shots.length - 1} aria-label="Move later" style={S(mini + `opacity:${i === shots.length - 1 ? ".35" : "1"};`)}>→</button>
                  {i > 0 ? <button type="button" onClick={() => move(i, 0)} style={S(mini)}>Set cover</button> : null}
                  <button type="button" onClick={() => remove(i)} aria-label="Remove screenshot" style={S(mini + "margin-left:auto;")}>×</button>
                </div>
              </div>
            );
          })}
          {pending.map(p => (
            <div key={p.id} style={S("display:flex;flex-direction:column;gap:8px;padding:8px;border-radius:16px;background:#F3EEE4;box-shadow:inset 0 0 0 1px rgba(31,23,18,.1);")}>
              <div style={S("position:relative;aspect-ratio:16/10;border-radius:10px;overflow:hidden;background:#EAE3D6;")}>
                <img src={p.preview} alt="" style={S("width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block;opacity:.45;")} />
                <span className="fx-shimmer" style={S("position:absolute;inset:0;")} />
              </div>
              <div style={S("height:32px;display:flex;align-items:center;font-size:13px;font-weight:600;color:#5E5249;")}>Uploading…</div>
            </div>
          ))}
        </div>
      ) : null}

      {!full ? (
        <div style={S("display:flex;gap:8px;margin-top:12px;")}>
          <input value={link} onChange={e => setLink(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }} placeholder="…or paste an image link (https://…)" style={S(field + "padding:10px 14px;font-size:14px;")} />
          <button type="button" onClick={addLink} disabled={!link.trim()} style={S(mini + `height:auto;padding:0 16px;opacity:${link.trim() ? "1" : ".5"};`)}>Add</button>
        </div>
      ) : null}
      <div style={S(label + "margin-top:10px;text-transform:none;letter-spacing:0;font-weight:500;")}>Drag the tiles to reorder. On the home page the card plays through the first four.</div>
    </div>
  );
}
