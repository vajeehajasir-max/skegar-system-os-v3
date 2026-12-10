import React, { useState } from 'react';
import { Crop, Expand, Send, Sliders } from 'lucide-react';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';

export function Imagery() {
  const { photos, models, addModel, pushNotif, settings, addFile } = useOS();
  const [sel, setSel] = useState<string | null>(null);
  const [filter, setFilter] = useState(0);
  const [crop, setCrop] = useState(100);
  const [inspecting, setInspecting] = useState<string | null>(null);

  const cur = photos.find(p => p.id === sel);
  const detail = photos.find(p => p.id === inspecting);

  const sendToRendre = (dataUrl: string) => {
    addModel({
      id: Math.random().toString(36).slice(2), title: 'Model from Imagery', author: 'ilan', hue: 350,
      rating: 0, includeBg: false, source: 'Imagery import', reviews: [], mods: [], mine: true, createdAt: Date.now(),
    });
    addFile({ id: Math.random().toString(36).slice(2), name: 'rendre_model.glb', kind: 'glb', folder: 'onmy', size: '18 MB', color: '#31A8FF', createdAt: Date.now() });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: 'Rendre', body: 'Generation queued — 3D model added to Creation Studio' });
    setSel(null);
  };

  return (
    <div className="h-full flex flex-col bg-[#0b0b0e]">
      <Toolbar>
        <span className="text-xs text-white/50">{photos.length} items</span>
        <span className="ml-auto text-[10px] text-white/30">Shutter captures arrive here automatically</span>
      </Toolbar>
      <div className="flex-1 overflow-y-auto scrollbar-hide p-3">
        {photos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
            <Crop size={28} className="text-white/30" />
            <div className="text-sm text-white/60">Your vault is empty</div>
            <div className="text-xs text-white/40">Open Shutter and capture — everything lands here.</div>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 gap-3">
            {photos.map(p => (
              <button key={p.id} onClick={() => setSel(p.id)} className="block w-full mb-3 rounded-xl overflow-hidden border border-white/10 hover:border-crimson-light/60 transition-colors break-inside-avoid">
                <img src={p.dataUrl} className="w-full" style={{ filter: `saturate(${1 + filter / 100})`, transform: `scale(${crop / 100 + 0.001})` }} />
              </button>
            ))}
          </div>
        )}
      </div>

      {cur && (
        <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-xl flex flex-col p-6 fade-up">
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <img src={cur.dataUrl} className="max-h-full max-w-full rounded-xl shadow-2xl" style={{ filter: `saturate(${1 + filter / 100})`, transform: `scale(${crop / 100})` }} />
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-3 text-xs text-white/70">
              <Sliders size={14} /> Saturation
              <input type="range" min={-50} max={80} value={filter} onChange={e => setFilter(Number(e.target.value))} className="flex-1 accent-crimson" />
            </div>
            <div className="flex items-center gap-3 text-xs text-white/70">
              <Crop size={14} /> Crop
              <input type="range" min={60} max={100} value={crop} onChange={e => setCrop(Number(e.target.value))} className="flex-1 accent-crimson" />
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-4">
            <button onClick={() => { setInspecting(cur.id); setSel(null); }} className="glass rounded-full px-4 py-2 text-xs text-white flex items-center gap-1.5"><Expand size={13} /> Inspect</button>
            <button onClick={() => sendToRendre(cur.dataUrl)} className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white font-medium flex items-center gap-1.5"><Send size={13} /> Send to Rendre 3D</button>
            <button onClick={() => setSel(null)} className="glass rounded-full px-4 py-2 text-xs text-white">Close</button>
          </div>
        </div>
      )}

      {detail && (
        <div className="absolute inset-0 z-20 bg-black flex items-center justify-center" onClick={() => setInspecting(null)}>
          <img src={detail.dataUrl} className="max-h-full max-w-full object-contain" />
          <div className="absolute bottom-6 left-6 text-[11px] text-white/70 glass rounded-xl px-3 py-2">
            ISO {detail.iso} · shutter {detail.shutter} · {detail.fStop} · {new Date(detail.createdAt).toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}
