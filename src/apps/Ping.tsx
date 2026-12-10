import React, { useEffect, useRef, useState } from 'react';
import { Camera, Mic, Phone, Play, Plus, Search, Video } from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';
import type { Conversation, Message } from '../os/types';

const REACTIONS = ['heart', 'thumbs', 'haha', 'excl', 'question'] as const;
const REACTION_GLYPH: Record<string, string> = { heart: '❤️', thumbs: '👍', haha: '😄', excl: '❗', question: '❓' };
const EFFECTS = ['slam', 'gentle', 'ink', 'pulse'] as const;

export function Ping({ winId }: { winId?: string }) {
  const { conversations, setConversations, setCamActive, pushNotif, photos, models, settings } = useOS();
  const [selId, setSelId] = useState<string | null>(conversations[0]?.id ?? null);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [threadOf, setThreadOf] = useState<Message | null>(null);
  const [search, setSearch] = useState('');
  const [recording, setRecording] = useState(false);
  const recSecs = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sel = conversations.find(c => c.id === selId) || null;
  const msgs = sel ? (threadOf ? sel.messages.filter(m => m.replyToId === threadOf.id) : sel.messages).filter(m => !m.replyToId || threadOf) : [];
  const visible = sel ? sel.messages.filter(m => (threadOf ? m.replyToId === threadOf.id || m.id === threadOf.id : !m.replyToId)) : [];
  const list = conversations
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || lastAt(b) - lastAt(a));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [sel?.messages.length, selId, threadOf]);

  useEffect(() => { setCamActive(true); return () => setCamActive(false); }, []); // header call button covers ring; base state off

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    setConversations(cs => cs.map(c => (c.id === id ? fn(c) : c)));

  const send = (effect?: Message['effect'], attachment?: Message['attachment']) => {
    if (!sel || (!draft.trim() && !attachment)) return;
    sound.send();
    const m: Message = {
      id: Math.random().toString(36).slice(2), from: 'me', text: draft.trim(),
      at: Date.now(), reactions: [], kind: 'encrypted', replyToId: replyTo?.id,
      effect, attachment,
    };
    patch(sel.id, c => ({ ...c, messages: [...c.messages, m], unread: 0 }));
    setDraft(''); setReplyTo(null);
    // simulated reply
    setTimeout(() => {
      sound.receive();
      patch(sel.id, c => ({ ...c, messages: [...c.messages, { id: Math.random().toString(36).slice(2), from: 'them', text: REPLIES[c.messages.length % REPLIES.length], at: Date.now(), reactions: [], kind: 'encrypted' }], unread: c.unread + 1 }));
      if (settings.dnd) return;
      pushNotif({ app: 'Ping', title: sel.name, body: REPLIES[3] });
    }, 2200);
  };

  const react = (mid: string, r: string) => {
    if (!sel) return;
    sound.click();
    patch(sel.id, c => ({ ...c, messages: c.messages.map(m => (m.id === mid ? { ...m, reactions: m.reactions.includes(r) ? m.reactions.filter(x => x !== r) : [...m.reactions, r] } : m)) }));
  };

  const startVideo = () => { setCamActive(true); sound.pop(); setTimeout(() => pushNotif({ app: 'Rotary', title: 'Rotary', body: `Video call with ${sel?.name ?? 'contact'} — camera aperture active` }), 400); setTimeout(() => setCamActive(false), 6000); };
  const startAudio = () => { sound.pop(); pushNotif({ app: 'Rotary', title: 'Rotary', body: `Audio call with ${sel?.name ?? 'contact'} connected` }); };

  const record = () => {
    if (recording) {
      setRecording(false);
      if (!sel || recSecs.current < 1) return;
      const secs = recSecs.current; recSecs.current = 0;
      patch(sel.id, c => ({ ...c, messages: [...c.messages, { id: Math.random().toString(36).slice(2), from: 'me', text: '', at: Date.now(), reactions: [], kind: 'encrypted', audioSeconds: secs }] }));
      sound.send();
    } else { setRecording(true); recSecs.current = 0; const t = setInterval(() => recSecs.current++, 1000); (window as unknown as { __rec?: number }).__rec = t as unknown as number; sound.click(); }
  };

  return (
    <div className="flex h-full">
      {/* sidebar */}
      <div className="w-64 border-r border-white/10 bg-black/25 flex flex-col shrink-0">
        <div className="p-3">
          <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
            <Search size={13} className="text-white/50" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" className="bg-transparent outline-none text-sm text-white placeholder:text-white/40 w-full" />
          </div>
        </div>
        <div className="flex gap-3 px-3 pb-3 overflow-x-auto scrollbar-hide">
          {conversations.filter(c => c.pinned).map(c => (
            <button key={c.id} onClick={() => { setSelId(c.id); setThreadOf(null); patch(c.id, x => ({ ...x, unread: 0 })); }} className="flex flex-col items-center gap-1 shrink-0">
              <span className="w-12 h-12 rounded-full flex items-center justify-center text-white font-display font-bold" style={{ background: c.color }}>{c.name[0]}</span>
              {c.unread > 0 && <span className="w-2 h-2 rounded-full bg-crimson-light ring-pulse" />}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {list.map(c => (
            <button
              key={c.id}
              onClick={() => { setSelId(c.id); setThreadOf(null); patch(c.id, x => ({ ...x, unread: 0 })); }}
              className={`w-full text-left px-3 py-2.5 flex items-center gap-3 transition-colors ${selId === c.id ? 'bg-white/10' : 'hover:bg-white/5'}`}
            >
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-white font-display font-bold shrink-0" style={{ background: c.color }}>{c.name[0]}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="text-sm text-white font-medium truncate">{c.name}</span>
                  {c.unread > 0 && <span className="w-2 h-2 rounded-full bg-crimson-light ring-pulse shrink-0" />}
                </span>
                <span className="block text-xs text-white/50 truncate">{c.messages[c.messages.length - 1]?.text || 'Audio message'}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* thread */}
      {sel ? (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-12 border-b border-white/10 flex items-center justify-between px-4 shrink-0">
            <div>
              <div className="text-sm text-white font-medium">{sel.name}</div>
              <div className="text-[10px] text-crimson-light">SkEGAR-encrypted</div>
            </div>
            <div className="flex gap-2">
              <button onClick={startAudio} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors" title="Rotary audio call"><Phone size={14} /></button>
              <button onClick={startVideo} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors" title="Rotary video call"><Video size={14} /></button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 space-y-2">
            {visible.map(m => <Bubble key={m.id} m={m} onReact={react} onReply={() => setReplyTo(m)} onThread={() => setThreadOf(m)} name={sel.name} color={sel.color} />)}
          </div>

          {replyTo && (
            <div className="px-4 pb-1 text-[11px] text-white/60 flex items-center gap-2">
              Replying to “{replyTo.text.slice(0, 40) || 'audio message'}”
              <button onClick={() => setReplyTo(null)} className="text-crimson-light">cancel</button>
            </div>
          )}

          <div className="p-3 border-t border-white/10 relative">
            {showShare && (
              <div className="absolute bottom-16 left-3 right-3 glass-dark rounded-2xl p-3 fade-up z-10">
                <div className="text-[10px] uppercase tracking-wider text-white/50 mb-2">Share from Imagery</div>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                  {photos.slice(0, 6).map(p => (
                    <button key={p.id} onClick={() => { send(undefined, { type: 'photo', name: 'photo' }); setShowShare(false); }} className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-white/15">
                      <img src={p.dataUrl} className="w-full h-full object-cover" />
                    </button>
                  ))}
                  {models.slice(0, 4).map(mo => (
                    <button key={mo.id} onClick={() => { send(undefined, { type: 'model', name: mo.title }); setShowShare(false); }} className="w-16 h-16 rounded-lg shrink-0 border border-white/15 flex items-center justify-center text-[9px] text-center px-1" style={{ background: `hsl(${mo.hue},60%,18%)` }}>{mo.title}</button>
                  ))}
                  {photos.length === 0 && models.length === 0 && <span className="text-xs text-white/40">Nothing captured yet</span>}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button onClick={() => setShowShare(s => !s)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"><Plus size={15} /></button>
              <input
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="iMessage-style message"
                className="flex-1 glass rounded-full px-4 py-2 text-sm text-white bg-transparent outline-none"
              />
              <button
                onPointerDown={record}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${recording ? 'bg-crimson ring-pulse' : 'bg-white/10 hover:bg-white/20'}`}
              ><Mic size={15} /></button>
              <button onClick={() => send()} className="w-8 h-8 rounded-full bg-crimson hover:bg-crimson-dark flex items-center justify-center transition-colors"><Play size={13} className="ml-0.5" /></button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-white/40 text-sm">Select a conversation</div>
      )}
    </div>
  );
}

function lastAt(c: Conversation) { return c.messages.length ? c.messages[c.messages.length - 1].at : 0; }

const REPLIES = ['Got it — reviewing now.', 'On the render farm, be there in 5.', 'That Lumen pass looks unreal.', 'Perfect, sending the .blend after.'];

function Bubble({ m, onReact, onReply, onThread, name, color }: {
  m: Message; onReact: (id: string, r: string) => void; onReply: () => void; onThread: () => void; name: string; color: string;
}) {
  const [menu, setMenu] = useState(false);
  const [played, setPlayed] = useState(0);
  const mine = m.from === 'me';
  const eff = m.effect ? `fx-${m.effect}` : '';
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-[72%] group relative">
        {!mine && <div className="text-[10px] text-white/40 mb-0.5">{name}</div>}
        <div
          onContextMenu={e => { e.preventDefault(); setMenu(true); }}
          onMouseLeave={() => setMenu(false)}
          className={`relative rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${eff}`}
          style={{
            background: mine ? '#E60026' : 'rgba(38,44,54,.92)',
            color: '#fff',
            borderBottomRightRadius: mine ? 6 : undefined,
            borderBottomLeftRadius: mine ? undefined : 6,
            filter: m.effect === 'ink' ? 'blur(5px)' : undefined,
            transition: 'filter .25s',
          }}
          onMouseEnter={e => { if (m.effect === 'ink') (e.currentTarget as HTMLElement).style.filter = 'none'; }}
          onMouseOut={e => { if (m.effect === 'ink') (e.currentTarget as HTMLElement).style.filter = 'blur(5px)'; }}
        >
          {m.attachment?.type === 'photo' && <div className="text-xs opacity-80 mb-1">📷 Photo from Imagery</div>}
          {m.attachment?.type === 'model' && <div className="text-xs opacity-80 mb-1">◈ 3D model: {m.attachment.name}</div>}
          {m.audioSeconds ? <AudioWave secs={m.audioSeconds} played={played} onPlay={() => { setPlayed(m.audioSeconds!); }} /> : m.text}
          {m.reactions.length > 0 && (
            <div className={`absolute -bottom-3 ${mine ? 'left-2' : 'right-2'} flex gap-0.5 glass rounded-full px-1.5 py-0.5 text-[10px]`}>
              {m.reactions.map(r => <span key={r}>{REACTION_GLYPH[r]}</span>)}
            </div>
          )}
          {menu && (
            <div className={`absolute top-0 ${mine ? 'left-0 -translate-x-full pr-2' : 'right-0 translate-x-full pl-2'} glass-dark rounded-xl p-2 flex flex-col gap-1 z-10`}>
              <div className="flex gap-1">
                {REACTIONS.map(r => (
                  <button key={r} onClick={() => { onReact(m.id, r); setMenu(false); }} className="w-7 h-7 rounded-full hover:bg-white/15 transition-colors">{REACTION_GLYPH[r]}</button>
                ))}
              </div>
              <div className="border-t border-white/10 pt-1 flex flex-col">
                <button onClick={() => { onReply(); setMenu(false); }} className="text-left text-[11px] text-white/80 hover:text-white px-1 py-0.5">Inline Reply</button>
                {!m.replyToId && <button onClick={() => { onThread(); setMenu(false); }} className="text-left text-[11px] text-white/80 hover:text-white px-1 py-0.5">View Thread</button>}
                {mine && EFFECTS.map(fx => (
                  <button
                    key={fx}
                    onClick={e => {
                      const el = (e.currentTarget as HTMLElement).closest('.group')?.firstElementChild as HTMLElement;
                      if (el) { el.classList.remove('fx-slam', 'fx-gentle', 'fx-pulse'); void el.offsetWidth; el.classList.add(`fx-${fx}`); }
                      setMenu(false);
                    }}
                    className="text-left text-[11px] text-white/80 hover:text-white px-1 py-0.5 capitalize"
                  >Send with {fx === 'pulse' ? 'Crimson Pulse' : fx[0].toUpperCase() + fx.slice(1)}</button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="text-[9px] text-white/30 mt-0.5 text-right pr-1">{new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      </div>
    </div>
  );
}

function AudioWave({ secs, played, onPlay }: { secs: number; played: number; onPlay: () => void }) {
  const bars = Array.from({ length: 22 }, (_, i) => 4 + ((i * 7) % 14));
  return (
    <div className="flex items-center gap-2 min-w-[180px]">
      <button onClick={onPlay} className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center"><Play size={11} /></button>
      <div className="flex items-end gap-[2px] h-6 flex-1">
        {bars.map((h, i) => (
          <span key={i} className="w-[3px] rounded-full transition-colors" style={{ height: h, background: i / bars.length < played / secs ? '#FF9DB0' : 'rgba(255,255,255,.45)' }} />
        ))}
      </div>
      <span className="text-[10px] text-white/60">{played || secs}s</span>
    </div>
  );
}
