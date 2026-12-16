import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink, Cpu, Terminal, ShieldCheck, ArrowUpRight,
  Layers, X, Lock, Smartphone, Folder,
} from 'lucide-react';
import { OSProvider, useOS } from './os/store';
import { byId } from './os/catalog';
import { BootScreen } from './shell/BootScreen';
import { LockScreen } from './shell/LockScreen';
import { HomeScreen, AppIconById } from './shell/HomeScreen';
import { ApertureCam } from './shell/ApertureCam';
import { WindowFrame, Taskbar } from './shell/WindowManager';
import { StatusBar } from './shell/ControlCenter';
import { Wallpaper } from './shell/Wallpaper';
import { WelcomeScreen } from './shell/WelcomeScreen';
import { SkegarCursor } from './shell/SkegarCursor';
import { getActiveSession } from './os/firebase';
import { sound } from './os/sound';
import type { AppId } from './os/types';

import { Rotary } from './apps/Rotary';
import { Shutter } from './apps/Shutter';
import { Imagery } from './apps/Imagery';
import { Cutline } from './apps/Cutline';
import { Rendre } from './apps/Rendre';
import { Stash } from './apps/Stash';
import { Console } from './apps/Console';
import { Depot } from './apps/Depot';
import { Ping } from './apps/Ping';

const REAL_APPS: Record<
  string,
  { name: string; publisher: string; url: string; linuxCmd?: string; embeddable?: boolean }
