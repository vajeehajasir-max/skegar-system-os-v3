export type Mode = 'tablet' | 'desktop';
export type Theme = 'dark' | 'crimson' | 'white';

export interface Settings {
  theme: Theme;
  brightness: number;
  volume: number;
  wifi: boolean;
  bluetooth: boolean;
  airplane: boolean;
  hotspot: boolean;
  vpn: boolean;
  dnd: boolean;
  mute: boolean;
  haptics: boolean;
  bootChime: boolean;
  camPrivacy: boolean;
  ringColor: string;
  refresh: 60 | 120;
  autoBrightness: boolean;
  passcode: string;
  passcodeType: '4digit' | '6digit' | 'alpha';
  autoLockMinutes: number;
  grid: '4x5' | '5x6';
  morphSpeed: number;
  snapping: boolean;
  thermal: 'balanced' | 'unleashed';
  wallpaper: number;
}

export interface Photo {
  id: string;
  dataUrl: string;
  url?: string;
  title?: string;
  filter?: string;
  mode?: string;
  iso: number;
  shutter: string;
  fStop: string;
  createdAt: number;
}

export type FileKind = 'blend' | 'glb' | 'timeline' | 'image' | 'asset' | 'doc' | 'audio' | 'video';

export interface StashFile {
  id: string;
  name: string;
  kind: FileKind;
  folder: 'onmy' | 'cloud' | 'trash';
  size: string;
  color: string;
  dataUrl?: string;
  content?: string;
  sourceApp?: string;
  createdAt: number;
}

export interface MsgAttachment {
  type: 'photo' | 'model' | 'file';
  name: string;
  dataUrl?: string;
}

export interface Message {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: number;
  reactions: string[];
  replyToId?: string;
  effect?: 'slam' | 'gentle' | 'ink' | 'pulse';
  audioSeconds?: number;
  audioUrl?: string;
  kind: 'encrypted' | 'sms';
  attachment?: MsgAttachment;
}

export interface Conversation {
  id: string;
  name: string;
  color: string;
  pinned: boolean;
  unread: number;
  messages: Message[];
}

export interface RendreReview { id: string; user: string; stars: number; text: string; at: number; }
export interface RendreMod { id: string; title: string; at: number; critique?: string; }
export interface RendreModel {
  id: string;
  title: string;
  author: string;
  hue: number;
  rating: number;
  includeBg: boolean;
  source: string;
  shape?: 'cube' | 'icosphere' | 'torus' | 'rover';
  sourceImage?: string;
  reviews: RendreReview[];
  mods: RendreMod[];
  mine?: boolean;
  createdAt: number;
}

export interface Notif { id: string; app: string; title: string; body: string; at: number; }

export type WorkspaceKind =
  | 'docs' | 'sheet' | 'slides' | 'canvas' | 'chat' | 'feed' | 'mail'
  | 'media' | 'stream' | 'notes' | 'game' | 'browser' | 'files'
  | 'map' | 'synth' | 'cutline' | 'blender' | 'unreal';

export type Category = 'Pro Workstation' | '3D & Creative' | 'Utilities' | 'Games' | 'Social' | 'Entertainment' | 'Productivity';

export interface CatalogApp {
  id: string;
  name: string;
  publisher: string;
  category: Category;
  rating: number;
  sizeGB: string;
  desc: string;
  glyph: string;
  icon?: string;
  bg: string;
  fg?: string;
  kind: WorkspaceKind;
  featured?: string;
  workstation?: boolean;
}

export interface WindowState {
  id: string;
  x: number; y: number; w: number; h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export type AppId =
  | 'rotary' | 'shutter' | 'imagery' | 'cutline' | 'rendre' | 'stash'
  | 'console' | 'depot' | 'ping' | 'blender' | 'unreal'
  | string;
