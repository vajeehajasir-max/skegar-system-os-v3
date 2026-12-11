import React, { useRef, useState } from 'react';
import { Check, Image as ImageIcon, Plus, Shuffle, Trash2 } from 'lucide-react';
import { Slider, Toggle } from '../os/ui';
import {
  SKEGAR_WALLPAPERS,
  loadWallpaperConfig,
  saveWallpaperConfig,
  type WallpaperConfig,
} from './Wallpaper';

export function WallpaperGallery() {
  const [wpCfg, setWpCfg] = useState<WallpaperConfig>(loadWallpaperConfig);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateWp = (patch: Partial<WallpaperConfig>) => {
    const next = { ...wpCfg, ...patch };
    setWpCfg(next);
    saveWallpaperConfig(next);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setWpCfg(prev => {
            const nextPhotos = [...prev.customPhotos, reader.result as string];
            const next: WallpaperConfig = {
              ...prev,
              customPhotos: nextPhotos,
              mode: nextPhotos.length > 1 ? 'shuffle' : 'photo',
              activePhotoIndex: nextPhotos.length - 1,
            };
            saveWallpaperConfig(next);
            return next;
          });
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    const nextPhotos = wpCfg.customPhotos.filter((_, i) => i !== index);
    updateWp({
      customPhotos: nextPhotos,
      activePhotoIndex: 0,
      mode: nextPhotos.length === 0 ? 'preset' : nextPhotos.length === 1 ? 'photo' : wpCfg.mode,
    });
  };

  const collections = Array.from(new Set(SKEGAR_WALLPAPERS.map(w => w.collection)));
  const activePreset = SKEGAR_WALLPAPERS.find(w => w.id === wpCfg.presetId) || SKEGAR_WALLPAPERS[0];

  return (
    <>
      <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />

      {/* Current Lock & Home Pair Card */}
      <div className="glass rounded-2xl p-4 mb-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-2">
            <div className="w-16 h-24 rounded-xl border border-white/25 overflow-hidden relative flex flex-col items-center pt-2" style={{ background: activePreset.base }}>
              {(wpCfg.mode === 'photo' || wpCfg.mode === 'shuffle') && wpCfg.customPhotos[wpCfg.activePhotoIndex] && (
                <img src={wpCfg.customPhotos[wpCfg.activePhotoIndex]} alt="Lock" className="absolute inset-0 w-full h-full object-cover" />
              )}
              <span className="relative z-10 text-[11px] font-bold text-white drop-shadow">14:20</span>
              <span className="relative z-10 mt-auto mb-1.5 text-[8px] uppercase text-white/85 bg-black/45 px-1.5 py-0.5 rounded">Lock</span>
            </div>
            <div className="w-16 h-24 rounded-xl border border-white/25 overflow-hidden relative flex flex-col items-center pt-2" style={{ background: activePreset.base }}>
              {(wpCfg.mode === 'photo' || wpCfg.mode === 'shuffle') && wpCfg.customPhotos[wpCfg.activePhotoIndex] && (
                <img src={wpCfg.customPhotos[wpCfg.activePhotoIndex]} alt="Home" className={`absolute inset-0 w-full h-full object-cover ${wpCfg.homeBlur ? 'blur-sm scale-110' : ''}`} />
              )}
              <span className="relative z-10 mt-auto mb-1.5 text-[8px] uppercase text-white/85 bg-black/45 px-1.5 py-0.5 rounded">Home</span>
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-white">
              {wpCfg.mode === 'shuffle' ? `Photo Shuffle (${wpCfg.customPhotos.length})` : wpCfg.mode === 'photo' ? 'Custom Photo' : activePreset.name}
            </div>
            <div className="text-xs text-white/55 mt-0.5">Apple-Style Depth & Motion</div>
          </div>
        </div>
        <button onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-crimson text-white text-xs font-semibold flex items-center justify-center gap-1.5">
          <Plus size={14} /> Add Photos
        </button>
      </div>

      {/* Photo Shuffle & Motion */}
      <div className="mb-5">
        <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5">Photo Shuffle & Custom Photos</div>
        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/80 flex items-center gap-1.5"><Shuffle size={13} className="text-crimson-light" /> Your Photos ({wpCfg.customPhotos.length})</span>
              <button onClick={() => fileInputRef.current?.click()} className="text-xs text-crimson-light">+ Upload</button>
            </div>
            {wpCfg.customPhotos.length === 0 ? (
              <button onClick={() => fileInputRef.current?.click()} className="w-full py-5 rounded-xl border border-dashed border-white/20 text-xs text-white/60 flex flex-col items-center gap-1">
                <ImageIcon size={18} className="text-white/40" />
                <span>Add photos for Wallpaper or Photo Shuffle</span>
              </button>
            ) : (
              <div className="grid grid-cols-5 gap-2">
                {wpCfg.customPhotos.map((src, i) => (
                  <div key={i} className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-white/20">
                    <img src={src} alt="" onClick={() => updateWp({ mode: 'photo', activePhotoIndex: i })} className="w-full h-full object-cover cursor-pointer" />
                    <button onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center">
                      <Trash2 size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {wpCfg.customPhotos.length > 0 && (
              <div className="flex gap-2">
                <button onClick={() => updateWp({ mode: 'photo' })} className={wpCfg.mode === 'photo' ? 'flex-1 py-2 rounded-xl text-xs bg-crimson text-white' : 'flex-1 py-2 rounded-xl text-xs glass text-white/70'}>Single Photo</button>
                <button onClick={() => updateWp({ mode: 'shuffle' })} className={wpCfg.mode === 'shuffle' ? 'flex-1 py-2 rounded-xl text-xs bg-crimson text-white' : 'flex-1 py-2 rounded-xl text-xs glass text-white/70'}>Photo Shuffle</button>
              </div>
            )}
          </div>
          {wpCfg.mode === 'shuffle' && wpCfg.customPhotos.length > 0 && (
            <div className="p-3 border-b border-white/5 flex gap-1.5">
              {(['tap', 'lock', '15s', '1m', '1h'] as const).map(f => (
                <button key={f} onClick={() => updateWp({ shuffleFrequency: f })} className={wpCfg.shuffleFrequency === f ? 'flex-1 py-2 rounded-xl text-xs bg-crimson text-white' : 'flex-1 py-2 rounded-xl text-xs glass text-white/70'}>
                  {f === 'tap' ? 'On Tap' : f === 'lock' ? 'On Lock' : f}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5"><span className="text-sm text-white/85">Dynamic Depth Motion</span><Toggle on={wpCfg.dynamicMotion} onChange={v => updateWp({ dynamicMotion: v })} /></div>
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5"><span className="text-sm text-white/85">Blur Home Screen</span><Toggle on={wpCfg.homeBlur} onChange={v => updateWp({ homeBlur: v })} /></div>
          <div className="flex items-center justify-between px-4 py-3"><span className="text-sm text-white/85">Dim in Dark Mode</span><Toggle on={wpCfg.dimDarkMode} onChange={v => updateWp({ dimDarkMode: v })} /></div>
        </div>
      </div>

      {/* Curated Collections */}
      {collections.map(col => (
        <div key={col} className="mb-5">
          <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5">{col}</div>
          <div className="glass rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SKEGAR_WALLPAPERS.filter(w => w.collection === col).map(wp => {
              const active = wpCfg.mode === 'preset' && wpCfg.presetId === wp.id;
              return (
                <button key={wp.id} onClick={() => updateWp({ mode: 'preset', presetId: wp.id })} className={`rounded-xl overflow-hidden border text-left ${active ? 'border-crimson ring-2 ring-crimson/40' : 'border-white/15'}`}>
                  <div className="h-24 w-full relative overflow-hidden" style={{ background: wp.base }}>
                    <div className="absolute inset-0 blur-xl" style={{ background: wp.layer1 }} />
                    <div className="absolute inset-0 blur-xl" style={{ background: wp.layer2 }} />
                    {active && <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-crimson text-white flex items-center justify-center"><Check size={11} /></span>}
                  </div>
                  <div className="px-2.5 py-1.5 bg-black/45 text-xs text-white/90 truncate">{wp.name}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
