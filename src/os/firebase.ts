import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  type Firestore,
} from 'firebase/firestore';

export interface SkegarCloudProfile {
  uid: string;
  displayName: string;
  handle: string;
  email: string;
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
  participants: string[];
  text: string;
  at: number;
  bridgeTag?: 'SkEGAR' | 'iMessage Bridge' | 'WhatsApp Bridge';
}

// 1. PASTE YOUR 6 FIREBASE CONFIG VALUES HERE
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

const isFirebaseEnabled = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
let db: Firestore | null = null;

if (isFirebaseEnabled) {
  const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  db = getFirestore(app);
}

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

function readLocalUsers(): SkegarCloudProfile[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocalUsers(users: SkegarCloudProfile[]) {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
}

function upsertLocalUser(profile: SkegarCloudProfile) {
  const users = readLocalUsers().filter(u => u.uid !== profile.uid);
  writeLocalUsers([...users, profile]);
}

export function getActiveSession(): SkegarCloudProfile | null {
  try {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) return null;
    return readLocalUsers().find(u => u.uid === uid) || null;
  } catch {
    return null;
  }
}

export function signOutSkegarId() {
  localStorage.removeItem(SESSION_KEY);
}

export async function createSkegarAccount(params: {
  displayName: string;
  handle: string;
  password: string;
  linkedGoogle?: string;
  linkedApple?: string;
  pingBridge: 'imessage' | 'whatsapp' | 'none';
}): Promise<{ ok: true; profile: SkegarCloudProfile } | { ok: false; error: string }> {
  const cleanHandle = params.handle.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (cleanHandle.length < 2) return { ok: false, error: 'Handle must be at least 2 characters.' };
  if (params.password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };

  if (db) {
    const existingSnap = await getDoc(doc(db, 'skegar_users', cleanHandle));
    if (existingSnap.exists()) {
      return { ok: false, error: `${cleanHandle}@skegar.one is already taken.` };
    }
  } else if (readLocalUsers().some(u => u.handle === cleanHandle)) {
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

  if (db) {
    await setDoc(doc(db, 'skegar_users', cleanHandle), profile);
  }
  upsertLocalUser(profile);
  localStorage.setItem(SESSION_KEY, profile.uid);
  return { ok: true, profile };
}

export async function signInSkegarAccount(
  handleOrEmail: string,
  password: string,
): Promise<{ ok: true; profile: SkegarCloudProfile } | { ok: false; error: string }> {
  const clean = handleOrEmail.toLowerCase().replace('@skegar.one', '').trim();
  let found: SkegarCloudProfile | undefined;

  if (db) {
    const snap = await getDoc(doc(db, 'skegar_users', clean));
    if (snap.exists()) found = snap.data() as SkegarCloudProfile;
  } else {
    found = readLocalUsers().find(u => u.handle === clean);
  }

  if (!found) return { ok: false, error: `No SkEGAR ID found for ${clean}@skegar.one` };
  if (found.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Incorrect password. Verification failed.' };
  }

  upsertLocalUser(found);
  localStorage.setItem(SESSION_KEY, found.uid);
  return { ok: true, profile: found };
}

export async function updateSkegarProfile(
  uid: string,
  patch: Partial<Omit<SkegarCloudProfile, 'uid' | 'passwordHash'>>,
): Promise<SkegarCloudProfile | null> {
  const current = readLocalUsers().find(u => u.uid === uid);
  if (!current) return null;
  const updated: SkegarCloudProfile = { ...current, ...patch };

  if (db) {
    await updateDoc(doc(db, 'skegar_users', current.handle), patch);
  }
  upsertLocalUser(updated);
  return updated;
}

export async function changeSkegarPassword(
  uid: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (newPassword.length < 4) return { ok: false, error: 'New password must be at least 4 characters.' };
  const user = readLocalUsers().find(u => u.uid === uid);
  if (!user) return { ok: false, error: 'Account not found.' };
  if (user.passwordHash !== simpleHash(currentPassword)) {
    return { ok: false, error: 'Current password verification failed.' };
  }

  const nextHash = simpleHash(newPassword);
  if (db) {
    await updateDoc(doc(db, 'skegar_users', user.handle), { passwordHash: nextHash });
  }
  upsertLocalUser({ ...user, passwordHash: nextHash });
  return { ok: true };
}

export async function deleteSkegarAccount(
  uid: string,
  currentPassword: string,
  confirmHandle: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = readLocalUsers().find(u => u.uid === uid);
  if (!user) return { ok: false, error: 'Account not found.' };
  if (user.passwordHash !== simpleHash(currentPassword)) {
    return { ok: false, error: 'Password verification failed.' };
  }
  if (confirmHandle.toLowerCase().replace('@skegar.one', '').trim() !== user.handle) {
    return { ok: false, error: `Type "${user.handle}" to confirm permanent deletion.` };
  }

  if (db) {
    await deleteDoc(doc(db, 'skegar_users', user.handle));
  }
  writeLocalUsers(readLocalUsers().filter(u => u.uid !== uid));
  localStorage.removeItem(SESSION_KEY);
  return { ok: true };
}

export async function listRegisteredAccounts(excludeUid?: string): Promise<SkegarCloudProfile[]> {
  if (db) {
    const snap = await getDocs(collection(db, 'skegar_users'));
    return snap.docs
      .map(d => d.data() as SkegarCloudProfile)
      .filter(u => u.uid !== excludeUid);
  }
  return readLocalUsers().filter(u => u.uid !== excludeUid);
}

export async function sendCloudMessage(
  msg: Omit<CloudDirectMessage, 'id' | 'at' | 'participants'>,
): Promise<CloudDirectMessage> {
  const payload = {
    ...msg,
    participants: [msg.fromHandle, msg.toHandle].sort(),
    at: Date.now(),
  };

  if (db) {
    const ref = await addDoc(collection(db, 'ping_messages'), payload);
    return { ...payload, id: ref.id };
  }

  const full: CloudDirectMessage = {
    ...payload,
    id: 'msg_' + Math.random().toString(36).slice(2, 10),
  };
  try {
    const prev: CloudDirectMessage[] = JSON.parse(localStorage.getItem(MESSAGES_DB_KEY) || '[]');
    localStorage.setItem(MESSAGES_DB_KEY, JSON.stringify([...prev, full]));
  } catch {}
  return full;
}

export function subscribeToCloudThread(
  handleA: string,
  handleB: string,
  onUpdate: (messages: CloudDirectMessage[]) => void,
): () => void {
  const pair = [handleA, handleB].sort();
  if (db) {
    const q = query(
      collection(db, 'ping_messages'),
      where('participants', '==', pair),
      orderBy('at', 'asc'),
    );
    return onSnapshot(q, snap => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<CloudDirectMessage, 'id'>) }));
      onUpdate(msgs);
    });
  }

  try {
    const all: CloudDirectMessage[] = JSON.parse(localStorage.getItem(MESSAGES_DB_KEY) || '[]');
    onUpdate(
      all.filter(
        m =>
          (m.fromHandle === handleA && m.toHandle === handleB) ||
          (m.fromHandle === handleB && m.toHandle === handleA),
      ),
    );
  } catch {
    onUpdate([]);
  }
  return () => {};
}
