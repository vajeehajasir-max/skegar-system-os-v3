import React, { useEffect, useRef, useState } from 'react';

type HoverVariant = 'default' | 'interactive' | 'close' | 'minimize' | 'maximize';

export function SkegarCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<HoverVariant>('default');
  const [clickAnimKey, setClickAnimKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const lastTargetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const detectVariant = (el: HTMLElement | null): HoverVariant => {
      if (!el) return 'default';

      // Check explicit data attributes first (if you add data-cursor="close|minimize|maximize" on window dots)
      const explicit = el.closest('[data-cursor]')?.getAttribute('data-cursor');
      if (explicit === 'close' || explicit === 'minimize' || explicit === 'maximize') {
        return explicit;
      }

      // Auto-detect red/yellow/green window control dots by aria-label, title, or Tailwind color classes
      const ctrl = el.closest('button, [role="button"]') as HTMLElement | null;
      if (ctrl) {
        const hint = `${ctrl.getAttribute('aria-label') || ''} ${ctrl.getAttribute('title') || ''} ${ctrl.className || ''}`.toLowerCase();
        const isSmallDot = ctrl.offsetWidth > 0 && ctrl.offsetWidth <= 28 && ctrl.offsetHeight <= 28;

        if (isSmallDot || hint.includes('window') || hint.includes('close') || hint.includes('minimize') || hint.includes('maximize')) {
          if (hint.includes('close') || hint.includes('remove') || hint.includes('bg-red') || hint.includes('bg-rose') || hint.includes('#ff5f56') || hint.includes('#e60026')) {
            return 'close';
          }
          if (hint.includes('minimize') || hint.includes('minimise') || hint.includes('bg-yellow') || hint.includes('bg-amber') || hint.includes('#ffbd2e')) {
            return 'minimize';
          }
          if (hint.includes('maximize') || hint.includes('maximise') || hint.includes('expand') || hint.includes('bg-green') || hint.includes('bg-emerald') || hint.includes('#27c93f')) {
            return 'maximize';
          }
        }
        return 'interactive';
      }

      if (el.closest('a, input, textarea, select, .cursor-pointer')) {
        return 'interactive';
      }

      return 'default';
    };

    const detectLoading = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      if (document.body.getAttribute('data-skegar-loading') === 'true') return true;
      if (el.closest('[aria-busy="true"], [data-loading="true"], .animate-spin, .animate-pulse')) return true;
      const btn = el.closest('button') as HTMLButtonElement | null;
      if (btn && btn.disabled && /installing|loading|checking|updating|downloading/i.test(btn.textContent || '')) {
        return true;
      }
      return false;
    };

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
      const target = e.target as HTMLElement | null;
      lastTargetRef.current = target;
      setVariant(detectVariant(target));
      setIsLoading(detectLoading(target));
    };

    const onDown = () => {
      // Trigger record-speed shrink-and-spiral-expand animation on every click
      setClickAnimKey(k => k + 1);
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    // Also allow any part of SkEGAR OS to trigger the loading cursor globally via window event
    const onLoadingEvent = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      setIsLoading(Boolean(detail));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    window.addEventListener('skegar:cursor-loading', onLoadingEvent);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('skegar:cursor-loading', onLoadingEvent);
    };
  }, [visible]);

  if (!visible) return null;

  const ringStyles: Record<HoverVariant, string> = {
    default: 'border-white/25 scale-100 shadow-[0_2px_10px_rgba(0,0,0,0.35)]',
    interactive: 'border-sky-400 scale-125 shadow-[0_0_14px_rgba(56,189,248,0.65)]',
    close: 'border-red-500 scale-125 shadow-[0_0_14px_rgba(239,68,68,0.75)]',
    minimize: 'border-yellow-400 scale-125 shadow-[0_0_14px_rgba(250,204,21,0.75)]',
    maximize: 'border-emerald-400 scale-125 shadow-[0_0_14px_rgba(52,211,153,0.75)]',
  };

  // 10 micro-dots arranged evenly around a circular circumference for the fluid loading state
  const loaderDots = Array.from({ length: 10 }, (_, i) => {
    const angle = (i * 360) / 10;
    const rad = (angle * Math.PI) / 180;
    const radius = 9.5;
    const cx = 12 + radius * Math.cos(rad);
    const cy = 12 + radius * Math.sin(rad);
    const opacity = 0.25 + (i / 10) * 0.75;
    const dotR = 1.05 + (i / 10) * 0.65;
    return { cx, cy, opacity, dotR, key: i };
  });

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[99999]"
      style={{
        transform: `translate3d(${pos.x - 12}px, ${pos.y - 12}px, 0)`,
      }}
    >
      <div
        key={clickAnimKey}
        className={clickAnimKey > 0 ? 'skegar-cursor-spiral-click' : ''}
      >
        {/* Fluid Morph Between Grey Translucent Glassy Circle & Circular Dot-Ring Loader */}
        <div
          className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ease-out ${
            isLoading
              ? 'bg-transparent border-0 scale-110'
              : `bg-neutral-300/35 backdrop-blur-md border-2 ${ringStyles[variant]}`
          }`}
        >
          {/* Loading State: Many small circles orbiting around the circumference */}
          <svg
            viewBox="0 0 24 24"
            className={`w-6 h-6 transition-all duration-200 ${
              isLoading ? 'opacity-100 scale-100 skegar-cursor-orbit' : 'opacity-0 scale-50 pointer-events-none'
            }`}
          >
            {loaderDots.map(dot => (
              <circle
                key={dot.key}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.dotR}
                fill="#E5E7EB"
                fillOpacity={dot.opacity}
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
