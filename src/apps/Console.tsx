import { AccountSecurityCard } from '../shell/AccountSecurityCard';

import React, { useMemo, useState } from 'react';
import {
  Battery, Bluetooth, Cpu, Info, Keyboard, LayoutGrid, Lock, Monitor, Moon, Palette,
  RefreshCw, Rocket, Search, Smartphone, Sparkles, Store, Trash2, Volume2, Wifi,
} from 'lucide-react';
import { useOS } from '../os/store';
import { Slider, Toggle } from '../os/ui';
import { sound } from '../os/sound';
import { byId } from '../os/catalog';
import { WallpaperGallery } from '../shell/WallpaperGallery';
import { AccountSecurityCard } from '../shell/AccountSecurityCard';
import type { Category } from '../os/types';

const CATS = [
  { id: 'id', label: 'SkEGAR ID & Cloud', icon: Smartphone },
  { id: 'wallpaper', label: 'Wallpaper & Photo Shuffle', icon: Palette },
  { id: 'connect', label: 'Connectivity', icon: Wifi },
  { id: 'notify', label: 'Notifications & Focus', icon: Moon },
  { id: 'sound', label: 'Sound & Haptics', icon: Volume2 },
  { id: 'display', label: 'Display & Under-Display Cam', icon: Monitor },
  { id: 'home', label: 'Home Screen & Dock Morph', icon: LayoutGrid },
  { id: 'security', label: 'Security & Biometrics', icon: Lock },
  { id: 'general', label: 'General', icon: Info },
  { id: 'perf', label: 'Performance & Workstation', icon: Cpu },
  { id: 'apps', label: 'Depot & Installed Apps', icon: Store },
  { id: 'appsettings', label: 'App-Specific Settings', icon: Sparkles },
] as const;

type CatId = typeof CATS[number]['id'];

