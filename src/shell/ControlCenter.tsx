import React, { useEffect, useState } from 'react';
import {
  Airplay, Battery, BatteryCharging, Bell, Bluetooth, Camera,
  Layers, Lock, Moon, Trash2, Volume2, Wifi,
} from 'lucide-react';
import { useOS } from '../os/store';
import { Slider } from '../os/ui';
import { sound } from '../os/sound';

export function ControlCenter({
  open,
  onClose,
  onOpenSwitcher,
}: {
  open: boolean;
  onClose: () => void;
  onOpenSwitcher: () => void;
}) {
  const { settings, update, mode, setMode, setLocked, notifs, clearNotifs, account } = useOS();
  if (!open) return null;

  const pill = (on: boolean) =>
    `h-14 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
      on ? 'bg-crimson text-white shadow-[0_8px_20px_rgba(230,0,38,0.4)]' : 'bg-white/10 text-white/70 hover:bg-white/15'
    }`;

  return (
    <div className="fixed inset-0 z-[7000] bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="absolute right-3 left-3 sm:left-auto sm:w-[400px] top-10 glass-dark rounded-3xl p-5 sheet-spring shadow-2xl space-y-4"
        onClick={e => e.stopPropagation()}
      >
        {/* User & Quick OS Actions */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div>
            <div className="text-xs font-bold text-white">{account.displayName}</div>
            <div className="text-[10px] text-white/50">SkEGAR OS · {mode === 'desktop' ? 'Workstation Desktop' : 'Tablet Touch'}</div>
          </div>
          <div className="flex items-center gap-1.5">
            {mode === 'tablet' && (
              <button
                onClick={() => {
                  onClose();
                  onOpenSwitcher();
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white flex items-center gap-1"
              >
                <Layers size={12} /> Switcher
              </button>
            )}
            <button
              onClick={() => {
                sound.clack();
                onClose();
                setLocked(true);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-600/80 text-[11px] font-medium text-white flex items-center gap-1 transition"
            >
              <Lock size={12} /> Lock
            </button>
          </div>
        </div>

        {/* Connectivity & Hardware Toggles */}
        <div className="grid grid-cols-4 gap-2.5">
          <button className={pill(settings.wifi)} onClick={() => { sound.click(); update({ wifi: !settings.wifi }); }}>
            <Wifi size={18} />
            <span className="text-[10px] font-medium">Wi-Fi</span>
          </button>
          <button className={pill(settings.bluetooth)} onClick={() => { sound.click(); update({ bluetooth: !settings.bluetooth }); }}>
            <Bluetooth size={18} />
            <span className="text-[10px] font-medium">Bluetooth</span>
          </button>
          <button className={pill(settings.camPrivacy)} onClick={() => { sound.click(); update({ camPrivacy: !settings.camPrivacy }); }}>
            <Camera size={18} />
            <span className="text-[10px] font-medium">Cam Kill</span>
          </button>
          <button className={pill(settings.dnd)} onClick={() => { sound.click(); update({ dnd: !settings.dnd }); }}>
            <Moon size={18} />
            <span className="text-[10px] font-medium">Focus</span>
          </button>
        </div>

        {/* Brightness & Volume Sliders */}
        <div className="grid grid-cols-2 gap-3.5 bg-white/[0.04] p-3.5 rounded-2xl border border-white/10">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1.5">Brightness</div>
            <Slider value={settings.brightness} onChange={v => update({ brightness: v })} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1.5">Volume</div>
            <Slider value={settings.volume} onChange={v => update({ volume: v })} icon={<Volume2 size={13} />} />
          </div>
        </div>

        {/* Hardware Morph & Thermal Mode */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.pop();
              setMode(mode === 'tablet' ? 'desktop' : 'tablet');
              onClose();
            }}
            className={`flex-1 py-2.5 px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 ${
              mode === 'desktop' ? 'bg-crimson text-white' : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Airplay size={13} />
            {mode === 'desktop' ? 'Undock to Tablet' : 'Morph to Desktop'}
          </button>
          <button
            onClick={() => {
              sound.click();
              update({ thermal: settings.thermal === 'unleashed' ? 'balanced' : 'unleashed' });
            }}
            className={`py-2.5 px-3 rounded-2xl text-xs font-semibold transition active:scale-95 ${
              settings.thermal === 'unleashed'
                ? 'bg-amber-500/25 border border-amber-400/50 text-amber-300'
                : 'bg-white/10 text-white/70'
            }`}
          >
            {settings.thermal === 'unleashed' ? 'Unleashed' : 'Balanced'}
          </button>
        </div>

        {/* Notification Center Feed */}
        <div className="bg-black/35 rounded-2xl p-3 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider text-white/50 flex items-center gap-1">
              <Bell size={11} /> Notifications ({notifs.length})
            </span>
            {notifs.length > 0 && (
              <button onClick={clearNotifs} className="text-[10px] text-crimson-light flex items-center gap-1 hover:underline">
                <Trash2 size={10} /> Clear All
              </button>
            )}
          </div>
          {notifs.length === 0 ? (
            <div className="text-[11px] text-white/35 text-center py-3">No recent system alerts</div>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto scrollbar-hide">
              {notifs.slice(0, 8).map(n => (
                <div key={n.id} className="p-2 rounded-xl bg-white/[0.06] text-xs">
                  <div className="flex justify-between text-[10px] text-[#FF758F] font-semibold">
                    <span>{n.app}</span>
                    <span className="text-white/35">{new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-white font-medium truncate">{n.title}</div>
                  <div className="text-[11px] text-white/60 truncate">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StatusBar({ onOpenSwitcher }: { onOpenSwitcher?: () => void }) {
  const { settings, mode, setMode, camActive, notifs } = useOS();
  const [cc, setCc] = useState(false);
  const [now, setNow] = useState(new Date());
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({ level: 86, charging: false });

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);

  // Live Real Device Battery Telemetry
  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (e: string, cb: () => void) => void }>;
    };
    if (!nav.getBattery) return;
    nav.getBattery().then(bat => {
      const sync = () => setBattery({ level: Math.round(bat.level * 100), charging: bat.charging });
      sync();
      bat.addEventListener('levelchange', sync);
      bat.addEventListener('chargingchange', sync);
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="fixed top-0 inset-x-0 z-[6000] h-8 flex items-center justify-between px-4 sm:px-5 text-[11px] text-white/90 bg-gradient-to-b from-black/45 to-transparent">
        {/* Left: Live Clock + Notification Dot */}
        <button
          onClick={() => setCc(true)}
          className="flex items-center gap-2 font-medium hover:text-white transition"
        >
          <span>{now.getHours().toString().padStart(2, '0')}:{now.getMinutes().toString().padStart(2, '0')}</span>
          {notifs.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#E60026] text-[9px] font-bold text-white">
              {notifs.length}
            </span>
          )}
        </button>

        {/* Right: Hardware Telemetry + Quick Morph + Control Center Trigger */}
        <div className="flex items-center gap-2.5">
          {camActive && <span className="w-2 h-2 rounded-full bg-crimson-light ring-pulse inline-block" />}
          {settings.dnd && <Moon size={11} className="text-purple-300" />}
          <Wifi size={12} className={settings.wifi && !settings.airplane ? 'text-white' : 'text-white/30'} />
          <span className="hidden sm:inline text-[10px] font-mono text-white/60">
            {settings.thermal === 'unleashed' ? 'UNLEASHED' : `${settings.refresh}Hz`}
          </span>

          <button
            className="glass rounded-full px-2.5 py-0.5 text-[10px] font-semibold hover:bg-white/20 active:scale-95 transition"
            onClick={() => {
              sound.pop();
              setMode(mode === 'tablet' ? 'desktop' : 'tablet');
            }}
          >
            {mode === 'desktop' ? 'Undock' : 'Morph Desktop'}
          </button>

          <button
            onClick={() => setCc(true)}
            className="flex items-center gap-1 glass rounded-full px-2 py-0.5 hover:bg-white/20 active:scale-95 transition"
            title="Open Control Center"
          >
            {battery.charging ? <BatteryCharging size={12} className="text-emerald-400" /> : <Battery size={12} />}
            <span className="text-[10px] font-mono">{battery.level}%</span>
          </button>
        </div>
      </div>

      <ControlCenter
        open={cc}
        onClose={() => setCc(false)}
        onOpenSwitcher={() => onOpenSwitcher?.()}
      />
    </>
  );
}
