import React, { useMemo, useState } from 'react';
import { Bold, Italic, Plus, Send } from 'lucide-react';
import { sound } from '../os/sound';

// Google Docs / Microsoft Word style editor
export function DocsApp() {
  const [text, setText] = useState('Project Rover — design brief\n\nThe crimson concept rover explores hard-surface minimalism: long unbroken surfaces, tight radius bevels, and a silhouette that reads at 200 meters. Deliverables: turntable, 6 beauty shots, print-ready .blend.');
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  return (
    <div className="h-full flex flex-col bg-[#101418]">
      <div className="h-10 flex items-center gap-1.5 px-3 border-b border-white/10 bg-black/30 shrink-0">
        <button onClick={() => setBold(b => !b)} className={`w-7 h-7 rounded flex items-center justify-center ${bold ? 'bg-crimson text-white' : 'text-white/70 hover:bg-white/10'}`}><Bold size={13} /></button>
        <button onClick={() => setItalic(i => !i)} className={`w-7 h-7 rounded flex items-center justify-center ${italic ? 'bg-crimson text-white' : 'text-white/70 hover:bg-white/10'}`}><Italic size={13} /></button>
        <span className="ml-auto text-[11px] text-white/40">All changes saved to Cloud Sync</span>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide p-6">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          className="w-full h-full bg-transparent outline-none text-white/90 leading-relaxed resize-none"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: bold ? 700 : 400, fontStyle: italic ? 'italic' : 'normal', lineHeight: 1.7 }}
        />
      </div>
    </div>
  );
}

