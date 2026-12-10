import React, { useEffect } from 'react';
import { OSProvider, useOS } from './os/store';
import { byId } from './os/catalog';
import { BootScreen } from './shell/BootScreen';
import { LockScreen } from './shell/LockScreen';
import { HomeScreen } from './shell/HomeScreen';
import { ApertureCam } from './shell/ApertureCam';
import { WindowFrame, Taskbar } from './shell/WindowManager';
import { StatusBar } from './shell/ControlCenter';
import { Wallpaper } from './shell/Wallpaper';

import { Rotary } from './apps/Rotary';
import { Shutter } from './apps/Shutter';
import { Imagery } from './apps/Imagery';
import { Cutline } from './apps/Cutline';
import { Rendre } from './apps/Rendre';
import { Stash } from './apps/Stash';
import { Console } from './apps/Console';
import { Depot } from './apps/Depot';
import { Ping } from './apps/Ping';
import { BlenderApp, UnrealApp } from './apps/Workstations';
import {
  BrowserApp,
  ChatApp,
  DocsApp,
  FeedApp,
  FilesApp,
  GameApp,
  MailApp,
  MediaApp,
  NotesApp,
  SheetApp,
  SlidesApp,
  StreamApp,
  SynthApp,
  MapApp,
} from './apps/Workspaces';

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
    case 'blender':
      return <BlenderApp />;
    case 'unreal':
      return <UnrealApp />;
    default: {
      const cat = byId(id);
      if (!cat) return <div className="h-full flex items-center justify-center text-white/60 text-sm">App not found: {id}</div>;
      switch (cat.kind) {
        case 'blender':
          return <BlenderApp />;
        case 'unreal':
          return <UnrealApp />;
        case 'cutline':
          return <Cutline />;
        case 'docs':
          return <DocsApp />;
        case 'sheet':
          return <SheetApp />;
        case 'slides':
          return <SlidesApp />;
        case 'canvas':
          return <DocsApp />;
        case 'chat':
          return <ChatApp />;
        case 'feed':
          return <FeedApp />;
        case 'mail':
          return <MailApp />;
        case 'media':
          return <MediaApp />;
        case 'stream':
          return <StreamApp />;
        case 'notes':
          return <NotesApp />;
        case 'game':
          return <GameApp name={cat.name} />;
        case 'browser':
          return <BrowserApp />;
        case 'files':
          return <FilesApp />;
        case 'map':
          return <MapApp />;
        case 'synth':
          return <SynthApp />;
        default:
          return <BrowserApp />;
      }
    }
  }
}

function titleFor(id: string): string {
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

  // Auto-morph into Desktop Workstation mode when physical keyboard keys are pressed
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

  // When switching to Desktop mode with an open tablet app, promote it into a desktop window
  useEffect(() => {
    if (mode === 'desktop' && openApp) {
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
            w: Math.min(820, window.innerWidth - 120),
            h: Math.min(560, window.innerHeight - 130),
            z: Math.max(...ws.map(x => x.z), 10) + 1,
            minimized: false,
            maximized: false,
          },
        ];
      });
    }
  }, [mode, openApp, setOpenApp, setWindows]);

  // Intercept openApp in Desktop mode to open/focus a window instead of fullscreen takeover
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
          w: Math.min(820, window.innerWidth - 120),
          h: Math.min(560, window.innerHeight - 130),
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

      {booted && locked && <LockScreen onUnlock={() => setLocked(false)} />}

      {booted && !locked && (
        <>
          <StatusBar />
          <HomeScreen />

          {/* Tablet Fullscreen Active App */}
          {mode === 'tablet' && openApp && (
            <div className="fixed inset-0 z-[5000] bg-black flex flex-col pt-8 pb-6 window-in">
              <div className="flex-1 min-h-0 overflow-hidden">{renderAppContent(openApp)}</div>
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
