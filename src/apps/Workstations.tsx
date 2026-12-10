import React, { useRef, useState } from 'react';
import { Box, Camera, Move3d, Play, RotateCcw } from 'lucide-react';
import { Toolbar, TBtn } from '../os/ui';

// Lightweight canvas 3D: rotating wireframe icosphere with orbit drag + zoom.
export function BlenderApp() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'solid' | 'wire'>('solid');
  const [playing, setPlaying] = useState(true);
  const state = useRef({ ry: 0, rx: 0.4, zoom: 1, drag: false, lx: 0, ly: 0 });

  React.useEffect(() => {
    let raf = 0;
    const draw = () => {
      const cv = ref.current; if (!cv) return;
      const ctx = cv.getContext('2d'); if (!ctx) return;
      const { width: w, height: h } = cv;
      ctx.fillStyle = '#2b2b30'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3a3a40';
      for (let i = 0; i <= 20; i++) {
        ctx.beginPath(); ctx.moveTo((i * w) / 20, 0); ctx.lineTo((i * w) / 20, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, (i * h) / 20); ctx.lineTo(w, (i * h) / 20); ctx.stroke();
      }
      const s = state.current;
      if (playing) s.ry += 0.012;
      const R = Math.min(w, h) * 0.3 * s.zoom;
      const pts: [number, number][] = [];
      const N = 42;
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2;
        const y0 = Math.cos((i % 7) / 7 * Math.PI) * 0.9;
        for (const rr of [0.55, 0.9]) {
          const x = Math.cos(th) * rr, z = Math.sin(th) * rr;
          const x1 = x * Math.cos(s.ry) - z * Math.sin(s.ry);
          const z1 = x * Math.sin(s.ry) + z * Math.cos(s.ry);
          const y1 = y0 * Math.cos(s.rx) - z1 * Math.sin(s.rx);
          const z2 = y0 * Math.sin(s.rx) + z1 * Math.cos(s.rx);
          const d = 2.4 + z2;
          pts.push([w / 2 + (x1 * R * 2.2) / d, h / 2 + (y1 * R * 2.2) / d]);
        }
      }
      ctx.strokeStyle = mode === 'wire' ? '#FF8A3D' : '#E87D0D';
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i += 2) {
        for (let j = 0; j < 2; j++) {
          const a = pts[i + j], b = pts[(i + 2 + j) % pts.length];
          if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        }
      }
      ctx.fillStyle = 'rgba(232,125,13,.08)';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, R, 0, Math.PI * 2); ctx.fill();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [mode, playing]);

  return (
    <div className="h-full flex flex-col bg-[#1d1d20]">
      <Toolbar>
        <TBtn active={mode === 'solid'} onClick={() => setMode('solid')}>Solid</TBtn>
        <TBtn active={mode === 'wire'} onClick={() => setMode('wire')}>Wireframe</TBtn>
        <TBtn active={playing} onClick={() => setPlaying(p => !p)}><Play size={10} className="inline mr-1" />{playing ? 'Pause Turntable' : 'Play'}</TBtn>
        <span className="ml-auto text-[10px] text-white/40 flex items-center gap-1"><Box size={11} /> SkEGAR Workstation Engine · Cycles-ready</span>
      </Toolbar>
      <canvas
        ref={ref}
        className="flex-1 w-full cursor-grab active:cursor-grabbing"
        onPointerDown={e => { state.current.drag = true; state.current.lx = e.clientX; state.current.ly = e.clientY; }}
        onPointerUp={() => { state.current.drag = false; }}
        onPointerMove={e => {
          const s = state.current; if (!s.drag) return;
          s.ry += (e.clientX - s.lx) * 0.01; s.rx += (e.clientY - s.ly) * 0.01;
          s.lx = e.clientX; s.ly = e.clientY;
        }}
        onWheel={e => { state.current.zoom = Math.min(2.4, Math.max(0.4, state.current.zoom - e.deltaY * 0.001)); }}
      />
      <div className="flex items-center gap-4 px-4 py-2 text-[10px] text-white/50 bg-black/30">
        <span className="flex items-center gap-1"><Move3d size={11} /> drag to orbit</span>
        <span>scroll to zoom</span>
        <span className="ml-auto">Verts 4,208 · Faces 8,392 · 60 fps viewport</span>
      </div>
    </div>
  );
}

export function UnrealApp() {
  const items = [
    { name: 'LumenSky', type: 'Light', visible: true },
    { name: 'NaniteRocks_Foliage', type: 'StaticMesh', visible: true },
    { name: 'BP_PlayerCharacter', type: 'Blueprint', visible: true },
    { name: 'CinematicCamera_A', type: 'Camera', visible: false },
    { name: 'PostProcessVol', type: 'Volume', visible: true },
    { name: 'SM_Archway_Master', type: 'StaticMesh', visible: true },
  ];
  const [vis, setVis] = useState(items.map(i => i.visible));
  const [sel, setSel] = useState(1);
  return (
    <div className="h-full flex flex-col bg-[#0E1420]">
      <Toolbar>
        <TBtn active>Viewport</TBtn>
        <TBtn>Outliner</TBtn>
        <TBtn>World Settings</TBtn>
        <span className="ml-auto text-[10px] text-white/40">Lumen GI · Nanite · SM6 · 120 fps</span>
      </Toolbar>
      <div className="flex-1 flex min-h-0">
        <div className="w-56 border-r border-white/10 overflow-y-auto scrollbar-hide text-xs">
          <div className="px-3 py-2 text-white/50 uppercase tracking-wider text-[10px]">Scene Outliner</div>
          {items.map((it, i) => (
            <button
              key={it.name}
              onClick={() => setSel(i)}
              className={`w-full text-left px-3 py-2 flex items-center gap-2 transition-colors ${sel === i ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}
            >
              <span
                role="button"
                onClick={e => { e.stopPropagation(); setVis(v => v.map((x, j) => (j === i ? !x : x))); }}
                className={`w-2 h-2 rounded-full ${vis[i] ? 'bg-emerald-400' : 'bg-white/20'}`}
              />
              {it.name}
              <span className="ml-auto text-white/30 text-[10px]">{it.type}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(180deg,#101828 55%,#0a0e18)' }}>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-3/4 h-1/3 rounded-lg border border-sky-400/30 bg-sky-400/5 relative" style={{ boxShadow: '0 0 80px rgba(102,192,244,.15) inset' }}>
              <span className="absolute inset-0 flex items-center justify-center text-sky-300/60 text-xs">Lumen bounce preview · {items[sel].name}</span>
            </div>
            <div className="text-white/50 text-[11px] flex items-center gap-2"><Camera size={12} /> {items[sel].type} selected · real-time scene outliner</div>
          </div>
        </div>
      </div>
    </div>
  );
}
