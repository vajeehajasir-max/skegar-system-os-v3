import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bluetooth, Check, Cpu, Info, LayoutGrid, Lock, Monitor, Moon, Palette,
  RefreshCw, Search, Smartphone, Sparkles, Store, Terminal, Trash2, Volume2, Wifi, WifiOff,
} from 'lucide-react';
import { useOS } from '../os/store';
import { Slider, Toggle } from '../os/ui';
import { sound } from '../os/sound';
import { byId } from '../os/catalog';
import { WallpaperGallery } from '../shell/WallpaperGallery';
import { AccountSecurityCard } from '../shell/AccountSecurityCard';

export interface WifiNetwork {
  ssid: string;
  signal: number;
  secured: boolean;
  connected: boolean;
  saved: boolean;
  autoJoin: boolean;
}

interface SkegarWifiBridge {
  getState: () => Promise<{ enabled: boolean; networks: WifiNetwork[] }>;
  setRadio: (enabled: boolean) => Promise<boolean>;
  connect: (ssid: string, password?: string, autoJoin?: boolean) => Promise<{ ok: boolean; error?: string }>;
  setAutoJoin: (ssid: string, autoJoin: boolean) => Promise<void>;
  forget: (ssid: string) => Promise<void>;
}

function getHardwareBridge() {
  return (
    window as unknown as {
      skegarHardware?: {
        isNativeLinux?: boolean;
        wifi?: SkegarWifiBridge;
        installUpdate?: (sourceUrlOrPath?: string) => Promise<{ ok: boolean; error?: string }>;
      };
    }
  ).skegarHardware;
}

