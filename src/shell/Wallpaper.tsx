import React, { useEffect, useState } from 'react';
import { useOS } from '../os/store';

export interface SkegarWallpaper {
  id: string;
  name: string;
  collection: 'SkEGAR Signature' | 'Luminous Flow' | 'Mesh & Chroma' | 'Minimal Slate' | 'Workstation Pro';
  base: string;
  layer1: string;
  layer2: string;
  layer3?: string;
  gridOverlay?: boolean;
}

export interface WallpaperConfig {
  mode: 'preset' | 'photo' | 'shuffle';
  presetId: string;
  customPhotos: string[];
  activePhotoIndex: number;
  shuffleFrequency: 'tap' | '15s' | '1m' | '1h' | 'lock';
  dynamicMotion: boolean;
  homeBlur: boolean;
  dimDarkMode: boolean;
}

export const DEFAULT_WP_CONFIG: WallpaperConfig = {
  mode: 'preset',
  presetId: 'crimson',
  customPhotos: [],
  activePhotoIndex: 0,
  shuffleFrequency: 'tap',
  dynamicMotion: true,
  homeBlur: false,
  dimDarkMode: false,
};

const STORAGE_KEY = 'skegar_wallpaper_engine_v1';

export function loadWallpaperConfig(): WallpaperConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_WP_CONFIG, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_WP_CONFIG;
}

export function saveWallpaperConfig(cfg: WallpaperConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event('skegar-wallpaper-update'));
  } catch {}
}

