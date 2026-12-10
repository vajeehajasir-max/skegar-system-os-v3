import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { sound } from './sound';
import type {
  Settings, Photo, StashFile, Conversation, RendreModel, Notif, CatalogApp, WindowState, AppId, Mode,
} from './types';
import { byId } from './catalog';

const K = (k: string) => 'skegar.' + k;
const load = <T,>(k: string, d: T): T => {
  try {
    const raw = localStorage.getItem(K(k));
    return raw ? (JSON.parse(raw) as T) : d;
  } catch { return d; }
};
const save = (k: string, v: unknown) => {
  try { localStorage.setItem(K(k), JSON.stringify(v)); } catch { /* full */ }
};

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark', brightness: 85, volume: 62, wifi: true, bluetooth: true,
  airplane: false, hotspot: false, vpn: false, dnd: false, mute: false,
  haptics: true, bootChime: true, camPrivacy: false, ringColor: '#E60026',
  refresh: 120, autoBrightness: false, passcode: '1234', passcodeType: '4digit',
  autoLockMinutes: 5, grid: '4x5', morphSpeed: 1, snapping: true,
  thermal: 'balanced', wallpaper: 0,
};

const SYSTEM_APPS: AppId[] = ['rotary', 'shutter', 'imagery', 'cutline', 'rendre', 'stash', 'console', 'depot', 'ping'];

function seedConversations(): Conversation[] {
  const now = Date.now();
  return [
    { id: 'c1', name: 'Mira Chen', color: '#E60026', pinned: true, unread: 2, messages: [
      { id: 'm1', from: 'them', text: 'Did you render the final UE5 pass?', at: now - 1000 * 60 * 54, reactions: [], kind: 'encrypted' },
      { id: 'm2', from: 'me', text: 'Uploading now — 4K Lumen bounce is gorgeous', at: now - 1000 * 60 * 50, reactions: ['heart'], kind: 'encrypted' },
      { id: 'm3', from: 'them', text: 'Sending the revised topology notes tonight', at: now - 1000 * 60 * 8, reactions: [], kind: 'encrypted' },
    ]},
    { id: 'c2', name: 'Studio Group', color: '#4A90D9', pinned: true, unread: 0, messages: [
      { id: 'm4', from: 'them', text: 'Critique stream at 6?', at: now - 1000 * 60 * 60 * 5, reactions: ['thumbs'], kind: 'sms' },
      { id: 'm5', from: 'me', text: 'In. Bringing the Blender build.', at: now - 1000 * 60 * 60 * 4, reactions: [], kind: 'sms' },
      { id: 'm6', from: 'them', text: '', at: now - 1000 * 60 * 90, reactions: [], kind: 'encrypted', audioSeconds: 14 },
    ]},
    { id: 'c3', name: 'Ilan Vong', color: '#7CE8B5', pinned: false, unread: 1, messages: [
      { id: 'm7', from: 'them', text: 'Your Rendre gallery is blowing up', at: now - 1000 * 60 * 60 * 26, reactions: ['haha'], kind: 'encrypted' },
      { id: 'm8', from: 'me', text: 'The AI critique is brutally honest 😄', at: now - 1000 * 60 * 60 * 25, reactions: [], kind: 'encrypted' },
    ]},
    { id: 'c4', name: 'Depot Weekly', color: '#FFB020', pinned: false, unread: 0, messages: [
      { id: 'm9', from: 'them', text: 'Unreal Engine 5.5 is live in Depot — Lumen improvements across the board.', at: now - 1000 * 60 * 60 * 50, reactions: [], kind: 'sms' },
    ]},
  ];
}

function seedModels(): RendreModel[] {
  const now = Date.now();
  return [
    { id: 'r1', title: 'Crimson Concept Rover', author: 'mira.render', hue: 350, rating: 4.8, includeBg: false, source: 'Imagery import', createdAt: now - 86400000 * 2,
      reviews: [
        { id: 'rv1', user: 'topo_wolf', stars: 5, text: 'Clean edge flow around the wheel arches. Instant classic.', at: now - 86400000 },
        { id: 'rv2', user: 'lumenfan', stars: 4, text: 'Great silhouette — would love a rim-light turntable.', at: now - 3600000 * 20 },
      ],
      mods: [ { id: 'md1', title: 'rover_lowpoly_v2.blend', at: now - 3600000 * 30,
        critique: 'Solid retopology pass — your quad flow around the arches reads clean at 4K. Consider trimming the n-gon on the hood scoop; a 3-quad patch would shade smoother. Lighting contrast in the 3/4 view is doing real work. Keep going, this is close to portfolio-grade.' } ] },
    { id: 'r2', title: 'Glass Atrium Study', author: 'arch.viz', hue: 195, rating: 4.6, includeBg: true, source: 'Shutter capture', createdAt: now - 86400000 * 4,
      reviews: [ { id: 'rv3', user: 'skE_user', stars: 5, text: 'The refraction through the atrium is stunning.', at: now - 86400000 * 2 } ],
      mods: [] },
    { id: 'r3', title: 'Handheld Scanner Prop', author: 'octa.builds', hue: 40, rating: 4.3, includeBg: false, source: 'Imagery import', createdAt: now - 86400000 * 6,
      reviews: [ { id: 'rv4', user: 'mira.render', stars: 4, text: 'Nice hard-surface bevels. Needs a wear pass on the grip.', at: now - 86400000 * 3 } ],
      mods: [ { id: 'md2', title: 'scanner_wear_pass.glb', at: now - 3600000 * 8,
        critique: 'The wear pass on the grip adds instant believability — smart restraint keeping it off the lens housing. Topology under the trigger guard is a bit dense for what it does; dissolving a few loops would drop file size with zero visual cost. Honest score: strong improvement over the original.' } ] },
  ];
}

