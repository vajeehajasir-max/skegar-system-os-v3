import React, { useEffect, useRef, useState } from 'react';
import { Aperture, Camera, Grid3x3, RefreshCw, Zap } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';

export function Shutter() {
  const { addPhoto, addFile, setCamActive, pushNotif, settings } = useOS();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  const [iso, setIso] = useState(400);
  const [shutter, setShutter] = useState('1/60');
  const [exp, setExp] = useState(0);
  const [peaking, setPeaking] = useState(false);
  const [grid, setGrid] = useState(true);

  useEffect(() => { setCamActive(true); return () => setCamActive(false); }, []);

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => { if (videoRef.current) { videoRef.current.srcObject = s; setLive(true); } })
      .catch(() => setLive(false));
    return () => { videoRef.current?.srcObject && (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop()); };
  }, []);

  const capture = () => {
    sound.shutter();
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 720;
    const ctx = cv.getContext('2d');
    if (ctx) {
      if (live && videoRef.current?.videoWidth) {
        ctx.drawImage(videoRef.current, 0, 0, cv.width, cv.height);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, cv.height);
        g.addColorStop(0, '#2a2033'); g.addColorStop(0.55, '#171522'); g.addColorStop(1, '#0a0a0f');
        ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = 'rgba(230,0,38,.35)';
        ctx.beginPath(); ctx.ellipse(cv.width / 2, cv.height * 0.62, 240, 60, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,160,.85)';
        for (let i = 0; i < 42; i++) { ctx.beginPath(); ctx.arc(Math.random() * cv.width, Math.random() * cv.height * 0.5, Math.random() * 1.6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.font = '20px Space Grotesk';
        ctx.fillText('SkEGAR Studio Scene', 40, cv.height - 40);
      }
      const dataUrl = cv.toDataURL('image/jpeg', 0.85);
      addPhoto({ id: Math.random().toString(36).slice(2), dataUrl, iso, shutter, fStop: 'f/1.8', createdAt: Date.now() });
      addFile({ id: Math.random().toString(36).slice(2), name: `SKR_${Date.now().toString(36)}.jpg`, kind: 'image', folder: 'onmy', size: '4.2 MB', color: '#FF4D6A', createdAt: Date.now() });
      if (!settings.dnd) pushNotif({ app: 'Shutter', title: 'Shutter', body: 'Capture saved to Imagery and Stash' });
    }
  };

  const dial = (label: string, val: string, step: () => void) => (
    <button onClick={step} className="glass rounded-xl px-3 py-2 text-center hover:bg-white/15 transition-colors">
      <div className="text-[9px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-sm text-white font-display">{val}</div>
    </button>
  );

  return (
    <div className="h-full flex flex-col bg-black">
      <div className="relative flex-1 min-h-0">
        {live ? (
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        ) : (
          <SimulatedScene iso={iso} exp={exp} peaking={peaking} />
        )}
        {grid && (
          <div className="absolute inset-0 pointer-events-none">
            {[1, 2].map(i => (
              <React.Fragment key={i}>
                <div className="absolute top-0 bottom-0 w-px bg-white/25" style={{ left: `${(i * 100) / 3}%` }} />
                <div className="absolute left-0 right-0 h-px bg-white/25" style={{ top: `${(i * 100) / 3}%` }} />
              </React.Fragment>
            ))}
          </div>
        )}
        {peaking && (
          <div className="absolute inset-0 pointer-events-none mix-blend-screen">
            <div className="absolute inset-x-[15%] top-[25%] h-[35%] border-2 border-[#FF3BD4] rounded-lg opacity-70" />
          </div>
        )}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] text-white/70 glass rounded-full px-3 py-1">
          {live ? 'LIVE — under-display camera' : 'SIMULATED STUDIO — allow webcam for live feed'}
        </div>
      </div>

      <div className="p-3 flex items-center gap-2 shrink-0 bg-black/70">
        {dial('ISO', String(iso), () => setIso(v => (v >= 6400 ? 100 : v * 2)))}
        {dial('Shutter', shutter, () => setShutter(s => ({ '1/60': '1/125', '1/125': '1/250', '1/250': '1/500', '1/500': '1/60' }[s] ?? '1/60')))}
        {dial('Exposure', `${exp > 0 ? '+' : ''}${exp}`, () => setExp(v => (v >= 2 ? -2 : v + 1)))}
        <button onClick={() => setPeaking(p => !p)} className={`rounded-xl px-3 py-2 text-center transition-colors ${peaking ? 'bg-crimson' : 'glass'}`}>
          <div className="text-[9px] uppercase tracking-wider text-white/60">Focus</div>
          <div className="text-sm text-white">Peaking</div>
        </button>
        <button onClick={() => setGrid(g => !g)} className={`rounded-xl px-3 py-2 text-center transition-colors ${grid ? 'bg-crimson' : 'glass'}`}>
          <div className="text-[9px] uppercase tracking-wider text-white/60">Grid</div>
          <div className="text-sm text-white">Thirds</div>
        </button>
      </div>

      <div className="p-4 flex items-center justify-center bg-black/80 shrink-0">
        <button onClick={capture} className="w-16 h-16 rounded-full border-4 border-white/90 bg-crimson active:scale-90 transition-transform flex items-center justify-center">
          <Aperture size={26} className="text-white" />
        </button>
      </div>
    </div>
  );
}

function SimulatedScene({ iso, exp, peaking }: { iso: number; exp: number; peaking: boolean }) {
  const bright = Math.min(1.4, Math.max(0.4, (iso / 1600) + exp * 0.12 + 0.55));
  return (
    <div className="w-full h-full relative" style={{ background: `linear-gradient(180deg, hsl(255,25%,${28 * bright}%) 0%, hsl(250,30%,${12 * bright}%) 70%, #060609)` }}>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[12%] w-1/2 h-[38%] rounded-t-3xl" style={{ background: `radial-gradient(circle at 50% 20%, hsla(350,80%,60%,${0.5 * bright}), hsla(350,90%,30%,${0.35 * bright}))`, boxShadow: peaking ? '0 0 40px rgba(255,59,212,.5)' : 'none' }} />
      <div className="absolute right-[18%] top-[16%] w-24 h-24 rounded-full" style={{ background: `radial-gradient(circle, rgba(255,220,160,${0.9 * bright}), transparent 70%)` }} />
      {peaking && <div className="absolute left-[30%] bottom-[14%] w-[40%] h-[30%] border-2 border-[#FF3BD4]/70 rounded-xl" />}
      <div className="absolute bottom-3 right-4 text-[10px] text-white/50">studio simulation · ISO {iso} · exp {exp > 0 ? '+' : ''}{exp}</div>
    </div>
  );
}
