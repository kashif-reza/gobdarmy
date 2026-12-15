import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLang, t } from '../utils/i18n';

/**
 * Interactive simulated radar scope. Canvas-rendered with a 3D-tilted
 * presentation, rotating sweep with phosphor trail, range rings,
 * bearing labels and selectable simulated targets that brighten as
 * the sweep passes. Data is simulated for education — never a real feed.
 */

export interface SimTarget {
  id: string; label: string; kind: string;
  /** Polar position: range 0..1 of scope radius, bearing degrees. */
  range: number; bearing: number; speed: string; note: string;
}

export const SIM_TARGETS: SimTarget[] = [
  { id: 'sim-airliner', label: 'SIM-101', kind: 'Simulated airliner (ADS-B + SSR)', range: 0.62, bearing: 42, speed: '450 kt · FL350', note: 'Cooperative target: identity and altitude from transponder/ADS-B, position confirmed by primary radar.' },
  { id: 'sim-unknown', label: 'SIM-UNK', kind: 'Simulated primary-only return', range: 0.8, bearing: 128, speed: 'Unknown', note: 'Echo only — no identity. This is why primary radar still matters: it sees non-cooperative targets.' },
  { id: 'sim-weather', label: 'SIM-WX', kind: 'Simulated weather cell', range: 0.45, bearing: 215, speed: 'Drifting NE', note: 'Precipitation echo. Weather radar reads intensity and Doppler motion, not aircraft.' },
  { id: 'sim-ship', label: 'SIM-SEA', kind: 'Simulated vessel (AIS + maritime radar)', range: 0.72, bearing: 298, speed: '14 kt', note: 'AIS broadcasts identity; maritime radar independently confirms the hull echo.' },
  { id: 'sim-training', label: 'SIM-TRG', kind: 'Simulated training flight', range: 0.3, bearing: 340, speed: '180 kt · 8,000 ft', note: 'Close-in traffic near an airfield — where ATC radar and tower control work together.' },
];

