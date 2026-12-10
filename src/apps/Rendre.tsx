import React, { useRef, useState } from 'react';
import { Box, Send, Star, Upload } from 'lucide-react';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';
import { sound } from '../os/sound';

export function Rendre() {
  const { models, addModel, addReview, addMod, photos, settings, addFile, pushNotif } = useOS();
  const [tab, setTab] = useState<'studio' | 'gallery'>('gallery');
  const [includeBg, setIncludeBg] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const [orbit, setOrbit] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [detail, setDetail] = useState<string | null>(null);
  const [modTitle, setModTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [stars, setStars] = useState(5);
  const fileRef = useRef<HTMLInputElement>(null);

  const cur = models.find(m => m.id === detail);

  const generate = () => {
    if (!src) return;
    sound.pop();
    addModel({
      id: Math.random().toString(36).slice(2), title: 'Generated Model', author: 'ilan', hue: 340,
      rating: 0, includeBg, source: src.startsWith('data:') ? 'Uploaded image' : 'Imagery import',
      reviews: [], mods: [], mine: true, createdAt: Date.now(),
    });
    addFile({ id: Math.random().toString(36).slice(2), name: 'rendre_generation.glb', kind: 'glb', folder: 'onmy', size: '24 MB', color: '#31A8FF', createdAt: Date.now() });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: 'Rendre', body: '3D generation complete — view it in My Creations' });
    setSrc(null); setTab('gallery');
  };

  const postMod = () => {
    if (!cur || !modTitle.trim()) return;
    const critique = aiCritique(modTitle);
    addMod(cur.id, { id: Math.random().toString(36).slice(2), title: modTitle, at: Date.now(), critique });
    addFile({ id: Math.random().toString(36).slice(2), name: modTitle, kind: 'blend', folder: 'onmy', size: '46 MB', color: '#E87D0D', createdAt: Date.now() });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: 'Rendre AI', body: 'Automatic critique posted on your modified build' });
    setModTitle('');
  };

  const postReview = () => {
    if (!cur || !reviewText.trim()) return;
    addReview(cur.id, { id: Math.random().toString(36).slice(2), user: 'ilan', stars, text: reviewText, at: Date.now() });
    setReviewText('');
  };

  return (
    <div className="h-full flex flex-col bg-[#0c0508]">
      <Toolbar>
        <TBtn active={tab === 'gallery'} onClick={() => setTab('gallery')}>Gallery</TBtn>
        <TBtn active={tab === 'studio'} onClick={() => setTab('studio')}>Creation Studio</TBtn>
        <span className="ml-auto text-[10px] text-white/40">AI critique · community builds · .glb / .blend export</span>
      </Toolbar>

      {tab === 'studio' ? (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-5 max-w-2xl mx-auto w-full">
          <h2 className="font-display text-xl text-white font-bold">Generate a 3D model</h2>
          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="text-xs uppercase tracking-wider text-white/50">Source image</div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => fileRef.current?.click()} className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white font-medium flex items-center gap-1.5"><Upload size={13} /> Upload image</button>
              {photos.slice(0, 4).map(p => (
                <button key={p.id} onClick={() => setSrc(p.dataUrl)} className={`w-14 h-14 rounded-lg overflow-hidden border-2 ${src === p.dataUrl ? 'border-crimson' : 'border-white/15'}`}>
                  <img src={p.dataUrl} className="w-full h-full object-cover" />
                </button>
              ))}
              {photos.length === 0 && <span className="text-xs text-white/40 self-center">Capture something in Shutter or upload above</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => {
              const f = e.target.files?.[0];
              if (f) { const r = new FileReader(); r.onload = () => setSrc(String(r.result)); r.readAsDataURL(f); }
            }} />
            <label className="flex items-center justify-between glass rounded-xl px-4 py-3 cursor-pointer">
              <span>
                <span className="block text-sm text-white">Include Background</span>
                <span className="block text-[11px] text-white/50">Off = AI isolates only the main subject</span>
              </span>
              <input type="checkbox" checked={includeBg} onChange={e => setIncludeBg(e.target.checked)} className="accent-crimson w-5 h-5" />
            </label>
            <button onClick={generate} disabled={!src} className="w-full py-3 rounded-full bg-crimson hover:bg-crimson-dark disabled:opacity-40 text-white text-sm font-semibold transition-colors">Generate 3D Model</button>
            {src && <img src={src} className="rounded-xl max-h-40 object-cover border border-white/10" />}
          </div>
        </div>
      ) : detail && cur ? (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-5 max-w-3xl mx-auto w-full fade-up">
          <TBtn onClick={() => setDetail(null)}>‹ Gallery</TBtn>
          <div className="flex gap-6">
            <div
              className="w-64 h-64 rounded-2xl border border-white/10 relative overflow-hidden shrink-0 cursor-grab active:cursor-grabbing"
              style={{ background: `radial-gradient(circle at 50% 60%, hsla(${cur.hue},60%,30%,.5), #0a0a0c)` }}
              onPointerMove={e => { if (e.buttons) setOrbit(o => o + e.movementX); }}
              onWheel={e => setZoom(z => Math.min(2, Math.max(0.5, z - e.deltaY * 0.001)))}
            >
              <div
                className="absolute left-1/2 top-1/2 transition-transform"
                style={{ transform: `translate(-50%,-50%) rotateY(${orbit}deg) scale(${zoom})`, transformStyle: 'preserve-3d' }}
              >
                <Box size={72} className="text-crimson-light" style={{ filter: `drop-shadow(0 0 24px hsla(${cur.hue},80%,60%,.8))` }} />
              </div>
              <div className="absolute bottom-2 inset-x-0 text-center text-[9px] text-white/40">drag to orbit · scroll to zoom</div>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-2xl text-white font-bold">{cur.title}</h2>
              <div className="text-sm text-white/50">by {cur.author} · {new Date(cur.createdAt).toLocaleDateString()}</div>
              <div className="flex items-center gap-2 mt-2"><Star size={14} className="text-amber-400" /><span className="text-white text-sm">{cur.rating || '—'}</span><span className="text-white/40 text-xs">({cur.reviews.length} reviews)</span></div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { addFile({ id: Math.random().toString(36).slice(2), name: `${cur.title.replace(/\s+/g, '_').toLowerCase()}.glb`, kind: 'glb', folder: 'onmy', size: '31 MB', color: '#31A8FF', createdAt: Date.now() }); pushNotif({ app: 'Stash', title: 'Rendre', body: 'Exported .glb saved to Stash' }); }} className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white font-medium">Send to Blender (.glb)</button>
              </div>
            </div>
          </div>

          {/* Modifications bar */}
          <div className="glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Modifications</div>
            <div className="flex gap-2">
              <input value={modTitle} onChange={e => setModTitle(e.target.value)} placeholder="modified_build_v2.blend" className="flex-1 glass rounded-full px-4 py-2 text-xs text-white bg-transparent outline-none" />
              <button onClick={postMod} className="bg-white/15 hover:bg-white/25 rounded-full px-4 py-2 text-xs text-white">Post build</button>
            </div>
            <div className="mt-3 space-y-2">
              {cur.mods.map(mo => (
                <div key={mo.id} className="bg-black/30 rounded-xl p-3 border-l-2 border-crimson">
                  <div className="text-sm text-white font-medium">{mo.title}</div>
                  {mo.critique && (
                    <div className="mt-2 text-xs text-white/75 leading-relaxed">
                      <span className="text-crimson-light font-semibold">Rendre AI · automatic critique — </span>{mo.critique}
                    </div>
                  )}
                </div>
              ))}
              {cur.mods.length === 0 && <div className="text-xs text-white/40">No modified builds yet — post one and the AI will review it.</div>}
            </div>
          </div>

          {/* Reviews */}
          <div className="glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Reviews</div>
            <div className="flex gap-2 mb-3">
              <select value={stars} onChange={e => setStars(Number(e.target.value))} className="glass rounded-lg bg-transparent text-xs text-white px-2">
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n} className="text-black">{n} ★</option>)}
              </select>
              <input value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Write a review…" className="flex-1 glass rounded-full px-4 py-2 text-xs text-white bg-transparent outline-none" />
              <button onClick={postReview} className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white">Post</button>
            </div>
            <div className="space-y-2">
              {cur.reviews.map(rv => (
                <div key={rv.id} className="bg-black/30 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-white font-medium">{rv.user}</span>
                    <span className="text-amber-400">{'★'.repeat(rv.stars)}</span>
                    <span className="text-white/30 ml-auto">{new Date(rv.at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-white/75 mt-1">{rv.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
          {models.map(m => (
            <button key={m.id} onClick={() => setDetail(m.id)} className="rounded-2xl overflow-hidden border border-white/10 hover:border-crimson-light/50 transition-colors text-left">
              <div className="aspect-square relative" style={{ background: `radial-gradient(circle at 50% 60%, hsla(${m.hue},60%,32%,.55), #0a0a0c)` }}>
                <div className="absolute inset-0 flex items-center justify-center"><Box size={44} className="text-white/80" /></div>
                {m.mine && <span className="absolute top-2 left-2 text-[9px] bg-crimson text-white rounded-full px-2 py-0.5">Mine</span>}
              </div>
              <div className="p-3">
                <div className="text-sm text-white font-medium truncate">{m.title}</div>
                <div className="text-[11px] text-white/50">{m.author} · ★ {m.rating || '—'}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function aiCritique(title: string): string {
  const pool = [
    'Honest take: the topology discipline carries over nicely — quad flow around the primary forms reads clean at grazing angles. Two suggestions: relax the loop density near the flat midsection, and let the rim light rake a touch lower for separation. Your creative instincts are clearly leveling up.',
    'Solid modified build. The silhouette gains a lot from the proportion tweak; material contrast does the rest. Watch the bevel width consistency along the leading edge, then this is portfolio-ready. Encouraging progress from the last pass.',
    'This iteration shows real restraint — lighting contrast is doing the storytelling now. Topology under the hood is denser than it needs to be; a dissolve pass would cut weight with zero visual cost. Keep this direction.',
  ];
  return pool[title.length % pool.length];
}
