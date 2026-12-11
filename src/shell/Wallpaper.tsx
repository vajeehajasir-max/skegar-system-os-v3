import React from 'react';
import { useOS } from '../os/store';

export function Wallpaper() {
  const { settings } = useOS();
  const wp = (settings as { wallpaper?: string }).wallpaper || 'crimson';

  const palettes: Record<
    string,
    { base: string; topGlow: string; bottomPurple: string; bottomCrimson: string }
  > = {
    crimson: {
      // Smoky dark charcoal (not pitch black) transitioning into a deep plum-purple base
      base: 'linear-gradient(180deg, #252730 0%, #20212A 48%, #281B2B 78%, #2F1A2C 100%)',
      topGlow: 'radial-gradient(circle, rgba(255, 255, 255, 0.11) 0%, transparent 70%)',
      // That exact soft purplish horizon glow from your Lock Screen
      bottomPurple: 'radial-gradient(ellipse at 35% 100%, rgba(147, 51, 234, 0.34) 0%, rgba(126, 34, 206, 0.14) 50%, transparent 78%)',
      // Subtle crimson-magenta warmth blending into the bottom right
      bottomCrimson: 'radial-gradient(ellipse at 78% 95%, rgba(225, 29, 72, 0.32) 0%, rgba(190, 24, 93, 0.12) 52%, transparent 78%)',
    },
    obsidian: {
      base: 'linear-gradient(180deg, #23252E 0%, #1D1F28 52%, #241A2E 100%)',
      topGlow: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
      bottomPurple: 'radial-gradient(ellipse at 45% 100%, rgba(139, 92, 246, 0.32) 0%, transparent 75%)',
      bottomCrimson: 'radial-gradient(ellipse at 80% 95%, rgba(236, 72, 153, 0.24) 0%, transparent 75%)',
    },
    aurora: {
      base: 'linear-gradient(180deg, #222933 0%, #1E232E 50%, #271C30 100%)',
      topGlow: 'radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 70%)',
      bottomPurple: 'radial-gradient(ellipse at 35% 100%, rgba(168, 85, 247, 0.34) 0%, transparent 75%)',
      bottomCrimson: 'radial-gradient(ellipse at 75% 95%, rgba(244, 63, 94, 0.28) 0%, transparent 75%)',
    },
    silver: {
      base: 'linear-gradient(180deg, #343844 0%, #2B2E3A 50%, #332236 100%)',
      topGlow: 'radial-gradient(circle, rgba(255, 255, 255, 0.18) 0%, transparent 70%)',
      bottomPurple: 'radial-gradient(ellipse at 40% 100%, rgba(168, 85, 247, 0.3) 0%, transparent 75%)',
      bottomCrimson: 'radial-gradient(ellipse at 78% 95%, rgba(255, 42, 84, 0.28) 0%, transparent 75%)',
    },
  };

  const theme = palettes[wp] || palettes.crimson;

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden transition-all duration-700"
      style={{ background: theme.base }}
    >
      {/* Soft top-center ambient light so dark charcoal feels lifted, never pitch black */}
      <div
        className="absolute -top-36 left-1/2 -translate-x-1/2 w-[780px] h-[440px] rounded-full blur-3xl pointer-events-none"
        style={{ background: theme.topGlow }}
      />

      {/* Purplish-violet glow rising from the bottom like the Lock Screen */}
      <div
        className="absolute inset-x-0 bottom-[-10%] h-[65%] blur-3xl pointer-events-none"
        style={{ background: theme.bottomPurple }}
      />

      {/* Warm crimson-magenta undertone along the lower horizon */}
      <div
        className="absolute inset-x-0 bottom-[-10%] h-[60%] blur-3xl pointer-events-none"
        style={{ background: theme.bottomCrimson }}
      />

      {/* Subtle glass sheen */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-transparent pointer-events-none" />
    </div>
  );
}