> = {
  youtube: { name: 'YouTube', publisher: 'Google LLC', url: 'https://youtube.com', linuxCmd: 'DISPLAY=:0 firefox https://youtube.com &' },
  chrome: { name: 'Google Chrome', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 google-chrome &' },
  drive: { name: 'Google Drive', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 firefox https://google.com &' },
  gmail: { name: 'Gmail', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 firefox https://google.com &' },
  docs: { name: 'Google Docs', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 firefox https://google.com &' },
  maps: { name: 'Google Maps', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 firefox https://google.com &' },
  earth: { name: 'Google Earth', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'DISPLAY=:0 firefox https://google.com &' },
  word: { name: 'Microsoft Word', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'DISPLAY=:0 firefox https://office.com &' },
  excel: { name: 'Microsoft Excel', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'DISPLAY=:0 firefox https://office.com &' },
  powerpoint: { name: 'Microsoft PowerPoint', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'DISPLAY=:0 firefox https://office.com &' },
  onenote: { name: 'OneNote', publisher: 'Microsoft Corporation', url: 'https://onenote.com', linuxCmd: 'DISPLAY=:0 firefox https://onenote.com &' },
  teams: { name: 'Microsoft Teams', publisher: 'Microsoft Corporation', url: 'https://microsoft.com', linuxCmd: 'DISPLAY=:0 teams-for-linux &' },
  outlook: { name: 'Outlook', publisher: 'Microsoft Corporation', url: 'https://live.com', linuxCmd: 'DISPLAY=:0 firefox https://live.com &' },
  onedrive: { name: 'OneDrive', publisher: 'Microsoft Corporation', url: 'https://live.com', linuxCmd: 'DISPLAY=:0 firefox https://live.com &' },
  instagram: { name: 'Instagram', publisher: 'Meta Platforms, Inc.', url: 'https://instagram.com', linuxCmd: 'DISPLAY=:0 firefox https://instagram.com &' },
  whatsapp: { name: 'WhatsApp', publisher: 'Meta Platforms, Inc.', url: 'https://whatsapp.com', linuxCmd: 'DISPLAY=:0 firefox https://whatsapp.com &' },
  threads: { name: 'Threads', publisher: 'Meta Platforms, Inc.', url: 'https://threads.net', linuxCmd: 'DISPLAY=:0 firefox https://threads.net &' },
  messenger: { name: 'Messenger', publisher: 'Meta Platforms, Inc.', url: 'https://messenger.com', linuxCmd: 'DISPLAY=:0 firefox https://messenger.com &' },
  x: { name: 'X', publisher: 'X Corp.', url: 'https://x.com', linuxCmd: 'DISPLAY=:0 firefox https://x.com &' },
  discord: { name: 'Discord', publisher: 'Discord Inc.', url: 'https://discord.com', linuxCmd: 'DISPLAY=:0 discord &' },
  reddit: { name: 'Reddit', publisher: 'Reddit, Inc.', url: 'https://reddit.com', linuxCmd: 'DISPLAY=:0 firefox https://reddit.com &' },
  tiktok: { name: 'TikTok', publisher: 'ByteDance', url: 'https://tiktok.com', linuxCmd: 'DISPLAY=:0 firefox https://tiktok.com &' },
  snapchat: { name: 'Snapchat', publisher: 'Snap Inc.', url: 'https://snapchat.com', linuxCmd: 'DISPLAY=:0 firefox https://snapchat.com &' },
  telegram: { name: 'Telegram', publisher: 'Telegram FZ-LLC', url: 'https://telegram.org', linuxCmd: 'DISPLAY=:0 telegram-desktop &' },
  blender: { name: 'Blender', publisher: 'Blender Foundation', url: 'https://blender.org', linuxCmd: 'DISPLAY=:0 blender &' },
  unreal: { name: 'Unreal Engine 5', publisher: 'Epic Games, Inc.', url: 'https://unrealengine.com', linuxCmd: 'DISPLAY=:0 UnrealEditor &' },
  photoshop: { name: 'Photoshop / Photopea Live', publisher: 'Adobe / Photopea', url: 'https://photopea.com', linuxCmd: 'DISPLAY=:0 gimp &', embeddable: true },
  premiere: { name: 'Adobe Premiere Pro', publisher: 'Adobe Inc.', url: 'https://adobe.com', linuxCmd: 'DISPLAY=:0 kdenlive &' },
  figma: { name: 'Figma', publisher: 'Figma, Inc.', url: 'https://figma.com', linuxCmd: 'DISPLAY=:0 firefox https://figma.com &' },
  procreate: { name: 'Excalidraw Studio', publisher: 'Excalidraw', url: 'https://excalidraw.com', linuxCmd: 'DISPLAY=:0 krita &', embeddable: true },
  obs: { name: 'OBS Studio', publisher: 'OBS Project', url: 'https://obsproject.com', linuxCmd: 'DISPLAY=:0 obs &' },
  spotify: { name: 'Spotify', publisher: 'Spotify AB', url: 'https://spotify.com', linuxCmd: 'DISPLAY=:0 firefox https://spotify.com &' },
  netflix: { name: 'Netflix', publisher: 'Netflix, Inc.', url: 'https://netflix.com', linuxCmd: 'DISPLAY=:0 firefox https://netflix.com &' },
  disney: { name: 'Disney+', publisher: 'Disney', url: 'https://disneyplus.com', linuxCmd: 'DISPLAY=:0 firefox https://disneyplus.com &' },
  twitch: { name: 'Twitch', publisher: 'Twitch Interactive', url: 'https://twitch.tv', linuxCmd: 'DISPLAY=:0 firefox https://twitch.tv &' },
  steam: { name: 'Steam', publisher: 'Valve Corporation', url: 'https://steampowered.com', linuxCmd: 'DISPLAY=:0 steam &' },
  roblox: { name: 'Roblox', publisher: 'Roblox Corporation', url: 'https://roblox.com', linuxCmd: 'DISPLAY=:0 sober &' },
  epic: { name: 'Epic Games Store', publisher: 'Epic Games, Inc.', url: 'https://epicgames.com', linuxCmd: 'DISPLAY=:0 heroic &' },
};

declare global {
  interface Window {
    skegarHardware?: {
      isNativeLinux?: boolean;
      launchApp?: (payload: { id: string; url: string; linuxCmd?: string }) => void;
    };
  }
}

function RealThirdPartyLauncher({ id }: { id: string }) {
  const cat = byId(id);
  const spec = REAL_APPS[id] || {
    name: cat?.name || id.charAt(0).toUpperCase() + id.slice(1),
    publisher: cat?.publisher || 'Official Publisher',
    url: `https://google.com{encodeURIComponent(cat?.name || id)}`,
    linuxCmd: `DISPLAY=:0 ${id.toLowerCase()} &`,
    embeddable: false,
  };

  const launchRealApp = () => {
    const session = getActiveSession();
    let finalUrl = spec.url;
    if (session?.linkedGoogle && spec.publisher.includes('Google')) {
      const sep = finalUrl.includes('?') ? '&' : '?';
      finalUrl = `${finalUrl}${sep}authuser=${encodeURIComponent(session.linkedGoogle)}`;
    }
    if (window.skegarHardware?.launchApp) {
      window.skegarHardware.launchApp({ id, url: finalUrl, linuxCmd: spec.linuxCmd });
      return;
    }
    window.open(finalUrl, '_blank', 'noopener,noreferrer');
  };

  if (spec.embeddable) {
    return (
      <div className="w-full h-full flex flex-col bg-[#0A0A0E]">
        <div className="h-9 px-3 bg-white/[0.04] border-b border-white/10 flex items-center justify-between text-xs text-white/70">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-semibold text-white">{spec.name}</span>
            <span className="text-white/40">• {spec.publisher}</span>
          </div>
          <button
            onClick={launchRealApp}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-white transition"
          >
            Open Full Tab <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
        <iframe
          src={spec.url}
          title={spec.name}
          className="flex-1 w-full h-full border-0 bg-black"
          allow="camera; microphone; fullscreen; clipboard-read; clipboard-write"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-b from-[#121218] via-[#0A0A0E] to-[#050507] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full rounded-3xl glass p-6 sm:p-8 shadow-2xl space-y-5 spring-pop">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold tracking-wide uppercase">
          <ShieldCheck className="w-3.5 h-3.5" /> Official App • Native Window
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight">{spec.name}</h2>
          <p className="text-xs text-white/55 mt-1">Published by {spec.publisher}</p>
        </div>

        <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
          {spec.name} blocks embedded web frames, so SkEGAR launches the{' '}
          <span className="text-white font-semibold">real official {spec.name} window</span> directly on your OS display.
        </p>

        <button
          onClick={launchRealApp}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#E60026] to-[#FF1E42] hover:brightness-110 active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(230,0,38,0.45)] transition"
        >
          Launch Real {spec.name} <ExternalLink className="w-4 h-4" />
        </button>

        {spec.linuxCmd && (
          <div className="pt-3 border-t border-white/10 text-left space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/50">
              <Cpu className="w-3.5 h-3.5 text-[#FF4D6A]" /> SkEGAR Linux Hardware Hook Ready
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/50 border border-white/10 font-mono text-[11px] text-white/80">
              <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{spec.linuxCmd}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function renderAppContent(id: string): React.ReactNode {
  switch (id) {
    case 'rotary':
      return <Rotary />;
    case 'shutter':
      return <Shutter />;
    case 'imagery':
      return <Imagery />;
    case 'cutline':
      return <Cutline />;
    case 'rendre':
      return <Rendre />;
    case 'stash':
      return <Stash />;
    case 'console':
      return <Console />;
    case 'depot':
      return <Depot />;
    case 'ping':
      return <Ping />;
    default:
      return <RealThirdPartyLauncher id={id} />;
  }
}

function titleFor(id: string): string {
  if (REAL_APPS[id]) return REAL_APPS[id].name;
  const cat = byId(id);
  if (cat) return cat.name;
  return id.charAt(0).toUpperCase() + id.slice(1);
}

function SkegarShell() {
  const {
    mode,
    setMode,
    booted,
    setBooted,
    locked,
    setLocked,
    settings,
    openApp,
    setOpenApp,
    windows,
    setWindows,
  } = useOS();
  const [hasSession, setHasSession] = React.useState<boolean>(() => Boolean(getActiveSession()));
  const [recentApps, setRecentApps] = useState<string[]>([]);
  const [closingApp, setClosingApp] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [originsMap, setOriginsMap] = useState<Record<string, { x: number; y: number }>>({});

  const [dragLift, setDragLift] = useState(0);
  const [dragX, setDragX] = useState(0);
  const gestureRef = useRef<{ startX: number; startY: number; moved: boolean } | null>(null);

  const handleLaunchApp = (id: AppId, origin?: { x: number; y: number }) => {
    if (origin) {
      setOriginsMap(prev => ({ ...prev, [id]: origin }));
    }
    setClosingApp(null);
    setOpenApp(id);
  };

  const dismissToHome = (appId: string) => {
    sound.click();
    setClosingApp(appId);
    setTimeout(() => {
      setOpenApp(null);
      setClosingApp(null);
    }, 310);
  };

  useEffect(() => {
    if (!openApp) return;
    setRecentApps(prev => [openApp, ...prev.filter(id => id !== openApp)]);
  }, [openApp]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked || !booted) return;
      if (
        mode === 'tablet' &&
        (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab' || e.key === 'Escape')
      ) {
        setMode('desktop');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, setMode, locked, booted]);

  useEffect(() => {
    if (mode !== 'desktop' || !openApp) return;
    const id = openApp;
    setOpenApp(null);
    setWindows(ws => {
      if (ws.some(w => w.id === id)) {
        return ws.map(w =>
          w.id === id ? { ...w, minimized: false, z: Math.max(...ws.map(x => x.z), 10) + 1 } : w
        );
      }
      const offset = (ws.length % 5) * 28;
      return [
        ...ws,
        {
          id,
          x: 80 + offset,
          y: 52 + offset,
          w: Math.min(860, window.innerWidth - 120),
          h: Math.min(580, window.innerHeight - 130),
          z: Math.max(...ws.map(x => x.z), 10) + 1,
          minimized: false,
          maximized: false,
        },
      ];
    });
  }, [openApp, mode, setOpenApp, setWindows]);

  const brightnessFilter = `brightness(${Math.max(0.35, settings.brightness / 100)})`;
  const tabletAppVisible = mode === 'tablet' && Boolean(openApp) && !switcherOpen && !closingApp;

  const liveScale = dragLift > 0 ? Math.max(0.62, 1 - dragLift / 520) : 1;
  const liveRadius = dragLift > 0 ? Math.min(44, dragLift / 3.2) : 0;

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none text-white"
      style={{ filter: brightnessFilter }}
      onClick={() => setCtxMenu(null)}
      onContextMenu={e => {
        if (mode === 'desktop' && !locked && booted) {
          e.preventDefault();
          setCtxMenu({ x: Math.min(e.clientX, window.innerWidth - 210), y: Math.min(e.clientY, window.innerHeight - 180) });
        }
      }}
    >
      <Wallpaper />
      <ApertureCam />

      {!booted && <BootScreen onDone={() => setBooted(true)} />}
      {booted && !hasSession && <WelcomeScreen onSignedIn={() => setHasSession(true)} />}
      {booted && locked && <LockScreen onUnlock={() => setLocked(false)} />}

      {booted && !locked && (
        <>
          <StatusBar onOpenSwitcher={() => setSwitcherOpen(true)} />
          <HomeScreen onLaunchApp={handleLaunchApp} dimmed={tabletAppVisible || switcherOpen} />

          {/* Tablet Fullscreen Active App */}
          {mode === 'tablet' && recentApps.map(appId => {
            const isClosing = closingApp === appId;
            const isActive = (openApp === appId && !switcherOpen) || isClosing;
            const origin = originsMap[appId] || { x: window.innerWidth / 2, y: window.innerHeight - 60 };

            return (
              <div
                key={appId}
                style={{
                  transformOrigin: `${origin.x}px ${origin.y}px`,
                  transform:
                    dragLift > 0 && openApp === appId && !isClosing
                      ? `translate3d(${dragX * 0.45}px, ${-dragLift * 0.55}px, 0) scale(${liveScale})`
                      : undefined,
                  borderRadius: dragLift > 0 && openApp === appId && !isClosing ? `${liveRadius}px` : undefined,
                  transition: dragLift > 0 ? 'none' : undefined,
                }}
                className={`fixed inset-0 z-[5000] bg-[#08080C] flex flex-col pt-8 pb-6 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
                  isClosing
                    ? 'app-close-spring pointer-events-none'
                    : isActive
                    ? 'app-launch-spring pointer-events-auto'
                    : 'hidden pointer-events-none'
                }`}
              >
                <div className="flex-1 min-h-0 overflow-y-auto">{renderAppContent(appId)}</div>

                <div
                  style={{ touchAction: 'none' }}
                  onPointerDown={e => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    gestureRef.current = { startX: e.clientX, startY: e.clientY, moved: false };
                  }}
                  onPointerMove={e => {
                    if (!gestureRef.current) return;
                    const dy = Math.max(0, gestureRef.current.startY - e.clientY);
                    const dx = e.clientX - gestureRef.current.startX;
                    if (dy > 6 || Math.abs(dx) > 6) gestureRef.current.moved = true;
                    setDragLift(dy);
                    setDragX(dx);
                  }}
                  onPointerUp={() => {
                    if (!gestureRef.current) return;
                    const lifted = dragLift;
                    const wasDragged = gestureRef.current.moved;
                    gestureRef.current = null;
                    setDragLift(0);
                    setDragX(0);

                    if (!wasDragged || lifted > 115) {
                      dismissToHome(appId);
                    } else if (lifted > 40) {
                      sound.pop();
                      setSwitcherOpen(true);
                    }
                  }}
                  className="fixed bottom-0 inset-x-0 h-9 z-[5200] flex items-center justify-center gap-3"
                >
                  <div className="w-36 h-1.5 rounded-full bg-white/75 hover:bg-white hover:scale-x-105 transition-transform shadow" />
                  {recentApps.length > 0 && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        sound.pop();
                        setSwitcherOpen(true);
                      }}
                      className="px-2.5 py-0.5 rounded-full glass text-[10px] font-semibold text-white/90 hover:bg-white/25 transition flex items-center gap-1"
                    >
                      <Layers size={10} /> {recentApps.length}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Spatial Multitasking App Switcher (Tablet Mode) */}
          {mode === 'tablet' && switcherOpen && (
            <div
              onClick={() => setSwitcherOpen(false)}
              className="fixed inset-0 z-[5500] bg-black/65 backdrop-blur-2xl flex flex-col justify-between p-6 pt-14"
            >
              <div className="flex items-center justify-between max-w-4xl w-full mx-auto">
                <span className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Layers size={18} className="text-crimson-light" /> Active Apps ({recentApps.length})
                </span>
                {recentApps.length > 0 && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      sound.clack();
                      setRecentApps([]);
                      setOpenApp(null);
                      setSwitcherOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-full glass text-xs text-white/85 hover:text-white"
                  >
                    Close All
                  </button>
                )}
              </div>

              {recentApps.length === 0 ? (
                <div className="my-auto text-center text-sm text-white/50">No background apps running</div>
              ) : (
                <div
                  onClick={e => e.stopPropagation()}
                  className="my-auto flex gap-5 overflow-x-auto scrollbar-hide py-6 px-4 max-w-5xl w-full mx-auto items-center"
                >
                  {recentApps.map((appId, idx) => (
                    <div
                      key={appId}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      onClick={() => {
                        sound.pop();
                        setOpenApp(appId);
                        setSwitcherOpen(false);
                      }}
                      className="spring-pop shrink-0 w-60 sm:w-72 h-80 rounded-3xl glass p-4 flex flex-col justify-between hover:scale-[1.03] hover:border-[#FF1E42] transition-all shadow-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <AppIconById id={appId} size={32} hideLabel />
                          <span className="text-sm font-bold text-white">{titleFor(appId)}</span>
                        </div>
                        <button
                          data-cursor="close"
                          onClick={e => {
                            e.stopPropagation();
                            sound.clack();
                            setRecentApps(prev => prev.filter(x => x !== appId));
                            if (openApp === appId) setOpenApp(null);
                          }}
                          className="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition"
                          title="Quit App"
                        >
                          <X size={13} />
                        </button>
                      </div>

                      <div className="flex-1 my-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <AppIconById id={appId} size={56} hideLabel />
                        <span className="text-xs text-white/60">Tap card to resume live session</span>
                      </div>

                      <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold text-center">
                        ● Suspended in RAM
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-center text-xs text-white/45">Tap anywhere outside cards to return</div>
            </div>
          )}

          {/* Desktop Workstation Multi-Window Layer */}
          {mode === 'desktop' && (
            <>
              {windows.map(win => (
                <WindowFrame key={win.id} win={win} title={titleFor(win.id)}>
                  {renderAppContent(win.id)}
                </WindowFrame>
              ))}
              <Taskbar />
            </>
          )}

          {/* Desktop Right-Click System Context Menu */}
          {ctxMenu && mode === 'desktop' && (
            <div
              style={{ left: ctxMenu.x, top: ctxMenu.y }}
              className="fixed z-[8500] w-52 rounded-2xl glass-dark p-1.5 shadow-2xl spring-pop text-xs"
            >
              <button
                onClick={() => { setOpenApp('stash'); setCtxMenu(null); }}
                className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-left"
              >
                <Folder size={13} className="text-sky-400" /> Open Stash Files
              </button>
              <button
                onClick={() => { setOpenApp('console'); setCtxMenu(null); }}
                className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-left"
              >
                <Terminal size={13} className="text-crimson-light" /> Open Console & CLI
              </button>
              <button
                onClick={() => { setMode('tablet'); setCtxMenu(null); }}
                className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-left"
              >
                <Smartphone size={13} className="text-emerald-400" /> Undock to Tablet Mode
              </button>
              <div className="my-1 border-t border-white/10" />
              <button
                onClick={() => { setLocked(true); setCtxMenu(null); }}
                className="w-full px-3 py-2 rounded-xl hover:bg-rose-600/80 flex items-center gap-2 text-left text-rose-200"
              >
                <Lock size={13} /> Lock SkEGAR
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <OSProvider>
      <SkegarShell />
      <SkegarCursor />
    </OSProvider>
  );
}
