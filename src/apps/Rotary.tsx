import React, { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';

export function Rotary() {
  const { setCamActive, pushNotif, settings } = useOS();
  const [digits, setDigits] = useState('');
  const [angle, setAngle] = useState(0);
  const [incoming, setIncoming] = useState(false);
  const [call, setCall] = useState<null | 'audio' | 'video'>(null);
  const drag = useRef<{ start: number; base: number } | null>(null);
  const lastTick = useRef(0);

  const num = 7; // finger hole position (0-based around dial)
  const R = 120;

  const onDown = (e: React.PointerEvent) => { drag.current = { start: e.clientX, base: angle }; };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = (e.clientX - drag.current.start) * 0.6;
    const a = Math.min(0, Math.max(-300, drag.current.base + d));
    setAngle(a);
    if (Math.abs(a - lastTick.current) > 24) { lastTick.current = a; sound.click(); }
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    const returned = Math.round(-angle / (300 / 10));
    const d = Math.max(0, Math.min(9, returned));
    if (d > 0) { setDigits(x => (x + String(d === 10 ? 0 : d)).slice(0, 14)); sound.clack(); }
    setAngle(0);
  };

  const endCall = () => { setCall(null); setCamActive(false); sound.clack(); };

  useEffect(() => {
    if (incoming) {
      sound.receive();
      const t = setInterval(() => sound.receive(), 2600);
      return () => clearInterval(t);
    }
  }, [incoming]);

  if (call) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-6" style={{ background: 'linear-gradient(160deg,#141416,#000)' }}>
        <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center ring-pulse">
          <Phone size={32} className="text-crimson-light" />
        </div>
        <div className="text-center">
          <div className="font-display text-2xl text-white">{digits || 'Unknown'}</div>
          <div className="text-xs text-white/50 mt-1">{call === 'video' ? 'Video call · aperture active' : 'Audio call'} · 00:07</div>
        </div>
        <button onClick={endCall} className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center hover:brightness-110"><PhoneOff size={24} /></button>
      </div>
    );
  }

  if (incoming) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-8" style={{ background: 'linear-gradient(160deg,#1a0409,#000)' }}>
        <div className="text-center">
          <div className="text-xs tracking-[0.3em] text-white/50 uppercase">Incoming call</div>
          <div className="font-display text-3xl text-white mt-2">Mira Chen</div>
        </div>
        {/* handset on cradle — drag up in arc to answer */}
        <div className="relative w-64 h-52">
          <div className="absolute bottom-6 inset-x-8 h-20 rounded-t-3xl bg-gradient-to-b from-[#3a3a40] to-[#17171a] border border-white/10" />
          <div className="absolute bottom-2 inset-x-4 h-4 rounded-full bg-[#232327] border border-white/10" />
          <button
            className="absolute left-1/2 top-6 -translate-x-1/2 cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'none' }}
            onPointerDown={e => (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}
            onPointerMove={e => {
              if (e.buttons === 0) return;
              const dy = 96 - e.clientY;
              if (dy > 70) { setIncoming(false); setCall('video'); }
            }}
          >
            <div className="w-40 h-12 rounded-full bg-gradient-to-b from-[#E60026] to-[#7A0012] shadow-xl border border-white/20 flex items-center justify-center">
              <span className="text-[10px] text-white/80 tracking-widest">DRAG UP TO ANSWER</span>
            </div>
          </button>
        </div>
        <button onClick={() => setIncoming(false)} className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20"><PhoneOff size={20} /></button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center gap-6" style={{ background: 'linear-gradient(160deg,#141416,#000)' }}>
      <div className="w-64 h-10 glass rounded-xl flex items-center justify-center font-display text-xl tracking-[0.3em] text-white">{digits || '—'}</div>

      <div className="relative w-72 h-72 select-none" style={{ touchAction: 'none' }}>
        {/* brushed metal base */}
        <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg,#2a2a2e,#3f3f45,#232327,#3a3a40,#2a2a2e)', boxShadow: 'inset 0 2px 12px rgba(255,255,255,.08), 0 20px 60px rgba(0,0,0,.6)' }} />
        {/* rotating dial */}
        <div
          className="absolute inset-4 rounded-full cursor-grab active:cursor-grabbing"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #FF1A3C, #B3001B 65%, #7A0012)',
            transform: `rotate(${angle}deg)`,
            boxShadow: 'inset 0 2px 8px rgba(255,255,255,.25), inset 0 -4px 12px rgba(0,0,0,.5)',
            transition: drag.current ? 'none' : 'transform .6s cubic-bezier(.2,1.4,.4,1)',
          }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        >
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i * 36 - 90) * (Math.PI / 180);
            return (
              <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${i * 36}deg) translateY(-${R - 46}px)` }}>
                <div className="w-9 h-9 rounded-full bg-black/85 flex items-center justify-center text-white text-sm font-display" style={{ transform: `rotate(${-i * 36 - Number(angle) * 0}deg)` }}>{(i + 1) % 10}</div>
              </div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full" style={{ background: 'radial-gradient(circle,#2a2a2e,#101012)', boxShadow: '0 2px 8px rgba(0,0,0,.6)' }} />
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => { setDigits(''); sound.click(); }} className="glass rounded-full px-5 py-2 text-xs text-white/70 hover:bg-white/15">Clear</button>
        <button onClick={() => { if (digits) { setCall('audio'); sound.pop(); } }} className="bg-crimson hover:bg-crimson-dark text-white rounded-full px-6 py-2 text-xs font-semibold flex items-center gap-1.5"><Phone size={13} /> Call</button>
        <button onClick={() => { setIncoming(true); }} className="glass rounded-full px-5 py-2 text-xs text-white/70 hover:bg-white/15">Simulate Incoming Call</button>
      </div>
      {settings.haptics && <div className="text-[10px] text-white/30">mechanical clicks on · drag the dial, release to dial</div>}
    </div>
  );
}