export const SKEGAR_WALLPAPERS: SkegarWallpaper[] = [
  {
    id: 'crimson',
    name: 'SkEGAR Dusk',
    collection: 'SkEGAR Signature',
    base: 'linear-gradient(180deg, #252730 0%, #20212A 48%, #281B2B 78%, #2F1A2C 100%)',
    layer1: 'radial-gradient(ellipse at 35% 100%, rgba(147, 51, 234, 0.36) 0%, rgba(126, 34, 206, 0.14) 50%, transparent 78%)',
    layer2: 'radial-gradient(ellipse at 78% 95%, rgba(225, 29, 72, 0.34) 0%, rgba(190, 24, 93, 0.12) 52%, transparent 78%)',
    layer3: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.11) 0%, transparent 70%)',
  },
  {
    id: 'station-pulse',
    name: 'Station Redline',
    collection: 'SkEGAR Signature',
    base: 'linear-gradient(160deg, #2B1720 0%, #1F1B24 52%, #3A0D19 100%)',
    layer1: 'radial-gradient(circle at 82% 22%, rgba(255, 30, 66, 0.42) 0%, transparent 65%)',
    layer2: 'radial-gradient(ellipse at 25% 95%, rgba(168, 85, 247, 0.32) 0%, transparent 72%)',
    layer3: 'radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.12) 0%, transparent 60%)',
  },
  {
    id: 'velvet-eclipse',
    name: 'Velvet Eclipse',
    collection: 'SkEGAR Signature',
    base: 'linear-gradient(180deg, #23202E 0%, #1C1A26 50%, #2E1934 100%)',
    layer1: 'radial-gradient(ellipse at 50% 92%, rgba(192, 38, 211, 0.35) 0%, transparent 70%)',
    layer2: 'radial-gradient(circle at 75% 25%, rgba(244, 63, 94, 0.24) 0%, transparent 65%)',
  },
  {
    id: 'aurora-silk',
    name: 'Aurora Silk',
    collection: 'Luminous Flow',
    base: 'linear-gradient(155deg, #1E293B 0%, #1E1B38 52%, #291D36 100%)',
    layer1: 'radial-gradient(ellipse at 20% 25%, rgba(45, 212, 191, 0.34) 0%, transparent 65%)',
    layer2: 'radial-gradient(ellipse at 80% 85%, rgba(168, 85, 247, 0.38) 0%, transparent 70%)',
    layer3: 'radial-gradient(circle at 60% 45%, rgba(56, 189, 248, 0.22) 0%, transparent 60%)',
  },
  {
    id: 'solar-flare',
    name: 'Solar Horizon',
    collection: 'Luminous Flow',
    base: 'linear-gradient(170deg, #29222C 0%, #241E29 50%, #382124 100%)',
    layer1: 'radial-gradient(ellipse at 70% 88%, rgba(251, 146, 60, 0.38) 0%, transparent 68%)',
    layer2: 'radial-gradient(ellipse at 25% 92%, rgba(225, 29, 72, 0.34) 0%, transparent 70%)',
    layer3: 'radial-gradient(circle at 30% 15%, rgba(253, 224, 71, 0.14) 0%, transparent 60%)',
  },
  {
    id: 'oceanic-depth',
    name: 'Deep Lagoon',
    collection: 'Luminous Flow',
    base: 'linear-gradient(175deg, #1C2836 0%, #1A2332 52%, #221E38 100%)',
    layer1: 'radial-gradient(ellipse at 30% 85%, rgba(14, 165, 233, 0.36) 0%, transparent 70%)',
    layer2: 'radial-gradient(ellipse at 78% 25%, rgba(99, 102, 241, 0.32) 0%, transparent 68%)',
  },
  {
    id: 'chroma-prism',
    name: 'Chroma Prism',
    collection: 'Mesh & Chroma',
    base: 'linear-gradient(135deg, #252238 0%, #2A1E30 50%, #1F2937 100%)',
    layer1: 'radial-gradient(circle at 18% 22%, rgba(244, 63, 94, 0.42) 0%, transparent 55%)',
    layer2: 'radial-gradient(circle at 82% 78%, rgba(56, 189, 248, 0.38) 0%, transparent 58%)',
    layer3: 'radial-gradient(circle at 52% 52%, rgba(168, 85, 247, 0.32) 0%, transparent 62%)',
  },
  {
    id: 'cyber-orchid',
    name: 'Cyber Orchid',
    collection: 'Mesh & Chroma',
    base: 'linear-gradient(160deg, #271F33 0%, #1F1E2C 55%, #301B32 100%)',
    layer1: 'radial-gradient(circle at 75% 20%, rgba(232, 121, 249, 0.36) 0%, transparent 60%)',
    layer2: 'radial-gradient(circle at 22% 85%, rgba(99, 102, 241, 0.38) 0%, transparent 65%)',
  },
  {
    id: 'titanium-mist',
    name: 'Titanium Mist',
    collection: 'Minimal Slate',
    base: 'linear-gradient(180deg, #323642 0%, #282B36 55%, #2D2636 100%)',
    layer1: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.2) 0%, transparent 68%)',
    layer2: 'radial-gradient(ellipse at 50% 100%, rgba(147, 51, 234, 0.22) 0%, transparent 72%)',
  },
  {
    id: 'graphite-studio',
    name: 'Graphite Studio',
    collection: 'Minimal Slate',
    base: 'linear-gradient(180deg, #2A2C34 0%, #22242B 55%, #26222E 100%)',
    layer1: 'radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.14) 0%, transparent 65%)',
    layer2: 'radial-gradient(ellipse at 70% 95%, rgba(225, 29, 72, 0.2) 0%, transparent 70%)',
  },
  {
    id: 'blueprint-cad',
    name: 'CAD Blueprint',
    collection: 'Workstation Pro',
    base: 'linear-gradient(180deg, #1E2430 0%, #1A1F2B 55%, #241B2D 100%)',
    layer1: 'radial-gradient(ellipse at 50% 100%, rgba(139, 92, 246, 0.3) 0%, transparent 72%)',
    layer2: 'radial-gradient(circle at 80% 15%, rgba(56, 189, 248, 0.24) 0%, transparent 65%)',
    gridOverlay: true,
  },
  {
    id: 'rendre-wireframe',
    name: 'Rendre Matrix',
    collection: 'Workstation Pro',
    base: 'linear-gradient(180deg, #25222B 0%, #1E1C24 55%, #2D1824 100%)',
    layer1: 'radial-gradient(ellipse at 45% 100%, rgba(255, 30, 66, 0.32) 0%, transparent 72%)',
    layer2: 'radial-gradient(ellipse at 20% 90%, rgba(147, 51, 234, 0.26) 0%, transparent 70%)',
    gridOverlay: true,
  },
];

