import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  Box,
  Cpu,
  Wifi,
  Clock,
  Layers,
  Sliders,
  Compass,
  Play,
  Music,
  FileText,
  Globe,
  Terminal,
  Gamepad2,
  MessageSquare,
  Mail,
  Folder,
  Video,
  X,
} from 'lucide-react';
import { useOS } from '../os/store';
import { byId } from '../os/catalog';
import { sound } from '../os/sound';
import type { AppId } from '../os/types';

function SkegarVectorIcon({ id, fallback }: { id: string; fallback?: { glyph: string; bg: string; fg?: string } }) {
  switch (id) {
    case 'rotary':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#FF1E42] via-[#C8001E] to-[#3B0008] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
            <circle cx="24" cy="24" r="18" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.4" />
            <circle cx="24" cy="24" r="7" fill="rgba(10,10,14,0.7)" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
            {[0, 36, 72, 108, 144, 180, 216, 252, 288].map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={idx}
                  cx={24 + Math.cos(rad) * 12.5}
                  cy={24 + Math.sin(rad) * 12.5}
                  r="2.1"
                  fill="#FFFFFF"
                />
              );
            })}
          </svg>
        </div>
      );

    case 'ping':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#FF3B5C] via-[#D90429] to-[#2B050D] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.4),transparent_55%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <path
              d="M10 22c0-7.2 6.3-13 14-13s14 5.8 14 13-6.3 13-14 13c-2.3 0-4.5-.5-6.4-1.4L10 37l2.2-6.5C10.8 28.2 10 25.2 10 22z"
              fill="rgba(255,255,255,0.95)"
            />
            <circle cx="19" cy="22" r="2" fill="#D90429" />
            <circle cx="24" cy="22" r="2" fill="#D90429" />
            <circle cx="29" cy="22" r="2" fill="#D90429" />
          </svg>
        </div>
      );

    case 'shutter':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#2B2D38] via-[#14151C] to-[#07070A] border border-white/25 p-2.5 flex items-center justify-center relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.28),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <circle cx="24" cy="24" r="17" fill="#090A0E" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
            <circle cx="24" cy="24" r="11" fill="#172554" stroke="#FF1E42" strokeWidth="1.8" />
            <circle cx="24" cy="24" r="5" fill="#020617" />
            <circle cx="20.5" cy="20.5" r="2.8" fill="rgba(255,255,255,0.8)" />
          </svg>
        </div>
      );

    case 'imagery':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect x="8" y="10" width="32" height="28" rx="6" fill="#0F172A" />
            <circle cx="17.5" cy="18.5" r="3.2" fill="#FF2A54" />
            <path d="M11 34l9-10 6 6.5 4.5-4.5L37 34H11z" fill="#38BDF8" />
          </svg>
        </div>
      );

    case 'cutline':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#1E1B4B] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect x="8" y="12" width="32" height="24" rx="5" fill="rgba(10,10,20,0.55)" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
            <line x1="24" y1="7" x2="24" y2="41" stroke="#FF2A54" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="19,19 30,24 19,29" fill="#FFFFFF" />
          </svg>
        </div>
      );

    case 'rendre':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#18181B] via-[#27272A] to-[#09090B] border border-[#FF1E42]/60 p-2.5 flex items-center justify-center relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,30,66,0.42),transparent_65%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <polygon
              points="24,7 39,15.5 39,32.5 24,41 9,32.5 9,15.5"
              fill="rgba(255,30,66,0.22)"
              stroke="#FF2A54"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polyline points="9,15.5 24,24 39,15.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
            <line x1="24" y1="24" x2="24" y2="41" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'stash':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#0EA5E9] via-[#0284C7] to-[#0C4A6E] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.4),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <path d="M8 16a4 4 0 014-4h8l4 4h12a4 4 0 014 4v14a4 4 0 01-4 4H12a4 4 0 01-4-4V16z" fill="rgba(255,255,255,0.95)" />
            <rect x="14" y="23" width="20" height="3" rx="1.5" fill="#0284C7" />
            <rect x="14" y="29" width="13" height="3" rx="1.5" fill="#0284C7" opacity="0.65" />
          </svg>
        </div>
      );

    case 'depot':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#E60026] via-[#990019] to-[#1A0005] border border-white/25 p-2.5 flex items-center justify-center relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.38),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <rect x="11" y="16" width="26" height="23" rx="5" fill="rgba(255,255,255,0.95)" />
            <path d="M18 16v-3a6 6 0 0112 0v3" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M24 22v11M18.5 27.5h11" stroke="#E60026" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'console':
      return (
        <div className="w-full h-full rounded-[23.5%] bg-gradient-to-br from-[#52525B] via-[#27272A] to-[#09090B] border border-white/25 p-2.5 flex items-center justify-center relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.3),transparent_60%)]" />
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth="2.4" strokeDasharray="5 3" />
            <circle cx="24" cy="24" r="6" fill="#FF1E42" stroke="#FFFFFF" strokeWidth="1.8" />
          </svg>
        </div>
      );

    default: {
      const cat = byId(id);
      const kind = cat?.kind || 'browser';
      const IconMap: Record<string, React.ElementType> = {
        blender: Box,
        unreal: Cpu,
        cutline: Video,
        docs: FileText,
        sheet: Layers,
        slides: Sliders,
        canvas: Sparkles,
        chat: MessageSquare,
        feed: Globe,
        mail: Mail,
        media: Music,
        stream: Play,
        notes: FileText,
        game: Gamepad2,
        browser: Compass,
        files: Folder,
        map: Compass,
        synth: Terminal,
      };
      const IconComp = IconMap[kind] || Globe;
      return (
        <div
          className="w-full h-full rounded-[23.5%] p-2.5 flex items-center justify-center relative overflow-hidden border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
          style={{
            background: fallback?.bg || 'linear-gradient(135deg, #E60026, #0B0B10 92%)',
            color: fallback?.fg || '#FFFFFF',
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.34),transparent_60%)]" />
          <IconComp className="w-6 h-6 drop-shadow relative z-10" strokeWidth={2.1} />
        </div>
      );
    }
  }
}