export function Console() {
  const { account, updateAccount, skegarAddress, settings, update, resetSettings, mode, installed, uninstall, pushNotif, notifs, clearNotifs } = useOS();
  const [sel, setSel] = useState<CatId>('id');
  const [q, setQ] = useState('');
  const [newPass, setNewPass] = useState('');
  const [printMsg, setPrintMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [upToDate, setUpToDate] = useState(false);

  const cats = useMemo(() => CATS.filter(c => c.label.toLowerCase().includes(q.toLowerCase())), [q]);

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
      <span className="text-sm text-white/85">{label}</span>
      {children}
    </div>
  );

  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-5">
      <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5">{title}</div>
      <div className="glass rounded-2xl overflow-hidden">{children}</div>
    </div>
  );

  const SegBtn = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
    <button onClick={onClick} className={on ? 'flex-1 py-3 rounded-xl text-xs bg-crimson text-white' : 'flex-1 py-3 rounded-xl text-xs glass text-white/70'}>{children}</button>
  );

  const body: Record<CatId, React.ReactNode> = {
     id: (
   <>
     <div className="glass rounded-2xl p-5 mb-5 space-y-4">
       <div className="flex items-center gap-4">
         <label className="w-16 h-16 rounded-full bg-crimson flex items-center justify-center font-display text-2xl font-bold overflow-hidden cursor-pointer relative group shrink-0">
           {account.avatar ? (
             <img src={account.avatar} alt={account.displayName} className="w-full h-full object-cover" />
           ) : (
             (account.displayName || 'I').charAt(0).toUpperCase()
           )}
           <input
             type="file"
             accept="image/*"
             className="hidden"
             onChange={e => {
               const f = e.target.files?.[0];
               if (!f) return;
               const r = new FileReader();
               r.onload = () => typeof r.result === 'string' && updateAccount({ avatar: r.result });
               r.readAsDataURL(f);
             }}
           />
         </label>
         <div className="flex-1 min-w-0">
           <div className="font-display text-lg text-white font-bold truncate">{account.displayName}</div>
           <div className="text-xs text-crimson-light font-mono truncate">{skegarAddress}</div>
           <div className="text-[11px] text-white/45 mt-0.5">{account.tier}</div>
         </div>
       </div>

       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
         <div>
           <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Display Name</div>
           <input
             value={account.displayName}
             onChange={e => updateAccount({ displayName: e.target.value })}
             className="w-full glass rounded-xl px-3 py-1.5 text-xs text-white bg-transparent outline-none"
           />
         </div>
         <div>
           <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">SkEGAR ID Handle</div>
           <div className="flex items-center glass rounded-xl px-3 py-1.5 text-xs">
             <input
               value={account.handle}
               onChange={e => updateAccount({ handle: e.target.value })}
               className="bg-transparent outline-none text-white w-full min-w-0"
             />
             <span className="text-white/45 shrink-0">@skegar.one</span>
           </div>
         </div>
       </div>
     </div>
       </>
     ),
    wallpaper: <WallpaperGallery />,
    connect: (
      <>
        <Group title="Radios">
          <Row label="Wi-Fi"><Toggle on={settings.wifi} onChange={v => update({ wifi: v })} /></Row>
          <Row label="Bluetooth"><Toggle on={settings.bluetooth} onChange={v => update({ bluetooth: v })} /></Row>
          <Row label="Airplane Mode"><Toggle on={settings.airplane} onChange={v => update({ airplane: v, wifi: v ? false : settings.wifi })} /></Row>
          <Row label="Personal Hotspot"><Toggle on={settings.hotspot} onChange={v => update({ hotspot: v })} /></Row>
          <Row label="VPN"><Toggle on={settings.vpn} onChange={v => update({ vpn: v })} /></Row>
        </Group>
        <Group title="Wi-Fi Network">
          <Row label="SkEGAR-5G"><span className="text-xs text-emerald-400">Connected</span></Row>
          <Row label="Studio-Guest"><span className="text-xs text-white/50">Join?</span></Row>
        </Group>
        <Group title="Bluetooth Devices">
          <Row label="SkEGAR Keyboard Dock"><span className="text-xs text-emerald-400">{settings.bluetooth ? 'Paired' : 'Off'}</span></Row>
          <Row label="SkEGAR Stylus"><span className="text-xs text-white/50">Paired</span></Row>
          <Row label="Crimson Buds"><span className="text-xs text-white/50">Paired</span></Row>
        </Group>
      </>
    ),
    notify: (
      <>
        <Group title="Focus">
          <Row label="Do Not Disturb"><Toggle on={settings.dnd} onChange={v => update({ dnd: v })} /></Row>
          <Row label="Workstation Focus"><Toggle on={settings.thermal === 'unleashed'} onChange={v => update({ thermal: v ? 'unleashed' : 'balanced' })} /></Row>
        </Group>
        <Group title="Per-App Styles">
          {['Ping', 'Rotary', 'Depot', 'Shutter', 'Rendre'].map(app => (
            <Row key={app} label={app}>
              <select className="glass rounded-lg bg-transparent text-xs text-white px-2 py-1" defaultValue="banner">
                <option className="text-black" value="banner">Banner</option>
                <option className="text-black" value="pill">Glass Pill</option>
                <option className="text-black" value="off">Off</option>
              </select>
            </Row>
          ))}
        </Group>
        <Group title="Scheduled Summary">
          <Row label="Summary at"><span className="text-sm text-white/60">8:00 AM & 6:00 PM</span></Row>
        </Group>
        <Group title="Recent">
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-white/60">{notifs.length} notification{notifs.length === 1 ? '' : 's'}</span>
            <button onClick={clearNotifs} className="text-xs text-crimson-light">Clear</button>
          </div>
          {notifs.slice(0, 5).map(n => (
            <div key={n.id} className="px-4 py-2 border-t border-white/5">
              <div className="text-xs text-white font-medium">{n.title}</div>
              <div className="text-[11px] text-white/50">{n.body}</div>
            </div>
          ))}
        </Group>
      </>
    ),
    sound: (
      <>
        <Group title="Output">
          <div className="px-4 py-4"><Slider value={settings.volume} onChange={v => update({ volume: v })} /></div>
          <Row label="Mute All"><Toggle on={settings.mute} onChange={v => update({ mute: v })} /></Row>
        </Group>
        <Group title="Feedback">
          <Row label="Rotary Mechanical Clicks"><Toggle on={settings.haptics} onChange={v => update({ haptics: v })} /></Row>
          <Row label="Boot Chime"><Toggle on={settings.bootChime} onChange={v => update({ bootChime: v })} /></Row>
          <Row label="Test Click"><button onClick={() => sound.click()} className="text-xs text-crimson-light">Play</button></Row>
        </Group>
        <Group title="Ringtone">
          <Row label="Default"><span className="text-sm text-white/60">Glass Synth</span></Row>
        </Group>
      </>
    ),
    display: (
      <>
        <Group title="Brightness">
          <div className="px-4 py-4"><Slider value={settings.brightness} onChange={v => update({ brightness: v })} /></div>
          <Row label="Auto-Brightness"><Toggle on={settings.autoBrightness} onChange={v => update({ autoBrightness: v })} /></Row>
        </Group>
        <Group title="Theme">
          <div className="flex gap-2 p-4">
            {(['dark', 'crimson', 'white'] as const).map(t => (
              <SegBtn key={t} on={settings.theme === t} onClick={() => update({ theme: t })}>
                {t === 'dark' ? 'Dark Glass' : t === 'crimson' ? 'Crimson' : 'Minimal White'}
              </SegBtn>
            ))}
          </div>
        </Group>
        <Group title="Refresh Rate">
          <div className="flex gap-2 p-4">
            {([60, 120] as const).map(r => (
              <SegBtn key={r} on={settings.refresh === r} onClick={() => update({ refresh: r })}>{r === 120 ? '120Hz ProMotion' : '60Hz'}</SegBtn>
            ))}
          </div>
        </Group>
        <Group title="Under-Display Camera">
          <Row label="Aperture Ring Color">
            <div className="flex gap-2">
              {['#E60026', '#FFFFFF', '#22D3EE'].map(c => (
                <button key={c} onClick={() => update({ ringColor: c })} className={settings.ringColor === c ? 'w-6 h-6 rounded-full border-2 border-white' : 'w-6 h-6 rounded-full border-2 border-transparent'} style={{ background: c }} />
              ))}
            </div>
          </Row>
          <Row label="Privacy Kill-Switch"><Toggle on={settings.camPrivacy} onChange={v => update({ camPrivacy: v })} /></Row>
        </Group>
        <Group title="Wallpaper">
          <div className="flex gap-2 p-4">
            {[0, 1, 2].map(i => (
              <button key={i} onClick={() => update({ wallpaper: i })} className={settings.wallpaper === i ? 'flex-1 h-16 rounded-xl border-2 border-crimson' : 'flex-1 h-16 rounded-xl border-2 border-transparent'} style={{ background: i === 0 ? 'linear-gradient(160deg,#1a0409,#000)' : i === 1 ? 'linear-gradient(160deg,#0a0f1e,#04070d)' : 'radial-gradient(100% 100% at 80% 0%, #3d000c, #0a0a0a)' }} />
            ))}
          </div>
        </Group>
      </>
    ),
    home: (
      <>
        <Group title="Grid Density">
          <div className="flex gap-2 p-4">
            {(['4x5', '5x6'] as const).map(g => (
              <SegBtn key={g} on={settings.grid === g} onClick={() => update({ grid: g })}>{g.replace('x', ' × ')}</SegBtn>
            ))}
          </div>
        </Group>
        <Group title="Keyboard Dock Morph">
          <div className="px-4 py-4"><Slider value={settings.morphSpeed} onChange={v => update({ morphSpeed: v })} min={0.5} max={2} /></div>
          <Row label="Window Snapping"><Toggle on={settings.snapping} onChange={v => update({ snapping: v })} /></Row>
        </Group>
      </>
    ),
    security: (
      <>
        <Group title="Passcode">
          <Row label="Type"><span className="text-xs text-white/60 capitalize">{settings.passcodeType}</span></Row>
          <Row label="Change Passcode">
            <input value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="new passcode" className="glass rounded-lg px-3 py-1 text-xs text-white bg-transparent outline-none w-32" />
          </Row>
          <Row label="Save">
            <button onClick={() => { if (newPass) { update({ passcode: newPass, passcodeType: /^\d{4}$/.test(newPass) ? '4digit' : /^\d{6}$/.test(newPass) ? '6digit' : 'alpha' }); setNewPass(''); pushNotif({ app: 'Console', title: 'Security', body: 'Passcode updated' }); } }} className="text-xs text-crimson-light">Save</button>
          </Row>
        </Group>
        <Group title="Under-Glass Fingerprint">
          <Row label="Enroll & Test">
            <div className="flex gap-2">
              <button onClick={() => { setPrintMsg('Valid print accepted — enrollment confirmed'); sound.pop(); }} className="text-xs bg-crimson text-white rounded-full px-3 py-1">Valid</button>
              <button onClick={() => { setPrintMsg('Wrong print rejected'); sound.clack(); }} className="text-xs bg-white/15 text-white rounded-full px-3 py-1">Wrong</button>
            </div>
          </Row>
          {printMsg && <div className="px-4 py-2 text-[11px] text-white/60 border-t border-white/5">{printMsg}</div>}
        </Group>
        <Group title="Lockout Security">
          <Row label="Auto-Lock"><span className="text-sm text-white/60">{settings.autoLockMinutes} min</span></Row>
          <Row label="5-Attempt Behavior"><span className="text-xs text-white/60 text-right max-w-[55%]">Fingerprint fails → forced passcode; passcode fails → 1-min lockout</span></Row>
        </Group>
        <Group title="App Privacy Report">
          <Row label="Camera access"><span className="text-xs text-white/60">Shutter only</span></Row>
          <Row label="Microphone"><span className="text-xs text-white/60">Rotary, Ping</span></Row>
        </Group>
      </>
    ),
    general: (
      <>
        <Group title="About">
          <Row label="SkEGAR OS"><span className="text-sm text-white/60">v1.0 Workstation Edition</span></Row>
          <Row label="Chipset"><span className="text-sm text-white/60">SkEGAR M-Series 16-core</span></Row>
          <Row label="Storage"><span className="text-sm text-white/60">1.2 TB · 840 GB free</span></Row>
        </Group>
        <Group title="Software Update">
          <Row label="SkEGAR OS">
            <button onClick={() => { setChecking(true); setTimeout(() => { setChecking(false); setUpToDate(true); sound.pop(); }, 1400); }} className="text-xs bg-crimson text-white rounded-full px-3 py-1">
              {checking ? 'Checking…' : upToDate ? 'Up to date' : 'Check'}
            </button>
          </Row>
        </Group>
        <Group title="Actions">
          <Row label="Replay Boot Animation"><button onClick={() => location.reload()} className="text-xs bg-crimson text-white rounded-full px-3 py-1 flex items-center gap-1"><RefreshCw size={10} /> Replay</button></Row>
          <Row label="Keyboard & Trackpad"><span className="text-xs text-white/60">Dock: Cmd+Space search · F1 lock</span></Row>
          <Row label="Date & Time"><span className="text-sm text-white/60">{new Date().toLocaleDateString()} · 24h</span></Row>
          <Row label="Language & Region"><span className="text-sm text-white/60">English · Auto</span></Row>
        </Group>
        <Group title="Reset">
          <Row label="Reset All Settings">
            <button onClick={() => { resetSettings(); pushNotif({ app: 'Console', title: 'Console', body: 'All settings restored to defaults' }); }} className="text-xs bg-red-600 text-white rounded-full px-3 py-1 flex items-center gap-1"><Trash2 size={10} /> Reset</button>
          </Row>
        </Group>
      </>
    ),
    perf: (
      <>
        <Group title="Thermal & GPU Mode">
          <div className="flex gap-2 p-4">
            <SegBtn on={settings.thermal === 'balanced'} onClick={() => update({ thermal: 'balanced' })}>Balanced Tablet</SegBtn>
            <SegBtn on={settings.thermal === 'unleashed'} onClick={() => update({ thermal: 'unleashed' })}>Unleashed Workstation</SegBtn>
          </div>
        </Group>
        <Group title="RAM Allocation">
          <div className="px-4 py-4">
            <div className="flex justify-between text-xs text-white/60 mb-2"><span>In use</span><span>{settings.thermal === 'unleashed' ? '21 GB of 32' : '9 GB of 16'}</span></div>
            <div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-crimson" style={{ width: settings.thermal === 'unleashed' ? '66%' : '56%' }} /></div>
          </div>
        </Group>
        <Group title="Battery">
          <Row label="Health"><span className="text-sm text-emerald-400">98%</span></Row>
          <Row label="Charging Limit"><span className="text-sm text-white/60">80% optimized</span></Row>
        </Group>
      </>
    ),
    apps: (
      <>
        <Group title="Depot">
          <Row label="Installed apps"><span className="text-sm text-white/60">{installed.length}</span></Row>
        </Group>
        <Group title="Storage & Remove">
          {installed.map(a => {
            const c = byId(a.id);
            return (
              <Row key={a.id} label={c?.name ?? a.id}>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/50">{c?.sizeGB ?? '—'}</span>
                  <button onClick={() => uninstall(a.id)} className="text-xs text-crimson-light">Remove</button>
                </div>
              </Row>
            );
          })}
          {installed.length === 0 && <div className="px-4 py-3 text-xs text-white/40">Nothing installed from Depot yet.</div>}
        </Group>
      </>
    ),
    appsettings: (
      <>
        <Group title="Rotary">
          <Row label="Mechanical Clicks"><Toggle on={settings.haptics} onChange={v => update({ haptics: v })} /></Row>
        </Group>
        <Group title="Shutter">
          <Row label="Default Grid"><span className="text-sm text-white/60">Rule of thirds</span></Row>
          <Row label="Focus Peaking"><span className="text-sm text-white/60">Off by default</span></Row>
        </Group>
        <Group title="Imagery & Cutline">
          <Row label="Auto-export to Stash"><span className="text-xs text-emerald-400">On</span></Row>
        </Group>
        <Group title="Rendre">
          <Row label="AI Critique"><span className="text-xs text-emerald-400">Automatic on modified builds</span></Row>
        </Group>
        <Group title="Ping">
          <Row label="Read receipts"><span className="text-xs text-white/60">On</span></Row>
        </Group>
        <Group title="Stash">
          <Row label="Default folder"><span className="text-sm text-white/60">On My SkEGAR</span></Row>
        </Group>
      </>
    ),
  };

  const ActiveIcon = CATS.find(c => c.id === sel)!.icon;

  return (
    <div className="h-full flex bg-[#0a0a0d]">
      <div className="w-60 border-r border-white/10 flex flex-col shrink-0">
        <div className="p-3">
          <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
            <Search size={12} className="text-white/50" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search settings" className="bg-transparent outline-none text-xs text-white placeholder:text-white/40 w-full" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-hide pb-3">
          {cats.map(c => (
            <button key={c.id} onClick={() => setSel(c.id)} className={sel === c.id ? 'w-full flex items-center gap-2.5 px-4 py-2.5 text-xs bg-white/10 text-white transition-colors' : 'w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-white/65 hover:bg-white/5 transition-colors'}>
              <c.icon size={14} className={sel === c.id ? 'text-crimson-light' : 'text-white/40'} />
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide p-5">
        <div className="flex items-center gap-2 mb-4">
          <ActiveIcon size={18} className="text-crimson-light" />
          <h1 className="font-display text-lg text-white font-bold">{CATS.find(c => c.id === sel)!.label}</h1>
        </div>
        <div className="max-w-2xl">{body[sel]}</div>
      </div>
    </div>
  );
}
