import React, { useEffect, useRef, useState } from 'react';
import { Delete, Mic, Phone, PhoneOff, Save, Square, Video } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';

// Standard dual-tone multi-frequency (DTMF) telephone frequencies
const DTMF: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '0': [941, 1336],
};

function playDtmfTone(digit: string) {
  const pair = DTMF[digit];
  if (!pair) return;
  try {
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    gain.connect(ctx.destination);

    pair.forEach(freq => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  } catch { /* audio blocked */ }
}

export function Rotary() {
  const { setCamActive, pushNotif, settings, addFile } = useOS();
  const [digits, setDigits] = useState('');
  const [angle, setAngle] = useState(0);
  const [incoming, setIncoming] = useState(false);
  const [call, setCall] = useState<null | 'audio' | 'video'>(null);
  const [callSecs, setCallSecs] = useState(0);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [recordingMemo, setRecordingMemo] = useState(false);
  const [memoUrl, setMemoUrl] = useState<string | null>(null);
  const [recentCalls, setRecentCalls] = useState<{ num: string; type: string; duration: string }[]>([]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const drag = useRef<{ start: number; base: number } | null>(null);
  const lastTick = useRef(0);
  const R = 120;

  // Live call duration timer + real microphone check
  useEffect(() => {
    if (!call) {
      setCallSecs(0);
      if (micStream) {
        micStream.getTracks().forEach(t => t.stop());
        setMicStream(null);
      }
      return;
    }
    const t = setInterval(() => setCallSecs(s => s + 1), 1000);
    navigator.mediaDevices?.getUserMedia({ audio: true, video: call === 'video' })
      .then(st => setMicStream(st))
      .catch(() => {});
    return () => clearInterval(t);
  }, [call]);

  const dialDigit = (digitStr: string) => {
    setDigits(x => (x + digitStr).slice(0, 14));
    playDtmfTone(digitStr);
    sound.clack();
  };

  const onDown = (e: React.PointerEvent) => { drag.current = { start: e.clientX, base: angle }; };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = (e.clientX - drag.current.start) * 0.6;
    const a = Math.min(0, Math.max(-300, drag.current.base + d));
    setAngle(a);
    if (Math.abs(a - lastTick.current) > 24) { lastTick.current = a; sound.click(); }
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    const returned = Math.round(-angle / (300 / 10));
    const d = Math.max(0, Math.min(9, returned));
    if (d > 0) {
      dialDigit(String(d === 10 ? 0 : d));
    }
    setAngle(0);
  };

  const startCall = (kind: 'audio' | 'video') => {
    if (!digits) return;
    setCall(kind);
    if (kind === 'video') setCamActive(true);
    sound.pop();
  };

  const endCall = () => {
    const mins = Math.floor(callSecs / 60).toString().padStart(2, '0');
    const secs = (callSecs % 60).toString().padStart(2, '0');
    setRecentCalls(prev => [{ num: digits || 'Mira Chen', type: call || 'audio', duration: `${mins}:${secs}` }, ...prev].slice(0, 5));
    setCall(null);
    setCamActive(false);
    sound.clack();
  };

  // Real Microphone Voice Memo Recorder -> Saves playable audio file into Stash
  const toggleVoiceMemo = async () => {
    if (recordingMemo && recorderRef.current) {
      recorderRef.current.stop();
      setRecordingMemo(false);
      sound.clack();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          setMemoUrl(dataUrl);
          const fileName = `rotary_memo_${Date.now().toString().slice(-5)}.webm`;
          addFile({
            id: 'aud_' + Math.random().toString(36).slice(2, 8),
            name: fileName,
            kind: 'audio',
            folder: 'onmy',
            size: `${Math.max(1, Math.round(blob.size / 1024))} KB`,
            color: '#0EA5E9',
            dataUrl,
            sourceApp: 'Rotary Audio',
            createdAt: Date.now(),
          });
          if (!settings.dnd) pushNotif({ app: 'Rotary', title: 'Voice Memo Saved', body: `${fileName} saved to Stash` });
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecordingMemo(true);
      sound.pop();
    } catch {
      pushNotif({ app: 'Rotary', title: 'Microphone Blocked', body: 'Allow microphone permission to record voice memos.' });
    }
  };

  useEffect(() => {
    if (incoming) {
      sound.receive();
      const t = setInterval(() => sound.receive(), 2600);
      return () => clearInterval(t);
    }
  }, [incoming]);

  const formattedTimer = `${Math.floor(callSecs / 60).toString().padStart(2, '0')}:${(callSecs % 60).toString().padStart(2, '0')}`;

  if (call) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-6" style={{ background: 'linear-gradient(160deg,#141416,#000)' }}>
        <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center ring-pulse">
          {call === 'video' ? <Video size={32} className="text-crimson-light" /> : <Phone size={32} className="text-crimson-light" />}
        </div>
        <div className="text-center">
          <div className="font-display text-2xl text-white">{digits || 'Mira Chen'}</div>
          <div className="text-xs text-white/60 mt-1">
            {call === 'video' ? 'Video call · Under-Display Aperture Active' : 'Encrypted Audio Call'} · {formattedTimer}
          </div>
          <div className="text-[10px] text-emerald-400 mt-1">
            {micStream ? '● Live Microphone Active' : '● Simulated Audio Line'}
          </div>
        </div>
        <button onClick={endCall} className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center hover:brightness-110 shadow-xl">
          <PhoneOff size={24} />
        </button>
      </div>
    );
  }

  if (incoming) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-8" style={{ background: 'linear-gradient(160deg,#1a0409,#000)' }}>
        <div className="text-center">
          <div className="text-xs tracking-[0.3em] text-white/50 uppercase">Incoming call</div>
          <div className="font-display text-3xl text-white mt-2">Mira Chen</div>
        </div>
        <div className="relative w-64 h-52">
          <div className="absolute bottom-6 inset-x-8 h-20 rounded-t-3xl bg-gradient-to-b from-[#3a3a40] to-[#17171a] border border-white/10" />
          <div className="absolute bottom-2 inset-x-4 h-4 rounded-full bg-[#232327] border border-white/10" />
          <button
            className="absolute left-1/2 top-6 -translate-x-1/2 cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'none' }}
            onPointerDown={e => (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}
            onPointerMove={e => {
              if (e.buttons === 0) return;
              const dy = 96 - e.clientY;
              if (dy > 70) { setIncoming(false); setCall('video'); setCamActive(true); }
            }}
          >
            <div className="w-40 h-12 rounded-full bg-gradient-to-b from-[#E60026] to-[#7A0012] shadow-xl border border-white/20 flex items-center justify-center">
              <span className="text-[10px] text-white/80 tracking-widest">DRAG UP TO ANSWER</span>
            </div>
          </button>
        </div>
        <button onClick={() => setIncoming(false)} className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20">
          <PhoneOff size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 p-4 overflow-y-auto" style={{ background: 'linear-gradient(160deg,#141416,#000)' }}>
      {/* Number Display + Backspace */}
      <div className="w-72 h-11 glass rounded-xl px-3 flex items-center justify-between">
        <span className="font-display text-xl tracking-[0.25em] text-white truncate">{digits || '—'}</span>
        {digits && (
          <button
            onClick={() => { setDigits(d => d.slice(0, -1)); sound.click(); }}
            className="text-white/50 hover:text-white p-1"
            title="Backspace"
          >
            <Delete size={16} />
          </button>
        )}
      </div>

      {/* Interactive Mechanical Rotary Dial (Tap any digit OR drag the wheel) */}
      <div className="relative w-68 h-68 w-[272px] h-[272px] select-none shrink-0" style={{ touchAction: 'none' }}>
        <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg,#2a2a2e,#3f3f45,#232327,#3a3a40,#2a2a2e)', boxShadow: 'inset 0 2px 12px rgba(255,255,255,.08), 0 20px 60px rgba(0,0,0,.6)' }} />
        <div
          className="absolute inset-4 rounded-full cursor-grab active:cursor-grabbing"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #FF1A3C, #B3001B 65%, #7A0012)',
            transform: `rotate(${angle}deg)`,
            boxShadow: 'inset 0 2px 8px rgba(255,255,255,.25), inset 0 -4px 12px rgba(0,0,0,.5)',
            transition: drag.current ? 'none' : 'transform .6s cubic-bezier(.2,1.4,.4,1)',
          }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        >
          {Array.from({ length: 10 }).map((_, i) => {
            const label = String((i + 1) % 10);
            return (
              <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${i * 36}deg) translateY(-${R - 48}px)` }}>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); dialDigit(label); }}
                  className="w-9 h-9 -ml-4.5 -mt-4.5 rounded-full bg-black/85 hover:bg-black flex items-center justify-center text-white text-sm font-display active:scale-90 transition"
                >
                  {label}
                </button>
              </div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full" style={{ background: 'radial-gradient(circle,#2a2a2e,#101012)', boxShadow: '0 2px 8px rgba(0,0,0,.6)' }} />
        </div>
      </div>

      {/* Action Controls: Audio Call, Video Call, Voice Memo to Stash */}
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={() => startCall('audio')} disabled={!digits} className="bg-crimson hover:bg-crimson-dark disabled:opacity-40 text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5">
          <Phone size={13} /> Call
        </button>
        <button onClick={() => startCall('video')} disabled={!digits} className="glass hover:bg-white/15 disabled:opacity-40 text-white rounded-full px-4 py-2 text-xs font-medium flex items-center gap-1.5">
          <Video size={13} /> Video
        </button>
        <button
          onClick={toggleVoiceMemo}
          className={`rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 ${recordingMemo ? 'bg-red-600 animate-pulse text-white' : 'glass hover:bg-white/15 text-white'}`}
        >
          {recordingMemo ? <><Square size={12} /> Stop & Save Memo</> : <><Mic size={13} /> Record Memo</>}
        </button>
        <button onClick={() => setIncoming(true)} className="glass rounded-full px-3.5 py-2 text-xs text-white/70 hover:bg-white/15">
          Test Incoming
        </button>
      </div>

      {memoUrl && (
        <div className="w-72 glass rounded-xl p-2.5 flex items-center gap-2">
          <Save size={13} className="text-emerald-400 shrink-0" />
          <audio src={memoUrl} controls className="h-7 w-full" />
        </div>
      )}

      {recentCalls.length > 0 && (
        <div className="w-72 text-[11px] text-white/50 flex justify-between px-1">
          <span>Last: {recentCalls[0].num} ({recentCalls[0].type})</span>
          <span>{recentCalls[0].duration}</span>
        </div>
      )}
    </div>
  );
}
