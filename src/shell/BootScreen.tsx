import React, { useEffect, useState } from 'react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';

export function BootScreen({ onDone }: { onDone: () => void }) {
  const { settings } = useOS();
  const [phase, setPhase] = useState<'aurora' | 'crimson' | 'fade'>('aurora');

  useEffect(() => {
    if (settings.bootChime) {
      try {
        sound.pop();
      } catch {}
    }
    const t1 = setTimeout(() => setPhase('crimson'), 900);
    const t2 = setTimeout(() => setPhase('fade'), 2700);
    const t3 = setTimeout(() => onDone(), 3300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone, settings.bootChime]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden transition-opacity duration-700 select-none ${
        phase === 'fade' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          phase === 'aurora'
            ? 'radial-gradient(circle at 30% 30%, #FF1E42 0%, #7C3AED 45%, #0EA5E9 80%, #14050A 100%)'
            : 'radial-gradient(circle at 50% 45%, #FF1E42 0%, #D90429 55%, #8F001A 100%)',
        transition: 'background 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
      }}
    >
      {/* Liquid light bloom settling into SkEGAR Crimson */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${
          phase === 'aurora' ? 'opacity-80 scale-110' : 'opacity-20 scale-100'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.28) 0%, transparent 65%)',
        }}
      />

      {/* Center SkEGAR SYSTEM Lockup — Condensed version of Lock Screen's font-display */}
      <div
        className={`relative z-10 flex flex-col items-center transition-all duration-700 ${
          phase === 'aurora' ? 'opacity-0 scale-95 translate-y-2' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        <div
          className="font-display font-extrabold text-white text-6xl sm:text-7xl leading-none tracking-[-0.04em] drop-shadow-[0_8px_28px_rgba(0,0,0,0.3)]"
          style={{
            transform: 'scaleX(0.68)',
            transformOrigin: 'center',
          }}
        >
          SkEGAR
        </div>
        <div
          className="font-display font-semibold text-white/90 text-xs sm:text-sm uppercase tracking-[0.42em] mt-2 pl-[0.42em]"
          style={{
            transform: 'scaleX(0.82)',
            transformOrigin: 'center',
          }}
        >
          SYSTEM
        </div>
      </div>
    </div>
  );
}
