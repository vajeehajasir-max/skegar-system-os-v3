import React, { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Plus, Scissors, Share as Export, Trash2, Type } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';

interface Clip {
  id: string;
  track: 0 | 1;
  start: number;
  len: number;
  name: string;
  speed: number;
  transition: 'cut' | 'dissolve';
  imageUrl?: string;
  caption?: string;
  color: string;
}

export function Cutline() {
  const { photos, files, addFile, pushNotif, settings } = useOS();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgCache = useRef<Record<string, HTMLImageElement>>({});

  const [clips, setClips] = useState<Clip[]>([
    { id: 'c1', track: 0, start: 0, len: 4, name: 'SkEGAR Intro Title', speed: 1, transition: 'dissolve', caption: 'SkEGAR STUDIO REEL', color: '#E60026' },
    { id: 'c2', track: 0, start: 4, len: 4, name: 'Workstation Sequence', speed: 1, transition: 'dissolve', caption: '120Hz PRO-MOTION ENGINE', color: '#7C3AED' },
    { id: 'c3', track: 1, start: 0, len: 8, name: 'synth_bed_01.wav', speed: 1, transition: 'cut', color: '#0E7490' },
  ]);
  const [razor, setRazor] = useState(false);
  const [head, setHead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [sel, setSel] = useState<string | null>('c1');
  const [captionInput, setCaptionInput] = useState('');
  const drag = useRef<{ id: string; startX: number; orig: number } | null>(null);

  const totalDuration = Math.max(8, ...clips.map(c => c.start + c.len));

  // Preload images for canvas rendering
  useEffect(() => {
    clips.forEach(c => {
      if (c.imageUrl && !imgCache.current[c.imageUrl]) {
        const im = new Image();
        im.src = c.imageUrl;
        imgCache.current[c.imageUrl] = im;
      }
    });
  }, [clips]);

  // Real-time playback clock
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setHead(h => {
        const next = h + dt;
        if (next >= totalDuration) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, totalDuration]);

  // Real HTML5 Canvas Compositor Frame Renderer
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const w = cv.width;
    const h = cv.height;

    ctx.fillStyle = '#07070B';
    ctx.fillRect(0, 0, w, h);

    // Subtle animated grid backdrop
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    const activeVideo = clips.find(c => c.track === 0 && head >= c.start && head < c.start + c.len);
    const activeOverlay = clips.find(c => c.track === 1 && head >= c.start && head < c.start + c.len);

    if (activeVideo) {
      const localT = head - activeVideo.start;
      const alpha = activeVideo.transition === 'dissolve' && localT < 0.5 ? localT / 0.5 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));

      if (activeVideo.imageUrl && imgCache.current[activeVideo.imageUrl]?.complete) {
        const im = imgCache.current[activeVideo.imageUrl];
        const scale = 1 + (localT / activeVideo.len) * 0.08 * activeVideo.speed;
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, activeVideo.color);
        grad.addColorStop(1, '#09090F');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      if (activeVideo.caption) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, h * 0.36, w, h * 0.28);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activeVideo.caption, w / 2, h / 2);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No video clip at playhead', w / 2, h / 2);
    }

    // Audio / Lower-Third Track Visualization
    if (activeOverlay) {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.85)';
      ctx.fillRect(24, h - 42, w - 48, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`♪ ${activeOverlay.name}`, 34, h - 26);
    }

    // Timecode HUD
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(12, 12, 110, 24);
    ctx.fillStyle = '#FF4D6A';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${head.toFixed(2)}s / ${totalDuration.toFixed(1)}s`, 20, 28);
  }, [head, clips, totalDuration]);

  const split = () => {
    if (!sel) return;
    const c = clips.find(x => x.id === sel);
    if (!c || head <= c.start + 0.2 || head >= c.start + c.len - 0.2) return;
    const a = { ...c, len: Number((head - c.start).toFixed(2)) };
    const b = { ...c, id: Math.random().toString(36).slice(2), start: Number(head.toFixed(2)), len: Number((c.start + c.len - head).toFixed(2)) };
    setClips(cs => [...cs.filter(x => x.id !== c.id), a, b]);
    sound.clack();
  };

  const addMediaClip = (name: string, imageUrl?: string, caption?: string) => {
    const endOfVideo = clips.filter(c => c.track === 0).reduce((m, c) => Math.max(m, c.start + c.len), 0);
    const id = 'clip_' + Math.random().toString(36).slice(2, 7);
    setClips(cs => [
      ...cs,
      {
        id,
        track: 0,
        start: endOfVideo,
        len: 3.5,
        name,
        speed: 1,
        transition: 'dissolve',
        imageUrl,
        caption,
        color: '#E60026',
      },
    ]);
    setSel(id);
    sound.pop();
  };

  // Real WebM Video Render & Export via MediaRecorder
  const exportRealVideo = async () => {
    const cv = canvasRef.current;
    if (!cv || rendering) return;
    setRendering(true);
    setHead(0);
    setPlaying(true);

    try {
      const stream = cv.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          const fileName = `cutline_export_${Date.now().toString().slice(-5)}.webm`;
          addFile({
            id: 'vid_' + Math.random().toString(36).slice(2, 8),
            name: fileName,
            kind: 'video',
            folder: 'onmy',
            size: `${Math.max(1, Math.round(blob.size / 1024))} KB`,
            color: '#E60026',
            dataUrl,
            sourceApp: 'Cutline',
            createdAt: Date.now(),
          });
          setRendering(false);
          setPlaying(false);
          sound.pop();
          if (!settings.dnd) pushNotif({ app: 'Cutline', title: 'Video Rendered', body: `${fileName} saved to Stash` });
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, Math.min(totalDuration * 1000, 10000));
    } catch {
      // Fallback snapshot export if MediaRecorder is restricted
      const snap = cv.toDataURL('image/png');
      addFile({
        id: 'tl_' + Math.random().toString(36).slice(2, 8),
        name: 'cutline_master_frame.png',
        kind: 'image',
        folder: 'onmy',
        size: '1.8 MB',
        color: '#E60026',
        dataUrl: snap,
        sourceApp: 'Cutline',
        createdAt: Date.now(),
      });
      setRendering(false);
      setPlaying(false);
    }
  };

  const selectedClip = clips.find(c => c.id === sel);
  const PPS = 34;

  return (
    <div className="h-full flex flex-col bg-[#0a0a0d]">
      <Toolbar>
        <TBtn active={playing} onClick={() => setPlaying(p => !p)}>
          {playing ? <Pause size={10} className="inline mr-1" /> : <Play size={10} className="inline mr-1" />}
          {playing ? 'Pause' : 'Play'}
        </TBtn>
        <TBtn active={razor} onClick={() => setRazor(r => !r)}>
          <Scissors size={10} className="inline mr-1" />Razor
        </TBtn>
        {selectedClip && (
          <>
            <TBtn onClick={split}>Split at Head</TBtn>
            <TBtn onClick={() => setClips(cs => cs.map(c => (c.id === sel ? { ...c, speed: c.speed === 2 ? 0.5 : c.speed === 0.5 ? 1 : 2 } : c)))}>
              {selectedClip.speed}×
            </TBtn>
            <TBtn onClick={() => setClips(cs => cs.filter(c => c.id !== sel))}>
              <Trash2 size={10} />
            </TBtn>
          </>
        )}
        <button
          onClick={exportRealVideo}
          disabled={rendering}
          className="ml-auto px-3 h-7 rounded-lg bg-crimson hover:bg-crimson-dark text-white text-xs font-semibold flex items-center gap-1"
        >
          <Export size={11} /> {rendering ? 'Rendering WebM…' : 'Render Video to Stash'}
        </button>
      </Toolbar>

      {/* Live Video Preview Monitor */}
      <div className="bg-black/80 border-b border-white/10 p-3 flex flex-col sm:flex-row items-center justify-center gap-4 shrink-0">
        <canvas
          ref={canvasRef}
          width={480}
          height={240}
          className="w-full max-w-md aspect-video rounded-xl border border-white/15 bg-black shadow-2xl"
        />

        {/* Quick Add Media from Shutter/Stash + Title Overlay */}
        <div className="w-full sm:w-56 space-y-2 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Add to Timeline</div>
          <div className="flex gap-1.5">
            <input
              value={captionInput}
              onChange={e => setCaptionInput(e.target.value)}
              placeholder="Title card text..."
              className="flex-1 glass rounded-lg px-2.5 py-1.5 text-xs text-white bg-transparent outline-none min-w-0"
            />
            <button
              onClick={() => {
                if (!captionInput.trim()) return;
                addMediaClip(captionInput.trim(), undefined, captionInput.trim());
                setCaptionInput('');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-crimson text-white font-semibold"
              title="Add Title Clip"
            >
              <Type size={12} />
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {photos.slice(0, 4).map((p, idx) => (
              <button
                key={p.id}
                onClick={() => addMediaClip(p.title || `Photo ${idx + 1}`, p.dataUrl)}
                className="w-11 h-11 rounded-lg overflow-hidden border border-white/20 hover:border-crimson shrink-0 relative"
                title="Append photo clip"
              >
                <img src={p.dataUrl} alt="" className="w-full h-full object-cover" />
                <Plus size={12} className="absolute bottom-0.5 right-0.5 bg-black/70 rounded-full" />
              </button>
            ))}
            {files.filter(f => f.kind === 'image' && f.dataUrl).slice(0, 3).map(f => (
              <button
                key={f.id}
                onClick={() => addMediaClip(f.name, f.dataUrl)}
                className="w-11 h-11 rounded-lg overflow-hidden border border-white/20 hover:border-crimson shrink-0 relative"
                title={`Append ${f.name}`}
              >
                <img src={f.dataUrl} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {photos.length === 0 && (
              <span className="text-[11px] text-white/40 flex items-center gap-1">
                <Film size={12} /> Capture in Shutter to insert photos
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Multi-Track Interactive Timeline */}
      <div
        className="flex-1 overflow-x-auto scrollbar-hide p-4 relative"
        onPointerDown={e => {
          if ((e.target as HTMLElement).closest('.clip')) return;
          const r = e.currentTarget.getBoundingClientRect();
          setHead(Math.max(0, (e.clientX - r.left - 16) / PPS));
        }}
      >
        {[0, 1].map(tr => (
          <div key={tr} className="relative h-16 mb-3 rounded-xl bg-white/[.04] border border-white/10" style={{ width: Math.max(600, totalDuration * PPS + 120) }}>
            <div className="absolute left-2 top-1.5 text-[9px] text-white/40 uppercase tracking-wider">
              {tr === 0 ? 'V1 · Video & Titles' : 'A1 · Audio & Lower Third'}
            </div>
            {clips.filter(c => c.track === tr).map(c => (
              <div
                key={c.id}
                className={`clip absolute top-5 bottom-1.5 rounded-lg flex items-center px-2.5 cursor-grab select-none overflow-hidden ${sel === c.id ? 'ring-2 ring-white' : ''}`}
                style={{
                  left: c.start * PPS,
                  width: Math.max(44, c.len * PPS),
                  background: tr === 0 ? 'linear-gradient(160deg,#E60026,#7A0012)' : 'linear-gradient(160deg,#0E7490,#164E63)',
                }}
                onPointerDown={e => {
                  setSel(c.id);
                  if (razor) {
                    const localHead = c.start + (e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left) / PPS;
                    setHead(localHead);
                    return;
                  }
                  drag.current = { id: c.id, startX: e.clientX, orig: c.start };
                }}
                onPointerMove={e => {
                  if (!drag.current || e.buttons === 0) return;
                  const d = (e.clientX - drag.current.startX) / PPS;
                  setClips(cs => cs.map(x => (x.id === drag.current!.id ? { ...x, start: Math.max(0, Number((drag.current!.orig + d).toFixed(2))) } : x)));
                }}
                onPointerUp={() => { drag.current = null; }}
              >
                <span className="text-[10px] text-white font-medium truncate">
                  {c.name} ({c.len.toFixed(1)}s)
                </span>
              </div>
            ))}
          </div>
        ))}
        <div
          className="absolute top-2 bottom-2 w-0.5 bg-crimson-light z-10 pointer-events-none"
          style={{ left: `calc(16px + ${head * PPS}px)` }}
        />
      </div>
    </div>
  );
}
