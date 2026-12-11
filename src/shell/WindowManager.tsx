import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Command, Search, Sparkles } from 'lucide-react';
import { useOS } from '../os/store';
import { CATALOG } from '../os/catalog';
import { AppIconById } from './HomeScreen';
import { sound } from '../os/sound';
import type { WindowState } from '../os/types';

function snap(w: WindowState, edge: string, vw: number, vh: number): WindowState {
  const half = { w: Math.floor(vw / 2), h: Math.floor(vh / 2) };
  switch (edge) {
    case 'left': return { ...w, x: 0, y: 32, w: half.w, h: vh - 104, maximized: false };
    case 'right': return { ...w, x: half.w, y: 32, w: half.w, h: vh - 104, maximized: false };
    case 'top': return { ...w, x: 0, y: 32, w: vw, h: vh - 104, maximized: true };
    case 'tl': return { ...w, x: 0, y: 32, w: half.w, h: half.h - 52, maximized: false };
    case 'tr': return { ...w, x: half.w, y: 32, w: half.w, h: half.h - 52, maximized: false };
    case 'bl': return { ...w, x: 0, y: half.h, w: half.w, h: half.h - 68, maximized: false };
    case 'br': return { ...w, x: half.w, y: half.h, w: half.w, h: half.h - 68, maximized: false };
    default: return w;
  }
}

export function WindowFrame({ win, title, children }: { win: WindowState; title: string; children: React.ReactNode }) {
  const { windows, setWindows, settings } = useOS();
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const resize = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const edgeZone = useRef<string | null>(null);
  const [snapPreview, setSnapPreview] = useState<string | null>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (drag.current) {
        const nextX = e.clientX - drag.current.dx;
        const nextY = Math.max(32, e.clientY - drag.current.dy);
        const zone =
          e.clientY < 42 ? 'top'
          : e.clientX < 14 ? 'left'
          : e.clientX > window.innerWidth - 14 ? 'right'
          : null;
        edgeZone.current = zone;
        setSnapPreview(zone);
        setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, x: nextX, y: nextY } : w)));
      } else if (resize.current) {
        setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, w: Math.max(400, resize.current!.w + (e.clientX - resize.current!.x)), h: Math.max(260, resize.current!.h + (e.clientY - resize.current!.y)) } : w)));
      }
    };
    const up = () => {
      if (drag.current && settings.snapping && edgeZone.current) {
        sound.pop();
        setWindows(ws => ws.map(w => (w.id === win.id ? snap(w, edgeZone.current!, window.innerWidth, window.innerHeight) : w)));
      }
      drag.current = null;
      resize.current = null;
      edgeZone.current = null;
      setSnapPreview(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [win.id, setWindows, settings.snapping]);

  const maxZ = Math.max(...windows.map(x => x.z), 10);
  const isFocused = !win.minimized && win.z === maxZ;

  const style: React.CSSProperties = win.minimized
    ? {
        left: '50%',
        top: '94%',
        width: 120,
        height: 40,
        opacity: 0,
        transform: 'translate(-50%, 0) scale(0.25)',
        pointerEvents: 'none',
        zIndex: win.z,
      }
    : win.maximized
    ? {
        left: 0,
        top: 32,
        width: '100%',
        height: 'calc(100% - 32px - 74px)',
        opacity: 1,
        transform: 'scale(1)',
        zIndex: win.z,
      }
    : {
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        opacity: 1,
        transform: 'scale(1)',
        zIndex: win.z,
      };

  const focus = () => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, z: Math.max(...ws.map(x => x.z), 10) + 1 } : w)));

  return (
    <>
      {/* Live Edge Snap Glass Preview */}
      {snapPreview && settings.snapping && (
        <div
          style={{
            left: snapPreview === 'right' ? '50%' : 8,
            top: 40,
            width: snapPreview === 'top' ? 'calc(100% - 16px)' : 'calc(50% - 12px)',
            height: 'calc(100% - 118px)',
            zIndex: win.z - 1,
          }}
          className="fixed rounded-2xl bg-[#FF1E42]/15 border-2 border-[#FF1E42]/60 backdrop-blur-md pointer-events-none transition-all duration-150"
        />
      )}

      <div
        className={`fixed glass-dark rounded-2xl overflow-hidden window-in flex flex-col transition-[opacity,transform] duration-300 ${
          isFocused
            ? 'shadow-[0_28px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/25'
            : 'shadow-[0_14px_36px_rgba(0,0,0,0.55)] opacity-95'
        }`}
        style={{
          ...style,
          transitionTimingFunction: 'cubic-bezier(0.22, 1.3, 0.36, 1)',
        }}
        onPointerDown={focus}
      >
        <div
          className="h-10 flex items-center justify-between px-3.5 bg-white/[.06] border-b border-white/10 shrink-0 select-none"
          onPointerDown={e => {
            if ((e.target as HTMLElement).closest('button')) return;
            drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
          }}
          onDoubleClick={() => {
            sound.pop();
            setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)));
          }}
          style={{ cursor: 'grab', touchAction: 'none' }}
        >
          <div className="flex gap-2">
            <button
              className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:brightness-125 transition"
              onClick={() => { sound.clack(); setWindows(ws => ws.filter(w => w.id !== win.id)); }}
              title="Close Window"
            />
            <button
              className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] hover:brightness-125 transition"
              onClick={() => { sound.click(); setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, minimized: true } : w))); }}
              title="Minimize to Dock"
            />
            <button
              className="w-3.5 h-3.5 rounded-full bg-[#28C840] hover:brightness-125 transition"
              onClick={() => { sound.pop(); setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w))); }}
              title="Maximize Window"
            />
          </div>
          <div className="text-xs text-white/85 font-semibold tracking-tight">{title}</div>
          <div className="w-14" />
        </div>
        <div className="flex-1 min-h-0">{children}</div>
        {!win.maximized && !win.minimized && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
            onPointerDown={e => { resize.current = { x: e.clientX, y: e.clientY, w: win.w, h: win.h }; e.stopPropagation(); }}
          />
        )}
      </div>
    </>
  );
}

