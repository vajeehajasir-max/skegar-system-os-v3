import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Clock,
  Delete,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  Plus,
  Search,
  User,
  Users,
  Video,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOS } from '../os/store';
import { sound } from '../os/sound';
import { listRegisteredAccounts, type SkegarCloudProfile } from '../os/firebase';

type Tab = 'dial' | 'recents' | 'contacts' | 'ringtones';

interface ContactItem {
  id: string;
  name: string;
  number: string;
  tag: string;
  color: string;
}

interface CallLog {
  id: string;
  name: string;
  number: string;
  type: 'outgoing' | 'incoming' | 'missed';
  viaWifi: boolean;
  duration: string;
  at: string;
}

const DEFAULT_CONTACTS: ContactItem[] = [
  { id: 'c1', name: 'SkEGAR Hardware Lab', number: '+971 4 555 0190', tag: 'Dubai · VoWiFi', color: '#E60026' },
  { id: 'c2', name: 'Depot Release Desk', number: '+971 4 555 0142', tag: 'Workstation', color: '#0284C7' },
  { id: 'c3', name: 'Rendre Studio Cloud', number: '+971 50 555 0188', tag: '3D Pipeline', color: '#7C3AED' },
  { id: 'c4', name: 'Emergency Services', number: '999', tag: 'UAE Emergency', color: '#DC2626' },
];

// Authentic Western Electric Model 500 digit order & angles (0° = 3 o'clock, clockwise)
// Stopper sits at +28° (approx 4 o'clock). Digits sit counter-clockwise from 1 down to 0.
const ROTARY_HOLES: Array<{ digit: string; pulses: number; angleDeg: number }> = [
  { digit: '1', pulses: 1, angleDeg: -32 },
  { digit: '2', pulses: 2, angleDeg: -60 },
  { digit: '3', pulses: 3, angleDeg: -88 },
  { digit: '4', pulses: 4, angleDeg: -116 },
  { digit: '5', pulses: 5, angleDeg: -144 },
  { digit: '6', pulses: 6, angleDeg: -172 },
  { digit: '7', pulses: 7, angleDeg: -200 },
  { digit: '8', pulses: 8, angleDeg: -228 },
  { digit: '9', pulses: 9, angleDeg: -256 },
  { digit: '0', pulses: 10, angleDeg: -284 },
];

const STOPPER_ANGLE = 26; // 4 o'clock finger stop

type RingtoneId = 'classic-bell' | 'crimson-pulse' | 'dubai-horizon' | 'digital-sonar' | 'silent';

const RINGTONES: Array<{ id: RingtoneId; name: string; subtitle: string }> = [
  { id: 'classic-bell', name: 'SkEGAR Brass Bell', subtitle: 'Authentic twin-gong rotary telephone ring' },
  { id: 'crimson-pulse', name: 'Crimson Pulse', subtitle: 'Modern glass harmonic arpeggio' },
  { id: 'dubai-horizon', name: 'Dubai Horizon', subtitle: 'Warm acoustic marimba & chime' },
  { id: 'digital-sonar', name: 'Digital Sonar', subtitle: 'Crisp workstation telemetry cadence' },
  { id: 'silent', name: 'Silent / Haptic Only', subtitle: 'Visual aperture ring without audio' },
];