const NAMES: Record<string, string> = {
  rotary: 'Rotary',
  shutter: 'Shutter',
  imagery: 'Imagery',
  cutline: 'Cutline',
  rendre: 'Rendre',
  stash: 'Stash',
  console: 'Console',
  depot: 'Depot',
  ping: 'Ping',
  blender: 'Blender',
  unreal: 'Unreal Engine 5',
};

export function AppIconById({
  id,
  size = 62,
  onClick,
  wiggle,
  onRemove,
  badge,
  hideLabel,
}: {
  id: AppId;
  size?: number;
  onClick?: (origin?: { x: number; y: number }) => void;
  wiggle?: boolean;
  springPop?: boolean;
  onRemove?: () => void;
  badge?: number;
  hideLabel?: boolean;
}) {
  const { installed } = useOS();
  const meta = useMemo(() => {
    if (NAMES[id]) return { name: NAMES[id] };
    const c = byId(id);
    if (c) return { name: c.name, glyph: c.glyph, bg: c.bg, fg: c.fg };
    const inst = installed.find(a => a.id === id);
    return inst ? { name: inst.name, glyph: inst.glyph, bg: inst.bg, fg: inst.fg } : { name: id };
  }, [id, installed]);

  return (
    <div className="relative flex flex-col items-center gap-1.5 select-none group">
      {wiggle && onRemove && (
        <button
          onClick={e => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -top-1.5 -left-1.5 z-20 w-5 h-5 rounded-full bg-white/95 text-black flex items-center justify-center shadow-md hover:scale-110 transition"
        >
          <X size={11} strokeWidth={3} />
        </button>
      )}
      {!!badge && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 z-20 min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#FF1E42] text-white text-[11px] font-bold flex items-center justify-center shadow-[0_4px_12px_rgba(255,30,66,0.65)] border border-white/30">
          {badge}
        </span>
      )}
      <button
        onClick={e => {
          const rect = e.currentTarget.getBoundingClientRect();
          onClick?.({
            x: Math.round(rect.left + rect.width / 2),
            y: Math.round(rect.top + rect.height / 2),
          });
        }}
        style={{
          width: size,
          height: size,
          transitionTimingFunction: 'cubic-bezier(0.22, 1.35, 0.36, 1)',
        }}
        className={`rounded-[23.5%] shadow-[0_14px_30px_rgba(0,0,0,0.48)] transition-transform duration-200 group-hover:scale-105 active:scale-[0.86] focus:outline-none ${
          wiggle ? 'wiggle' : ''
        }`}
      >
        <SkegarVectorIcon id={id} fallback={meta as { glyph: string; bg: string; fg?: string }} />
      </button>
      {!hideLabel && (
        <span className="text-[11px] sm:text-xs font-medium text-white/95 tracking-tight truncate max-w-[78px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]">
          {meta.name}
        </span>
      )}
    </div>
  );
}

