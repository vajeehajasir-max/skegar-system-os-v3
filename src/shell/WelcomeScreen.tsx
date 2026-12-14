import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Lock, MessageSquare, Shield, Sparkles, UserPlus } from 'lucide-react';
import {
  createSkegarAccount,
  signInSkegarAccount,
  type SkegarCloudProfile,
} from '../os/firebase';
import { useOS } from '../os/store';

export function WelcomeScreen({ onSignedIn }: { onSignedIn: (profile: SkegarCloudProfile) => void }) {
  const { updateAccount, update, setLocked } = useOS();
  const [tab, setTab] = useState<'create' | 'signin'>('create');
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);

  const [displayName, setDisplayName] = useState('Ilan');
  const [handle, setHandle] = useState('ilan');
  const [password, setPassword] = useState('');
  const [linkedGoogle, setLinkedGoogle] = useState('');
  const [linkedApple, setLinkedApple] = useState('');
  const [pingBridge, setPingBridge] = useState<'imessage' | 'whatsapp'>('imessage');

  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [error, setError] = useState<string | null>(null);

  const finishAuth = (profile: SkegarCloudProfile, rawPassword: string) => {
    updateAccount({
      displayName: profile.displayName,
      handle: profile.handle,
      tier: 'SkEGAR One · Cloud Sync',
    });
    update({
      passcode: rawPassword,
      passcodeType: /^\d{4}$/.test(rawPassword) ? '4digit' : /^\d{6}$/.test(rawPassword) ? '6digit' : 'alpha',
    });
    setLocked(false);
    onSignedIn(profile);
  };

  const handleCreate = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await createSkegarAccount({
        displayName,
        handle,
        password,
        linkedGoogle,
        linkedApple,
        pingBridge,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      finishAuth(res.profile, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cloud connection error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await signInSkegarAccount(loginId, loginPass);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      finishAuth(res.profile, loginPass);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cloud connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[7000] bg-gradient-to-b from-[#1E2029]/95 via-[#171820]/95 to-[#261626]/95 backdrop-blur-2xl text-white flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-lg w-full rounded-3xl bg-white/[0.07] backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E60026]/20 border border-[#FF1E42]/40 text-[#FF758F] text-[11px] font-semibold tracking-wider uppercase">
            <Sparkles size={12} /> SkEGAR SYSTEM Setup
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Welcome to SkEGAR</h1>
          <p className="text-xs sm:text-sm text-white/60">
            Create or sign in to your permanent <span className="text-white font-mono">@skegar.one</span> ID. You stay signed in until you manually sign out.
          </p>
        </div>

        <div className="flex gap-2 p-1 rounded-2xl bg-black/35 border border-white/10">
          <button
            onClick={() => { setTab('create'); setStep(1); setError(null); }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
              tab === 'create' ? 'bg-[#E60026] text-white shadow' : 'text-white/60 hover:text-white'
            }`}
          >
            Create SkEGAR ID
          </button>
          <button
            onClick={() => { setTab('signin'); setError(null); }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
              tab === 'signin' ? 'bg-[#E60026] text-white shadow' : 'text-white/60 hover:text-white'
            }`}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        {tab === 'create' ? (
          step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-1">Your Name</label>
                <input
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Ilan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white outline-none focus:border-[#FF1E42]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-1">Choose Your SkEGAR ID</label>
                <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 focus-within:border-[#FF1E42]">
                  <input
                    value={handle}
                    onChange={e => setHandle(e.target.value)}
                    placeholder="ilan"
                    className="flex-1 bg-transparent text-sm text-white outline-none min-w-0"
                  />
                  <span className="text-sm font-mono text-[#FF758F] shrink-0">@skegar.one</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-1">Account Password (Min 4 chars)</label>
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 focus-within:border-[#FF1E42]">
                  <Lock size={14} className="text-white/40" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="flex-1 bg-transparent text-sm text-white outline-none"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  if (handle.trim().length < 2 || password.length < 4) {
                    setError('Enter a handle (2+ chars) and a password (4+ chars) first.');
                    return;
                  }
                  setError(null);
                  setStep(2);
                }}
                className="w-full py-3 rounded-2xl bg-[#E60026] hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition"
              >
                Next: Link Ecosystem & Ping Sync <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1 flex items-center gap-1">
                    <Globe size={11} /> Google Account (Auto-Login)
                  </label>
                  <input
                    value={linkedGoogle}
                    onChange={e => setLinkedGoogle(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/15 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1 flex items-center gap-1">
                    <Shield size={11} /> Apple ID (Optional)
                  </label>
                  <input
                    value={linkedApple}
                    onChange={e => setLinkedApple(e.target.value)}
                    placeholder="you@icloud.com"
                    className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/15 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-white/50 flex items-center gap-1.5">
                  <MessageSquare size={12} className="text-[#FF4D6A]" /> Ping Messaging Sync Preference
                </div>

                <button
                  type="button"
                  onClick={() => setPingBridge('imessage')}
                  className={`w-full p-3 rounded-2xl border text-left transition ${
                    pingBridge === 'imessage'
                      ? 'bg-[#E60026]/20 border-[#FF1E42]'
                      : 'bg-black/25 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Sync Ping with iMessage</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                      Recommended
                    </span>
                  </div>
                  <p className="text-[11px] text-white/60 mt-1">
                    Best choice — message all @skegar.one users + bridge iMessages on Linux, while WhatsApp can still be installed separately anytime from Depot.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPingBridge('whatsapp')}
                  className={`w-full p-3 rounded-2xl border text-left transition ${
                    pingBridge === 'whatsapp'
                      ? 'bg-[#E60026]/20 border-[#FF1E42]'
                      : 'bg-black/25 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Sync Ping with WhatsApp</span>
                    {pingBridge === 'whatsapp' && <CheckCircle2 size={14} className="text-[#FF4D6A]" />}
                  </div>
                  <p className="text-[11px] text-white/60 mt-1">
                    Routes @skegar.one messages alongside your WhatsApp bridge inside Ping.
                  </p>
                </button>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="px-4 py-3 rounded-2xl glass text-xs font-semibold text-white/75 disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading}
                  className="flex-1 py-3 rounded-2xl bg-[#E60026] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <UserPlus size={15} /> {loading ? 'Creating Cloud ID...' : `Create ${handle.trim().toLowerCase() || 'user'}@skegar.one`}
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-1">SkEGAR ID</label>
              <input
                value={loginId}
                onChange={e => setLoginId(e.target.value)}
                placeholder="ilan@skegar.one"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white outline-none focus:border-[#FF1E42]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-1">Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={e => setLoginPass(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white outline-none focus:border-[#FF1E42]"
              />
            </div>
            <button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-[#E60026] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition"
            >
              {loading ? 'Signing In...' : 'Sign In to SkEGAR'} <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
