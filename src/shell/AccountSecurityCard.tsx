import React, { useState } from 'react';
import { KeyRound, LogOut, ShieldAlert, Trash2 } from 'lucide-react';
import {
  changeSkegarPassword,
  deleteSkegarAccount,
  getActiveSession,
  signOutSkegarId,
  updateSkegarProfile,
} from '../os/firebase';

export function AccountSecurityCard() {
  const [session, setSession] = useState(getActiveSession);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [delPw, setDelPw] = useState('');
  const [delHandle, setDelHandle] = useState('');
  const [delConfirmOpen, setDelConfirmOpen] = useState(false);
  const [delErr, setDelErr] = useState<string | null>(null);

  const [googleEmail, setGoogleEmail] = useState(session?.linkedGoogle || '');
  const [appleEmail, setAppleEmail] = useState(session?.linkedApple || '');

  if (!session) return null;

  const saveEcosystem = () => {
    const updated = updateSkegarProfile(session.uid, {
      linkedGoogle: googleEmail.trim() || undefined,
      linkedApple: appleEmail.trim() || undefined,
    });
    if (updated) setSession(updated);
  };

  const handlePasswordChange = () => {
    const res = changeSkegarPassword(session.uid, curPw, newPw);
    if (!res.ok) {
      setPwMsg({ ok: false, text: res.error });
      return;
    }
    setCurPw('');
    setNewPw('');
    setPwMsg({ ok: true, text: 'SkEGAR ID password verified and updated.' });
  };

  const handleDelete = () => {
    const res = deleteSkegarAccount(session.uid, delPw, delHandle);
    if (!res.ok) {
      setDelErr(res.error);
      return;
    }
    location.reload();
  };

  return (
    <div className="space-y-5 mt-5">
      {/* Linked Google & Apple Accounts + Ping Bridge */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5">
          Linked Ecosystem & Ping Sync
        </div>
        <div className="glass rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <div className="text-[10px] text-white/45 mb-1">Google Account (Auto-Sign-In)</div>
              <input
                value={googleEmail}
                onChange={e => setGoogleEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full glass rounded-xl px-3 py-1.5 text-xs text-white bg-transparent outline-none"
              />
            </div>
            <div>
              <div className="text-[10px] text-white/45 mb-1">Apple ID</div>
              <input
                value={appleEmail}
                onChange={e => setAppleEmail(e.target.value)}
                placeholder="you@icloud.com"
                className="w-full glass rounded-xl px-3 py-1.5 text-xs text-white bg-transparent outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const u = updateSkegarProfile(session.uid, { pingBridge: 'imessage' });
                  if (u) setSession(u);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                  session.pingBridge === 'imessage' ? 'bg-crimson text-white' : 'glass text-white/70'
                }`}
              >
                iMessage Sync (Recommended)
              </button>
              <button
                onClick={() => {
                  const u = updateSkegarProfile(session.uid, { pingBridge: 'whatsapp' });
                  if (u) setSession(u);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                  session.pingBridge === 'whatsapp' ? 'bg-crimson text-white' : 'glass text-white/70'
                }`}
              >
                WhatsApp Sync
              </button>
            </div>
            <button onClick={saveEcosystem} className="text-xs text-crimson-light font-semibold">
              Save Links
            </button>
          </div>
        </div>
      </div>

      {/* Verified Password Change */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5 flex items-center gap-1">
          <KeyRound size={11} /> Change SkEGAR ID Password
        </div>
        <div className="glass rounded-2xl p-4 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="password"
              value={curPw}
              onChange={e => setCurPw(e.target.value)}
              placeholder="Verify current password"
              className="glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
            />
            <input
              type="password"
              value={newPw}
              onChange={e => setNewPw(e.target.value)}
              placeholder="New password (min 4 chars)"
              className="glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className={`text-xs ${pwMsg?.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {pwMsg?.text || ''}
            </span>
            <button
              onClick={handlePasswordChange}
              className="px-4 py-1.5 rounded-xl bg-crimson text-xs font-semibold text-white"
            >
              Verify & Update Password
            </button>
          </div>
        </div>
      </div>

      {/* Manual Sign Out & Verified Permanent Deletion */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-white/40 px-1 mb-1.5">
          Session & Account Danger Zone
        </div>
        <div className="glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">Manual Sign Out</div>
              <div className="text-[11px] text-white/50">
                Your SkEGAR ID stays signed in across restarts unless you sign out here.
              </div>
            </div>
            <button
              onClick={() => {
                signOutSkegarId();
                location.reload();
              }}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>

          <div className="pt-3 border-t border-white/10">
            {!delConfirmOpen ? (
              <button
                onClick={() => setDelConfirmOpen(true)}
                className="text-xs text-rose-400 hover:underline flex items-center gap-1.5 font-medium"
              >
                <Trash2 size={13} /> Permanently Delete {session.email}...
              </button>
            ) : (
              <div className="space-y-2.5 p-3 rounded-xl bg-rose-950/35 border border-rose-500/35">
                <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <ShieldAlert size={14} /> Security Verification Required to Delete Account
                </div>
                <input
                  type="password"
                  value={delPw}
                  onChange={e => setDelPw(e.target.value)}
                  placeholder="Enter your password to prove identity"
                  className="w-full glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
                />
                <input
                  value={delHandle}
                  onChange={e => setDelHandle(e.target.value)}
                  placeholder={`Type "${session.handle}" to confirm deletion`}
                  className="w-full glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
                />
                {delErr && <div className="text-xs text-rose-300">{delErr}</div>}
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => { setDelConfirmOpen(false); setDelErr(null); }}
                    className="px-3 py-1.5 rounded-xl glass text-xs text-white/75"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-1.5 rounded-xl bg-rose-600 text-xs font-semibold text-white"
                  >
                    Confirm Permanent Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