export const RadarScope: React.FC<{
  selected: SimTarget | null;
  onSelect: (target: SimTarget) => void;
}> = ({ selected, onSelect }) => {
  const lang = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(true);
  const stateRef = useRef({ sweep: 0, running: true, selectedId: null as string | null, glow: new Map<string, number>() });
  stateRef.current.running = running;
  stateRef.current.selectedId = selected?.id ?? null;

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let raf = 0; let last = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const s = stateRef.current;
      if (s.running) s.sweep = (s.sweep + dt * 0.55) % (Math.PI * 2); // ~11s per revolution
      const size = canvas.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== size * dpr) { canvas.width = size * dpr; canvas.height = size * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = size / 2, R = size / 2 - 14;
      ctx.clearRect(0, 0, size, size);

      // Scope face
      const face = ctx.createRadialGradient(c, c, 0, c, c, R);
      face.addColorStop(0, '#06231a'); face.addColorStop(0.75, '#04150f'); face.addColorStop(1, '#020b07');
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fillStyle = face; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(45,212,191,.65)'; ctx.stroke();

      // Range rings + bearing spokes + labels
      ctx.font = '10px ui-monospace, monospace'; ctx.textAlign = 'center';
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath(); ctx.arc(c, c, (R * i) / 4, 0, Math.PI * 2);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(52,211,153,.28)'; ctx.stroke();
        ctx.fillStyle = 'rgba(153,246,228,.75)';
        ctx.fillText(`${i * 50}`, c + 14, c - (R * i) / 4 + 12);
      }
      for (let deg = 0; deg < 360; deg += 30) {
        const a = ((deg - 90) * Math.PI) / 180;
        ctx.beginPath(); ctx.moveTo(c, c);
        ctx.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R);
        ctx.strokeStyle = 'rgba(52,211,153,.14)'; ctx.stroke();
        ctx.fillStyle = 'rgba(153,246,228,.8)';
        ctx.fillText(String(deg).padStart(3, '0'), c + Math.cos(a) * (R - 12), c + Math.sin(a) * (R - 12) + 3);
      }
      ctx.fillStyle = 'rgba(153,246,228,.9)';
      ctx.fillText('NM (simulated scale)', c, c + R - 8);

      // Sweep with phosphor trail
      for (let i = 0; i < 42; i++) {
        const a = s.sweep - i * 0.016;
        ctx.beginPath(); ctx.moveTo(c, c);
        ctx.arc(c, c, R, a - 0.017, a); ctx.closePath();
        ctx.fillStyle = `rgba(52,255,170,${0.16 * (1 - i / 42)})`; ctx.fill();
      }
      ctx.beginPath(); ctx.moveTo(c, c);
      ctx.lineTo(c + Math.cos(s.sweep) * R, c + Math.sin(s.sweep) * R);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(110,255,190,.95)'; ctx.stroke();

      // Simulated targets: glow when sweep passes, then fade
      for (const target of SIM_TARGETS) {
        const a = ((target.bearing - 90) * Math.PI) / 180;
        const x = c + Math.cos(a) * R * target.range;
        const y = c + Math.sin(a) * R * target.range;
        let diff = Math.abs(((s.sweep - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (diff < 0.06 && s.running) s.glow.set(target.id, 1);
        const glow = Math.max(0.25, (s.glow.get(target.id) ?? 0.25) - dt * 0.12);
        s.glow.set(target.id, glow);
        const isSel = s.selectedId === target.id;
        ctx.beginPath(); ctx.arc(x, y, isSel ? 9 : 6, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? 'rgba(197,160,89,.35)' : `rgba(52,255,170,${0.18 * glow})`; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, isSel ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#c5a059' : `rgba(150,255,205,${glow})`; ctx.fill();
        ctx.fillStyle = isSel ? '#f5d9a0' : 'rgba(204,251,241,.92)';
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.fillText(target.label, x, y - 12);
        ctx.font = '10px ui-monospace, monospace';
      }

      // Centre station marker
      ctx.beginPath(); ctx.arc(c, c, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#2dd4bf'; ctx.fill();
      ctx.fillStyle = 'rgba(153,246,228,.9)';
      ctx.fillText(t(lang, 'STATION', 'স্টেশন'), c, c + 18);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [lang]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const c = rect.width / 2, R = rect.width / 2 - 14;
    let best: SimTarget | null = null; let bestDist = 44;
    for (const target of SIM_TARGETS) {
      const a = ((target.bearing - 90) * Math.PI) / 180;
      const tx = c + Math.cos(a) * R * target.range;
      const ty = c + Math.sin(a) * R * target.range;
      const d = Math.hypot(x - tx, y - ty);
      if (d < bestDist) { bestDist = d; best = target; }
    }
    if (best) onSelect(best);
  };

  return (
    <div className="relative">
      <div style={{ transform: 'perspective(900px) rotateX(7deg)', transformOrigin: '50% 60%' }}>
        <canvas
          ref={canvasRef}
          onClick={handleClick}
          className="w-full aspect-square cursor-crosshair rounded-full"
          role="img"
          aria-label={t(lang, 'Simulated radar scope — tap a target marker to learn about it', 'সিমুলেটেড রাডার স্কোপ — জানতে টার্গেট মার্কারে চাপ দিন')}
        />
      </div>
      <button
        onClick={() => setRunning((r) => !r)}
        aria-pressed={!running}
        className="absolute top-2 right-2 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
        style={{ background: 'rgba(3,10,8,.85)', color: '#99f6e4', border: '1px solid rgba(45,212,191,.6)' }}
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        {running ? t(lang, 'Pause sweep', 'সুইপ থামান') : t(lang, 'Resume sweep', 'সুইপ চালু')}
      </button>
      <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-widest"
        style={{ background: 'rgba(120,53,15,.9)', color: '#fde68a', border: '1px solid #d97706' }}>
        {t(lang, 'SIMULATED DATA — NOT A REAL FEED', 'সিমুলেটেড তথ্য — আসল ফিড নয়')}
      </span>
    </div>
  );
};
