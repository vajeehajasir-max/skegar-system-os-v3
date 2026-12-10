import React, { useRef, useState } from 'react';
import { Share as Export, Pause, Play, Scissors } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';

interface Clip { id: string; track: 0 | 1; start: number; len: number; name: string; speed: number; transition: 'cut' | 'dissolve'; }

export function Cutline() {
  const { addFile, pushNotif, settings } = useOS();
  const [clips, setClips] = useState<Clip[]>([
    { id: 'c1', track: 0, start: 0, len: 6, name: 'rover_pass_A', speed: 1, transition: 'dissolve' },
    { id: 'c2', track: 0, start: 7, len: 5, name: 'atrium_broll', speed: 1, transition: 'cut' },
    { id: 'c3', track: 1, start: 2, len: 8, name: 'synth_bed_01', speed: 1, transition: 'cut' },
  ]);
  const [razor, setRazor] = useState(false);
  const [head, setHead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const drag = useRef<{ id: string; startX: number; orig: number } | null>(null);

  const split = () => {
    if (!sel) return;
    const c = clips.find(x => x.id === sel);
    if (!c || head <= c.start || head >= c.start + c.len) return;
    const a = { ...c, len: head - c.start };
    const b = { ...c, id: Math.random().toString(36).slice(2), start: head, len: c.start + c.len - head };
    setClips(cs => [...cs.filter(x => x.id !== c.id), a, b]);
    sound.clack();
  };

  const exportTimeline = () => {
    addFile({ id: Math.random().toString(36).slice(2), name: 'studio_reel_export.timeline', kind: 'timeline', folder: 'onmy', size: '12 MB', color: '#E60026', createdAt: Date.now() });
    if (!settings.dnd) pushNotif({ app: 'Cutline', title: 'Cutline', body: 'Timeline exported to Stash' });
    sound.pop();
  };

  const PPS = 26; // pixels per second

  return (
    <div className="h-full flex flex-col bg-[#0a0a0d]">
      <Toolbar>
        <TBtn active={razor} onClick={() => setRazor(r => !r)}><Scissors size={10} className="inline mr-1" />Razor</TBtn>
        <TBtn active={playing} onClick={() => setPlaying(p => !p)}><Play size={10} className="inline mr-1" />{playing ? 'Pause' : 'Play'}</TBtn>
        {sel && clips.find(c => c.id === sel) && (
          <>
            <TBtn onClick={() => setClips(cs => cs.map(c => (c.id === sel ? { ...c, speed: c.speed === 2 ? 0.5 : c.speed === 0.5 ? 1 : 2 } : c)))}>
              Speed {clips.find(c => c.id === sel)!.speed}×
            </TBtn>
            <TBtn onClick={() => setClips(cs => cs.map(c => (c.id === sel ? { ...c, transition: c.transition === 'cut' ? 'dissolve' : 'cut' } : c)))}>
              {clips.find(c => c.id === sel)!.transition === 'cut' ? 'Cut' : 'Dissolve'}
            </TBtn>
            <TBtn onClick={() => setClips(cs => cs.filter(c => c.id !== sel))}>Delete</TBtn>
          </>
        )}
        <TBtn onClick={exportTimeline} active><Export size={10} className="inline mr-1" />Export to Stash</TBtn>
      </Toolbar>

      <div className="flex-1 flex flex-col min-h-0">
        <div className="h-32 bg-black/60 relative border-b border-white/10 flex items-center justify-center shrink-0">
          <div className="text-center">
            <div className="font-display text-white text-lg">{playing ? '▶' : '⏸'} {clips[0]?.name ?? 'timeline'}</div>
            <div className="text-[11px] text-white/50 mt-1">
              playhead {head.toFixed(1)}s · {clips.filter(c => c.track === 0).length} video · {clips.filter(c => c.track === 1).length} audio
              {clips.some(c => c.speed !== 1) && ' · speed ramp active'}
            </div>
          </div>
        </div>

        <div
          className="flex-1 overflow-x-auto scrollbar-hide p-4 relative"
          onPointerDown={e => {
            if ((e.target as HTMLElement).closest('.clip')) return;
            const r = e.currentTarget.getBoundingClientRect();
            setHead(Math.max(0, (e.clientX - r.left) / PPS));
          }}
        >
          {[0, 1].map(tr => (
            <div key={tr} className="relative h-16 mb-3 rounded-xl bg-white/[.04] border border-white/10">
              <div className="absolute left-2 top-1.5 text-[9px] text-white/40 uppercase tracking-wider">{tr === 0 ? 'Video' : 'Audio'}</div>
              {clips.filter(c => c.track === tr).map(c => (
                <div
                  key={c.id}
                  className={`clip absolute top-2 bottom-2 rounded-lg flex items-center px-2 cursor-grab select-none ${sel === c.id ? 'ring-2 ring-crimson-light' : ''}`}
                  style={{
                    left: c.start * PPS, width: Math.max(40, c.len * PPS),
                    background: tr === 0 ? 'linear-gradient(160deg,#E60026,#7A0012)' : 'linear-gradient(160deg,#0E7490,#164E63)',
                  }}
                  onPointerDown={e => {
                    setSel(c.id);
                    if (razor) { setSel(c.id); setHead(c.start + (e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left) / PPS); return; }
                    drag.current = { id: c.id, startX: e.clientX, orig: c.start };
                  }}
                  onPointerMove={e => {
                    if (!drag.current || e.buttons === 0) return;
                    const d = (e.clientX - drag.current.startX) / PPS;
                    setClips(cs => cs.map(x => (x.id === drag.current!.id ? { ...x, start: Math.max(0, drag.current!.orig + d) } : x)));
                  }}
                  onPointerUp={() => { drag.current = null; }}
                >
                  <span className="text-[10px] text-white/90 truncate">{c.name}{c.speed !== 1 ? ` ${c.speed}×` : ''}</span>
                  {c.transition === 'dissolve' && <span className="absolute right-1 top-1 text-[8px] text-white/70">◐</span>}
                </div>
              ))}
            </div>
          ))}
          <div className="absolute top-2 bottom-2 w-px bg-crimson-light z-10 pointer-events-none" style={{ left: `calc(16px + ${head * PPS}px)` }} />
        </div>
      </div>
    </div>
  );
}
