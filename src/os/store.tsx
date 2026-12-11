import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { sound } from './sound';
import type {
  Settings, Photo, StashFile, Conversation, RendreModel, RendreReview, RendreMod,
  Notif, CatalogApp, WindowState, AppId, Mode,
} from './types';
import { byId } from './catalog';

export interface SkegarAccount {
  displayName: string;
  handle: string;
  avatar?: string;
  tier: string;
}

const DEFAULT_ACCOUNT: SkegarAccount = {
  displayName: 'Ilan',
  handle: 'ilan',
  tier: 'SkEGAR One · Founder Edition',
};

const K = (k: string) => 'skegar.clean.' + k;
const load = <T,>(k: string, d: T): T => {
  try {
    const raw = localStorage.getItem(K(k));
    return raw ? (JSON.parse(raw) as T) : d;
  } catch {
    return d;
  }
};
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(K(k), JSON.stringify(v));
  } catch { /* storage quota */ }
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

interface Ctx {
  account: SkegarAccount;
  updateAccount: (patch: Partial<SkegarAccount>) => void;
  skegarAddress: string;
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
  deletePhoto: (id: string) => void;
  files: StashFile[];
  addFile: (f: StashFile) => void;
  updateFile: (id: string, patch: Partial<StashFile>) => void;
  trashFile: (id: string) => void;
  restoreFile: (id: string) => void;
  deleteFileForever: (id: string) => void;
  activeFile: StashFile | null;
  openFileInApp: (file: StashFile) => void;
  clearActiveFile: () => void;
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
  const [account, setAccount] = useState<SkegarAccount>(() => ({ ...DEFAULT_ACCOUNT, ...load('account', {}) }));
  const [mode, setMode] = useState<Mode>('tablet');
  const [booted, setBooted] = useState(false);
  const [locked, setLocked] = useState(true);
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...load('settings', {}) }));
  const [installedIds, setInstalledIds] = useState<string[]>(() => load('installed', []));
  const [photos, setPhotos] = useState<Photo[]>(() => load('photos', []));
  const [files, setFiles] = useState<StashFile[]>(() => load('files', []));
  const [activeFile, setActiveFile] = useState<StashFile | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>(() => load('convs', []));
  const [models, setModels] = useState<RendreModel[]>(() => load('models', []));
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [openApp, setOpenApp] = useState<AppId | null>(null);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [camActive, setCamActive] = useState(false);
  const [wiggle, setWiggle] = useState(false);

  useEffect(() => { sound.muted = settings.mute; }, [settings.mute]);
  useEffect(() => save('account', account), [account]);
  useEffect(() => save('settings', settings), [settings]);
  useEffect(() => save('installed', installedIds), [installedIds]);
  useEffect(() => save('photos', photos.slice(0, 60)), [photos]);
  useEffect(() => save('files', files.slice(0, 80)), [files]);
  useEffect(() => save('convs', conversations), [conversations]);
  useEffect(() => save('models', models), [models]);

  const installed = useMemo(
    () => installedIds.map(byId).filter((a): a is CatalogApp => Boolean(a)),
    [installedIds],
  );

  const cleanHandle = (account.handle || 'user').toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'user';
  const skegarAddress = `${cleanHandle}@skegar.one`;

  const openFileInApp = (file: StashFile) => {
    setActiveFile(file);
    if (file.kind === 'image') setOpenApp('imagery');
    else if (file.kind === 'timeline' || file.kind === 'video') setOpenApp('cutline');
    else if (file.kind === 'glb' || file.kind === 'blend') setOpenApp('rendre');
    else if (file.kind === 'audio') setOpenApp('rotary');
    else setOpenApp('stash');
  };

  const value: Ctx = {
    account,
    updateAccount: patch => setAccount(a => ({ ...a, ...patch })),
    skegarAddress,
    mode, setMode, booted, setBooted, locked, setLocked,
    settings,
    update: patch => setSettings(s => ({ ...s, ...patch })),
    resetSettings: () => setSettings(DEFAULT_SETTINGS),
    installed,
    install: app => { setInstalledIds(ids => (ids.includes(app.id) ? ids : [...ids, app.id])); sound.pop(); },
    uninstall: id => setInstalledIds(ids => ids.filter(x => x !== id)),
    photos,
    addPhoto: p => setPhotos(ps => [p, ...ps]),
    deletePhoto: id => setPhotos(ps => ps.filter(p => p.id !== id)),
    files,
    addFile: f => setFiles(fs => [f, ...fs]),
    updateFile: (id, patch) => setFiles(fs => fs.map(f => (f.id === id ? { ...f, ...patch } : f))),
    trashFile: id => setFiles(fs => fs.map(f => (f.id === id ? { ...f, folder: 'trash' } : f))),
    restoreFile: id => setFiles(fs => fs.map(f => (f.id === id ? { ...f, folder: 'onmy' } : f))),
    deleteFileForever: id => setFiles(fs => fs.filter(f => f.id !== id)),
    activeFile,
    openFileInApp,
    clearActiveFile: () => setActiveFile(null),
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
