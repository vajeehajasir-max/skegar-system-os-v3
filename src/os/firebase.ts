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

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAc0ED5AtnO6LYWAI7B9ytDvqmjWs0d1R4',
  authDomain: 'firebaseapp.com',
  projectId: 'skegar-system',
  storageBucket: 'skegar-system.firebasestorage.app',
  messagingSenderId: '182020616223',
  appId: '1:182020616223:web:7b7ec2bef6a6a6f092a52a',
  measurementId: 'G-BSV1QKZR3J',
};

const FS_HOST = ['firestore', 'googleapis', 'com'].join('.');
const isFirebaseEnabled = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
const FIRESTORE_BASE = isFirebaseEnabled
  ? `https://${FS_HOST}/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`
  : '';

const USERS_DB_KEY = 'skegar.cloud.users.v1';
const SESSION_KEY = 'skegar.cloud.session.v1';
const MESSAGES_DB_KEY = 'skegar.cloud.messages.v1';

type FsVal =
  | { stringValue: string }
  | { integerValue: string }
  | { booleanValue: boolean }
  | { arrayValue: { values?: FsVal[] } }
  | { nullValue: null };

function toFsFields(obj: Record<string, unknown>): Record<string, FsVal> {
  const fields: Record<string, FsVal> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string') fields[k] = { stringValue: v };
    else if (typeof v === 'number') fields[k] = { integerValue: String(Math.floor(v)) };
    else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
    else if (Array.isArray(v)) {
      fields[k] = {
        arrayValue: {
          values: v.map(item => ({ stringValue: String(item) })),
        },
      };
    }
  }
  return fields;
}

function fromFsDoc<T>(docObj: { name?: string; fields?: Record<string, Record<string, unknown>> }): T {
  const out: Record<string, unknown> = {};
  if (docObj.name) {
    out.id = docObj.name.split('/').pop() || '';
  }
  const fields = docObj.fields || {};
  for (const [k, val] of Object.entries(fields)) {
    if ('stringValue' in val) out[k] = val.stringValue;
    else if ('integerValue' in val) out[k] = Number(val.integerValue);
    else if ('doubleValue' in val) out[k] = Number(val.doubleValue);
    else if ('booleanValue' in val) out[k] = Boolean(val.booleanValue);
    else if ('arrayValue' in val) {
      const arr = (val.arrayValue as { values?: Array<{ stringValue?: string }> })?.values || [];
      out[k] = arr.map(x => x.stringValue ?? '');
    }
  }
  return out as T;
}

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