export function Wallpaper() {
  const { settings, locked } = useOS();
  const [cfg, setCfg] = useState<WallpaperConfig>(loadWallpaperConfig);
  const [idx, setIdx] = useState(0);

  // Sync whenever Console updates the wallpaper config
  useEffect(() => {
    const sync = () => {
      const next = loadWallpaperConfig();
      setCfg(next);
      setIdx(next.activePhotoIndex || 0);
    };
    window.addEventListener('skegar-wallpaper-update', sync);
    return () => window.removeEventListener('skegar-wallpaper-update', sync);
  }, []);

  // Also sync if legacy settings.wallpaper changes
  useEffect(() => {
    const legacy = (settings as { wallpaper?: string }).wallpaper;
    if (legacy && cfg.mode === 'preset' && legacy !== cfg.presetId) {
      const next = { ...cfg, presetId: legacy };
      setCfg(next);
      saveWallpaperConfig(next);
    }
  }, [settings]);

  // Timed Photo Shuffle (15s, 1m, 1h)
  useEffect(() => {
    if (cfg.mode !== 'shuffle' || cfg.customPhotos.length <= 1) return;
    const msMap: Record<string, number> = { '15s': 15000, '1m': 60000, '1h': 3600000 };
    const interval = msMap[cfg.shuffleFrequency];
    if (!interval) return;
    const timer = setInterval(() => {
      setIdx(prev => (prev + 1) % cfg.customPhotos.length);
    }, interval);
    return () => clearInterval(timer);
  }, [cfg.mode, cfg.shuffleFrequency, cfg.customPhotos.length]);

  // On-Lock Photo Shuffle
  useEffect(() => {
    if (cfg.mode === 'shuffle' && cfg.shuffleFrequency === 'lock' && locked && cfg.customPhotos.length > 1) {
      setIdx(prev => (prev + 1) % cfg.customPhotos.length);
    }
  }, [locked, cfg.mode, cfg.shuffleFrequency, cfg.customPhotos.length]);

  // Tap-to-Shuffle listener on empty background clicks
  useEffect(() => {
    if (cfg.mode !== 'shuffle' || cfg.shuffleFrequency !== 'tap' || cfg.customPhotos.length <= 1) return;
    const onBgTap = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.dataset.skegarWallpaperTap === 'true') {
        setIdx(prev => (prev + 1) % cfg.customPhotos.length);
      }
    };
    window.addEventListener('click', onBgTap);
    return () => window.removeEventListener('click', onBgTap);
  }, [cfg.mode, cfg.shuffleFrequency, cfg.customPhotos.length]);

  const activePhotoUrl =
    (cfg.mode === 'photo' || cfg.mode === 'shuffle') && cfg.customPhotos.length > 0
      ? cfg.customPhotos[idx % cfg.customPhotos.length]
      : null;

  const wp = SKEGAR_WALLPAPERS.find(w => w.id === cfg.presetId) || SKEGAR_WALLPAPERS[0];

  return (
    <div
      data-skegar-wallpaper-tap="true"
      className="fixed inset-0 -z-10 overflow-hidden transition-all duration-700"
      style={!activePhotoUrl ? { background: wp.base } : undefined}
    >
      <style>{`
        @keyframes skegarKenBurns {
          0%   { transform: scale(1.02) translate3d(0px, 0px, 0px); }
          50%  { transform: scale(1.11) translate3d(-1.5%, -1%, 0px); }
          100% { transform: scale(1.02) translate3d(0px, 0px, 0px); }
        }
        .skegar-dynamic-photo {
          animation: skegarKenBurns 26s ease-in-out infinite;
        }
      `}</style>

      {/* Custom Photo or Photo Shuffle Layer with Apple-style dynamic motion & crossfade */}
      {activePhotoUrl ? (
        <>
          <img
            key={activePhotoUrl}
            src={activePhotoUrl}
            alt="SkEGAR Wallpaper"
            data-skegar-wallpaper-tap="true"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
              cfg.dynamicMotion ? 'skegar-dynamic-photo' : 'scale-100'
            } ${!locked && cfg.homeBlur ? 'blur-xl scale-110' : ''}`}
          />
          {/* Subtle atmospheric bottom vignette so white icons & clock stay readable */}
          <div
            data-skegar-wallpaper-tap="true"
            className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
              cfg.dimDarkMode
                ? 'bg-gradient-to-b from-black/45 via-black/30 to-black/65'
                : 'bg-gradient-to-b from-black/20 via-transparent to-black/45'
            }`}
          />
        </>
      ) : (
        <>
          {wp.layer3 && (
            <div
              className="absolute inset-0 blur-3xl pointer-events-none transition-opacity duration-700"
              style={{ background: wp.layer3 }}
            />
          )}
          <div
            className="absolute inset-0 blur-3xl pointer-events-none transition-all duration-700"
            style={{ background: wp.layer1 }}
          />
          <div
            className="absolute inset-0 blur-3xl pointer-events-none transition-all duration-700"
            style={{ background: wp.layer2 }}
          />
          {wp.gridOverlay && (
            <div
              className="absolute inset-0 opacity-[0.07] pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                backgroundSize: '44px 44px',
              }}
            />
          )}
          <div
            className={`absolute inset-0 pointer-events-none ${
              !locked && cfg.homeBlur ? 'backdrop-blur-md' : ''
            } ${cfg.dimDarkMode ? 'bg-black/35' : 'bg-gradient-to-b from-white/[0.04] via-transparent to-black/15'}`}
          />
        </>
      )}
    </div>
  );
}