// Legit Web Audio Synthesizer for Mechanical Pulses, DTMF, & Ringtones
class RotaryAudioEngine {
  private ctx: AudioContext | null = null;
  private activeTimer: number | null = null;

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playMechanicalPulse() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.028);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  playStopClunk() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.055);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  stopRingtone() {
    if (this.activeTimer !== null) {
      window.clearInterval(this.activeTimer);
      this.activeTimer = null;
    }
  }

  playRingtoneOnce(id: RingtoneId) {
    if (id === 'silent') return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (id === 'classic-bell') {
      // Classic 20Hz brass hammer strike simulation (two 0.45s bursts)
      [0, 0.55].forEach(offset => {
        for (let i = 0; i < 11; i++) {
          const t = now + offset + i * 0.038;
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(1320, t);
          osc2.frequency.setValueAtTime(1975, t);
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.034);
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);
          osc1.start(t);
          osc2.start(t);
          osc1.stop(t + 0.036);
          osc2.stop(t + 0.036);
        }
      });
      return;
    }

    if (id === 'crimson-pulse') {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.13;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
      return;
    }

    if (id === 'dubai-horizon') {
      const notes = [440, 554.37, 659.25, 880, 987.77];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.52);
      });
      return;
    }

    if (id === 'digital-sonar') {
      [0, 0.22].forEach(offset => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.setValueAtTime(1174.66, t + 0.08);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.21);
      });
    }
  }

  startRingtoneLoop(id: RingtoneId) {
    this.stopRingtone();
    this.playRingtoneOnce(id);
    this.activeTimer = window.setInterval(() => {
      this.playRingtoneOnce(id);
    }, 2400);
  }
}

const rotaryAudio = new RotaryAudioEngine();

