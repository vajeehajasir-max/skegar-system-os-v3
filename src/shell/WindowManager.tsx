import React, { useEffect, useRef } from 'react';
import { useOS } from '../os/store';
import { AppIconById } from './HomeScreen';
import { sound } from '../os/sound';
import type { WindowState } from '../os/types';

function snap(w: WindowState, edge: string, vw: number, vh: number): WindowState {
  const half = { w: Math.floor(vw / 2), h: Math.floor(vh / 2) };
  switch (edge) {
    case 'left': return { ...w, x: 0, y: 32, w: half.w, h: vh - 96, maximized: false };
    case 'right': return { ...w, x: half.w, y: 32, w: half.w, h: vh - 96, maximized: false };
    case 'top': return { ...w, x: 0, y: 32, w: vw, h: vh - 96, maximized: true };
    case 'tl': return { ...w, x: 0, y: 32, w: half.w, h: half.h - 48, maximized: false };
    case 'tr': return { ...w, x: half.w, y: 32, w: half.w, h: half.h - 48, maximized: false };
    case 'bl': return { ...w, x: 0, y: half.h, w: half.w, h: half.h - 64, maximized: false };
    case 'br': return { ...w, x: half.w, y: half.h, w: half.w, h: half.h - 64, maximized: false };
    default: return w;
  }
}

export function WindowFrame({ win, title, children }: { win: WindowState; title: string; children: React.ReactNode }) {
  const { windows, setWindows, settings } = useOS();
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const resize = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const edgeZone = useRef<string | null>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (drag.current) {
        setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, x: e.clientX - drag.current!.dx, y: Math.max(32, e.clientY - drag.current!.dy) } : w)));
      } else if (resize.current) {
        setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, w: Math.max(360, resize.current!.w + (e.clientX - resize.current!.x)), h: Math.max(240, resize.current!.h + (e.clientY - resize.current!.y)) } : w)));
      }
    };
    const up = () => {
      if (drag.current && settings.snapping && edgeZone.current) {
        setWindows(ws => ws.map(w => (w.id === win.id ? snap(w, edgeZone.current!, window.innerWidth, window.innerHeight) : w)));
      }
      drag.current = null; resize.current = null; edgeZone.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [win.id, setWindows, settings.snapping]);

  if (win.minimized) return null;
  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 32, width: '100%', height: 'calc(100% - 32px - 68px)', zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  const focus = () => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, z: Math.max(...ws.map(x => x.z)) + 1 } : w)));

  return (
    <div
      className="fixed glass-dark rounded-2xl overflow-hidden window-in flex flex-col shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      style={{ ...style, borderColor: 'rgba(255,255,255,.16)' }}
      onPointerDown={focus}
    >
      <div
        className="h-10 flex items-center justify-between px-3.5 bg-white/[.06] border-b border-white/10 shrink-0 select-none"
        onPointerDown={e => {
          if ((e.target as HTMLElement).closest('button')) return;
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
          edgeZone.current =
            e.clientY < 40 ? 'top'
            : e.clientX < 10 ? 'left'
            : e.clientX > window.innerWidth - 10 ? 'right'
            : null;
        }}
        onDoubleClick={() => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))}
        style={{ cursor: 'grab', touchAction: 'none' }}
      >
        <div className="flex gap-2">
          <button
            className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:brightness-125 transition"
            onClick={() => { sound.clack(); setWindows(ws => ws.filter(w => w.id !== win.id)); }}
            title="Close"
          />
          <button
            className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] hover:brightness-125 transition"
            onClick={() => { sound.click(); setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, minimized: true } : w))); }}
            title="Minimize"
          />
          <button
            className="w-3.5 h-3.5 rounded-full bg-[#28C840] hover:brightness-125 transition"
            onClick={() => { sound.pop(); setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w))); }}
            title="Maximize"
          />
        </div>
        <div className="text-xs text-white/80 font-semibold tracking-tight">{title}</div>
        <div className="w-14" />
      </div>
      <div className="flex-1 min-h-0">{children}</div>
      {!win.maximized && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
          onPointerDown={e => { resize.current = { x: e.clientX, y: e.clientY, w: win.w, h: win.h }; e.stopPropagation(); }}
        />
      )}
    </div>
  );
}

const PINNED_DOCK = ['rotary', 'ping', 'shutter', 'imagery', 'cutline', 'rendre', 'stash', 'depot', 'console'];

export function Taskbar() {
  const { windows, setWindows, setOpenApp } = useOS();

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

  return (
    <div className="fixed bottom-3 inset-x-0 z-[5500] flex justify-center pointer-events-none">
      <div className="pointer-events-auto rounded-[26px] bg-white/[0.11] backdrop-blur-2xl border border-white/20 shadow-[0_18px_45px_rgba(0,0,0,0.75)] px-3.5 py-2 flex items-center gap-2.5 sm:gap-3">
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
  );
}