const CATS = [
  { id: 'id', label: 'SkEGAR ID & Cloud', icon: Smartphone },
  { id: 'terminal', label: 'System Terminal', icon: Terminal },
  { id: 'wallpaper', label: 'Wallpaper & Photo Shuffle', icon: Palette },
  { id: 'connect', label: 'Connectivity & Wi-Fi', icon: Wifi },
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

const WIFI_STORAGE_KEY = 'skegar.wifi.profiles.v1';

function getBrowserActiveSsid(): string {
  const nav = navigator as Navigator & { connection?: { effectiveType?: string; type?: string } };
  if (!navigator.onLine) return 'Offline';
  const connType = nav.connection?.type;
  if (connType === 'ethernet') return 'Wired Ethernet (Device Host)';
  return 'Current Device Wi-Fi';
}

export function Console() {
  const {
    account, updateAccount, skegarAddress, settings, update, resetSettings,
    mode, setMode, installed, uninstall, pushNotif, notifs, clearNotifs,
    files, addFile, trashFile, photos, models, setOpenApp,
  } = useOS();

  const [sel, setSel] = useState<CatId>('id');
  const [q, setQ] = useState('');
  const [newPass, setNewPass] = useState('');
  const [printMsg, setPrintMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [upToDate, setUpToDate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  const hw = getHardwareBridge();
  const nativeWifi = hw?.wifi;
  const isNativeLinux = Boolean(hw?.isNativeLinux && nativeWifi);
  const [scanningWifi, setScanningWifi] = useState(false);
  const [joiningSsid, setJoiningSsid] = useState<string | null>(null);
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiError, setWifiError] = useState<string | null>(null);
  const [networks, setNetworks] = useState<WifiNetwork[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WIFI_STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    const hostSsid = getBrowserActiveSsid();
    return [
      {
        ssid: hostSsid,
        signal: 96,
        secured: true,
        connected: navigator.onLine,
        saved: true,
        autoJoin: true,
      },
      { ssid: 'SkEGAR-Studio-5G', signal: 88, secured: true, connected: false, saved: false, autoJoin: true },
      { ssid: 'Workstation-Mesh', signal: 74, secured: true, connected: false, saved: false, autoJoin: false },
      { ssid: 'Lab-Guest-Open', signal: 61, secured: false, connected: false, saved: false, autoJoin: false },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(WIFI_STORAGE_KEY, JSON.stringify(networks));
    } catch {}
  }, [networks]);

  const handleSystemUpdate = async (customSource?: string) => {
    setChecking(true);
    setUpdateMsg(null);
    sound.click();

    try {
      if (hw?.installUpdate) {
        const res = await hw.installUpdate(customSource);
        setChecking(false);
        if (res.ok) {
          setUpToDate(true);
          setUpdateMsg('System update installed! Rebooting SkEGAR OS shell...');
          sound.pop();
          pushNotif({
            app: 'Console',
            title: 'SkEGAR OS Updated',
            body: 'System update unpacked offline. Reloading shell...',
          });
          setTimeout(() => location.reload(), 1200);
          return { ok: true, msg: 'System update installed! Reloading SkEGAR OS...' };
        } else {
          setUpToDate(false);
          const errText = res.error || 'Place skegar-ota-update.zip in Downloads and tap Install.';
          setUpdateMsg(errText);
          sound.clack();
          return { ok: false, msg: errText };
        }
      } else {
        await new Promise(r => setTimeout(r, 900));
        setChecking(false);
        setUpToDate(true);
        const infoText = 'Running Web/Preview Core — latest cloud build active.';
        setUpdateMsg(infoText);
        sound.pop();
        return { ok: true, msg: infoText };
      }
    } catch (e: unknown) {
      setChecking(false);
      const errMsg = e instanceof Error ? e.message : 'Unable to apply system update.';
      setUpdateMsg(errMsg);
      sound.clack();
      return { ok: false, msg: errMsg };
    }
  };

  const refreshWifi = async () => {
    setScanningWifi(true);
    setWifiError(null);
    try {
      if (nativeWifi) {
        const state = await nativeWifi.getState();
        update({ wifi: state.enabled, airplane: false });
        setNetworks(
          state.networks.map(n => ({
            ...n,
            autoJoin: n.saved ? n.autoJoin : false,
          })),
        );
      } else {
        await new Promise(r => setTimeout(r, 450));
        const hostOnline = navigator.onLine;
        const hostName = getBrowserActiveSsid();
        setNetworks(prev =>
          prev.map((n, idx) =>
            idx === 0
              ? { ...n, ssid: hostName, connected: settings.wifi && !settings.airplane && hostOnline, saved: true, autoJoin: true }
              : n,
          ),
        );
      }
    } catch {
      setWifiError('Unable to scan Wi-Fi hardware.');
    } finally {
      setScanningWifi(false);
    }
  };

  useEffect(() => {
    if (sel === 'connect') void refreshWifi();
  }, [sel]);

  const toggleWifiRadio = async (nextOn: boolean) => {
    sound.click();
    update({ wifi: nextOn, airplane: nextOn ? false : settings.airplane });
    if (nativeWifi) {
      await nativeWifi.setRadio(nextOn);
      if (nextOn) {
        await refreshWifi();
      } else {
        setNetworks(ns => ns.map(n => ({ ...n, connected: false })));
      }
      return;
    }

    if (!nextOn) {
      setNetworks(ns => ns.map(n => ({ ...n, connected: false })));
      pushNotif({
        app: 'Console',
        title: 'SkEGAR Wi-Fi Off',
        body: 'Disconnected in SkEGAR (Browser sandbox prevents cutting host OS radio until Linux bridge is active).',
      });
    } else {
      setNetworks(ns => {
        const autoTarget = ns.find(n => n.saved && n.autoJoin);
        return ns.map(n => ({ ...n, connected: Boolean(autoTarget && n.ssid === autoTarget.ssid) }));
      });
    }
  };

  const connectToNetwork = async (net: WifiNetwork, passwordInput?: string) => {
    setWifiError(null);
    if (net.secured && !net.saved && !passwordInput) {
      setJoiningSsid(net.ssid);
      setWifiPassword('');
      return;
    }

    if (nativeWifi) {
      const res = await nativeWifi.connect(net.ssid, passwordInput, true);
      if (!res.ok) {
        setWifiError(res.error || `Failed to join ${net.ssid}`);
        sound.clack();
        return;
      }
      await refreshWifi();
    } else {
      setNetworks(ns =>
        ns.map(n =>
          n.ssid === net.ssid
            ? { ...n, connected: true, saved: true, autoJoin: true }
            : { ...n, connected: false },
        ),
      );
      update({ wifi: true, airplane: false });
    }

    setJoiningSsid(null);
    setWifiPassword('');
    sound.pop();
    pushNotif({ app: 'Console', title: 'Wi-Fi Connected', body: `Joined ${net.ssid} (Auto-Join On)` });
  };

  const toggleAutoJoin = async (ssid: string, nextAutoJoin: boolean) => {
    sound.click();
    if (nativeWifi) {
      await nativeWifi.setAutoJoin(ssid, nextAutoJoin);
    }
    setNetworks(ns => ns.map(n => (n.ssid === ssid ? { ...n, autoJoin: nextAutoJoin } : n)));
  };

  const forgetNetwork = async (ssid: string) => {
    sound.clack();
    if (nativeWifi) {
      await nativeWifi.forget(ssid);
    }
    setNetworks(ns =>
      ns.map(n => (n.ssid === ssid ? { ...n, connected: false, saved: false, autoJoin: false } : n)),
    );
  };

  const [cmd, setCmd] = useState('');
  const [logs, setLogs] = useState<string[]>([
    'SkEGAR OS Kernel v1.0.26 (tty1) — Connected to Stash VFS, Wi-Fi Stack & OTA Updater',
    'Type "help" for available commands (ls, cat, touch, rm, wifi, update, open, sysinfo, clear).',
  ]);
  const termEndRef = useRef<HTMLDivElement>(null);

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const [op, ...args] = trimmed.split(/\s+/);
    const argStr = args.join(' ');
    const nextLogs = [...logs, `${account.handle}@skegar:~$ ${trimmed}`];

    switch (op.toLowerCase()) {
      case 'help':
        nextLogs.push(
          'Commands:',
          '  ls                  List all active files in Stash',
          '  cat <filename>      Read contents of a text/obj file in Stash',
          '  touch <filename>    Create a new file in Stash',
          '  rm <filename>       Move a Stash file to Trash',
          '  wifi <on|off|scan>  Control Wi-Fi radio or scan nearby networks',
          '  update [url|path]   Install offline skegar-ota-update.zip from Downloads',
          '  open <app>          Launch app (shutter, imagery, cutline, rendre, rotary, stash, ping, depot)',
          '  mode <tablet|desk>  Morph hardware mode',
          '  sysinfo             Show live OS, network, and storage telemetry',
          '  clear               Clear terminal output',
        );
        break;
      case 'update': {
        nextLogs.push('Installing SkEGAR SYSTEM OS update...');
        const res = await handleSystemUpdate(argStr || undefined);
        nextLogs.push(res.msg);
        break;
      }
      case 'wifi': {
        const sub = argStr.toLowerCase();
        if (sub === 'on') {
          await toggleWifiRadio(true);
          nextLogs.push('Wi-Fi radio enabled.');
        } else if (sub === 'off') {
          await toggleWifiRadio(false);
          nextLogs.push('Wi-Fi radio disabled.');
        } else {
          await refreshWifi();
          nextLogs.push(`Scanned ${networks.length} networks (${isNativeLinux ? 'nmcli hardware' : 'host bridge'}):`);
          networks.forEach(n =>
            nextLogs.push(`  ${n.connected ? '*' : ' '} ${n.ssid.padEnd(24)} ${n.signal}%  ${n.autoJoin ? '[AUTO-JOIN]' : ''}`),
          );
        }
        break;
      }
      case 'ls': {
        const active = files.filter(f => f.folder !== 'trash');
        if (active.length === 0) {
          nextLogs.push('(Stash is empty — create files with "touch notes.md" or capture in Shutter)');
        } else {
          active.forEach(f => nextLogs.push(`[${f.folder.toUpperCase()}]  ${f.name.padEnd(28)}  ${f.kind.toUpperCase()}  (${f.size})`));
        }
        break;
      }
      case 'cat': {
        if (!argStr) { nextLogs.push('Usage: cat <filename>'); break; }
        const found = files.find(f => f.name.toLowerCase() === argStr.toLowerCase());
        if (!found) { nextLogs.push(`cat: ${argStr}: No such file in Stash`); break; }
        if (found.content) nextLogs.push(found.content);
        else if (found.dataUrl) nextLogs.push(`[Binary Data URL: ${found.kind.toUpperCase()}, ${found.size}]`);
        else nextLogs.push(`(Empty file: ${found.name})`);
        break;
      }
      case 'touch': {
        if (!argStr) { nextLogs.push('Usage: touch <filename>'); break; }
        addFile({
          id: 'cli_' + Math.random().toString(36).slice(2, 8),
          name: argStr,
          kind: 'doc',
          folder: 'onmy',
          size: '1 KB',
          color: '#7CE8B5',
          content: `# Created via SkEGAR Terminal on ${new Date().toLocaleString()}\n`,
          sourceApp: 'Console CLI',
          createdAt: Date.now(),
        });
        nextLogs.push(`Created "${argStr}" in On My SkEGAR (Stash).`);
        sound.pop();
        break;
      }
      case 'rm': {
        if (!argStr) { nextLogs.push('Usage: rm <filename>'); break; }
        const found = files.find(f => f.folder !== 'trash' && f.name.toLowerCase() === argStr.toLowerCase());
        if (!found) { nextLogs.push(`rm: ${argStr}: No such active file`); break; }
        trashFile(found.id);
        nextLogs.push(`Moved "${found.name}" to Stash Trash.`);
        sound.clack();
        break;
      }
      case 'open': {
        if (!argStr) { nextLogs.push('Usage: open <appId>'); break; }
        nextLogs.push(`Launching ${argStr.toLowerCase()}...`);
        setOpenApp(argStr.toLowerCase());
        break;
      }
      case 'mode': {
        if (argStr === 'desk' || argStr === 'desktop') {
          setMode('desktop');
          nextLogs.push('Hardware morphed to Desktop Workstation Mode.');
        } else {
          setMode('tablet');
          nextLogs.push('Hardware morphed to Tablet Touch Mode.');
        }
        break;
      }
      case 'sysinfo': {
        const activeNet = networks.find(n => n.connected);
        nextLogs.push(
          `User: ${account.displayName} (${skegarAddress})`,
          `Mode: ${mode.toUpperCase()} · Thermal: ${settings.thermal.toUpperCase()} · Refresh: ${settings.refresh}Hz`,
          `Network: ${settings.wifi ? activeNet?.ssid || 'Searching...' : 'Wi-Fi Off'} (${isNativeLinux ? 'Native Linux nmcli' : 'Web Host Bridge'})`,
          `Stash Files: ${files.filter(f => f.folder !== 'trash').length} active · Photos: ${photos.length} · 3D Models: ${models.length}`,
        );
        break;
      }
      case 'who':
        nextLogs.push(skegarAddress);
        break;
      case 'clear':
        setLogs([]);
        setCmd('');
        return;
      default:
        nextLogs.push(`skegar-sh: command not found: ${op} (type "help")`);
    }

    setLogs(nextLogs);
    setCmd('');
    setTimeout(() => termEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
  };

  const cats = useMemo(() => CATS.filter(c => c.label.toLowerCase().includes(q.toLowerCase())), [q]);

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 last:border-b-0">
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
    <button onClick={onClick} className={on ? 'flex-1 py-3 rounded-xl text-xs bg-crimson text-white font-semibold' : 'flex-1 py-3 rounded-xl text-xs glass text-white/70'}>{children}</button>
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
        <AccountSecurityCard />
      </>
    ),
    terminal: (
      <div className="rounded-2xl bg-[#06070A] border border-white/15 p-4 font-mono text-xs flex flex-col h-[430px] shadow-2xl">
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10 text-[11px] text-white/50">
          <span>skegar-sh · Live VFS, Wi-Fi & Process Shell</span>
          <div className="flex gap-1.5">
            {['ls', 'wifi scan', 'update', 'sysinfo', 'clear'].map(quick => (
              <button
                key={quick}
                onClick={() => void runCommand(quick)}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/80"
              >
                {quick}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-1.5 text-emerald-300/90 whitespace-pre-wrap select-text">
          {logs.map((line, i) => (
            <div key={i} className={line.includes('@skegar:~$') ? 'text-white font-semibold' : ''}>
              {line}
            </div>
          ))}
          <div ref={termEndRef} />
        </div>
        <div className="pt-2.5 mt-2 border-t border-white/10 flex items-center gap-2">
          <span className="text-crimson-light font-bold shrink-0">{account.handle}@skegar:~$</span>
          <input
            value={cmd}
            onChange={e => setCmd(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && void runCommand(cmd)}
            placeholder="Enter command (e.g. update, wifi scan, ls, touch plan.md)..."
            className="flex-1 bg-transparent text-white outline-none"
          />
        </div>
      </div>
    ),
    wallpaper: <WallpaperGallery />,
    connect: (
      <>
        <Group title="Radios & Hardware Bridge">
          <Row label="Wi-Fi">
            <Toggle on={settings.wifi && !settings.airplane} onChange={v => void toggleWifiRadio(v)} />
          </Row>
          <Row label="Bluetooth">
            <Toggle on={settings.bluetooth} onChange={v => { sound.click(); update({ bluetooth: v }); }} />
          </Row>
          <Row label="Airplane Mode">
            <Toggle
              on={settings.airplane}
              onChange={v => {
                sound.click();
                update({ airplane: v, wifi: v ? false : settings.wifi, bluetooth: v ? false : settings.bluetooth });
                if (v) void toggleWifiRadio(false);
              }}
            />
          </Row>
          <Row label="Personal Hotspot"><Toggle on={settings.hotspot} onChange={v => { sound.click(); update({ hotspot: v }); }} /></Row>
          <Row label="VPN"><Toggle on={settings.vpn} onChange={v => { sound.click(); update({ vpn: v }); }} /></Row>
        </Group>

        <div className="mb-5">
          <div className="flex items-center justify-between px-1 mb-1.5">
            <span className="text-[10px] uppercase tracking-wider text-white/40">
              {isNativeLinux ? 'Hardware Wi-Fi Networks (nmcli)' : 'Device & Nearby Wi-Fi Networks'}
            </span>
            <button
              onClick={() => void refreshWifi()}
              disabled={!settings.wifi || settings.airplane || scanningWifi}
              className="text-[11px] text-crimson-light flex items-center gap-1 disabled:opacity-40"
            >
              <RefreshCw size={11} className={scanningWifi ? 'animate-spin' : ''} />
              {scanningWifi ? 'Scanning...' : 'Scan'}
            </button>
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            {!settings.wifi || settings.airplane ? (
              <div className="p-5 text-center text-xs text-white/50 flex flex-col items-center gap-2">
                <WifiOff size={20} className="text-white/35" />
                <span>Wi-Fi is turned off. Turn on Wi-Fi to auto-join saved networks or scan nearby routers.</span>
              </div>
            ) : (
              <>
                {wifiError && (
                  <div className="px-4 py-2 bg-rose-500/20 text-xs text-rose-200 border-b border-rose-500/30">
                    {wifiError}
                  </div>
                )}
                {networks.map(net => (
                  <div key={net.ssid} className="px-4 py-3 border-b border-white/5 last:border-b-0 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={() => !net.connected && void connectToNetwork(net)}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                      >
                        {net.connected ? (
                          <Check size={15} className="text-emerald-400 shrink-0" />
                        ) : (
                          <Wifi size={15} className="text-white/55 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-sm text-white font-medium truncate flex items-center gap-1.5">
                            {net.ssid}
                            {net.secured && <Lock size={11} className="text-white/40 shrink-0" />}
                          </div>
                          <div className="text-[11px] text-white/50">
                            {net.connected
                              ? 'Connected · Synced with Device'
                              : net.saved
                              ? 'Saved Network'
                              : `${net.signal}% Signal`}
                          </div>
                        </div>
                      </button>

                      {net.saved && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => void toggleAutoJoin(net.ssid, !net.autoJoin)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition ${
                              net.autoJoin
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-white/10 text-white/55'
                            }`}
                            title="Automatically join this network when in range"
                          >
                            Auto-Join: {net.autoJoin ? 'On' : 'Off'}
                          </button>
                          {net.ssid !== getBrowserActiveSsid() && (
                            <button
                              onClick={() => void forgetNetwork(net.ssid)}
                              className="text-[10px] text-rose-400 hover:underline"
                            >
                              Forget
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {joiningSsid === net.ssid && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="password"
                          autoFocus
                          value={wifiPassword}
                          onChange={e => setWifiPassword(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && void connectToNetwork(net, wifiPassword)}
                          placeholder={`Enter password for ${net.ssid}`}
                          className="flex-1 glass rounded-xl px-3 py-1.5 text-xs text-white bg-transparent outline-none"
                        />
                        <button
                          onClick={() => void connectToNetwork(net, wifiPassword)}
                          className="px-3 py-1.5 rounded-xl bg-crimson text-xs font-semibold text-white"
                        >
                          Join
                        </button>
                        <button
                          onClick={() => setJoiningSsid(null)}
                          className="px-2.5 py-1.5 rounded-xl glass text-xs text-white/65"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
          {!isNativeLinux && (
            <p className="text-[11px] text-white/45 mt-2 px-1">
              Note: Your current host Wi-Fi automatically inherits <span className="text-white/75">Auto-Join</span>. Once wired to Linux (`nmcli`), toggling Wi-Fi or joining SSIDs controls your physical wireless card directly.
            </p>
          )}
        </div>

        <Group title="Bluetooth Devices">
          <Row label="SkEGAR Keyboard Dock"><span className="text-xs text-emerald-400">{settings.bluetooth && !settings.airplane ? 'Paired' : 'Off'}</span></Row>
          <Row label="SkEGAR Stylus"><span className="text-xs text-white/50">{settings.bluetooth && !settings.airplane ? 'Paired' : 'Off'}</span></Row>
          <Row label="Crimson Buds"><span className="text-xs text-white/50">{settings.bluetooth && !settings.airplane ? 'Paired' : 'Off'}</span></Row>
        </Group>
      </>
    ),
    notify: (
      <>
        <Group title="Focus">
          <Row label="Do Not Disturb"><Toggle on={settings.dnd} onChange={v => update({ dnd: v })} /></Row>
          <Row label="Workstation Focus"><Toggle on={settings.thermal === 'unleashed'} onChange={v => update({ thermal: v ? 'unleashed' : 'balanced' })} /></Row>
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
      </>
    ),
    general: (
      <>
        <Group title="About">
          <Row label="SkEGAR OS"><span className="text-sm text-white/60">v1.0 Workstation Edition</span></Row>
          <Row label="Chipset"><span className="text-sm text-white/60">SkEGAR M-Series 16-core</span></Row>
          <Row label="Active Stash Files"><span className="text-sm text-white/60">{files.filter(f => f.folder !== 'trash').length} items</span></Row>
        </Group>
        <Group title="Software Update">
          <Row label="SkEGAR OS (Offline OTA)">
            <button
              onClick={() => void handleSystemUpdate()}
              disabled={checking}
              className="text-xs bg-crimson disabled:opacity-50 text-white rounded-full px-3.5 py-1.5 font-medium"
            >
              {checking ? 'Installing…' : upToDate ? 'Up to date' : 'Install Update'}
            </button>
          </Row>
          {updateMsg && (
            <div className={`px-4 py-2.5 text-[11px] border-t border-white/5 ${upToDate ? 'text-emerald-400' : 'text-amber-300'}`}>
              {updateMsg}
            </div>
          )}
        </Group>
        <Group title="Actions">
          <Row label="Replay Boot Animation"><button onClick={() => location.reload()} className="text-xs bg-crimson text-white rounded-full px-3 py-1 flex items-center gap-1"><RefreshCw size={10} /> Replay</button></Row>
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
        <Group title="Imagery & Cutline">
          <Row label="Auto-export to Stash"><span className="text-xs text-emerald-400">On</span></Row>
        </Group>
        <Group title="Rendre">
          <Row label="AI Critique"><span className="text-xs text-emerald-400">Automatic on modified builds</span></Row>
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
