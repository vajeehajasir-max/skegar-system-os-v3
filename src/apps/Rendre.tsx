import React, { useEffect, useRef, useState } from 'react';
import { Box, Download, Play, RotateCcw, Sparkles, Star, Upload } from 'lucide-react';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';
import { sound } from '../os/sound';

type MeshShape = 'cube' | 'icosphere' | 'torus' | 'rover';

function buildMesh(shape: MeshShape): { verts: [number, number, number][]; edges: [number, number][] } {
  const verts: [number, number, number][] = [];
  const edges: [number, number][] = [];

  if (shape === 'cube') {
    const s = 0.85;
    for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) verts.push([x, y, z]);
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        const diff = Number(verts[i][0] !== verts[j][0]) + Number(verts[i][1] !== verts[j][1]) + Number(verts[i][2] !== verts[j][2]);
        if (diff === 1) edges.push([i, j]);
      }
    }
  } else if (shape === 'torus') {
    const R = 0.85, r = 0.34, segU = 22, segV = 12;
    for (let i = 0; i < segU; i++) {
      const u = (i / segU) * Math.PI * 2;
      for (let j = 0; j < segV; j++) {
        const v = (j / segV) * Math.PI * 2;
        verts.push([
          (R + r * Math.cos(v)) * Math.cos(u),
          r * Math.sin(v),
          (R + r * Math.cos(v)) * Math.sin(u),
        ]);
        const idx = i * segV + j;
        const nextU = ((i + 1) % segU) * segV + j;
        const nextV = i * segV + ((j + 1) % segV);
        edges.push([idx, nextU], [idx, nextV]);
      }
    }
  } else if (shape === 'rover') {
    // Low-poly Concept Rover chassis + cabin
    const body: [number, number, number][] = [
      [-1.1, -0.25, -0.55], [1.1, -0.25, -0.55], [1.1, -0.25, 0.55], [-1.1, -0.25, 0.55],
      [-0.95, 0.15, -0.5], [1.05, 0.05, -0.5], [1.05, 0.05, 0.5], [-0.95, 0.15, 0.5],
      [-0.45, 0.52, -0.38], [0.35, 0.52, -0.38], [0.35, 0.52, 0.38], [-0.45, 0.52, 0.38],
    ];
    verts.push(...body);
    const pairs: [number, number][] = [
      [0,1],[1,2],[2,3],[3,0], [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7], [8,9],[9,10],[10,11],[11,8],
      [4,8],[5,9],[6,10],[7,11],
    ];
    edges.push(...pairs);
  } else {
    // Geodesic Sphere
    const rings = 10, segs = 18;
    for (let i = 0; i <= rings; i++) {
      const phi = (i / rings) * Math.PI;
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        verts.push([
          Math.sin(phi) * Math.cos(th),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(th),
        ]);
        const idx = i * segs + j;
        const nextJ = i * segs + ((j + 1) % segs);
        edges.push([idx, nextJ]);
        if (i < rings) edges.push([idx, (i + 1) * segs + j]);
      }
    }
  }
  return { verts, edges };
}

