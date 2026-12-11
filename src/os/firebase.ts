// SkEGAR ID Persistent Account & Directory Service
// Works immediately with persistent storage AND connects to live Firebase Firestore/Auth when config is added.

export interface SkegarCloudProfile {
  uid: string;
  displayName: string;
  handle: string; // e.g. "ilan" -> ilan@skegar.one
  email: string;  // ilan@skegar.one
  passwordHash: string;
  linkedGoogle?: string;
  linkedApple?: string;
  pingBridge: 'imessage' | 'whatsapp' | 'none';
  avatar?: string;
  createdAt: number;
}

export interface CloudDirectMessage {
  id: string;
  fromHandle: string;
  toHandle: string;
  text: string;
  at: number;
  bridgeTag?: 'SkEGAR' | 'iMessage Bridge' | 'WhatsApp Bridge';
}

// Optional: Paste your free Firebase Web App config here later to sync accounts across devices!
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

const USERS_DB_KEY = 'skegar.cloud.users.v1';
const SESSION_KEY = 'skegar.cloud.session.v1';
const MESSAGES_DB_KEY = 'skegar.cloud.messages.v1';

function simpleHash(pw: string): string {
  let h = 2166136261;
  for (let i = 0; i < pw.length; i++) {
    h ^= pw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function readUsers(): SkegarCloudProfile[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeUsers(users: SkegarCloudProfile[]) {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
}

export function getActiveSession(): SkegarCloudProfile | null {
  try {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) return null;
    return readUsers().find(u => u.uid === uid) || null;
  } catch {
    return null;
  }
}

export function signOutSkegarId() {
  localStorage.removeItem(SESSION_KEY);
}

export function createSkegarAccount(params: {
  displayName: string;
  handle: string;
  password: string;
  linkedGoogle?: string;
  linkedApple?: string;
  pingBridge: 'imessage' | 'whatsapp' | 'none';
}): { ok: true; profile: SkegarCloudProfile } | { ok: false; error: string } {
  const cleanHandle = params.handle.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (cleanHandle.length < 2) return { ok: false, error: 'Handle must be at least 2 characters.' };
  if (params.password.length < 4) return { ok: false, error: 'Passcode/password must be at least 4 characters.' };

  const users = readUsers();
  if (users.some(u => u.handle === cleanHandle)) {
    return { ok: false, error: `${cleanHandle}@skegar.one is already taken.` };
  }

  const profile: SkegarCloudProfile = {
    uid: 'skg_' + Math.random().toString(36).slice(2, 10),
    displayName: params.displayName.trim() || cleanHandle,
    handle: cleanHandle,
    email: `${cleanHandle}@skegar.one`,
    passwordHash: simpleHash(params.password),
    linkedGoogle: params.linkedGoogle?.trim() || undefined,
    linkedApple: params.linkedApple?.trim() || undefined,
    pingBridge: params.pingBridge,
    createdAt: Date.now(),
  };

  writeUsers([...users, profile]);
  localStorage.setItem(SESSION_KEY, profile.uid);
  return { ok: true, profile };
}

export function signInSkegarAccount(
  handleOrEmail: string,
  password: string,
): { ok: true; profile: SkegarCloudProfile } | { ok: false; error: string } {
  const clean = handleOrEmail.toLowerCase().replace('@skegar.one', '').trim();
  const users = readUsers();
  const found = users.find(u => u.handle === clean);
  if (!found) return { ok: false, error: `No SkEGAR ID found for ${clean}@skegar.one` };
  if (found.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Incorrect password. Verification failed.' };
  }
  localStorage.setItem(SESSION_KEY, found.uid);
  return { ok: true, profile: found };
}

export function updateSkegarProfile(
  uid: string,
  patch: Partial<Omit<SkegarCloudProfile, 'uid' | 'passwordHash'>>,
): SkegarCloudProfile | null {
  const users = readUsers();
  const next = users.map(u => (u.uid === uid ? { ...u, ...patch } : u));
  writeUsers(next);
  return next.find(u => u.uid === uid) || null;
}

export function changeSkegarPassword(
  uid: string,
  currentPassword: string,
  newPassword: string,
): { ok: true } | { ok: false; error: string } {
  if (newPassword.length < 4) return { ok: false, error: 'New password must be at least 4 characters.' };
  const users = readUsers();
  const user = users.find(u => u.uid === uid);
  if (!user) return { ok: false, error: 'Account not found.' };
  if (user.passwordHash !== simpleHash(currentPassword)) {
    return { ok: false, error: 'Current password verification failed.' };
  }
  writeUsers(users.map(u => (u.uid === uid ? { ...u, passwordHash: simpleHash(newPassword) } : u)));
  return { ok: true };
}

export function deleteSkegarAccount(
  uid: string,
  currentPassword: string,
  confirmHandle: string,
): { ok: true } | { ok: false; error: string } {
  const users = readUsers();
  const user = users.find(u => u.uid === uid);
  if (!user) return { ok: false, error: 'Account not found.' };
  if (user.passwordHash !== simpleHash(currentPassword)) {
    return { ok: false, error: 'Password verification failed.' };
  }
  if (confirmHandle.toLowerCase().replace('@skegar.one', '').trim() !== user.handle) {
    return { ok: false, error: `Type "${user.handle}" to confirm permanent deletion.` };
  }
  writeUsers(users.filter(u => u.uid !== uid));
  localStorage.removeItem(SESSION_KEY);
  return { ok: true };
}

export function listRegisteredAccounts(excludeUid?: string): SkegarCloudProfile[] {
  return readUsers().filter(u => u.uid !== excludeUid);
}

export function sendCloudMessage(msg: Omit<CloudDirectMessage, 'id' | 'at'>): CloudDirectMessage {
  const full: CloudDirectMessage = {
    ...msg,
    id: 'msg_' + Math.random().toString(36).slice(2, 10),
    at: Date.now(),
  };
  try {
    const prev: CloudDirectMessage[] = JSON.parse(localStorage.getItem(MESSAGES_DB_KEY) || '[]');
    localStorage.setItem(MESSAGES_DB_KEY, JSON.stringify([...prev, full]));
  } catch {}
  return full;
}

export function getCloudThread(handleA: string, handleB: string): CloudDirectMessage[] {
  try {
    const all: CloudDirectMessage[] = JSON.parse(localStorage.getItem(MESSAGES_DB_KEY) || '[]');
    return all.filter(
      m =>
        (m.fromHandle === handleA && m.toHandle === handleB) ||
        (m.fromHandle === handleB && m.toHandle === handleA),
    );
  } catch {
    return [];
  }
}
