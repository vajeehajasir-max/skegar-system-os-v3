import React, { useEffect, useState } from 'react';
import { Bell, Camera, Sparkles, X } from 'lucide-react';
import { useOS } from '../os/store';
import { sound } from '../os/sound';

export function ApertureCam() {
  const { camActive, settings, notifs, setOpenApp, setMode, mode } = useOS();
  const [bannerId, setBannerId] = useState<string | null>(null);

  const latest = notifs[0];

  useEffect(() => {
    if (!latest || settings.dnd) return;
    if (Date.now() - latest.at > 4000) return;
    setBannerId(latest.id);
    const t = setTimeout(() => setBannerId(null), 4200);
    return () => clearTimeout(t);
  }, [latest, settings.dnd]);

  const activeNotif = bannerId ? notifs.find(n => n.id === bannerId) : null;

  const openTargetApp = (appName: string) => {
    const id = appName.toLowerCase();
    const map: Record<string, string> = {
      shutter: 'shutter',
      imagery: 'imagery',
      cutline: 'cutline',
      rendre: 'rendre',
      rotary: 'rotary',
      stash: 'stash',
      ping: 'ping',
      console: 'console',
      depot: 'depot',
    };
    const target = map[id];
    if (target) {
      sound.pop();
      if (mode === 'desktop') setMode('desktop');
      setOpenApp(target);
    }
    setBannerId(null);
  };

  return (
    <>
      {/* Hardware Under-Display Camera Cutout */}
      <div
        className="pointer-events-none fixed left-1/2 top-0 z-[9100] flex justify-center"
        style={{ transform: 'translateX(-50%)' }}
      >
        <div
          className="rounded-b-2xl overflow-hidden transition-all duration-500"
          style={{
            width: camActive ? 116 : 84,
            height: camActive ? 32 : 0,
            opacity: camActive ? 1 : 0,
            transitionTimingFunction: 'cubic-bezier(0.22, 1.4, 0.36, 1)',
          }}
        >
          <div className="h-full w-full flex items-center justify-center gap-2 bg-black/95 border-x border-b border-white/15 px-3">
            <div
              className="rounded-full ring-pulse shrink-0"
              style={{
                width: 14,
                height: 14,
                background: '#000',
                boxShadow: `0 0 0 2px ${settings.ringColor}, 0 0 0 3.5px rgba(255,255,255,.9)`,
              }}
            />
            <span className="text-[9px] font-mono tracking-wider uppercase text-emerald-400">LIVE</span>
          </div>
        </div>
      </div>

      {/* Dynamic Aperture Spring Notification Pill */}
      {activeNotif && (
        <div
          onClick={() => openTargetApp(activeNotif.app)}
          className="fixed top-9 left-1/2 z-[9200] w-[340px] max-w-[92vw] cursor-pointer pill-drop-spring"
        >
          <div className="rounded-3xl bg-[#12131A]/90 backdrop-blur-2xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.75)] px-4 py-3 flex items-center gap-3 hover:border-[#FF1E42]/60 transition-colors">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#FF1E42] to-[#990019] flex items-center justify-center shrink-0 shadow-lg">
              {activeNotif.app === 'Shutter' ? (
                <Camera size={16} className="text-white" />
              ) : activeNotif.app === 'Rendre' ? (
                <Sparkles size={16} className="text-white" />
              ) : (
                <Bell size={16} className="text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF758F]">
                  {activeNotif.app}
                </span>
                <span className="text-[9px] text-white/40">now</span>
              </div>
              <div className="text-xs font-semibold text-white truncate">{activeNotif.title}</div>
              <div className="text-[11px] text-white/65 truncate">{activeNotif.body}</div>
            </div>
            <button
              onClick={e => {
                e.stopPropagation();
                setBannerId(null);
              }}
              className="p-1 rounded-full hover:bg-white/15 text-white/50 hover:text-white shrink-0"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