export function HomeScreen({
  onLaunchApp,
  dimmed,
}: {
  onLaunchApp?: (id: AppId, origin?: { x: number; y: number }) => void;
  dimmed?: boolean;
}) {
  const {
    installed, setOpenApp, wiggle, setWiggle, uninstall, mode,
    setMode, settings, conversations, files, openFileInApp,
  } = useOS();

  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [query, setQuery] = useState('');
  const pullRef = useRef<{ startY: number } | null>(null);

  const launch = (id: AppId, origin?: { x: number; y: number }) => {
    if (wiggle) return;
    sound.pop();
    setSpotlightOpen(false);
    setQuery('');
    if (onLaunchApp) onLaunchApp(id, origin);
    else setOpenApp(id);
  };

  const grid = settings.grid === '4x5' ? 'grid-cols-4' : 'grid-cols-5 sm:grid-cols-6';
  const home: AppId[] = ['rotary', 'ping', 'shutter', 'imagery', 'cutline', 'rendre', 'stash', 'console'];
  const dock: AppId[] = ['rotary', 'ping', 'shutter', 'rendre', 'depot', 'console'];
  const unread = conversations.reduce((a, c) => a + c.unread, 0);

  const list: AppId[] = [...home, ...installed.map(a => a.id)];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(id => {
      const label = NAMES[id] || byId(id)?.name || installed.find(a => a.id === id)?.name || id;
      return label.toLowerCase().includes(q);
    });
  }, [list, query, installed]);

  const matchedFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return files.filter(f => f.folder !== 'trash' && f.name.toLowerCase().includes(q)).slice(0, 4);
  }, [files, query]);

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  const isDesktop = mode === 'desktop';

  // Desktop Mode: Clean widescreen canvas + Desktop File Icons + Telemetry Widget
  if (isDesktop) {
    const desktopFiles = files.filter(f => f.folder !== 'trash').slice(0, 8);
    return (
      <div className="absolute inset-0 overflow-hidden pt-16 pb-24 px-6 flex justify-between pointer-events-none">
        <div className="pointer-events-auto grid grid-flow-col grid-rows-5 gap-3 content-start">
          <button
            onClick={() => launch('stash')}
            className="w-24 p-2 rounded-2xl hover:bg-white/10 active:scale-95 flex flex-col items-center gap-1.5 text-center transition group"
          >
            <div className="w-12 h-12 rounded-2xl bg-sky-500/25 border border-sky-400/40 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Folder size={22} className="text-sky-300" />
            </div>
            <span className="text-[11px] font-medium text-white drop-shadow">On My SkEGAR</span>
          </button>

          {desktopFiles.map(f => (
            <button
              key={f.id}
              onClick={() => {
                sound.pop();
                openFileInApp(f);
              }}
              className="w-24 p-2 rounded-2xl hover:bg-white/10 active:scale-95 flex flex-col items-center gap-1.5 text-center transition group"
            >
              {f.kind === 'image' && f.dataUrl ? (
                <img src={f.dataUrl} alt={f.name} className="w-12 h-12 rounded-xl object-cover border border-white/25 shadow-lg group-hover:scale-105 transition-transform" />
              ) : (
                <div
                  className="w-12 h-12 rounded-2xl border border-white/20 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform"
                  style={{ background: `${f.color}33` }}
                >
                  <FileText size={20} style={{ color: f.color }} />
                </div>
              )}
              <span className="text-[11px] font-medium text-white/90 truncate w-full drop-shadow">{f.name}</span>
            </button>
          ))}
        </div>

        <div className="pointer-events-auto hidden md:flex flex-col items-end gap-3">
          <div className="w-64 rounded-3xl glass p-4 shadow-xl">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/55 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF1E42] animate-pulse" />
                Workstation OS
              </span>
              <span>Ctrl + K</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-display font-bold text-white">{timeStr}</span>
              <span className="text-xs text-white/65">{dateStr}</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/65">
              <span>{settings.thermal === 'unleashed' ? 'Unleashed GPU' : 'Balanced Mode'}</span>
              <button onClick={() => setMode('tablet')} className="text-[#FF4D6A] hover:underline font-medium">
                Undock Tablet
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tablet Touch Mode: Clean breathing iPadOS canvas + 1:1 Swipe-Down Spotlight
  return (
    <div
      style={{
        transform: dimmed ? 'scale(0.92)' : `translateY(${Math.min(28, pullY * 0.22)}px)`,
        filter: dimmed ? 'blur(16px) brightness(0.65)' : 'none',
        opacity: dimmed ? 0.55 : 1,
        transition: pullY > 0 ? 'none' : 'all 450ms cubic-bezier(0.22, 1.25, 0.36, 1)',
      }}
      onPointerDown={e => {
        if ((e.target as HTMLElement).closest('button, input')) return;
        pullRef.current = { startY: e.clientY };
      }}
      onPointerMove={e => {
        if (!pullRef.current) return;
        const dy = Math.max(0, e.clientY - pullRef.current.startY);
        setPullY(dy);
      }}
      onPointerUp={() => {
        if (!pullRef.current) return;
        const pulled = pullY;
        pullRef.current = null;
        setPullY(0);
        if (pulled > 65) {
          sound.pop();
          setSpotlightOpen(true);
        }
      }}
      onContextMenu={e => {
        e.preventDefault();
        setWiggle(!wiggle);
      }}
      className="absolute inset-0 overflow-hidden flex flex-col justify-between pt-12 pb-26 px-6 sm:px-10"
    >
      {wiggle && <div className="fixed inset-0 bg-black/35 z-[10]" onClick={() => setWiggle(false)} />}

      {/* Live Finger-Pull Spotlight Hint */}
      {pullY > 12 && !spotlightOpen && (
        <div
          style={{
            opacity: Math.min(1, pullY / 70),
            transform: `translateY(${Math.min(20, pullY * 0.3)}px)`,
          }}
          className="fixed top-10 inset-x-0 flex justify-center z-[25] pointer-events-none"
        >
          <div className="px-4 py-1.5 rounded-full glass text-xs font-medium text-white flex items-center gap-2">
            <Search size={13} className="text-[#FF4D6A]" />
            <span>{pullY > 65 ? 'Release for Spotlight' : 'Pull down for Spotlight'}</span>
          </div>
        </div>
      )}

      {/* Breathing iPadOS Widget Row */}
      <div className="w-full max-w-3xl mx-auto z-[15] grid gap-3.5 grid-cols-2 sm:grid-cols-3">
        <div className="rounded-3xl glass p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-white/55 font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF1E42] animate-pulse" />
              SkEGAR Core
            </span>
            <Clock className="w-3.5 h-3.5 text-white/45" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold tracking-tight text-white">{timeStr}</span>
            <span className="text-xs text-white/65">{dateStr}</span>
          </div>
          <div className="mt-2 text-[11px] text-white/60 flex items-center justify-between">
            <span>Touch Canvas</span>
            <button
              onClick={() => { sound.pop(); setMode('desktop'); }}
              className="text-[#FF4D6A] hover:underline font-medium"
            >
              Morph Desktop
            </button>
          </div>
        </div>

        <div className="rounded-3xl glass p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-white/55 font-semibold">
            <span>System Status</span>
            <Cpu className="w-3.5 h-3.5 text-[#FF4D6A]" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <div className="text-xl font-bold text-white">120Hz</div>
              <div className="text-[10px] text-white/55">ProMotion Glass</div>
            </div>
            <div>
              <div className="text-xl font-bold text-emerald-400">Live</div>
              <div className="text-[10px] text-white/55">Cloud Sync</div>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-white/60">
            <span className="flex items-center gap-1">
              <Wifi className="w-3 h-3 text-sky-400" /> {settings.wifi ? 'Connected' : 'Offline'}
            </span>
            <span className="truncate">{files.filter(f => f.folder !== 'trash').length} Stash items</span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-3xl glass p-4 flex flex-col justify-between bg-gradient-to-br from-[#E60026]/20 via-transparent to-transparent">
          <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-[#FF758F] font-semibold">
            <span>Quick Studio</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button
              onClick={e => {
                const r = e.currentTarget.getBoundingClientRect();
                launch('rendre', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              className="flex-1 py-2 px-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-medium text-white transition text-left"
            >
              + 3D Mesh
            </button>
            <button
              onClick={e => {
                const r = e.currentTarget.getBoundingClientRect();
                launch('cutline', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              className="flex-1 py-2 px-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-medium text-white transition text-left"
            >
              + Cutline
            </button>
          </div>
          <div className="mt-2 text-[11px] text-white/55">
            Swipe down anywhere for Spotlight
          </div>
        </div>
      </div>

      {/* Spacious App Icon Grid */}
      <div className={`w-full max-w-3xl mx-auto my-auto overflow-y-auto scrollbar-hide py-4 z-[15] grid ${grid} gap-y-6 gap-x-4`}>
        {list.map(id => (
          <div key={id} className="flex flex-col items-center">
            <AppIconById
              id={id}
              size={62}
              onClick={origin => launch(id, origin)}
              wiggle={wiggle}
              onRemove={installed.some(a => a.id === id) ? () => { uninstall(id); setWiggle(false); } : undefined}
              badge={id === 'ping' ? unread : undefined}
            />
          </div>
        ))}
      </div>

      {/* Bottom Search Pill + Floating Glass Dock */}
      <div className="fixed bottom-4 inset-x-0 flex flex-col items-center gap-2.5 z-[20] pointer-events-none">
        <button
          onClick={() => {
            sound.pop();
            setSpotlightOpen(true);
          }}
          className="pointer-events-auto px-3.5 py-1 rounded-full glass text-[11px] font-medium text-white/85 hover:text-white active:scale-95 transition flex items-center gap-1.5"
        >
          <Search size={11} className="text-[#FF4D6A]" /> Search
        </button>

        <div className="pointer-events-auto rounded-[30px] glass px-4 sm:px-5 py-2.5 flex items-center gap-3.5 sm:gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {dock.map(id => (
            <AppIconById
              key={id}
              id={id}
              size={54}
              hideLabel
              onClick={origin => launch(id, origin)}
              badge={id === 'ping' ? unread : undefined}
            />
          ))}
        </div>
      </div>

      {/* Pull-Down Spotlight Search Overlay */}
      {spotlightOpen && (
        <div
          onClick={() => { setSpotlightOpen(false); setQuery(''); }}
          className="fixed inset-0 z-[6500] bg-black/45 backdrop-blur-xl flex flex-col items-center pt-16 px-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl glass-dark p-4 shadow-2xl sheet-spring space-y-3"
          >
            <div className="flex items-center gap-3 px-2 py-1 border-b border-white/10">
              <Search size={17} className="text-[#FF4D6A]" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && filtered[0]) launch(filtered[0]);
                  if (e.key === 'Escape') { setSpotlightOpen(false); setQuery(''); }
                }}
                placeholder="Spotlight Search — apps, 3D builds, Stash files..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/45 outline-none py-1.5"
              />
              <button
                onClick={() => { setSpotlightOpen(false); setQuery(''); }}
                className="text-xs text-white/60 hover:text-white px-2 py-1 rounded-lg bg-white/10"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3 py-2 max-h-60 overflow-y-auto scrollbar-hide">
              {filtered.map(id => (
                <div key={id} className="flex justify-center">
                  <AppIconById id={id} size={52} onClick={origin => launch(id, origin)} />
                </div>
              ))}
            </div>

            {matchedFiles.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-1">
                <div className="text-[10px] uppercase tracking-wider text-white/40 px-1">Stash Files</div>
                {matchedFiles.map(f => (
                  <button
                    key={f.id}
                    onClick={() => {
                      sound.pop();
                      setSpotlightOpen(false);
                      setQuery('');
                      openFileInApp(f);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-white/10 flex items-center justify-between text-left text-xs"
                  >
                    <span className="text-sky-300 font-medium truncate">{f.name}</span>
                    <span className="text-[10px] text-white/45 uppercase">{f.kind}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
