import React, { useEffect, useRef, useState } from 'react';
import { Battery, BatteryCharging, Bluetooth, Cloud, Keyboard, Lock, Wifi } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';
import { signInSkegarAccount } from '../os/firebase';

const WEATHER = { temp: 24, cond: 'Clear Sky', city: 'Dubai' };

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const { settings, pushNotif, account, skegarAddress } = useOS();
  const [now, setNow] = useState(new Date());
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({ level: 86, charging: false });
  const [sheet, setSheet] = useState<'none' | 'fingerprint' | 'passcode'>('none');
  const [entry, setEntry] = useState('');
  const [wrong, setWrong] = useState(0);
  const [printTries, setPrintTries] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockLeft, setLockLeft] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [dragX, setDragX] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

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

  useEffect(() => {
    if (!lockoutUntil) return;
    const t = setInterval(() => {
      const left = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockLeft(left);
      if (left === 0) { setLockoutUntil(null); setWrong(0); setEntry(''); }
    }, 250);
    return () => clearInterval(t);
  }, [lockoutUntil]);

  useEffect(() => { setEntry(''); }, [sheet]);

  const unlock = () => {
    sound.pop();
    setSheet('none');
    onUnlock();
  };

  const simulatePrint = (valid: boolean) => {
    setScanning(true);
    setTimeout(() => setScanning(false), 900);
    if (valid) { unlock(); return; }
    sound.clack();
    const n = printTries + 1;
    setPrintTries(n);
    if (n >= 5) { setSheet('passcode'); setPrintTries(0); }
  };

  const submitPass = async () => {
    if (lockoutUntil || !entry) return;
    if (entry === settings.passcode) {
      setWrong(0);
      unlock();
      return;
    }
    const cloudCheck = await signInSkegarAccount(account.handle, entry).catch(() => ({ ok: false as const }));
    if (cloudCheck.ok) {
      setWrong(0);
      unlock();
      return;
    }

    sound.clack();
    const n = wrong + 1;
    setWrong(n);
    setEntry('');
    if (n >= 5) {
      setLockoutUntil(Date.now() + 60000);
      setLockLeft(60);
      pushNotif({ app: 'Console', title: 'SkEGAR Unavailable', body: 'Security lockout — try again in 1 minute.' });
    }
  };

  const startDrag = (e: React.PointerEvent) => {
    if (lockoutUntil) return;
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const moveDrag = (e: React.PointerEvent) => {
    if (!dragging.current || !trackRef.current) return;
    const r = trackRef.current.getBoundingClientRect();
    setDragX(Math.min(Math.max(e.clientX - r.left - 20, 0), r.width - 40));
  };
  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const r = trackRef.current?.getBoundingClientRect();
    if (r && dragX > r.width - 80) { simulatePrint(true); }
    setDragX(0);
  };

  return (
    <div className="fixed inset-0 z-[8000] overflow-hidden bg-black/25 backdrop-blur-md">
      <div className="absolute top-3 inset-x-0 flex items-center justify-center gap-4 text-xs text-white/80">
        <span className="flex items-center gap-1"><Wifi size={12} className={settings.wifi && !settings.airplane ? 'text-white' : 'text-white/30'} />{settings.wifi && !settings.airplane ? 'SkEGAR-5G' : 'No Service'}</span>
        <span className="flex items-center gap-1"><Bluetooth size={12} className={settings.bluetooth ? 'text-white' : 'text-white/30'} />{settings.bluetooth ? 'Keyboard Dock' : 'Off'}</span>
        <span className="flex items-center gap-1">
          {battery.charging ? <BatteryCharging size={14} className="text-emerald-400" /> : <Battery size={14} />}
          {battery.level}%
        </span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center pt-[13vh]">
        <div className="px-3 py-1 rounded-full glass text-[11px] text-white/85 font-medium mb-2">
          {account.displayName} · <span className="text-crimson-light font-mono">{skegarAddress}</span>
        </div>
        <div className="text-white/75 text-sm font-body">{WEATHER.city} · {WEATHER.cond}</div>
        <div className="font-display font-bold text-white leading-none mt-2" style={{ fontSize: 'clamp(64px,14vw,140px)', textShadow: '0 8px 60px rgba(0,0,0,.45)' }}>
          {now.getHours().toString().padStart(2, '0')}:{now.getMinutes().toString().padStart(2, '0')}
        </div>
        <div className="text-white/80 font-body mt-1">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>

        <div className="flex gap-3 mt-8">
          <div className="glass rounded-2xl px-4 py-3 w-36 fade-up">
            <div className="text-[10px] uppercase tracking-wider text-white/55">Weather</div>
            <div className="text-2xl font-display text-white mt-1">{WEATHER.temp}°</div>
            <div className="text-[11px] text-white/65">{WEATHER.cond}</div>
          </div>
          <div className="glass rounded-2xl px-4 py-3 w-36 fade-up" style={{ animationDelay: '.08s' }}>
            <div className="text-[10px] uppercase tracking-wider text-white/55">Battery</div>
            <div className="text-2xl font-display text-white mt-1">{battery.level}%</div>
            <div className="text-[11px] text-white/65">{battery.charging ? 'Charging' : 'Optimal'}</div>
          </div>
          <div className="glass rounded-2xl px-4 py-3 w-36 fade-up" style={{ animationDelay: '.16s' }}>
            <div className="text-[10px] uppercase tracking-wider text-white/55">Dock</div>
            <div className="text-2xl font-display text-white mt-1 flex items-center gap-1.5"><Keyboard size={20} />{settings.bluetooth ? 'On' : 'Off'}</div>
            <div className="text-[11px] text-white/65">Morph ready</div>
          </div>
        </div>
      </div>

      <div ref={trackRef} className="absolute bottom-16 inset-x-10 flex items-center">
        <div className="absolute left-0 right-0 h-1 rounded-full bg-white/15" style={{ top: '50%' }} />
        <div
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
          className="relative z-10 w-10 h-10 rounded-full glass flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform"
          style={{ transform: `translateX(${dragX}px) scale(${dragging.current ? 1.1 : 1})`, touchAction: 'none' }}
        >
          <Lock size={16} className="text-white" />
        </div>
        <div className="flex-1 text-center text-xs text-white/60 pointer-events-none">
          slide to scan fingerprint
        </div>
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-300"
          style={{
            borderColor: scanning ? '#FF4D6A' : 'rgba(255,255,255,.2)',
            boxShadow: scanning ? '0 0 24px 4px rgba(255,77,106,.55), inset 0 0 18px rgba(255,77,106,.5)' : 'none',
            background: scanning ? 'rgba(255,77,106,.12)' : 'transparent',
          }}
        >
          <span className="text-[9px] text-white/70 text-center leading-tight">under-glass<br />sensor</span>
        </div>
      </div>

      <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2">
        <button onClick={() => simulatePrint(true)} className="glass rounded-full px-3 py-1.5 text-[11px] text-white/85 hover:bg-white/15 transition-colors">Touch ID Unlock</button>
        <button onClick={() => setSheet('passcode')} className="glass rounded-full px-3 py-1.5 text-[11px] text-white/85 hover:bg-white/15 transition-colors">Enter Password</button>
      </div>

      <div className="absolute bottom-0 inset-x-0 h-8" onClick={() => setSheet('passcode')} />

      {sheet === 'passcode' && (
        <div className="fixed inset-0 z-[8500] glass-dark flex flex-col items-center justify-center fade-up"
          onClick={e => { if (e.target === e.currentTarget && !lockoutUntil) setSheet('none'); }}>
          {lockoutUntil ? (
            <div className="text-center">
              <Cloud size={40} className="mx-auto text-white/60 mb-4" />
              <div className="font-display text-2xl text-white">SkEGAR Unavailable</div>
              <div className="text-white/70 mt-2 font-body">Try again in {lockLeft || 60} seconds.</div>
            </div>
          ) : (
            <>
              <div className="text-white/80 text-sm font-body mb-1">Unlock {skegarAddress}</div>
              <div className="text-white/45 text-xs font-body mb-5">Enter your SkEGAR ID password or passcode</div>
              {wrong > 0 && <div className="text-crimson-light text-xs mb-2 font-body">Wrong password — {5 - wrong} attempts left</div>}
              <input
                autoFocus
                type="password"
                value={entry}
                disabled={Boolean(lockoutUntil)}
                onChange={e => setEntry(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') void submitPass(); }}
                placeholder="Password"
                className="glass rounded-2xl px-6 py-3 text-center text-xl tracking-[0.2em] text-white bg-transparent outline-none w-60"
              />
              <button onClick={() => void submitPass()} className="mt-6 bg-crimson hover:bg-crimson-dark transition-colors text-white rounded-full px-8 py-2.5 text-sm font-medium">Unlock</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