export function Rotary() {
  const { settings, pushNotif, setCamActive } = useOS();
  const [tab, setTab] = useState<Tab>('dial');
  const [dialed, setDialed] = useState('');
  const [selectedRingtone, setSelectedRingtone] = useState<RingtoneId>(() => {
    return (localStorage.getItem('skegar.rotary.ringtone') as RingtoneId) || 'classic-bell';
  });

  // Mechanical Rotary Wheel State
  const [wheelAngle, setWheelAngle] = useState(0);
  const [activeHole, setActiveHole] = useState<string | null>(null);
  const [returning, setReturning] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    digit: string;
    pulses: number;
    startPointerAngle: number;
    maxTravel: number;
    currentDelta: number;
  } | null>(null);

  // Contacts, Recents & Active Call State
  const [contacts, setContacts] = useState<ContactItem[]>(DEFAULT_CONTACTS);
  const [cloudUsers, setCloudUsers] = useState<SkegarCloudProfile[]>([]);
  const [searchContact, setSearchContact] = useState('');
  const [newName, setNewName] = useState('');
  const [newNum, setNewNum] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);

  const [recents, setRecents] = useState<CallLog[]>([
    { id: 'r1', name: 'SkEGAR Hardware Lab', number: '+971 4 555 0190', type: 'outgoing', viaWifi: true, duration: '02:14', at: 'Today, 18:40' },
    { id: 'r2', name: 'Depot Release Desk', number: '+971 4 555 0142', type: 'incoming', viaWifi: true, duration: '05:08', at: 'Yesterday' },
  ]);

  const [activeCall, setActiveCall] = useState<{
    name: string;
    number: string;
    status: 'ringing' | 'connected' | 'incoming';
    isVideo: boolean;
    viaWifi: boolean;
    seconds: number;
    muted: boolean;
    speaker: boolean;
  } | null>(null);

  const wifiCallingReady = Boolean(settings.wifi && !settings.airplane && navigator.onLine);

  useEffect(() => {
    localStorage.setItem('skegar.rotary.ringtone', selectedRingtone);
  }, [selectedRingtone]);

  useEffect(() => {
    listRegisteredAccounts().then(setCloudUsers).catch(() => {});
  }, []);

  // Call timer + Ringtone lifecycle
  useEffect(() => {
    if (!activeCall) {
      rotaryAudio.stopRingtone();
      setCamActive(false);
      return;
    }

    if (activeCall.status === 'incoming') {
      rotaryAudio.startRingtoneLoop(selectedRingtone);
      return () => rotaryAudio.stopRingtone();
    }

    if (activeCall.status === 'ringing') {
      // Simulate ringback tone then connect after 2.4s
      rotaryAudio.playRingtoneOnce('digital-sonar');
      const connectTimer = window.setTimeout(() => {
        setActiveCall(prev => (prev ? { ...prev, status: 'connected' } : null));
        sound.pop();
      }, 2400);
      return () => {
        window.clearTimeout(connectTimer);
        rotaryAudio.stopRingtone();
      };
    }

    if (activeCall.status === 'connected') {
      rotaryAudio.stopRingtone();
      const tick = window.setInterval(() => {
        setActiveCall(prev => (prev ? { ...prev, seconds: prev.seconds + 1 } : null));
      }, 1000);
      return () => window.clearInterval(tick);
    }
  }, [activeCall?.status, selectedRingtone, setCamActive]);

  // Spring-return animation with authentic mechanical pulse ticks
  const releaseAndReturnWheel = (digit: string, pulses: number, fromAngle: number) => {
    if (fromAngle < 18) {
      setWheelAngle(0);
      setActiveHole(null);
      return;
    }
    rotaryAudio.playStopClunk();
    setReturning(true);

    const stepTime = 68; // ~14.7 pulses per second (real rotary standard)
    let emitted = 0;

    const pulseInterval = window.setInterval(() => {
      emitted += 1;
      if (settings.haptics) rotaryAudio.playMechanicalPulse();
      const remainingRatio = Math.max(0, 1 - emitted / pulses);
      setWheelAngle(fromAngle * remainingRatio);

      if (emitted >= pulses) {
        window.clearInterval(pulseInterval);
        setWheelAngle(0);
        setActiveHole(null);
        setReturning(false);
        setDialed(prev => (prev.length < 18 ? prev + digit : prev));
      }
    }, stepTime);
  };

  const getPointerAngleDeg = (clientX: number, clientY: number): number => {
    if (!wheelRef.current) return 0;
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handleHolePointerDown = (
    e: React.PointerEvent,
    hole: { digit: string; pulses: number; angleDeg: number },
  ) => {
    if (returning) return;
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);

    // Distance in degrees clockwise from this hole to the 4 o'clock stop bar
    let maxTravel = STOPPER_ANGLE - hole.angleDeg;
    if (maxTravel < 0) maxTravel += 360;

    dragStateRef.current = {
      digit: hole.digit,
      pulses: hole.pulses,
      startPointerAngle: getPointerAngleDeg(e.clientX, e.clientY),
      maxTravel,
      currentDelta: 0,
    };
    setActiveHole(hole.digit);
    if (settings.haptics) sound.click();
  };

  const handleHolePointerMove = (e: React.PointerEvent) => {
    const st = dragStateRef.current;
    if (!st) return;
    const currentAngle = getPointerAngleDeg(e.clientX, e.clientY);
    let delta = currentAngle - st.startPointerAngle;
    while (delta < -180) delta += 360;
    while (delta > 180) delta -= 360;

    // Only allow clockwise rotation up to the physical finger stop
    const clamped = Math.max(0, Math.min(st.maxTravel, delta));
    st.currentDelta = clamped;
    setWheelAngle(clamped);
  };

  const handleHolePointerUp = () => {
    const st = dragStateRef.current;
    if (!st) return;
    dragStateRef.current = null;

    // If user tapped instead of dragging, wind automatically to the stop then release
    if (st.currentDelta < 14) {
      setWheelAngle(st.maxTravel);
      setTimeout(() => {
        releaseAndReturnWheel(st.digit, st.pulses, st.maxTravel);
      }, 150);
      return;
    }

    // Proportional pulses if released early, full pulses if pulled to stop
    const ratio = st.currentDelta / st.maxTravel;
    const actualPulses = Math.max(1, Math.round(st.pulses * ratio));
    const actualDigit = actualPulses === 10 ? '0' : String(actualPulses);
    releaseAndReturnWheel(actualDigit, actualPulses, st.currentDelta);
  };

  const placeCall = (numberToCall: string, nameOverride?: string, isVideo = false) => {
    const cleanNum = numberToCall.trim();
    if (!cleanNum) return;

    if (!wifiCallingReady) {
      pushNotif({
        app: 'Rotary',
        title: 'Wi-Fi Calling Unavailable',
        body: 'Enable Wi-Fi and disable Airplane Mode in Console to place calls.',
      });
      sound.clack();
      return;
    }

    const matched = contacts.find(c => c.number === cleanNum);
    const displayName = nameOverride || matched?.name || cleanNum;
    if (isVideo) setCamActive(true);

    setActiveCall({
      name: displayName,
      number: cleanNum,
      status: 'ringing',
      isVideo,
      viaWifi: true,
      seconds: 0,
      muted: false,
      speaker: true,
    });

    setRecents(prev => [
      {
        id: 'call_' + Date.now(),
        name: displayName,
        number: cleanNum,
        type: 'outgoing',
        viaWifi: true,
        duration: '00:00',
        at: 'Just now',
      },
      ...prev,
    ]);
    sound.pop();
  };

  const endCall = () => {
    if (activeCall && activeCall.status === 'connected') {
      const mins = Math.floor(activeCall.seconds / 60).toString().padStart(2, '0');
      const secs = (activeCall.seconds % 60).toString().padStart(2, '0');
      setRecents(prev =>
        prev.map((r, i) => (i === 0 ? { ...r, duration: `${mins}:${secs}` } : r)),
      );
    }
    rotaryAudio.stopRingtone();
    setCamActive(false);
    setActiveCall(null);
    sound.clack();
  };

  const triggerIncomingTestCall = () => {
    setActiveCall({
      name: 'Ilan · SkEGAR Cloud',
      number: 'ilanjasir@skegar.one',
      status: 'incoming',
      isVideo: false,
      viaWifi: true,
      seconds: 0,
      muted: false,
      speaker: true,
    });
  };

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  return (
    <div className="h-full flex flex-col bg-[#0B0C10] text-white relative overflow-hidden">
      {/* Top Status Strip with Live Wi-Fi Calling Indicator */}
      <div className="h-12 px-4 border-b border-white/10 bg-black/35 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-base tracking-tight">Rotary</span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
              wifiCallingReady
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-rose-500/15 text-rose-300 border-rose-400/30'
            }`}
          >
            {wifiCallingReady ? <Wifi size={10} /> : <WifiOff size={10} />}
            {wifiCallingReady ? 'Wi-Fi Calling HD' : 'No Wi-Fi Service'}
          </span>
        </div>

        <button
          onClick={triggerIncomingTestCall}
          className="px-2.5 py-1 rounded-full glass text-[11px] text-white/80 hover:text-white flex items-center gap-1.5"
          title="Test your selected ringtone with a simulated incoming call"
        >
          <PhoneIncoming size={12} className="text-crimson-light" /> Test Ring
        </button>
      </div>

      {/* Main View Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {tab === 'dial' && (
          <div className="h-full flex flex-col items-center justify-between py-4 px-4">
            {/* Number Readout */}
            <div className="w-full max-w-sm flex items-center justify-between px-4 py-2.5 rounded-2xl glass">
              <div className="min-w-0 flex-1 text-center">
                <div className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-white truncate min-h-[36px]">
                  {dialed || <span className="text-white/25 text-lg font-normal">Wind dial or tap hole</span>}
                </div>
                <div className="text-[10px] text-white/45">
                  {wifiCallingReady ? 'Ready · VoWiFi Encrypted Voice & Video' : 'Connect Wi-Fi in Console to call'}
                </div>
              </div>
              {dialed && (
                <button
                  onClick={() => {
                    sound.click();
                    setDialed(d => d.slice(0, -1));
                  }}
                  className="p-2 rounded-xl hover:bg-white/10 text-white/70 hover:text-white shrink-0"
                  title="Backspace"
                >
                  <Delete size={18} />
                </button>
              )}
            </div>

            {/* Authentic Mechanical Rotary Dial Assembly */}
            <div className="relative my-auto flex items-center justify-center">
              <div
                ref={wheelRef}
                className="relative w-[276px] h-[276px] sm:w-[304px] sm:h-[304px] rounded-full bg-gradient-to-b from-[#1E202A] to-[#0E0F14] border-2 border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_2px_6px_rgba(255,255,255,0.2)] flex items-center justify-center"
              >
                {/* Stationary Number Card Behind the Rotating Finger Wheel */}
                {ROTARY_HOLES.map(h => {
                  const rad = (h.angleDeg * Math.PI) / 180;
                  const r = 104;
                  const x = Math.cos(rad) * r;
                  const y = Math.sin(rad) * r;
                  return (
                    <div
                      key={`num-${h.digit}`}
                      style={{ transform: `translate(${x}px, ${y}px)` }}
                      className="absolute w-10 h-10 rounded-full bg-white/95 text-[#0B0C10] font-display font-extrabold text-base flex items-center justify-center shadow-inner pointer-events-none"
                    >
                      {h.digit}
                    </div>
                  );
                })}

                {/* Rotating Clear/Smoked Acrylic Finger Wheel */}
                <div
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                    transition: returning ? 'transform 65ms linear' : 'none',
                  }}
                  className="absolute inset-2 rounded-full bg-white/[0.06] border border-white/15"
                >
                  {ROTARY_HOLES.map(h => {
                    const rad = (h.angleDeg * Math.PI) / 180;
                    const r = 96;
                    const x = Math.cos(rad) * r;
                    const y = Math.sin(rad) * r;
                    const isGrabbed = activeHole === h.digit;

                    return (
                      <button
                        key={`hole-${h.digit}`}
                        type="button"
                        onPointerDown={e => handleHolePointerDown(e, h)}
                        onPointerMove={handleHolePointerMove}
                        onPointerUp={handleHolePointerUp}
                        style={{
                          transform: `translate(${x}px, ${y}px)`,
                          touchAction: 'none',
                        }}
                        className={`absolute left-1/2 top-1/2 -ml-[21px] -mt-[21px] w-[42px] h-[42px] rounded-full border-2 transition-colors cursor-grab active:cursor-grabbing ${
                          isGrabbed
                            ? 'border-[#FF1E42] bg-[#FF1E42]/25 shadow-[0_0_16px_rgba(255,30,66,0.75)]'
                            : 'border-white/55 bg-black/25 hover:border-white'
                        }`}
                        aria-label={`Dial ${h.digit}`}
                      />
                    );
                  })}
                </div>

                {/* Center Escutcheon Medallion */}
                <div className="relative z-10 w-28 h-28 rounded-full bg-gradient-to-br from-[#232530] to-[#111218] border border-white/20 shadow-xl flex flex-col items-center justify-center text-center p-2 pointer-events-none">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-crimson-light font-bold">SkEGAR</span>
                  <span className="font-display text-xs font-bold text-white mt-0.5">ROTARY 500</span>
                  <span className="text-[9px] text-white/45 mt-0.5">VoWiFi · UAE</span>
                </div>

                {/* Fixed Metallic Finger Stop Bar at 4 O'Clock */}
                <div
                  style={{
                    transform: `rotate(${STOPPER_ANGLE}deg) translateX(118px)`,
                  }}
                  className="absolute z-20 w-8 h-3 rounded-full bg-gradient-to-r from-zinc-300 via-white to-zinc-400 border border-black/40 shadow-lg pointer-events-none"
                  title="Finger Stop"
                />
              </div>
            </div>

            {/* Call & Video Call Action Buttons */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => placeCall(dialed, undefined, false)}
                disabled={!dialed}
                className="px-7 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 text-black font-bold text-sm flex items-center gap-2 shadow-[0_10px_28px_rgba(16,185,129,0.4)] transition active:scale-95"
              >
                <Phone size={16} /> Wi-Fi Call
              </button>
              <button
                onClick={() => placeCall(dialed, undefined, true)}
                disabled={!dialed}
                className="p-3.5 rounded-full glass hover:bg-white/20 disabled:opacity-35 text-white transition active:scale-95"
                title="Rotary Video Call"
              >
                <Video size={17} />
              </button>
            </div>
          </div>
        )}

        {tab === 'recents' && (
          <div className="p-4 max-w-xl mx-auto space-y-2">
            <div className="text-xs uppercase tracking-wider text-white/45 px-1 mb-2">Recent Wi-Fi Calls</div>
            {recents.map(r => (
              <div key={r.id} className="glass rounded-2xl px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white flex items-center gap-2">
                    {r.name}
                    {r.viaWifi && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        Wi-Fi
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-white/50">
                    {r.number} · {r.at} ({r.duration})
                  </div>
                </div>
                <button
                  onClick={() => placeCall(r.number, r.name, false)}
                  className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-black flex items-center justify-center transition"
                >
                  <Phone size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'contacts' && (
          <div className="p-4 max-w-xl mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 glass rounded-xl flex items-center gap-2 px-3 py-2">
                <Search size={13} className="text-white/45" />
                <input
                  value={searchContact}
                  onChange={e => setSearchContact(e.target.value)}
                  placeholder="Search contacts or @skegar.one IDs"
                  className="bg-transparent text-xs text-white outline-none w-full"
                />
              </div>
              <button
                onClick={() => setShowAddContact(!showAddContact)}
                className="px-3 py-2 rounded-xl bg-crimson text-xs font-semibold text-white flex items-center gap-1"
              >
                <Plus size={14} /> Add
              </button>
            </div>

            {showAddContact && (
              <div className="glass rounded-2xl p-3.5 space-y-2.5">
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Contact Name"
                  className="w-full glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
                />
                <input
                  value={newNum}
                  onChange={e => setNewNum(e.target.value)}
                  placeholder="Phone Number or handle@skegar.one"
                  className="w-full glass rounded-xl px-3 py-2 text-xs text-white bg-transparent outline-none"
                />
                <button
                  onClick={() => {
                    if (!newName.trim() || !newNum.trim()) return;
                    setContacts(prev => [
                      { id: 'c_' + Date.now(), name: newName.trim(), number: newNum.trim(), tag: 'Saved', color: '#E60026' },
                      ...prev,
                    ]);
                    setNewName('');
                    setNewNum('');
                    setShowAddContact(false);
                    sound.pop();
                  }}
                  className="w-full py-2 rounded-xl bg-crimson text-xs font-semibold text-white"
                >
                  Save Contact
                </button>
              </div>
            )}

            <div className="space-y-2">
              {contacts
                .filter(
                  c =>
                    c.name.toLowerCase().includes(searchContact.toLowerCase()) ||
                    c.number.toLowerCase().includes(searchContact.toLowerCase()),
                )
                .map(c => (
                  <div key={c.id} className="glass rounded-2xl px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm"
                        style={{ background: c.color }}
                      >
                        {c.name[0]}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-white">{c.name}</div>
                        <div className="text-xs text-white/50">
                          {c.number} · {c.tag}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => placeCall(c.number, c.name, false)}
                        className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-black flex items-center justify-center transition"
                      >
                        <Phone size={15} />
                      </button>
                      <button
                        onClick={() => placeCall(c.number, c.name, true)}
                        className="w-9 h-9 rounded-full glass hover:bg-white/20 flex items-center justify-center transition"
                      >
                        <Video size={15} />
                      </button>
                    </div>
                  </div>
                ))}

              {cloudUsers.length > 0 && (
                <>
                  <div className="text-[10px] uppercase tracking-wider text-white/40 pt-3 px-1">
                    SkEGAR Cloud Directory (VoWiFi)
                  </div>
                  {cloudUsers.map(u => (
                    <div key={u.uid} className="glass rounded-2xl px-4 py-3 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-white">{u.displayName}</div>
                        <div className="text-xs font-mono text-crimson-light">{u.email}</div>
                      </div>
                      <button
                        onClick={() => placeCall(u.email, u.displayName, false)}
                        className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-black text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <PhoneCall size={13} /> Call
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'ringtones' && (
          <div className="p-4 max-w-xl mx-auto space-y-3">
            <div className="text-xs uppercase tracking-wider text-white/45 px-1">
              Select Rotary Ringtone (Synthesized Hardware Audio)
            </div>
            {RINGTONES.map(rt => {
              const active = selectedRingtone === rt.id;
              return (
                <div
                  key={rt.id}
                  onClick={() => {
                    setSelectedRingtone(rt.id);
                    rotaryAudio.playRingtoneOnce(rt.id);
                  }}
                  className={`rounded-2xl p-4 flex items-center justify-between cursor-pointer transition border ${
                    active ? 'bg-[#E60026]/20 border-[#FF1E42]' : 'glass border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <Bell size={16} className={active ? 'text-[#FF4D6A]' : 'text-white/60'} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{rt.name}</div>
                      <div className="text-xs text-white/55">{rt.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        rotaryAudio.playRingtoneOnce(rt.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-white"
                    >
                      Preview
                    </button>
                    {active && <Check size={16} className="text-emerald-400" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="h-13 border-t border-white/10 bg-black/40 flex items-center justify-around py-2 shrink-0">
        {[
          { id: 'dial', label: 'Rotary', icon: Phone },
          { id: 'recents', label: 'Recents', icon: Clock },
          { id: 'contacts', label: 'Contacts', icon: Users },
          { id: 'ringtones', label: 'Ringtones', icon: Bell },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as Tab)}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium transition ${
              tab === item.id ? 'text-crimson-light' : 'text-white/50 hover:text-white'
            }`}
          >
            <item.icon size={15} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Fullscreen Live Wi-Fi Call / Incoming Call Overlay */}
      {activeCall && (
        <div className="absolute inset-0 z-50 bg-gradient-to-b from-[#1A1B24] via-[#0F1016] to-[#08080C] flex flex-col items-center justify-between p-8">
          <div className="text-center space-y-1.5 mt-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold">
              <Wifi size={12} /> {activeCall.isVideo ? 'Rotary Wi-Fi Video' : 'Wi-Fi Calling HD'}
            </div>
            <h2 className="font-display text-2xl font-bold text-white pt-2">{activeCall.name}</h2>
            <p className="text-xs text-white/55 font-mono">{activeCall.number}</p>
            <p className="text-sm text-crimson-light font-medium pt-1">
              {activeCall.status === 'incoming'
                ? 'Incoming Wi-Fi Call…'
                : activeCall.status === 'ringing'
                ? 'Ringing via Wi-Fi…'
                : formatTimer(activeCall.seconds)}
            </p>
          </div>

          <div className="w-24 h-24 rounded-full bg-[#E60026]/20 border-2 border-[#FF1E42] flex items-center justify-center ring-pulse">
            <User size={40} className="text-white" />
          </div>

          {activeCall.status === 'incoming' ? (
            <div className="flex items-center gap-10 mb-6">
              <button
                onClick={endCall}
                className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center shadow-xl"
                title="Decline"
              >
                <PhoneOff size={24} />
              </button>
              <button
                onClick={() => {
                  rotaryAudio.stopRingtone();
                  setActiveCall(prev => (prev ? { ...prev, status: 'connected' } : null));
                  sound.pop();
                }}
                className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center shadow-xl"
                title="Accept"
              >
                <Phone size={24} />
              </button>
            </div>
          ) : (
            <div className="space-y-6 mb-4 flex flex-col items-center">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setActiveCall(c => (c ? { ...c, muted: !c.muted } : null))}
                  className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                    activeCall.muted ? 'bg-white text-black border-white' : 'glass border-white/15 text-white'
                  }`}
                >
                  {activeCall.muted ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <button
                  onClick={() => setActiveCall(c => (c ? { ...c, speaker: !c.speaker } : null))}
                  className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                    activeCall.speaker ? 'bg-white text-black border-white' : 'glass border-white/15 text-white'
                  }`}
                >
                  <Volume2 size={18} />
                </button>
              </div>

              <button
                onClick={endCall}
                className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center shadow-xl"
                title="End Call"
              >
                <PhoneOff size={24} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
