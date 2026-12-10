import React from 'react';
import { useOS } from '../os/store';

export function Wallpaper() {
  const { settings } = useOS();
  const walls = [
    'radial-gradient(120% 120% at 20% 10%, #1a0409 0%, #000 60%), linear-gradient(160deg,#16040a,#000)',
    'linear-gradient(160deg,#0a0f1e 0%,#04070d 70%)',
    'radial-gradient(100% 100% at 80% 0%, #3d000c 0%, #0a0a0a 65%)',
  ];
  return <div className="fixed inset-0 -z-10" style={{ background: walls[settings.wallpaper % walls.length] }} />;
}
