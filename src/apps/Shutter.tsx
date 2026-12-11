import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  Grid3X3,
  Image as ImageIcon,
  RefreshCw,
  SlidersHorizontal,
  Timer,
  Video,
  Zap,
} from 'lucide-react';
import { useOS } from '../os/store';
import { sound } from '../os/sound';

const FILTERS: Record<string, { label: string; css: string }> = {
  natural: { label: 'Natural', css: 'none' },
  crimson: { label: 'SkEGAR Crimson', css: 'contrast(1.12) saturate(1.25) sepia(0.18) hue-rotate(-12deg)' },
  noir: { label: 'Mono Noir', css: 'grayscale(1) contrast(1.25)' },
  vivid: { label: 'Vivid HDR', css: 'contrast(1.15) saturate(1.4) brightness(1.04)' },
};

export function Shutter() {
  const { addPhoto, addFile, setCamActive, setOpenApp, photos, pushNotif } = useOS();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [camReady, setCamReady] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<1 | 2 | 3>(1);
  const [exposure, setExposure] = useState(100);
  const [filterKey, setFilterKey] = useState<keyof typeof FILTERS>('natural');
  const [showGrid, setShowGrid] = useState(true);
  const [showPro, setShowPro] = useState(false);
  const [timerSecs, setTimerSecs] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [mode, setMode] = useState<'PHOTO' | 'PORTRAIT' | 'PRO'>('PHOTO');

  // Activate the SkEGAR Under-Display Camera Aperture Ring while Shutter is open
  useEffect(() => {
    setCamActive(true);
    return () => setCamActive(false);
  }, [setCamActive]);

  // Start / switch real hardware camera stream
  const startCamera = async (targetFacing: 'environment' | 'user') => {
    setCamError(null);
    setCamReady(false);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamError('Camera API unavailable in this browser context (requires HTTPS).');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamReady(true);
    } catch {
      // Fallback to any available webcam if exact facingMode fails (e.g. laptop webcam)
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = fallbackStream;
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          await videoRef.current.play();
        }
        setCamReady(true);
      } catch {
        setCamError('Camera permission blocked or no camera detected. Tap Retry after allowing access.');
      }
    }
  };

  useEffect(() => {
    startCamera(facing);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [facing]);

  const executeCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    sound.click();
    setFlash(true);
    setTimeout(() => setFlash(false), 160);

    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply zoom crop + exposure + filter into captured frame
    ctx.filter = `${FILTERS[filterKey].css === 'none' ? '' : FILTERS[filterKey].css} brightness(${exposure}%)`.trim();
    if (facing === 'user') {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const cropW = w / zoom;
    const cropH = h / zoom;
    const sx = (w - cropW) / 2;
    const sy = (h - cropH) / 2;
    ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const id = 'skr_' + Math.random().toString(36).slice(2, 8);
    const fileName = `SKR_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.jpg`;

        addPhoto({
      id,
      url: dataUrl,
      src: dataUrl,
      dataUrl,
      image: dataUrl,
      title: fileName,
      takenAt: Date.now(),
      createdAt: Date.now(),
      filter: FILTERS[filterKey].label,
      mode,
    } as unknown as Parameters<typeof addPhoto>[0]);


    addFile({
      id: 'file_' + id,
      name: fileName,
      kind: 'image',
      folder: 'onmy',
      size: '3.2 MB',
      color: '#FF1E42',
      createdAt: Date.now(),
    });

    pushNotif({
      app: 'Shutter',
      title: 'Captured to Imagery & Stash',
      body: `${fileName} saved (${FILTERS[filterKey].label})`,
    });
  };

  const handleShutterPress = () => {
    if (!camReady) {
      startCamera(facing);
      return;
    }
    if (timerSecs === 0) {
      executeCapture();
      return;
    }
    setCountdown(timerSecs);
    let rem = timerSecs;
    const iv = setInterval(() => {
      rem -= 1;
      if (rem <= 0) {
        clearInterval(iv);
        setCountdown(null);
        executeCapture();
      } else {
        setCountdown(rem);
        sound.click();
      }
    }, 1000);
  };

  const latestThumb = photos[0]?.url;

  return (
    <div className="h-full w-full bg-black text-white flex flex-col justify-between relative overflow-hidden select-none">
      <canvas ref={canvasRef} className="hidden" />

      {/* Shutter Flash Effect */}
      {flash && <div className="fixed inset-0 bg-white z-50 pointer-events-none transition-opacity" />}

      {/* Top Pro Telemetry Bar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#FF1E42] animate-pulse" />
          <span className="text-[11px] font-mono tracking-wider uppercase text-white/85">
            {camReady ? 'OPTICAL SENSOR LIVE' : 'STANDBY'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGrid(g => !g)}
            className={`p-2 rounded-full transition ${showGrid ? 'bg-[#E60026] text-white' : 'glass text-white/70'}`}
            title="Rule of thirds grid"
          >
            <Grid3X3 size={14} />
          </button>
          <button
            onClick={() => setTimerSecs(t => (t === 0 ? 3 : t === 3 ? 10 : 0))}
            className={`px-2.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition ${
              timerSecs > 0 ? 'bg-[#E60026] text-white' : 'glass text-white/75'
            }`}
            title="Self-timer"
          >
            <Timer size={13} />
            {timerSecs > 0 ? `${timerSecs}s` : 'Off'}
          </button>
          <button
            onClick={() => setShowPro(p => !p)}
            className={`p-2 rounded-full transition ${showPro ? 'bg-[#E60026] text-white' : 'glass text-white/70'}`}
            title="Pro Exposure & Filters"
          >
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>

      {/* Live Camera Viewfinder */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-[#09090D]">
        <video
          ref={videoRef}
          playsInline
          muted
          style={{
            transform: `${facing === 'user' ? 'scaleX(-1) ' : ''}scale(${zoom})`,
            filter: `${FILTERS[filterKey].css === 'none' ? '' : FILTERS[filterKey].css} brightness(${exposure}%)`.trim(),
          }}
          className="w-full h-full object-cover transition-transform duration-300"
        />

        {/* Rule of Thirds Grid */}
        {showGrid && camReady && (
          <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="border border-white/15" />
            ))}
          </div>
        )}

        {/* Focus Reticle */}
        {camReady && (
          <div className="absolute w-20 h-20 border border-[#FF1E42]/70 rounded-2xl pointer-events-none flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF1E42]" />
          </div>
        )}

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-30">
            <span className="font-display text-7xl font-bold text-white drop-shadow-2xl">{countdown}</span>
          </div>
        )}

        {/* Permission / Fallback Prompt */}
        {camError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/80 z-20 space-y-3">
            <Camera size={32} className="text-[#FF4D6A]" />
            <div className="text-sm font-semibold text-white max-w-xs">{camError}</div>
            <button
              onClick={() => startCamera(facing)}
              className="px-4 py-2 rounded-xl bg-[#E60026] text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <RefreshCw size={13} /> Enable Camera
            </button>
          </div>
        )}

        {/* Zoom Pill Selector */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xl border border-white/15">
          {([1, 2, 3] as const).map(z => (
            <button
              key={z}
              onClick={() => { setZoom(z); sound.click(); }}
              className={`w-7 h-7 rounded-full text-[11px] font-bold transition ${
                zoom === z ? 'bg-[#E60026] text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              {z}×
            </button>
          ))}
        </div>
      </div>

      {/* Pro Drawer (Exposure & Color Profiles) */}
      {showPro && (
        <div className="relative z-20 px-4 py-3 bg-black/85 backdrop-blur-2xl border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] uppercase tracking-wider text-white/55 flex items-center gap-1">
              <Zap size={12} className="text-[#FF4D6A]" /> Exposure ({exposure}%)
            </span>
            <input
              type="range"
              min={60}
              max={150}
              value={exposure}
              onChange={e => setExposure(Number(e.target.value))}
              className="w-44 accent-[#E60026]"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {(Object.keys(FILTERS) as Array<keyof typeof FILTERS>).map(k => (
              <button
                key={k}
                onClick={() => setFilterKey(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                  filterKey === k ? 'bg-[#E60026] text-white' : 'glass text-white/75'
                }`}
              >
                {FILTERS[k].label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Shutter Deck */}
      <div className="relative z-20 pt-2 pb-5 px-6 bg-gradient-to-t from-black via-black/95 to-black/75 flex flex-col items-center gap-3">
        <div className="flex gap-5 text-[11px] font-bold tracking-widest uppercase">
          {(['PORTRAIT', 'PHOTO', 'PRO'] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); if (m === 'PRO') setShowPro(true); }}
              className={mode === m ? 'text-[#FF4D6A]' : 'text-white/50 hover:text-white'}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="w-full max-w-sm flex items-center justify-between">
          {/* Latest Captured Photo Thumbnail -> Opens Imagery */}
          <button
            onClick={() => setOpenApp('imagery')}
            className="w-12 h-12 rounded-2xl overflow-hidden border border-white/25 bg-white/10 flex items-center justify-center"
            title="Open Imagery Gallery"
          >
            {latestThumb ? (
              <img src={latestThumb} alt="Latest capture" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon size={18} className="text-white/60" />
            )}
          </button>

          {/* Main Crimson Shutter Trigger */}
          <button
            onClick={handleShutterPress}
            aria-label="Take Photo"
            className="w-18 h-18 p-1.5 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform shadow-[0_0_25px_rgba(230,0,38,0.6)]"
          >
            <span className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF1E42] to-[#B8001F] block" />
          </button>

          {/* Flip Front / Back Camera */}
          <button
            onClick={() => {
              sound.click();
              setFacing(f => (f === 'environment' ? 'user' : 'environment'));
            }}
            className="w-12 h-12 rounded-full glass hover:bg-white/20 flex items-center justify-center transition"
            title="Flip Camera"
          >
            <FlipHorizontal2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