const PINNED_DOCK = ['rotary', 'ping', 'shutter', 'imagery', 'cutline', 'rendre', 'stash', 'depot', 'console'];

const APP_TITLES: Record<string, string> = {
  rotary: 'Rotary',
  ping: 'Ping',
  shutter: 'Shutter',
  imagery: 'Imagery',
  cutline: 'Cutline',
  rendre: 'Rendre 3D',
  stash: 'Stash',
  depot: 'Depot',
  console: 'Console',
};

export function Taskbar() {
  const { windows, setWindows, setOpenApp, setMode, files, openFileInApp } = useOS();
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotQuery, setSpotQuery] = useState('');

  // Keyboard shortcuts for Lenovo IdeaPad: Ctrl+K or Alt+Space opens Spotlight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key.toLowerCase() === 'k') || (e.altKey && e.code === 'Space')) {
        e.preventDefault();
        sound.pop();
        setSpotlightOpen(o => !o);
        setSpotQuery('');
      } else if (e.key === 'Escape' && spotlightOpen) {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spotlightOpen]);

  const activeWin = useMemo(() => {
    const visible = windows.filter(w => !w.minimized);
    if (visible.length === 0) return null;
    return visible.reduce((top, cur) => (cur.z > top.z ? cur : top), visible[0]);
  }, [windows]);

  const activeTitle = activeWin
    ? APP_TITLES[activeWin.id] || CATALOG.find(c => c.id === activeWin.id)?.name || activeWin.id
    : 'Finder · Desktop';

  const dockIds = Array.from(new Set([...PINNED_DOCK, ...windows.map(w => w.id)]));

  const handleDockClick = (id: string) => {
    const existing = windows.find(w => w.id === id);
    if (!existing) {
      sound.pop();
      setOpenApp(id);
      return;
    }
    const maxZ = Math.max(...windows.map(w => w.z), 10);
    if (!existing.minimized && existing.z === maxZ) {
      sound.click();
      setWindows(ws => ws.map(w => (w.id === id ? { ...w, minimized: true } : w)));
    } else {
      sound.pop();
      setWindows(ws => ws.map(w => (w.id === id ? { ...w, minimized: false, z: maxZ + 1 } : w)));
    }
  };

  const tileActive = (edge: 'left' | 'right' | 'top') => {
    if (!activeWin) return;
    sound.pop();
    setWindows(ws =>
      ws.map(w => (w.id === activeWin.id ? snap(w, edge, window.innerWidth, window.innerHeight) : w)),
    );
  };

  const allApps = useMemo(() => {
    const builtIn = Object.entries(APP_TITLES).map(([id, name]) => ({ id, name, sub: 'SkEGAR System App' }));
    const catApps = CATALOG.map(c => ({ id: c.id, name: c.name, sub: c.publisher }));
    return [...builtIn, ...catApps];
  }, []);

  const matchedApps = useMemo(() => {
    const q = spotQuery.trim().toLowerCase();
    if (!q) return allApps.slice(0, 6);
    return allApps.filter(a => a.name.toLowerCase().includes(q)).slice(0, 6);
  }, [spotQuery, allApps]);

  const matchedFiles = useMemo(() => {
    const q = spotQuery.trim().toLowerCase();
    if (!q) return [];
    return files.filter(f => f.folder !== 'trash' && f.name.toLowerCase().includes(q)).slice(0, 4);
  }, [spotQuery, files]);

  return (
    <>
      {/* macOS/Workstation Active App Menu Strip (Top-Left below StatusBar) */}
      <div className="fixed top-8 left-4 z-[5400] hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-xl border border-white/10 text-[11px] text-white/80">
        <span className="font-bold text-white flex items-center gap-1">
          <Sparkles size={11} className="text-[#FF1E42]" /> {activeTitle}
        </span>
        {activeWin && (
          <>
            <span className="text-white/25 mx-1">|</span>
            <button onClick={() => tileActive('left')} className="px-1.5 py-0.5 rounded hover:bg-white/15">
              Tile Left
            </button>
            <button onClick={() => tileActive('right')} className="px-1.5 py-0.5 rounded hover:bg-white/15">
              Tile Right
            </button>
            <button onClick={() => tileActive('top')} className="px-1.5 py-0.5 rounded hover:bg-white/15">
              Fill
            </button>
          </>
        )}
        {windows.some(w => !w.minimized) && (
          <>
            <span className="text-white/25 mx-1">|</span>
            <button
              onClick={() => {
                sound.click();
                setWindows(ws => ws.map(w => ({ ...w, minimized: true })));
              }}
              className="px-1.5 py-0.5 rounded hover:bg-white/15 text-white/60 hover:text-white"
            >
              Show Desktop
            </button>
          </>
        )}
      </div>

      {/* Floating Glass Workstation Dock */}
      <div className="fixed bottom-3 inset-x-0 z-[5500] flex justify-center pointer-events-none">
        <div className="pointer-events-auto rounded-[26px] bg-white/[0.11] backdrop-blur-2xl border border-white/20 shadow-[0_18px_45px_rgba(0,0,0,0.75)] px-3.5 py-2 flex items-center gap-2.5 sm:gap-3">
          {/* Spotlight Launcher Trigger */}
          <button
            onClick={() => {
              sound.pop();
              setSpotlightOpen(true);
              setSpotQuery('');
            }}
            title="Spotlight Search (Ctrl + K)"
            className="w-11 h-11 rounded-[24%] bg-gradient-to-br from-[#FF1E42] to-[#7A0012] border border-white/25 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform mb-1.5"
          >
            <Command size={18} className="text-white" />
          </button>

          <div className="w-px h-8 bg-white/15 mb-1.5" />

          {dockIds.map(id => {
            const win = windows.find(w => w.id === id);
            return (
              <div key={id} className="flex flex-col items-center">
                <AppIconById
                  id={id}
                  size={44}
                  hideLabel
                  onClick={() => handleDockClick(id)}
                />
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-1 transition-all ${
                    win
                      ? win.minimized
                        ? 'bg-white/40'
                        : 'bg-[#FF1E42] scale-110'
                      : 'bg-transparent'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Keyboard Spotlight Command Launcher (Ctrl+K / Alt+Space) */}
      {spotlightOpen && (
        <div
          onClick={() => setSpotlightOpen(false)}
          className="fixed inset-0 z-[8800] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[16vh] p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#14151D]/95 backdrop-blur-2xl border border-white/20 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden sheet-spring"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search size={18} className="text-[#FF4D6A]" />
              <input
                autoFocus
                value={spotQuery}
                onChange={e => setSpotQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && matchedApps[0]) {
                    sound.pop();
                    setOpenApp(matchedApps[0].id);
                    setSpotlightOpen(false);
                  }
                }}
                placeholder="Spotlight Search — apps, Stash files, or type 'tablet'..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
              />
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white/50">ESC</span>
            </div>

            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {spotQuery.trim().toLowerCase() === 'tablet' && (
                <button
                  onClick={() => { setMode('tablet'); setSpotlightOpen(false); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-crimson/25 hover:bg-crimson/40 text-left text-xs font-semibold text-white"
                >
                  Morph Hardware to Tablet Mode
                </button>
              )}

              {matchedApps.map(app => (
                <button
                  key={app.id}
                  onClick={() => {
                    sound.pop();
                    setOpenApp(app.id);
                    setSpotlightOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center justify-between text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <AppIconById id={app.id} size={32} hideLabel />
                    <div>
                      <div className="text-xs font-semibold text-white">{app.name}</div>
                      <div className="text-[10px] text-white/45">{app.sub}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-white/40">Open ↵</span>
                </button>
              ))}

              {matchedFiles.map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    sound.pop();
                    openFileInApp(f);
                    setSpotlightOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center justify-between text-left transition"
                >
                  <div>
                    <div className="text-xs font-semibold text-sky-300">{f.name}</div>
                    <div className="text-[10px] text-white/45 uppercase">Stash {f.kind} · {f.size}</div>
                  </div>
                  <span className="text-[10px] text-white/40">Open in Studio</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
