import React, { useEffect } from 'react';
import { ExternalLink, Cpu, Terminal, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { OSProvider, useOS } from './os/store';
import { byId } from './os/catalog';
import { BootScreen } from './shell/BootScreen';
import { LockScreen } from './shell/LockScreen';
import { HomeScreen } from './shell/HomeScreen';
import { ApertureCam } from './shell/ApertureCam';
import { WindowFrame, Taskbar } from './shell/WindowManager';
import { StatusBar } from './shell/ControlCenter';
import { Wallpaper } from './shell/Wallpaper';
import { WelcomeScreen } from './shell/WelcomeScreen';
import { getActiveSession } from './os/firebase';

import { Rotary } from './apps/Rotary';
import { Shutter } from './apps/Shutter';
import { Imagery } from './apps/Imagery';
import { Cutline } from './apps/Cutline';
import { Rendre } from './apps/Rendre';
import { Stash } from './apps/Stash';
import { Console } from './apps/Console';
import { Depot } from './apps/Depot';
import { Ping } from './apps/Ping';

// Official real-world endpoints & Linux native commands for third-party apps
const REAL_APPS: Record<
  string,
  { name: string; publisher: string; url: string; linuxCmd?: string; embeddable?: boolean }
> = {
  youtube: { name: 'YouTube', publisher: 'Google LLC', url: 'https://youtube.com', linuxCmd: 'google-chrome --app=https://youtube.com' },
  chrome: { name: 'Google Chrome', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome' },
  drive: { name: 'Google Drive', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome --app=https://google.com' },
  gmail: { name: 'Gmail', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome --app=https://google.com' },
  docs: { name: 'Google Docs', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome --app=https://google.com' },
  maps: { name: 'Google Maps', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome --app=https://google.com' },
  earth: { name: 'Google Earth', publisher: 'Google LLC', url: 'https://google.com', linuxCmd: 'google-chrome --app=https://google.com' },
  word: { name: 'Microsoft Word', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'google-chrome --app=https://office.com' },
  excel: { name: 'Microsoft Excel', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'google-chrome --app=https://office.com' },
  powerpoint: { name: 'Microsoft PowerPoint', publisher: 'Microsoft Corporation', url: 'https://office.com', linuxCmd: 'google-chrome --app=https://office.com' },
  onenote: { name: 'OneNote', publisher: 'Microsoft Corporation', url: 'https://onenote.com', linuxCmd: 'google-chrome --app=https://onenote.com' },
  teams: { name: 'Microsoft Teams', publisher: 'Microsoft Corporation', url: 'https://microsoft.com', linuxCmd: 'teams-for-linux' },
  outlook: { name: 'Outlook', publisher: 'Microsoft Corporation', url: 'https://live.com', linuxCmd: 'google-chrome --app=https://live.com' },
  onedrive: { name: 'OneDrive', publisher: 'Microsoft Corporation', url: 'https://live.com', linuxCmd: 'google-chrome --app=https://live.com' },
  instagram: { name: 'Instagram', publisher: 'Meta Platforms, Inc.', url: 'https://instagram.com', linuxCmd: 'google-chrome --app=https://instagram.com' },
  whatsapp: { name: 'WhatsApp', publisher: 'Meta Platforms, Inc.', url: 'https://whatsapp.com', linuxCmd: 'google-chrome --app=https://whatsapp.com' },
  threads: { name: 'Threads', publisher: 'Meta Platforms, Inc.', url: 'https://threads.net', linuxCmd: 'google-chrome --app=https://threads.net' },
  messenger: { name: 'Messenger', publisher: 'Meta Platforms, Inc.', url: 'https://messenger.com', linuxCmd: 'google-chrome --app=https://messenger.com' },
  x: { name: 'X', publisher: 'X Corp.', url: 'https://x.com', linuxCmd: 'google-chrome --app=https://x.com' },
  discord: { name: 'Discord', publisher: 'Discord Inc.', url: 'https://discord.com', linuxCmd: 'discord' },
  reddit: { name: 'Reddit', publisher: 'Reddit, Inc.', url: 'https://reddit.com', linuxCmd: 'google-chrome --app=https://reddit.com' },
  tiktok: { name: 'TikTok', publisher: 'ByteDance', url: 'https://tiktok.com', linuxCmd: 'google-chrome --app=https://tiktok.com' },
  snapchat: { name: 'Snapchat', publisher: 'Snap Inc.', url: 'https://snapchat.com', linuxCmd: 'google-chrome --app=https://snapchat.com' },
  telegram: { name: 'Telegram', publisher: 'Telegram FZ-LLC', url: 'https://telegram.org', linuxCmd: 'telegram-desktop' },
  blender: { name: 'Blender', publisher: 'Blender Foundation', url: 'https://blender.org', linuxCmd: 'blender' },
  unreal: { name: 'Unreal Engine 5', publisher: 'Epic Games, Inc.', url: 'https://unrealengine.com', linuxCmd: 'UnrealEditor' },
  photoshop: { name: 'Photoshop / Photopea Live', publisher: 'Adobe / Photopea', url: 'https://photopea.com', linuxCmd: 'photopea', embeddable: true },
  premiere: { name: 'Adobe Premiere Pro', publisher: 'Adobe Inc.', url: 'https://adobe.com', linuxCmd: 'kdenlive' },
  figma: { name: 'Figma', publisher: 'Figma, Inc.', url: 'https://figma.com', linuxCmd: 'figma-linux' },
  procreate: { name: 'Excalidraw Studio', publisher: 'Excalidraw', url: 'https://excalidraw.com', linuxCmd: 'krita', embeddable: true },
  obs: { name: 'OBS Studio', publisher: 'OBS Project', url: 'https://obsproject.com', linuxCmd: 'obs' },
  spotify: { name: 'Spotify', publisher: 'Spotify AB', url: 'https://spotify.com', linuxCmd: 'spotify' },
  netflix: { name: 'Netflix', publisher: 'Netflix, Inc.', url: 'https://netflix.com', linuxCmd: 'google-chrome --app=https://netflix.com' },
  disney: { name: 'Disney+', publisher: 'Disney', url: 'https://disneyplus.com', linuxCmd: 'google-chrome --app=https://disneyplus.com' },
  twitch: { name: 'Twitch', publisher: 'Twitch Interactive', url: 'https://twitch.tv', linuxCmd: 'google-chrome --app=https://twitch.tv' },
  steam: { name: 'Steam', publisher: 'Valve Corporation', url: 'https://steampowered.com', linuxCmd: 'steam' },
  roblox: { name: 'Roblox', publisher: 'Roblox Corporation', url: 'https://roblox.com', linuxCmd: 'sober' },
  epic: { name: 'Epic Games Store', publisher: 'Epic Games, Inc.', url: 'https://epicgames.com', linuxCmd: 'heroic' },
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
    publisher: cat?.pub || 'Official Publisher',
    url: `https://google.com{encodeURIComponent(cat?.name || id)}`,
    linuxCmd: id.toLowerCase(),
    embeddable: false,
  };

  const isNativeHardware = Boolean(window.skegarHardware?.isNativeLinux);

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


  // If the real web app allows live framing (e.g., Photopea, Excalidraw), render the real live app directly inside SkEGAR
  if (spec.embeddable || isNativeHardware) {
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

  // Otherwise, present the clean Official App Bridge (no fake mockups!) + Linux hardware execution hook
  return (
    <div className="w-full h-full bg-gradient-to-b from-[#121218] via-[#0A0A0E] to-[#050507] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full rounded-3xl bg-white/[0.06] backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold tracking-wide uppercase">
          <ShieldCheck className="w-3.5 h-3.5" /> Official App • Zero Mockups
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight">{spec.name}</h2>
          <p className="text-xs text-white/55 mt-1">Published by {spec.publisher}</p>
        </div>

        <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
          Safari and Edge block third-party sites from embedding inside a browser frame, so SkEGAR launches the{' '}
          <span className="text-white font-semibold">real official {spec.name} app</span> directly without fake clones.
        </p>

        <button
          onClick={launchRealApp}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#E60026] to-[#FF1E42] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(230,0,38,0.45)] transition"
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

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none text-white"
      style={{ filter: brightnessFilter }}
    >
      <Wallpaper />
      <ApertureCam />

      {!booted && <BootScreen onDone={() => setBooted(true)} />}
      {booted && !hasSession && <WelcomeScreen onSignedIn={() => setHasSession(true)} />}

      {booted && locked && <LockScreen onUnlock={() => setLocked(false)} />}

      {booted && !locked && (
        <>
          <StatusBar />
          <HomeScreen />

          {/* Tablet Fullscreen Active App */}
          {mode === 'tablet' && openApp && (
            <div className="fixed inset-0 z-[5000] bg-black flex flex-col pt-8 pb-6 window-in">
              <div className="flex-1 min-h-0 overflow-y-auto">{renderAppContent(openApp)}</div>
              <button
                onClick={() => setOpenApp(null)}
                aria-label="Home"
                className="fixed bottom-1.5 left-1/2 -translate-x-1/2 z-[5200] w-36 h-1.5 rounded-full bg-white/60 hover:bg-white transition-colors"
              />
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
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <OSProvider>
      <SkegarShell />
    </OSProvider>
  );
}
