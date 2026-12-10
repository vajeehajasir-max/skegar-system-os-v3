import React from 'react';

export function Icon({ app, size = 56, label, onClick, wiggle, onRemove, springPop, badge }: {
  app: { glyph: string; bg: string; fg?: string; name: string };
  size?: number;
  label?: string;
  onClick?: () => void;
  wiggle?: boolean;
  onRemove?: () => void;
  springPop?: boolean;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center gap-1.5 group focus:outline-none ${springPop ? 'spring-pop' : ''}`}
      style={{ width: size + 20 }}
    >
      <span className={`relative squircle flex items-center justify-center font-display font-bold shadow-lg transition-transform duration-200 group-active:scale-90 ${wiggle ? 'wiggle' : ''}`}
        style={{ width: size, height: size, background: app.bg, color: app.fg || '#fff', fontSize: size * 0.42, boxShadow: '0 8px 24px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.18)' }}>
        {app.glyph}
        {wiggle && onRemove && (
          <span
            role="button"
            onClick={e => { e.stopPropagation(); onRemove(); }}
            className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold shadow"
          >×</span>
        )}
        {Boolean(badge) && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson text-white text-[10px] font-bold flex items-center justify-center border border-white/40">{badge}</span>
        )}
      </span>
      {(label !== undefined ? label : true) && (
        <span className="text-[11px] text-white/85 truncate w-full text-center drop-shadow" style={{ maxWidth: size + 20 }}>{app.name}</span>
      )}
    </button>
  );
}

export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative w-[50px] h-[30px] rounded-full transition-colors duration-300 ${on ? 'bg-crimson' : 'bg-white/20'}`}
    >
      <span
        className="absolute top-[3px] w-6 h-6 rounded-full bg-white shadow transition-all duration-300"
        style={{ left: on ? 23 : 3 }}
      />
    </button>
  );
}

export function Slider({ value, onChange, min = 0, max = 100, icon }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {icon && <span className="text-white/70">{icon}</span>}
      <div className="relative flex-1 h-7 flex items-center">
        <div className="absolute inset-x-0 h-2 rounded-full bg-white/20" />
        <div className="absolute h-2 rounded-full bg-white" style={{ width: `${((value - min) / (max - min)) * 100}%` }} />
        <div
          className="absolute w-5 h-5 rounded-full bg-white shadow -ml-2.5 pointer-events-none"
          style={{ left: `${((value - min) / (max - min)) * 100}%` }}
        />
        <input
          type="range" min={min} max={max} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function Ring({ progress, size = 84, stroke = 6, children }: {
  progress: number; size?: number; stroke?: number; children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.15)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E60026" strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - progress)} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset .2s linear' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function Stars({ n, size = 12 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-[1px]" style={{ fontSize: size }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= Math.round(n) ? 'text-amber-400' : 'text-white/25'}>★</span>
      ))}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-sky-400" title="Verified publisher">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2.6 2.7 3.6-.6.9 3.6L22 9.6 20 12l2 2.4-2.9 2.9-.9 3.6-3.6-.6L12 23l-2.6-2.7-3.6.6-.9-3.6L2 14.4 4 12 2 9.6l2.9-2.9.9-3.6 3.6.6z"/><path d="M10.5 15.2l-2.9-2.9 1.1-1.1 1.8 1.8 4.3-4.3 1.1 1.1z" fill="#000" opacity=".85"/></svg>
      Verified
    </span>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-1.5 px-3 h-11 border-b border-white/10 bg-black/20 shrink-0">{children}</div>;
}

export function TBtn({ children, onClick, active, title }: {
  children: React.ReactNode; onClick?: () => void; active?: boolean; title?: string;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`px-3 h-7 rounded-lg text-xs font-medium transition-colors ${active ? 'bg-crimson text-white' : 'bg-white/10 hover:bg-white/20 text-white/85'}`}
    >{children}</button>
  );
}
