"use client";
import { useRef, useState } from "react";
import { Download, Share2, Sparkles } from "lucide-react";
import { useStreakly } from "@/lib/store";

export default function ShareCard({ streak, title, subtitle }: { streak?: number; title: string; subtitle: string; }) {
  const { settings } = useStreakly();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [custom, setCustom] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = 1080, h = 1350;
    canvas.width = w; canvas.height = h;

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0B0F14");
    grad.addColorStop(1, "#111827");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Emerald glow
    ctx.fillStyle = "rgba(34,211,166,0.12)";
    ctx.beginPath();
    ctx.arc(w/2, 380, 420, 0, Math.PI*2);
    ctx.fill();

    // Card
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    const cx = 60, cy = 120, cw = w-120, ch = 900;
    ctx.beginPath();
    // @ts-ignore roundRect may not exist in older
    if (ctx.roundRect) ctx.roundRect(cx, cy, cw, ch, 32);
    else ctx.rect(cx, cy, cw, ch);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // App icon placeholder circle
    ctx.fillStyle = "rgba(34,211,166,0.2)";
    ctx.beginPath(); ctx.arc(w/2, 220, 56, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#22D3A6";
    ctx.font = "700 44px Inter, Noto Sans Sinhala";
    ctx.textAlign = "center";
    ctx.fillText("STREAKLY", w/2, 310);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "400 18px Inter";
    ctx.fillText("Small Habits. Lasting Change.", w/2, 340);

    // Main number
    ctx.fillStyle = "#F59E0B";
    ctx.font = "800 120px Inter";
    if (streak != null) ctx.fillText(`${streak}`, w/2, 520);
    ctx.fillStyle = "#EAF1F7";
    ctx.font = "600 36px Noto Sans Sinhala, Inter";
    ctx.fillText(title, w/2, 600);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "400 22px Noto Sans Sinhala, Inter";
    // wrap subtitle
    const words = subtitle.split(" ");
    let line = ""; let y = 660;
    for (let i=0;i<words.length;i++){ const test=line+words[i]+" "; if(ctx.measureText(test).width > cw-80 && line!==""){ ctx.fillText(line.trim(), w/2, y); line=words[i]+" "; y+=32; } else line=test; }
    if(line) ctx.fillText(line.trim(), w/2, y);

    if (custom.trim()){
      ctx.fillStyle = "rgba(34,211,166,0.18)";
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(cx+40, 760, cw-80, 100, 16); else ctx.rect(cx+40,760,cw-80,100); ctx.fill();
      ctx.fillStyle = "#EAF1F7";
      ctx.font = "500 20px Noto Sans Sinhala, Inter";
      ctx.fillText(`“${custom.trim()}”`, w/2, 820);
    }

    // SDS signature
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "600 13px Inter";
    ctx.letterSpacing = "0.3em";
    ctx.fillText("SHAUN DAVID STUDIOS", w/2, h-80);
    ctx.font = "400 11px Inter";
    ctx.fillText("streakly.app", w/2, h-55);
  };

  const handlePreview = () => { setShowPreview(true); setTimeout(draw, 50); };
  const handleDownload = () => {
    draw();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `streakly-share-${Date.now()}.png`;
    a.click();
  };

  if (!showPreview) {
    return (
      <div className="card-surface rounded-[22px] p-4">
        <h3 className="text-[13px] font-semibold text-ink flex items-center gap-2"><Share2 size={14} className="text-brand"/>{settings.language==="si" ? "බෙදාගන්න" : "Share achievement"}</h3>
        <p className="text-[11px] text-muted mt-1">{settings.language==="si" ? "අලංකාර කාඩ්පතක් සාදා බෙදාගන්න. පෞද්ගලික නම් නොපෙන්වයි." : "Create a beautiful share card. No private names unless you include them."}</p>
        <input value={custom} onChange={e=>setCustom(e.target.value)} placeholder={settings.language==="si" ? "ඔබේ පණිවිඩය (විකල්ප)" : "Your message (optional)"} className="mt-3 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-[12px] text-ink placeholder:text-muted" />
        <div className="mt-3 flex gap-2">
          <button onClick={handlePreview} className="tap flex-1 rounded-xl bg-brand px-4 py-2.5 text-[12px] font-semibold text-white">{settings.language==="si" ? "පෙරදසුන" : "Preview"}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface rounded-[22px] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-ink flex items-center gap-2"><Sparkles size={14} className="text-brand"/>{settings.language==="si" ? "පෙරදසුන" : "Preview"}</h3>
        <button onClick={()=>setShowPreview(false)} className="text-[11px] text-muted underline">{settings.language==="si" ? "වහන්න" : "Close"}</button>
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-[#0B0F14] flex justify-center">
        <canvas ref={canvasRef} className="w-full max-w-[360px] h-auto" style={{ aspectRatio: "1080/1350" }} />
      </div>
      {!canvasRef.current?.width && <button onClick={draw} className="mt-2 text-[11px] text-brand underline">Render</button>}
      <div className="mt-3 flex gap-2">
        <button onClick={handleDownload} className="tap flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-[12px] font-semibold text-white"><Download size={14}/>{settings.language==="si" ? "බාගන්න" : "Download"}</button>
        <button onClick={handleDownload} className="tap flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-[12px] font-medium text-ink"><Share2 size={14}/>{settings.language==="si" ? "බෙදාගන්න" : "Share"}</button>
      </div>
      <p className="mt-2 text-[10px] text-muted text-center">{settings.language==="si" ? "STREAKLY සහ Shaun David Studios ලාංඡනය ඇතුළත් අලංකාර නිර්මාණය" : "Elegant dark-emerald card with STREAKLY identity and SDS signature"}</p>
    </div>
  );
}