const SEED_FILES: StashFile[] = [
  { id: 'f1', name: 'crimson_rover_v4.blend', kind: 'blend', folder: 'onmy', size: '184 MB', color: '#E87D0D', createdAt: Date.now() - 86400000 },
  { id: 'f2', name: 'atrium_turntable.glb', kind: 'glb', folder: 'cloud', size: '52 MB', color: '#31A8FF', createdAt: Date.now() - 86400000 * 2 },
  { id: 'f3', name: 'studio_reel_v2.timeline', kind: 'timeline', folder: 'onmy', size: '9 MB', color: '#E60026', createdAt: Date.now() - 86400000 * 3 },
  { id: 'f4', name: 'ue5_lumen_scene.uasset', kind: 'asset', folder: 'cloud', size: '1.2 GB', color: '#66C0F4', createdAt: Date.now() - 86400000 * 4 },
  { id: 'f5', name: 'rover_wireframe.png', kind: 'image', folder: 'onmy', size: '8.4 MB', color: '#FF4D6A', createdAt: Date.now() - 86400000 * 5 },
];

interface Ctx {
  mode: Mode;
  setMode: (m: Mode) => void;
  booted: boolean;
  setBooted: (b: boolean) => void;
  locked: boolean;
  setLocked: (b: boolean) => void;
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  installed: CatalogApp[];
  install: (app: CatalogApp) => void;
  uninstall: (id: string) => void;
  photos: Photo[];
  addPhoto: (p: Photo) => void;
  files: StashFile[];
  addFile: (f: StashFile) => void;
  trashFile: (id: string) => void;
  restoreFile: (id: string) => void;
  conversations: Conversation[];
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
  models: RendreModel[];
  addModel: (m: RendreModel) => void;
  addReview: (modelId: string, review: RendreReview) => void;
  addMod: (modelId: string, mod: RendreMod) => void;
  notifs: Notif[];
  pushNotif: (n: Omit<Notif, 'id' | 'at'>) => void;
  clearNotifs: () => void;
  openApp: AppId | null;
  setOpenApp: (a: AppId | null) => void;
  windows: WindowState[];
  setWindows: React.Dispatch<React.SetStateAction<WindowState[]>>;
  camActive: boolean;
  setCamActive: (b: boolean) => void;
  wiggle: boolean;
  setWiggle: (b: boolean) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function useOS() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useOS outside provider');
  return c;
}

export function OSProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>('tablet');
  const [booted, setBooted] = useState(false);
  const [locked, setLocked] = useState(true);
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...load('settings', {}) }));
  const [installedIds, setInstalledIds] = useState<string[]>(() => load('installed', ['youtube', 'spotify', 'discord']));
  const [photos, setPhotos] = useState<Photo[]>(() => load('photos', []));
  const [files, setFiles] = useState<StashFile[]>(() => load('files', SEED_FILES));
  const [conversations, setConversations] = useState<Conversation[]>(() => load('convs', seedConversations()));
  const [models, setModels] = useState<RendreModel[]>(() => load('models', seedModels()));
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [openApp, setOpenApp] = useState<AppId | null>(null);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [camActive, setCamActive] = useState(false);
  const [wiggle, setWiggle] = useState(false);

  useEffect(() => { sound.muted = settings.mute; }, [settings.mute]);
  useEffect(() => save('settings', settings), [settings]);
  useEffect(() => save('installed', installedIds), [installedIds]);
  useEffect(() => save('photos', photos.slice(0, 60)), [photos]);
  useEffect(() => save('files', files), [files]);
  useEffect(() => save('convs', conversations), [conversations]);
  useEffect(() => save('models', models), [models]);

  const installed = useMemo(
    () => installedIds.map(byId).filter((a): a is CatalogApp => Boolean(a)),
    [installedIds],
  );

  const value: Ctx = {
    mode, setMode, booted, setBooted, locked, setLocked,
    settings,
    update: patch => setSettings(s => ({ ...s, ...patch })),
    resetSettings: () => setSettings(DEFAULT_SETTINGS),
    installed,
    install: app => { setInstalledIds(ids => (ids.includes(app.id) ? ids : [...ids, app.id])); sound.pop(); },
    uninstall: id => setInstalledIds(ids => ids.filter(x => x !== id)),
    photos, addPhoto: p => setPhotos(ps => [p, ...ps]),
    files,
    addFile: f => setFiles(fs => [f, ...fs]),
    trashFile: id => setFiles(fs => fs.map(f => (f.id === id ? { ...f, folder: 'trash' } : f))),
    restoreFile: id => setFiles(fs => fs.map(f => (f.id === id ? { ...f, folder: 'onmy' } : f))),
    conversations, setConversations,
    models,
    addModel: m => setModels(ms => [m, ...ms]),
    addReview: (modelId, review) => setModels(ms => ms.map(m => (m.id === modelId ? { ...m, reviews: [...m.reviews, review] } : m))),
    addMod: (modelId, mod) => setModels(ms => ms.map(m => (m.id === modelId ? { ...m, mods: [...m.mods, mod] } : m))),
    notifs,
    pushNotif: n => setNotifs(ns => [{ ...n, id: Math.random().toString(36).slice(2), at: Date.now() }, ...ns].slice(0, 30)),
    clearNotifs: () => setNotifs([]),
    openApp, setOpenApp,
    windows, setWindows,
    camActive, setCamActive,
    wiggle, setWiggle,
  };

  return React.createElement(StoreCtx.Provider, { value }, children);
}

export { SYSTEM_APPS, DEFAULT_SETTINGS };