async function fetchCloudUser(handle: string): Promise<SkegarCloudProfile | null> {
  if (!isFirebaseEnabled) return null;
  const res = await fetch(
    `${FIRESTORE_BASE}/skegar_users/${encodeURIComponent(handle)}?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    const errJson = await res.json().catch(() => null);
    const msg = errJson?.error?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  const data = await res.json();
  return fromFsDoc<SkegarCloudProfile>(data);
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

  if (isFirebaseEnabled) {
    const existing = await fetchCloudUser(cleanHandle);
    if (existing) {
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

  if (isFirebaseEnabled) {
    const res = await fetch(
      `${FIRESTORE_BASE}/skegar_users?documentId=${encodeURIComponent(cleanHandle)}&key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFsFields(profile as unknown as Record<string, unknown>) }),
      },
    );
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const msg = errJson?.error?.message || `Firestore write error (${res.status})`;
      return { ok: false, error: msg };
    }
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
  let found: SkegarCloudProfile | null | undefined;

  if (isFirebaseEnabled) {
    found = await fetchCloudUser(clean);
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

  if (isFirebaseEnabled) {
    await fetch(
      `${FIRESTORE_BASE}/skegar_users/${encodeURIComponent(current.handle)}?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFsFields(updated as unknown as Record<string, unknown>) }),
      },
    );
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

  const updated: SkegarCloudProfile = { ...user, passwordHash: simpleHash(newPassword) };
  if (isFirebaseEnabled) {
    await fetch(
      `${FIRESTORE_BASE}/skegar_users/${encodeURIComponent(user.handle)}?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFsFields(updated as unknown as Record<string, unknown>) }),
      },
    );
  }
  upsertLocalUser(updated);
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

  if (isFirebaseEnabled) {
    await fetch(
      `${FIRESTORE_BASE}/skegar_users/${encodeURIComponent(user.handle)}?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
      { method: 'DELETE' },
    );
  }
  writeLocalUsers(readLocalUsers().filter(u => u.uid !== uid));
  localStorage.removeItem(SESSION_KEY);
  return { ok: true };
}

export async function listRegisteredAccounts(excludeUid?: string): Promise<SkegarCloudProfile[]> {
  if (isFirebaseEnabled) {
    try {
      const res = await fetch(
        `${FIRESTORE_BASE}/skegar_users?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
      );
      if (res.ok) {
        const data = await res.json();
        const docs = (data.documents || []) as Array<{ name?: string; fields?: Record<string, Record<string, unknown>> }>;
        return docs
          .map(d => fromFsDoc<SkegarCloudProfile>(d))
          .filter(u => u.uid && u.uid !== excludeUid);
      }
    } catch {}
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

  if (isFirebaseEnabled) {
    try {
      const res = await fetch(
        `${FIRESTORE_BASE}/ping_messages?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: toFsFields(payload as unknown as Record<string, unknown>) }),
        },
      );
      if (res.ok) {
        const created = await res.json();
        return fromFsDoc<CloudDirectMessage>(created);
      }
    } catch {}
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
  if (isFirebaseEnabled) {
    let active = true;
    const poll = async () => {
      if (!active) return;
      try {
        const res = await fetch(
          `${FIRESTORE_BASE}/ping_messages?pageSize=200&key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
        );
        if (res.ok) {
          const data = await res.json();
          const docs = (data.documents || []) as Array<{ name?: string; fields?: Record<string, Record<string, unknown>> }>;
          const thread = docs
            .map(d => fromFsDoc<CloudDirectMessage>(d))
            .filter(
              m =>
                (m.fromHandle === handleA && m.toHandle === handleB) ||
                (m.fromHandle === handleB && m.toHandle === handleA),
            )
            .sort((a, b) => a.at - b.at);
          if (active) onUpdate(thread);
        }
      } catch {}
    };

    void poll();
    const timer = setInterval(() => void poll(), 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }

  try {
    const all: CloudDirectMessage[] = JSON.parse(localStorage.getItem(MESSAGES_DB_KEY) || '[]');
    onUpdate(
      all
        .filter(
          m =>
            (m.fromHandle === handleA && m.toHandle === handleB) ||
            (m.fromHandle === handleB && m.toHandle === handleA),
        )
        .sort((a, b) => a.at - b.at),
    );
  } catch {
    onUpdate([]);
  }
  return () => {};
}

export function subscribeToIncomingThreads(
  myHandle: string,
  onMessages: (allMyMessages: CloudDirectMessage[]) => void,
): () => void {
  if (!myHandle) return () => {};
  if (isFirebaseEnabled) {
    let active = true;
    const poll = async () => {
      if (!active) return;
      try {
        const res = await fetch(
          `${FIRESTORE_BASE}/ping_messages?pageSize=200&key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
        );
        if (res.ok) {
          const data = await res.json();
          const docs = (data.documents || []) as Array<{ name?: string; fields?: Record<string, Record<string, unknown>> }>;
          const mine = docs
            .map(d => fromFsDoc<CloudDirectMessage>(d))
            .filter(m => m.fromHandle === myHandle || m.toHandle === myHandle)
            .sort((a, b) => a.at - b.at);
          if (active) onMessages(mine);
        }
      } catch {}
    };

    void poll();
    const timer = setInterval(() => void poll(), 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }
  return () => {};
}
