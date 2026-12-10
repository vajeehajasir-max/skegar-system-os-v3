import React, { useEffect, useRef } from 'react';
import { Maximize2, Minus, X } from 'lucide-react';
import { useOS } from '../os/store';
import type { WindowState } from '../os/types';

function snap(w: WindowState, edge: string, vw: number, vh: number): WindowState {
  const half = { w: Math.floor(vw / 2), h: Math.floor(vh / 2) };
  switch (edge) {
    case 'left': return { ...w, x: 0, y: 0, w: half.w, h: vh, maximized: false };
    case 'right': return { ...w, x: half.w, y: 0, w: half.w, h: vh, maximized: false };
    case 'top': return { ...w, x: 0, y: 0, w: vw, h: vh, maximized: true };
    case 'tl': return { ...w, x: 0, y: 0, w: half.w, h: half.h, maximized: false };
    case 'tr': return { ...w, x: half.w, y: 0, w: half.w, h: half.h, maximized: false };
    case 'bl': return { ...w, x: 0, y: half.h, w: half.w, h: half.h, maximized: false };
    case 'br': return { ...w, x: half.w, y: half.h, w: half.w, h: half.h, maximized: false };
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
        setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, x: e.clientX - drag.current!.dx, y: Math.max(0, e.clientY - drag.current!.dy) } : w)));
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
    ? { left: 0, top: 24, width: '100%', height: 'calc(100% - 24px - 56px)', zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  const focus = () => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, z: Math.max(...ws.map(x => x.z)) + 1 } : w)));

  return (
    <div
      className="fixed glass-dark rounded-2xl overflow-hidden window-in flex flex-col shadow-2xl"
      style={{ ...style, borderColor: 'rgba(255,255,255,.14)' }}
      onPointerDown={focus}
    >
      <div
        className="h-10 flex items-center justify-between px-3 bg-white/[.06] border-b border-white/10 shrink-0 select-none"
        onPointerDown={e => {
          if ((e.target as HTMLElement).closest('button')) return;
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
          edgeZone.current =
            e.clientY < 8 ? 'top'
            : e.clientX < 8 ? 'left'
            : e.clientX > window.innerWidth - 8 ? 'right'
            : e.clientY < 8 && e.clientX < 80 ? 'tl'
            : e.clientY < 8 && e.clientX > window.innerWidth - 80 ? 'tr'
            : e.clientY > window.innerHeight - 8 && e.clientX < 80 ? 'bl'
            : e.clientY > window.innerHeight - 8 && e.clientX > window.innerWidth - 80 ? 'br'
            : null;
        }}
        onDoubleClick={() => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))}
        style={{ cursor: 'grab', touchAction: 'none' }}
      >
        <div className="flex gap-2">
          <button className="w-3 h-3 rounded-full bg-[#FF5F57] hover:brightness-125" onClick={() => setWindows(ws => ws.filter(w => w.id !== win.id))} title="Close" />
          <button className="w-3 h-3 rounded-full bg-[#FEBC2E] hover:brightness-125" onClick={() => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, minimized: true } : w)))} title="Minimize" />
          <button className="w-3 h-3 rounded-full bg-[#28C840] hover:brightness-125" onClick={() => setWindows(ws => ws.map(w => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))} title="Maximize" />
        </div>
        <div className="text-xs text-white/70 font-medium">{title}</div>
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

export function Taskbar() {
  const { windows, setWindows, setOpenApp } = useOS();
  if (windows.length === 0) return null;
  return (
    <div className="fixed bottom-0 inset-x-0 h-14 z-[5500] glass-dark flex items-center justify-center gap-2 px-4">
      {windows.map(w => (
        <button
          key={w.id}
          onClick={() => setWindows(ws => ws.map(x => (x.id === w.id ? { ...x, minimized: !x.minimized, z: Math.max(...ws.map(y => y.z)) + 1 } : x)))}
          className={`px-3 h-9 rounded-lg text-xs flex items-center gap-2 transition-colors ${w.minimized ? 'bg-white/5 text-white/50' : 'bg-white/15 text-white'}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${w.minimized ? 'bg-white/30' : 'bg-crimson-light'}`} />
          {titleOf(w.id)}
        </button>
      ))}
    </div>
  );
}

function titleOf(id: string) { return id.charAt(0).toUpperCase() + id.slice(1); }
