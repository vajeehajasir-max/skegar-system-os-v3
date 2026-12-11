import React, { useEffect, useRef, useState } from 'react';
import { Crop, Download, Expand, RotateCw, Save, Send, Sliders, Trash2, Upload } from 'lucide-react';
import { useOS } from '../os/store';
import { Toolbar } from '../os/ui';
import { sound } from '../os/sound';

export function Imagery() {
  const {
    photos, addPhoto, deletePhoto, addModel, pushNotif,
    settings, addFile, activeFile, clearActiveFile,
  } = useOS();

  const [sel, setSel] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState<string | null>(null);
  const [sat, setSat] = useState(100);
  const [bright, setBright] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [hue, setHue] = useState(0);
  const [rotate, setRotate] = useState(0);
  const [crop, setCrop] = useState(100);
  const uploadRef = useRef<HTMLInputElement>(null);

  const cur = photos.find(p => p.id === sel);
  const detail = photos.find(p => p.id === inspecting);

  // If user opened an image from Stash, load it straight into the editor
  useEffect(() => {
    if (activeFile && activeFile.kind === 'image' && activeFile.dataUrl) {
      const existing = photos.find(p => p.dataUrl === activeFile.dataUrl);
      if (existing) {
        setSel(existing.id);
      } else {
        const id = 'img_' + Math.random().toString(36).slice(2, 8);
        addPhoto({
          id,
          dataUrl: activeFile.dataUrl,
          title: activeFile.name,
          iso: 100,
          shutter: '1/125s',
          fStop: 'f/1.8',
          createdAt: Date.now(),
        });
        setSel(id);
      }
      clearActiveFile();
    }
  }, [activeFile, photos, addPhoto, clearActiveFile]);

  const resetEdits = () => {
    setSat(100);
    setBright(100);
    setContrast(100);
    setHue(0);
    setRotate(0);
    setCrop(100);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const id = 'img_' + Math.random().toString(36).slice(2, 8);
      addPhoto({
        id,
        dataUrl,
        title: file.name,
        iso: 100,
        shutter: '1/250s',
        fStop: 'f/2.0',
        createdAt: Date.now(),
      });
      setSel(id);
      resetEdits();
      sound.pop();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Bake real pixels onto an offscreen canvas with all filters, crop, and rotation
  const bakeEditedDataUrl = (sourceUrl: string): Promise<string> => {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const rad = (rotate * Math.PI) / 180;
        const swap = rotate % 180 !== 0;
        const scale = crop / 100;
        const sw = img.width * scale;
        const sh = img.height * scale;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = swap ? sh : sw;
        canvas.height = swap ? sw : sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(sourceUrl); return; }

        ctx.filter = `brightness(${bright}%) contrast(${contrast}%) saturate(${sat}%) hue-rotate(${hue}deg)`;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rad);
        ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = sourceUrl;
    });
  };

  const saveBakedCopy = async () => {
    if (!cur) return;
    const baked = await bakeEditedDataUrl(cur.dataUrl);
    const fileName = `IMG_EDIT_${Date.now().toString().slice(-5)}.jpg`;
    addPhoto({
      id: 'edit_' + Math.random().toString(36).slice(2, 8),
      dataUrl: baked,
      title: fileName,
      iso: cur.iso || 100,
      shutter: cur.shutter || '1/125s',
      fStop: cur.fStop || 'f/1.8',
      createdAt: Date.now(),
    });
    addFile({
      id: 'file_' + Math.random().toString(36).slice(2, 8),
      name: fileName,
      kind: 'image',
      folder: 'onmy',
      size: '2.4 MB',
      color: '#FF1E42',
      dataUrl: baked,
      sourceApp: 'Imagery',
      createdAt: Date.now(),
    });
    sound.pop();
    if (!settings.dnd) pushNotif({ app: 'Imagery', title: 'Saved Edited Photo', body: `${fileName} saved to Imagery & Stash` });
    setSel(null);
    resetEdits();
  };

  const downloadEdited = async () => {
    if (!cur) return;
    const baked = await bakeEditedDataUrl(cur.dataUrl);
    const a = document.createElement('a');
    a.href = baked;
    a.download = cur.title || 'skegar_imagery_export.jpg';
    a.click();
    sound.click();
  };

  const sendToRendre = async (dataUrl: string) => {
    const baked = await bakeEditedDataUrl(dataUrl);
    addModel({
      id: Math.random().toString(36).slice(2),
      title: 'Imagery 3D Reconstruction',
      author: 'ilan',
      hue: 350,
      rating: 4.8,
      includeBg: false,
      shape: 'icosphere',
      sourceImage: baked,
      source: 'Imagery import',
      reviews: [],
      mods: [],
      mine: true,
      createdAt: Date.now(),
    });
    addFile({
      id: Math.random().toString(36).slice(2),
      name: 'rendre_from_imagery.glb',
      kind: 'glb',
      folder: 'onmy',
      size: '18 MB',
      color: '#31A8FF',
      dataUrl: baked,
      sourceApp: 'Imagery -> Rendre',
      createdAt: Date.now(),
    });
    if (!settings.dnd) pushNotif({ app: 'Rendre', title: 'Sent to Rendre 3D', body: '3D mesh created from your photo' });
    setSel(null);
    resetEdits();
  };

  const cssFilter = `brightness(${bright}%) contrast(${contrast}%) saturate(${sat}%) hue-rotate(${hue}deg)`;

  return (
    <div className="h-full flex flex-col bg-[#0b0b0e] relative">
      <input ref={uploadRef} type="file" accept="image/*" hidden onChange={handleImport} />
      <Toolbar>
        <span className="text-xs text-white/60 font-medium">{photos.length} items</span>
        <button
          onClick={() => uploadRef.current?.click()}
          className="ml-3 px-3 py-1 rounded-full bg-crimson hover:bg-crimson-dark text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Upload size={12} /> Import Photo
        </button>
        <span className="ml-auto text-[10px] text-white/35">Shutter captures & Stash images sync live</span>
      </Toolbar>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-3">
        {photos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
            <Crop size={30} className="text-white/30" />
            <div className="text-sm text-white/70 font-medium">Your Imagery vault is empty</div>
            <div className="text-xs text-white/40 max-w-xs">Capture photos in Shutter or import an image from your device to edit, grade, and send to Rendre 3D.</div>
            <button onClick={() => uploadRef.current?.click()} className="mt-1 px-4 py-2 rounded-full bg-crimson text-xs font-semibold text-white">
              Import Image
            </button>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 gap-3">
            {photos.map(p => (
              <button
                key={p.id}
                onClick={() => { setSel(p.id); resetEdits(); }}
                className="block w-full mb-3 rounded-xl overflow-hidden border border-white/10 hover:border-crimson-light/60 transition-colors break-inside-avoid relative group"
              >
                <img src={p.dataUrl} alt={p.title || 'Capture'} className="w-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      {cur && (
        <div className="absolute inset-0 z-10 bg-black/90 backdrop-blur-xl flex flex-col p-5 fade-up">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white/75 truncate">{cur.title || 'Photo Studio'}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setRotate(r => (r + 90) % 360)} className="glass px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-1">
                <RotateCw size={12} /> Rotate 90°
              </button>
              <button onClick={resetEdits} className="glass px-3 py-1.5 rounded-full text-xs text-white/70">Reset</button>
              <button
                onClick={() => { deletePhoto(cur.id); setSel(null); sound.clack(); }}
                className="p-1.5 rounded-full bg-rose-500/20 text-rose-400"
                title="Delete Photo"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
            <img
              src={cur.dataUrl}
              alt="Editing"
              className="max-h-full max-w-full rounded-xl shadow-2xl transition-transform"
              style={{
                filter: cssFilter,
                transform: `rotate(${rotate}deg) scale(${200 / crop})`,
              }}
            />
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-white/70">
            <label className="flex items-center gap-2">
              <Sliders size={12} className="shrink-0" /> <span className="w-20">Exposure</span>
              <input type="range" min={50} max={160} value={bright} onChange={e => setBright(Number(e.target.value))} className="flex-1 accent-crimson" />
            </label>
            <label className="flex items-center gap-2">
              <span className="w-20">Contrast</span>
              <input type="range" min={50} max={160} value={contrast} onChange={e => setContrast(Number(e.target.value))} className="flex-1 accent-crimson" />
            </label>
            <label className="flex items-center gap-2">
              <span className="w-20">Saturation</span>
              <input type="range" min={0} max={200} value={sat} onChange={e => setSat(Number(e.target.value))} className="flex-1 accent-crimson" />
            </label>
            <label className="flex items-center gap-2">
              <Crop size={12} className="shrink-0" /> <span className="w-20">Crop Zoom</span>
              <input type="range" min={100} max={180} value={crop} onChange={e => setCrop(Number(e.target.value))} className="flex-1 accent-crimson" />
            </label>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 mt-4">
            <button onClick={() => { setInspecting(cur.id); setSel(null); }} className="glass rounded-full px-3.5 py-2 text-xs text-white flex items-center gap-1.5">
              <Expand size={13} /> Inspect EXIF
            </button>
            <button onClick={downloadEdited} className="glass rounded-full px-3.5 py-2 text-xs text-white flex items-center gap-1.5">
              <Download size={13} /> Download JPG
            </button>
            <button onClick={saveBakedCopy} className="bg-emerald-600 hover:bg-emerald-500 rounded-full px-4 py-2 text-xs text-white font-semibold flex items-center gap-1.5">
              <Save size={13} /> Save Copy to Stash
            </button>
            <button onClick={() => sendToRendre(cur.dataUrl)} className="bg-crimson hover:bg-crimson-dark rounded-full px-4 py-2 text-xs text-white font-semibold flex items-center gap-1.5">
              <Send size={13} /> Send to Rendre 3D
            </button>
            <button onClick={() => setSel(null)} className="glass rounded-full px-3.5 py-2 text-xs text-white/75">Close</button>
          </div>
        </div>
      )}

      {detail && (
        <div className="absolute inset-0 z-20 bg-black flex items-center justify-center" onClick={() => setInspecting(null)}>
          <img src={detail.dataUrl} alt="Full inspect" className="max-h-full max-w-full object-contain" />
          <div className="absolute bottom-6 left-6 text-[11px] text-white/80 glass rounded-xl px-3 py-2">
            {detail.title || 'Capture'} · ISO {detail.iso || 100} · {detail.shutter || '1/125s'} · {detail.fStop || 'f/1.8'} · {new Date(detail.createdAt).toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}
