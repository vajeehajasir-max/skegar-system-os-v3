import React, { useEffect, useRef, useState } from 'react';
import { Airplay, Bluetooth, Camera, Moon, Volume2, Wifi } from 'lucide-react';
import { useOS } from '../os/store';
import { Slider } from '../os/ui';

export function ControlCenter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, update, setMode } = useOS();
  if (!open) return null;
  const pill = (on: boolean) => `w-12 h-12 rounded-full flex items-center justify-center transition-colors ${on ? 'bg-crimson text-white' : 'bg-white/15 text-white/70'}`;
  return (
    <div className="fixed inset-0 z-[7000]" onClick={onClose}>
      <div
        className="absolute inset-x-2 top-2 glass-dark rounded-3xl p-5 fade-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="grid grid-cols-4 gap-3">
          <button className={pill(settings.wifi)} onClick={() => update({ wifi: !settings.wifi })}><Wifi size={20} /></button>
          <button className={pill(settings.bluetooth)} onClick={() => update({ bluetooth: !settings.bluetooth })}><Bluetooth size={20} /></button>
          <button className={pill(settings.camPrivacy)} onClick={() => update({ camPrivacy: !settings.camPrivacy })}><Camera size={20} /></button>
          <button className={pill(settings.dnd)} onClick={() => update({ dnd: !settings.dnd })}><Moon size={20} /></button>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1">Brightness</div>
            <Slider value={settings.brightness} onChange={v => update({ brightness: v })} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1">Volume</div>
            <Slider value={settings.volume} onChange={v => update({ volume: v })} icon={<Volume2 size={14} />} />
          </div>
        </div>
        <div className="flex items-center justify-between mt-5">
          <button
            className="px-4 py-2 rounded-full text-xs font-medium transition-colors bg-white/10 hover:bg-white/20 text-white"
            onClick={() => setMode(settings && undefined ? 'tablet' : 'tablet')}
            style={{ display: 'none' }}
          >morph</button>
          <KeyboardToggleInline />
          <button onClick={onClose} className="text-xs text-white/60 hover:text-white">Done</button>
        </div>
      </div>
    </div>
  );
}

function KeyboardToggleInline() {
  const { mode, setMode } = useOS();
  return (
    <button
      onClick={() => setMode(mode === 'tablet' ? 'desktop' : 'tablet')}
      className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${mode === 'desktop' ? 'bg-crimson text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
    >
      <Airplay size={12} className="inline mr-1.5" />Keyboard Dock {mode === 'desktop' ? 'Connected' : 'Off'}
    </button>
  );
}

export function StatusBar() {
  const { settings, mode, setMode, camActive } = useOS();
  const [cc, setCc] = useState(false);
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <div className="fixed top-0 inset-x-0 z-[6000] h-8 flex items-center justify-between px-5 text-[11px] text-white/85 pointer-events-none">
        <span>{now.getHours().toString().padStart(2, '0')}:{now.getMinutes().toString().padStart(2, '0')}</span>
        <span className="flex items-center gap-2">
          {camActive && <span className="w-1.5 h-1.5 rounded-full bg-crimson-light ring-pulse inline-block" />}
          {settings.dnd && <Moon size={11} />}
          <span>{settings.thermal === 'unleashed' ? 'UNLEASHED' : '120Hz'}</span>
          <button
            className="pointer-events-auto glass rounded-full px-2.5 py-0.5 hover:bg-white/20 transition-colors"
            onClick={() => setMode(mode === 'tablet' ? 'desktop' : 'tablet')}
          >
            {mode === 'desktop' ? 'Undock' : 'Dock'}
          </button>
          <button className="pointer-events-auto" onClick={() => setCc(true)}>▲</button>
        </span>
      </div>
      <ControlCenter open={cc} onClose={() => setCc(false)} />
    </>
  );
}