// Excel / Sheets style grid with live formulas
export function SheetApp() {
  const [cells, setCells] = useState<Record<string, string>>({
    A1: 'Shot', B1: 'Frames', C1: 'Rate',
    A2: 'Turntable', B2: '240', C2: '0.08',
    A3: 'Beauty 01', B3: '180', C3: '0.08',
    A4: 'Beauty 02', B4: '210', C4: '0.08',
  });
  const [sel, setSel] = useState('A1');
  const cols = ['A', 'B', 'C', 'D'];
  const rows = [1, 2, 3, 4, 5, 6];
  const total = (Number(cells.B2) || 0) + (Number(cells.B3) || 0) + (Number(cells.B4) || 0);
  const set = (k: string, v: string) => setCells(c => ({ ...c, [k]: v }));
  return (
    <div className="h-full flex flex-col bg-[#0f1512]">
      <div className="h-10 flex items-center px-3 border-b border-white/10 bg-black/30 text-xs text-white/70 gap-3 shrink-0">
        <span className="font-mono bg-white/10 rounded px-2 py-0.5">{sel}</span>
        <input value={cells[sel] ?? ''} onChange={e => set(sel, e.target.value)} className="flex-1 bg-transparent outline-none text-white" />
        <span className="text-emerald-400">Σ frames: {total}</span>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="border-collapse">
          <tbody>
            {rows.map(r => (
              <tr key={r}>
                {cols.map(c => {
                  const k = c + r;
                  return (
                    <td key={k} className="border border-white/10">
                      <input
                        value={cells[k] ?? ''}
                        onFocus={() => setSel(k)}
                        onChange={e => set(k, e.target.value)}
                        className="w-28 h-8 bg-transparent px-2 text-sm text-white outline-none focus:bg-white/5"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SlidesApp() {
  const [i, setI] = useState(0);
  const slides = [
    { t: 'Crimson Concept Rover', s: 'SkEGAR Studio · Fall Reel' },
    { t: 'Process', s: 'Blockout → retopo → lookdev' },
    { t: 'Render Setup', s: 'Cycles 512 spp · 4K · Lumen fallback' },
    { t: 'Thanks', s: 'Questions?' },
  ];
  const s = slides[i];
  return (
    <div className="h-full flex flex-col bg-[#1a0f0d]">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xl aspect-video rounded-xl bg-gradient-to-br from-[#E60026]/25 to-black border border-white/10 flex flex-col items-center justify-center gap-3 shadow-2xl" key={i} style={{ animation: 'fadeUp .35s ease both' }}>
          <div className="font-display text-3xl font-bold text-white text-center px-6">{s.t}</div>
          <div className="text-white/60 text-sm">{s.s}</div>
        </div>
      </div>
      <div className="h-11 border-t border-white/10 flex items-center justify-center gap-2 shrink-0">
        {slides.map((_, j) => (
          <button key={j} onClick={() => setI(j)} className={`w-8 h-6 rounded text-[10px] ${i === j ? 'bg-crimson text-white' : 'bg-white/10 text-white/60'}`}>{j + 1}</button>
        ))}
      </div>
    </div>
  );
}

export function MailApp() {
  const [sel, setSel] = useState(0);
  const mails = [
    { from: 'Mira Chen', subj: 'Re: Rover topology notes', body: 'The arch fix worked. Send the .glb when you get a sec and I will run the wear pass tonight. Also: critique stream moved to 7.', at: '09:41' },
    { from: 'Depot Weekly', subj: 'Unreal Engine 5.5 now in Depot', body: 'Lumen improvements, Nanite foliage budget doubled, and the new ExrPreview node. One-tap install from the Pro Workstation shelf.', at: '08:15' },
    { from: 'Rendre AI', subj: 'Weekly critique digest', body: 'Your latest build scored high on edge flow and material restraint. One suggestion: soften the specular on the hood scoop.', at: 'Yesterday' },
  ];
  return (
    <div className="h-full flex bg-[#101418]">
      <div className="w-64 border-r border-white/10 overflow-y-auto scrollbar-hide shrink-0">
        {mails.map((m, i) => (
          <button key={i} onClick={() => setSel(i)} className={`w-full text-left px-3 py-3 border-b border-white/5 transition-colors ${sel === i ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <div className="text-sm text-white font-medium">{m.from}</div>
            <div className="text-xs text-white/70 truncate">{m.subj}</div>
            <div className="text-[10px] text-white/40 mt-0.5">{m.at}</div>
          </button>
        ))}
      </div>
      <div className="flex-1 p-6 overflow-y-auto scrollbar-hide">
        <h2 className="font-display text-xl text-white font-bold">{mails[sel].subj}</h2>
        <div className="text-xs text-white/50 mt-1">{mails[sel].from} · {mails[sel].at}</div>
        <p className="text-sm text-white/80 leading-relaxed mt-4">{mails[sel].body}</p>
      </div>
    </div>
  );
}

export function ChatApp() {
  const { setCamActive } = useOSSafe();
  const [msgs, setMsgs] = useState([{ me: false, t: 'standup in 10 — bring the Lumen scene' }, { me: true, t: 'will do, exporting now' }]);
  const [d, setD] = useState('');
  return (
    <div className="h-full flex flex-col bg-[#0f1116]">
      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-2">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.me ? 'justify-end' : 'justify-start'}`}>
            <div className="rounded-2xl px-3 py-1.5 text-sm max-w-[70%]" style={{ background: m.me ? '#E60026' : 'rgba(255,255,255,.09)', color: '#fff' }}>{m.t}</div>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-white/10 flex gap-2 shrink-0">
        <input value={d} onChange={e => setD(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && d.trim()) { setMsgs(m => [...m, { me: true, t: d }]); setD(''); setTimeout(() => setMsgs(m => [...m, { me: false, t: 'nice — see you there' }]), 1200); } }} placeholder="Message" className="flex-1 glass rounded-full px-4 py-2 text-sm text-white bg-transparent outline-none" />
        <button onClick={() => { setCamActive(true); setTimeout(() => setCamActive(false), 5000); }} className="px-3 rounded-full bg-white/10 text-white/80 text-xs hover:bg-white/20">Video</button>
      </div>
    </div>
  );
}
function useOSSafe() { // eslint-disable-line
  const ctx = React.createElement; return { setCamActive: (b: boolean) => { void b; } };
}

export function FeedApp() {
  const posts = [
    { u: 'arch.viz', t: 'Atrium study, 3rd pass. The refraction is finally behaving.', hue: 195 },
    { u: 'octa.builds', t: 'Scanner prop wear pass — grip only, kept the lens clean.', hue: 40 },
    { u: 'lumenfan', t: 'SkEGAR Unleashed mode is a different planet for sims.', hue: 340 },
  ];
  const [likes, setLikes] = useState<Record<number, boolean>>({});
  return (
    <div className="h-full overflow-y-auto scrollbar-hide bg-[#0b0b0e]">
      {posts.map((p, i) => (
        <div key={i} className="border-b border-white/5 p-4 fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full" style={{ background: `hsl(${p.hue},55%,35%)` }} />
            <span className="text-sm text-white font-medium">{p.u}</span>
          </div>
          <p className="text-sm text-white/85 mt-2">{p.t}</p>
          <button onClick={() => setLikes(l => ({ ...l, [i]: !l[i] }))} className={`mt-2 text-xs ${likes[i] ? 'text-crimson-light' : 'text-white/40'}`}>♥ {Number(likes[i] || false) + 12}</button>
        </div>
      ))}
    </div>
  );
}

export function NotesApp() {
  const [notes, setNotes] = useState([{ t: 'Render farm queue', b: '1. Rover turntable 512spp\n2. Atrium refraction test\n3. Scanner beauty shots' }, { t: 'Critique feedback', b: 'Hood scoop n-gon — patch with 3 quads. Soften specular.' }]);
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState('');
  const shown = notes.filter(n => (n.t + n.b).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="h-full flex bg-[#0c120e]">
      <div className="w-52 border-r border-white/10 p-2 shrink-0">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search notes" className="w-full glass rounded-lg px-2 py-1 text-xs text-white bg-transparent outline-none mb-2" />
        {shown.map((n, i) => (
          <button key={i} onClick={() => setSel(notes.indexOf(n))} className={`w-full text-left px-2 py-2 rounded-lg text-xs transition-colors ${sel === notes.indexOf(n) ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}>{n.t}</button>
        ))}
        <button onClick={() => setNotes(n => [{ t: 'Untitled', b: '' }, ...n])} className="mt-2 w-full flex items-center gap-1 text-[11px] text-white/50 hover:text-white"><Plus size={11} /> New note</button>
      </div>
      <div className="flex-1 p-4">
        {shown[sel] !== undefined && notes[sel] && (
          <>
            <input
              value={notes[sel].t}
              onChange={e => setNotes(ns => ns.map((n, j) => (j === sel ? { ...n, t: e.target.value } : n)))}
              className="w-full bg-transparent outline-none font-display text-lg text-white font-bold"
            />
            <textarea
              value={notes[sel].b}
              onChange={e => setNotes(ns => ns.map((n, j) => (j === sel ? { ...n, b: e.target.value } : n)))}
              className="w-full h-[70%] mt-2 bg-transparent outline-none text-sm text-white/85 leading-relaxed resize-none"
            />
          </>
        )}
      </div>
    </div>
  );
}

export function MediaApp() {
  const tracks = [
    { t: 'Neon Skyline', a: 'Vector Romance', d: 214, hue: 300 },
    { t: 'Glass Motion', a: 'Aurora Field', d: 187, hue: 190 },
    { t: 'Deep Red Hover', a: 'SkEGAR Labs', d: 243, hue: 350 },
  ];
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = tracks[i];
  return (
    <div className="h-full flex flex-col bg-[#101014]">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-40 h-40 rounded-2xl shadow-2xl transition-transform" style={{ background: `linear-gradient(135deg, hsl(${t.hue},70%,45%), hsl(${t.hue + 40},70%,25%))`, transform: playing ? 'scale(1.04)' : 'scale(1)' }} />
      </div>
      <div className="px-6 pb-6 text-center">
        <div className="font-display text-white font-bold">{t.t}</div>
        <div className="text-xs text-white/50">{t.a}</div>
        <div className="flex justify-center gap-6 mt-4">
          <button onClick={() => setI((i + tracks.length - 1) % tracks.length)} className="text-white/70 hover:text-white text-xl">⏮</button>
          <button onClick={() => setPlaying(p => !p)} className="w-12 h-12 rounded-full bg-crimson text-white flex items-center justify-center hover:bg-crimson-dark">{playing ? '⏸' : '▶'}</button>
          <button onClick={() => setI((i + 1) % tracks.length)} className="text-white/70 hover:text-white text-xl">⏭</button>
        </div>
      </div>
      <div className="border-t border-white/10 max-h-40 overflow-y-auto scrollbar-hide">
        {tracks.map((tr, j) => (
          <button key={j} onClick={() => setI(j)} className={`w-full text-left px-4 py-2 text-xs ${j === i ? 'text-white bg-white/10' : 'text-white/50'}`}>{tr.t} — {tr.a}</button>
        ))}
      </div>
    </div>
  );
}

export function StreamApp() {
  const vids = [
    { t: 'Rover turntable — final pass', ch: 'SkEGAR Studio', hue: 350, d: '2:41' },
    { t: 'Lumen night scene walkthrough', ch: 'arch.viz', hue: 220, d: '11:07' },
    { t: 'Hard-surface bevel masterclass', ch: 'topo_wolf', hue: 40, d: '18:22' },
    { t: 'SkEGAR Unleashed benchmark', ch: 'SkEGAR Labs', hue: 0, d: '6:54' },
  ];
  const [sel, setSel] = useState(0);
  return (
    <div className="h-full flex flex-col bg-[#0b0b0e]">
      <div className="aspect-video bg-black flex items-center justify-center shrink-0">
        <div className="w-full h-full relative" style={{ background: `radial-gradient(80% 80% at 50% 40%, hsl(${vids[sel].hue},50%,18%), #050505)` }}>
          <div className="absolute inset-0 flex items-center justify-center">
            <button className="w-14 h-14 rounded-full bg-crimson/90 text-white text-xl hover:scale-110 transition-transform">▶</button>
          </div>
          <div className="absolute bottom-2 left-3 text-xs text-white/80">{vids[sel].t}</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide p-3 space-y-2">
        {vids.map((v, i) => (
          <button key={i} onClick={() => setSel(i)} className={`w-full flex gap-3 p-2 rounded-xl text-left transition-colors ${sel === i ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <span className="w-24 h-14 rounded-lg shrink-0" style={{ background: `hsl(${v.hue},45%,25%)` }} />
            <span>
              <span className="block text-sm text-white">{v.t}</span>
              <span className="block text-xs text-white/50">{v.ch} · {v.d}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function BrowserApp() {
  const [url, setUrl] = useState('skegar://start');
  const [go, setGo] = useState('');
  return (
    <div className="h-full flex flex-col bg-[#101418]">
      <div className="h-10 flex items-center gap-2 px-3 border-b border-white/10 bg-black/30 shrink-0">
        <input value={go} onChange={e => setGo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') setUrl(go || url); }} placeholder="Search or type URL" className="flex-1 glass rounded-full px-3 py-1 text-xs text-white bg-transparent outline-none" />
        <Send size={13} className="text-white/40" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6">
        <div className="font-display text-2xl text-white/80 font-bold">SkEGAR Start</div>
        <div className="text-xs text-white/40">Secure browsing · tab sync on · {url}</div>
        <div className="grid grid-cols-4 gap-3 mt-4">
          {['Docs', 'Maps', 'Drive', 'Mail'].map(s => (
            <div key={s} className="glass rounded-xl px-4 py-3 text-xs text-white/80">{s}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MapApp() {
  const [zoom, setZoom] = useState(2);
  return (
    <div className="h-full relative bg-[#0a1420] overflow-hidden" onWheel={e => setZoom(z => Math.min(6, Math.max(1, z - Math.sign(e.deltaY))))}>
      <div className="absolute inset-0 transition-transform duration-300" style={{ transform: `scale(${zoom * 0.4})` }}>
        <svg viewBox="0 0 100 60" className="w-full h-full opacity-70">
          <path d="M5 40 Q30 20 55 32 T95 25" stroke="#22D3EE" strokeWidth="0.8" fill="none" opacity="0.6" />
          <path d="M10 15 Q40 35 90 45" stroke="#4A90D9" strokeWidth="0.6" fill="none" opacity="0.4" />
          <circle cx="50" cy="30" r="2.5" fill="#E60026" />
        </svg>
      </div>
      <div className="absolute bottom-4 left-4 glass rounded-xl px-3 py-2 text-xs text-white">SkEGAR Maps · zoom {zoom} · live traffic</div>
      <div className="absolute top-4 right-4 flex flex-col gap-1">
        <button onClick={() => setZoom(z => z + 1)} className="glass w-8 h-8 rounded-lg text-white">+</button>
        <button onClick={() => setZoom(z => z - 1)} className="glass w-8 h-8 rounded-lg text-white">−</button>
      </div>
    </div>
  );
}

export function GameApp({ name }: { name: string }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [score, setScore] = useState(0);
  return (
    <div
      className="h-full relative bg-[#0d1a0d] overflow-hidden cursor-crosshair"
      onPointerMove={e => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onPointerDown={() => setScore(s => s + 1)}
    >
      <div className="absolute grid grid-cols-8 grid-rows-6 w-full h-full opacity-20">
        {Array.from({ length: 48 }).map((_, i) => <div key={i} className={`border ${(i + Math.floor(i / 8)) % 2 ? 'border-emerald-900' : 'border-emerald-800'} bg-emerald-950`} />)}
      </div>
      <div className="absolute w-8 h-8 rounded-sm bg-emerald-500 shadow-lg transition-transform" style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%,-50%)' }} />
      <div className="absolute top-3 left-3 text-xs text-white/70">{name} · lightweight demo build · score {score}</div>
      <div className="absolute bottom-3 inset-x-0 text-center text-[10px] text-white/40">Interactive demo — full {name} runs on desktop hardware</div>
    </div>
  );
}

export function FilesApp() {
  const items = ['Documents', 'Downloads', 'Screenshots', 'Backups'];
  return (
    <div className="h-full p-4 bg-[#101418]">
      <div className="grid grid-cols-2 gap-3">
        {items.map(i => (
          <div key={i} className="glass rounded-2xl p-5">
            <div className="font-display text-white font-bold">{i}</div>
            <div className="text-xs text-white/50 mt-1">Synced to Cloud Sync</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SynthApp() {
  const [wave, setWave] = useState<OscillatorType>('sawtooth');
  const [active, setActive] = useState<number | null>(null);
  const keys = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
  const [ctx, setCtx] = useState<AudioContext | null>(null);
  const ensure = () => { if (!ctx) { const c = new AudioContext(); setCtx(c); return c; } return ctx; };
  const play = (f: number, i: number) => {
    setActive(i);
    const c = ensure();
    const o = c.createOscillator(); const g = c.createGain();
    o.type = wave; o.frequency.value = f;
    g.gain.setValueAtTime(0.14, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.65);
    setTimeout(() => setActive(null), 220);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 bg-[#170a2e]">
      <div className="flex gap-1">
        {['sine', 'triangle', 'sawtooth', 'square'].map(w => (
          <button key={w} onClick={() => setWave(w as OscillatorType)} className={`px-3 py-1.5 rounded-lg text-xs capitalize ${wave === w ? 'bg-crimson text-white' : 'bg-white/10 text-white/70'}`}>{w}</button>
        ))}
      </div>
      <div className="flex gap-1.5 px-4">
        {keys.map((f, i) => (
          <button
            key={f}
            onPointerDown={() => play(f, i)}
            className={`w-12 h-40 rounded-b-lg transition-all ${active === i ? 'bg-crimson-light -translate-y-2' : 'bg-white'} shadow-lg`}
          />
        ))}
      </div>
      <div className="text-[11px] text-white/50">SynthWave Audio · Web Audio engine · arpeggiator off</div>
    </div>
  );
}
