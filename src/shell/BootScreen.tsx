import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';

const PHASES = [
  { bg: '#0A3A4A', word: '#7ADCF0' },   // deep cyan
  { bg: '#2A0A4A', word: '#C08BF0' },   // electric violet
  { bg: '#4A2A08', word: '#FFCE8B' },   // warm amber
  { bg: '#E60026', word: '#FF4D6A' },   // settle crimson
];

export function BootScreen({ onDone }: { onDone: () => void }) {
  const { settings } = useOS();
  const [phase, setPhase] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const done = useRef(false);

  useEffect(() => {
    if (!settings.mute && settings.bootChime) {
      sound.chime();
      const t = setTimeout(() => sound.hum(), 2200);
      return () => clearTimeout(t);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 700),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2400),
      setTimeout(() => { setOpacity(0); }, 3500),
      setTimeout(() => { if (!done.current) { done.current = true; onDone(); } }, 4300),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const p = PHASES[phase];

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden transition-opacity duration-[800ms]"
      style={{ background: p.bg, opacity }}
    >
      <div className="absolute inset-0" style={{ opacity: phase < 3 ? 1 : 0.35, transition: 'opacity 1.2s' }}>
        <div className="aurora-blob absolute -left-1/4 -top-1/4 w-[80%] h-[70%] rounded-full" style={{ background: '#22D3EE', animationDelay: '0s' }} />
        <div className="aurora-blob absolute -right-1/4 top-0 w-[75%] h-[65%] rounded-full" style={{ background: '#8B5CF6', animationDelay: '.8s' }} />
        <div className="aurora-blob absolute -bottom-1/4 left-1/5 w-[70%] h-[60%] rounded-full" style={{ background: '#F59E0B', animationDelay: '1.4s' }} />
        <div className="aurora-blob absolute bottom-0 right-1/4 w-[60%] h-[55%] rounded-full" style={{ background: '#E60026', animationDelay: '.4s' }} />
      </div>

      <div
        className="absolute inset-0 flex items-center justify-center font-display font-bold select-none"
        style={{
          fontSize: '17.5vw', letterSpacing: '0.02em', color: p.word,
          textShadow: phase < 3 ? `0 0 60px ${p.word}66` : 'none',
          transition: 'color 1s ease, text-shadow 1s ease',
          transform: `scale(${phase === 3 ? 1.02 : 1})`, transitionProperty: 'color, text-shadow, transform',
          transitionDuration: '1.2s',
        }}
      >
        SYSTEM
      </div>

      <div
        className="relative font-display font-bold select-none"
        style={{
          transform: 'rotate(-15deg)',
          fontSize: '9vw', letterSpacing: '-0.01em',
          textShadow: '0 4px 40px rgba(0,0,0,.35)',
        }}
      >
        <span style={{ color: '#FFFFFF' }}>SkE</span>
        <span style={{ color: '#0A0A0A' }}>GAR</span>
      </div>

      <div className="absolute bottom-8 text-[11px] tracking-[0.35em] text-white/50 font-body">
        v1.0 WORKSTATION EDITION
      </div>
    </div>
  );
}