function meshToObjText(title: string, shape: MeshShape): string {
  const { verts, edges } = buildMesh(shape);
  const lines = [`# SkEGAR Rendre 3D Export: ${title}`, `o ${title.replace(/\s+/g, '_')}`];
  verts.forEach(([x, y, z]) => lines.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`));
  edges.forEach(([a, b]) => lines.push(`l ${a + 1} ${b + 1}`));
  return lines.join('\n');
}

function Interactive3DCanvas({
  shape,
  hue,
  wireframe,
  autoSpin,
}: {
  shape: MeshShape;
  hue: number;
  wireframe: boolean;
  autoSpin: boolean;
}) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const rot = useRef({ rx: 0.35, ry: 0.6, zoom: 1, drag: false, lx: 0, ly: 0 });

  useEffect(() => {
    let raf = 0;
    const mesh = buildMesh(shape);

    const render = () => {
      const cv = cvRef.current;
      if (!cv) return;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      const w = cv.width;
      const h = cv.height;
      const s = rot.current;
      if (autoSpin && !s.drag) s.ry += 0.014;

      ctx.fillStyle = '#09070C';
      ctx.fillRect(0, 0, w, h);

      // Perspective floor grid
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 36, h * 0.55);
        ctx.lineTo(w / 2 + i * 72, h);
        ctx.stroke();
      }

      // Glow core
      const rad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.42);
      rad.addColorStop(0, `hsla(${hue}, 85%, 52%, ${wireframe ? 0.14 : 0.32})`);
      rad.addColorStop(1, 'transparent');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      const scale = Math.min(w, h) * 0.34 * s.zoom;
      const proj = mesh.verts.map(([x, y, z]) => {
        const x1 = x * Math.cos(s.ry) - z * Math.sin(s.ry);
        const z1 = x * Math.sin(s.ry) + z * Math.cos(s.ry);
        const y1 = y * Math.cos(s.rx) - z1 * Math.sin(s.rx);
        const z2 = y * Math.sin(s.rx) + z1 * Math.cos(s.rx);
        const d = 3.2 + z2;
        return [w / 2 + (x1 * scale * 2.4) / d, h / 2 - (y1 * scale * 2.4) / d, z2] as [number, number, number];
      });

      ctx.strokeStyle = `hsl(${hue}, 90%, 62%)`;
      ctx.lineWidth = wireframe ? 1.3 : 2;
      mesh.edges.forEach(([a, b]) => {
        const pa = proj[a];
        const pb = proj[b];
        if (!pa || !pb) return;
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      });

      // Vertices highlights
      ctx.fillStyle = '#FFFFFF';
      proj.forEach(([px, py]) => {
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [shape, hue, wireframe, autoSpin]);

  return (
    <canvas
      ref={cvRef}
      width={360}
      height={320}
      className="w-full h-full rounded-2xl border border-white/15 cursor-grab active:cursor-grabbing"
      onPointerDown={e => {
        rot.current.drag = true;
        rot.current.lx = e.clientX;
        rot.current.ly = e.clientY;
      }}
      onPointerUp={() => { rot.current.drag = false; }}
      onPointerMove={e => {
        if (!rot.current.drag) return;
        rot.current.ry += (e.clientX - rot.current.lx) * 0.012;
        rot.current.rx += (e.clientY - rot.current.ly) * 0.012;
        rot.current.lx = e.clientX;
        rot.current.ly = e.clientY;
      }}
      onWheel={e => {
        rot.current.zoom = Math.min(2.2, Math.max(0.5, rot.current.zoom - e.deltaY * 0.001));
      }}
    />
  );
}

export function Rendre() {
  const { models, addModel, addReview, addMod, photos, settings, addFile, pushNotif } = useOS();
  const [tab, setTab] = useState<'studio' | 'gallery'>('studio');
  const [titleInput, setTitleInput] = useState('Concept Rover MK-II');
  const [shape, setShape] = useState<MeshShape>('rover');
  const [hue, setHue] = useState(350);
  const [includeBg, setIncludeBg] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [detail, setDetail] = useState<string | null>(null);
  const [modTitle, setModTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [stars, setStars] = useState(5);
  const fileRef = useRef<HTMLInputElement>(null);

  const cur = models.find(m => m.id === detail);

  const generate = () => {
    sound.pop();
    const cleanTitle = titleInput.trim() || `${shape.toUpperCase()} Build`;
    const objText = meshToObjText(cleanTitle, shape);
    const objUrl = 'data:text/plain;charset=utf-8,' + encodeURIComponent(objText);

    const newModel = {
      id: Math.random().toString(36).slice(2),
      title: cleanTitle,
      author: 'ilan',
      hue,
      rating: 5,
      includeBg,
      shape,
      sourceImage: src || undefined,
      source: src ? 'Image-to-3D Mesh' : 'Parametric 3D Studio',
      reviews: [],
      mods: [],
      mine: true,
      createdAt: Date.now(),
    };

    addModel(newModel);
    addFile({
      id: Math.random().toString(36).slice(2),
      name: `${cleanTitle.replace(/\s+/g, '_').toLowerCase()}.obj`,
      kind: 'glb',
      folder: 'onmy',
      size: `${Math.max(4, Math.ceil(objText.length / 1024))} KB`,
      color: '#31A8FF',
      dataUrl: objUrl,
      content: objText,
      sourceApp: 'Rendre 3D',
      createdAt: Date.now(),
    });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: '3D Mesh Built', body: `${cleanTitle} saved to Gallery & Stash (.obj)` });
    setDetail(newModel.id);
    setTab('gallery');
  };

  const exportObjToStash = (m: typeof models[number]) => {
    const objText = meshToObjText(m.title, m.shape || 'rover');
    const objUrl = 'data:text/plain;charset=utf-8,' + encodeURIComponent(objText);
    const fileName = `${m.title.replace(/\s+/g, '_').toLowerCase()}.obj`;
    addFile({
      id: Math.random().toString(36).slice(2),
      name: fileName,
      kind: 'glb',
      folder: 'onmy',
      size: `${Math.max(4, Math.ceil(objText.length / 1024))} KB`,
      color: '#31A8FF',
      dataUrl: objUrl,
      content: objText,
      sourceApp: 'Rendre 3D',
      createdAt: Date.now(),
    });
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = fileName;
    a.click();
    sound.pop();
    pushNotif({ app: 'Stash', title: '3D Geometry Exported', body: `${fileName} saved to Stash & downloaded` });
  };

  const postMod = () => {
    if (!cur || !modTitle.trim()) return;
    const critique = aiCritique(modTitle);
    addMod(cur.id, { id: Math.random().toString(36).slice(2), title: modTitle, at: Date.now(), critique });
    const objText = meshToObjText(modTitle, cur.shape || 'rover');
    addFile({
      id: Math.random().toString(36).slice(2),
      name: modTitle.endsWith('.obj') ? modTitle : `${modTitle}.obj`,
      kind: 'blend',
      folder: 'onmy',
      size: '16 KB',
      color: '#E87D0D',
      dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent(objText),
      content: objText,
      sourceApp: 'Rendre AI Critique',
      createdAt: Date.now(),
    });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: 'Rendre AI', body: 'Topology critique posted on your modified build' });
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
        <TBtn active={tab === 'studio'} onClick={() => setTab('studio')}>3D Creation Studio</TBtn>
        <TBtn active={tab === 'gallery'} onClick={() => setTab('gallery')}>Creations ({models.length})</TBtn>
        <span className="ml-auto text-[10px] text-white/40">Interactive 3D Viewport · Real .OBJ Geometry Export</span>
      </Toolbar>

      {tab === 'studio' ? (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-5 grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto w-full">
          {/* Live Interactive 3D Viewport */}
          <div className="flex flex-col gap-2">
            <div className="h-72 relative">
              <Interactive3DCanvas shape={shape} hue={hue} wireframe={wireframe} autoSpin={autoSpin} />
              <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] text-white/60 pointer-events-none">
                <span>Drag to orbit · Scroll to zoom</span>
                <span className="uppercase font-mono text-crimson-light">{shape}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <TBtn active={!wireframe} onClick={() => setWireframe(false)}>Shaded</TBtn>
              <TBtn active={wireframe} onClick={() => setWireframe(true)}>Wireframe</TBtn>
              <TBtn active={autoSpin} onClick={() => setAutoSpin(s => !s)}>
                <Play size={10} className="inline mr-1" />{autoSpin ? 'Turntable On' : 'Turntable Off'}
              </TBtn>
            </div>
          </div>

          {/* 3D Controls & Image-to-3D Reference */}
          <div className="glass rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/45 mb-1">Build Title</div>
              <input
                value={titleInput}
                onChange={e => setTitleInput(e.target.value)}
                className="w-full glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
              />
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/45 mb-1.5">Base Topology Mesh</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['rover', 'icosphere', 'torus', 'cube'] as MeshShape[]).map(sh => (
                  <button
                    key={sh}
                    onClick={() => { setShape(sh); sound.click(); }}
                    className={`py-2 rounded-xl text-xs capitalize font-medium ${shape === sh ? 'bg-crimson text-white' : 'glass text-white/70'}`}
                  >
                    {sh}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/45 mb-1">Material Shader Hue ({hue}°)</div>
              <input type="range" min={0} max={360} value={hue} onChange={e => setHue(Number(e.target.value))} className="w-full accent-crimson" />
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/45 mb-1.5">Optional Reference Image</div>
              <div className="flex gap-2 flex-wrap items-center">
                <button onClick={() => fileRef.current?.click()} className="glass hover:bg-white/15 rounded-full px-3 py-1.5 text-xs text-white flex items-center gap-1.5">
                  <Upload size={12} /> Upload Ref
                </button>
                {photos.slice(0, 3).map(p => (
                  <button key={p.id} onClick={() => setSrc(p.dataUrl)} className={`w-10 h-10 rounded-lg overflow-hidden border-2 ${src === p.dataUrl ? 'border-crimson' : 'border-white/15'}`}>
                    <img src={p.dataUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => {
                const f = e.target.files?.[0];
                if (f) { const r = new FileReader(); r.onload = () => setSrc(String(r.result)); r.readAsDataURL(f); }
              }} />
            </div>

            <button
              onClick={generate}
              className="w-full py-3 rounded-full bg-crimson hover:bg-crimson-dark text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shadow-lg transition"
            >
              <Sparkles size={14} /> Build & Export 3D Mesh (.OBJ)
            </button>
          </div>
        </div>
      ) : detail && cur ? (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-5 space-y-5 max-w-3xl mx-auto w-full fade-up">
          <TBtn onClick={() => setDetail(null)}>‹ Back to Creations</TBtn>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="h-64">
              <Interactive3DCanvas shape={cur.shape || 'rover'} hue={cur.hue} wireframe={wireframe} autoSpin={autoSpin} />
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl text-white font-bold">{cur.title}</h2>
                <div className="text-xs text-white/50 mt-0.5">by {cur.author} · {cur.source}</div>
                <div className="flex items-center gap-2 mt-2">
                  <Star size={14} className="text-amber-400" />
                  <span className="text-white text-sm">{cur.rating || 5}</span>
                  <span className="text-white/40 text-xs">({cur.reviews.length} reviews)</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <TBtn active={wireframe} onClick={() => setWireframe(w => !w)}>
                  <RotateCcw size={10} className="inline mr-1" />{wireframe ? 'Solid View' : 'Wireframe'}
                </TBtn>
                <button
                  onClick={() => exportObjToStash(cur)}
                  className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white font-semibold flex items-center gap-1.5"
                >
                  <Download size={13} /> Export .OBJ to Stash & Blender
                </button>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Modifications & AI Critique</div>
            <div className="flex gap-2">
              <input value={modTitle} onChange={e => setModTitle(e.target.value)} placeholder="modified_build_v2.obj" className="flex-1 glass rounded-full px-4 py-2 text-xs text-white bg-transparent outline-none" />
              <button onClick={postMod} className="bg-white/15 hover:bg-white/25 rounded-full px-4 py-2 text-xs text-white">Post build</button>
            </div>
            <div className="mt-3 space-y-2">
              {cur.mods.map(mo => (
                <div key={mo.id} className="bg-black/30 rounded-xl p-3 border-l-2 border-crimson">
                  <div className="text-sm text-white font-medium">{mo.title}</div>
                  {mo.critique && (
                    <div className="mt-1.5 text-xs text-white/75 leading-relaxed">
                      <span className="text-crimson-light font-semibold">Rendre AI Critique — </span>{mo.critique}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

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
                  </div>
                  <p className="text-xs text-white/75 mt-1">{rv.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-hide p-4">
          {models.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
              <Box size={28} className="text-white/30" />
              <div className="text-sm text-white/65">No 3D creations yet</div>
              <button onClick={() => setTab('studio')} className="mt-1 px-4 py-2 rounded-full bg-crimson text-xs font-semibold text-white">
                Open 3D Creation Studio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {models.map(m => (
                <button key={m.id} onClick={() => setDetail(m.id)} className="rounded-2xl overflow-hidden border border-white/10 hover:border-crimson-light/50 transition-colors text-left">
                  <div className="aspect-square relative" style={{ background: `radial-gradient(circle at 50% 60%, hsla(${m.hue},60%,32%,.55), #0a0a0c)` }}>
                    <div className="absolute inset-0 flex items-center justify-center"><Box size={44} className="text-white/85" /></div>
                    <span className="absolute top-2 left-2 text-[9px] bg-crimson text-white rounded-full px-2 py-0.5 uppercase">{m.shape || '3D'}</span>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-white font-medium truncate">{m.title}</div>
                    <div className="text-[11px] text-white/50">{m.author} · ★ {m.rating || 5}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function aiCritique(title: string): string {
  const pool = [
    'Topology discipline reads clean at grazing angles. Relax loop density near the midsection and lower the rim light for stronger silhouette separation.',
    'Solid modified build. The proportion tweak strengthens the primary profile; bevel consistency along the leading edge is ready for Blender Cycles.',
    'Strong lighting contrast and clean quad distribution. A light dissolve pass on flat panels will reduce vertex overhead with zero visual loss.',
  ];
  return pool[title.length % pool.length];
}
