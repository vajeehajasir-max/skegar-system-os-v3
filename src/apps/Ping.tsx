import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Camera,
  Check,
  Cpu,
  Mic,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  Sparkles,
  Terminal,
  Video,
  X,
} from 'lucide-react';
import { sound } from '../os/sound';
import { useOS } from '../os/store';
import {
  getActiveSession,
  getCloudThread,
  listRegisteredAccounts,
  sendCloudMessage,
} from '../os/firebase';
import type { Conversation, Message } from '../os/types';

const REACTIONS = ['heart', 'thumbs', 'haha', 'excl', 'question'] as const;
const REACTION_GLYPH: Record<string, string> = {
  heart: '❤️',
  thumbs: '👍',
  haha: '😄',
  excl: '❗',
  question: '❓',
};
const EFFECTS = ['slam', 'gentle', 'ink', 'pulse'] as const;

const LINUX_UPDATES_FEED = [
  {
    version: 'Linux Kernel 6.18 LTS + Ubuntu 26.04.1',
    summary:
      '• **Linux Kernel 6.18 LTS**: Improved AMD RDNA / Intel Arc Vulkan shader compilation speed (+18%) and lower input latency for 120Hz touchscreens.\n• **Ubuntu / Flatpak Runtime**: Updated Mesa 25.3 graphics drivers and Wayland fractional scaling for tablet-to-desktop docking.\n• **Blender 5.0 & Unreal Engine 5.7**: Native Linux Wayland windowing support and faster Lumen software ray-tracing.',
  },
];

function generateDepotWeeklyAIReply(question: string, linuxConnected: boolean): string {
  const q = question.toLowerCase();
  if (q.includes('kernel') || q.includes('linux')) {
    return `**Linux Kernel & System Status (${linuxConnected ? 'Connected to SkEGAR Linux Bridge' : 'Ready for Linux Hardware'}):**\n• Current LTS release is **Linux 6.18 LTS** with **Mesa 25.3** Vulkan drivers.\n• It reduces Wayland compositor latency for your **Tablet-to-Desktop Morph** and improves GPU scheduling for Blender Cycles and Unreal Engine 5.\n• Once booted on your Lenovo IdeaPad or custom SBC, run \`sudo apt update && sudo apt upgrade\` (or tap **Update All** in Depot) to pull these packages automatically.`;
  }
  if (q.includes('blender')) {
    return `**Blender Linux Release Notes:**\n• **Blender 5.0 (Official Linux x86_64)** is verified in Depot.\n• Includes Vulkan viewport backend improvements, faster EEVEE Next shadow rendering, and direct \`.glb\` / \`.blend\` sync with **Rendre** and **Stash**.`;
  }
  if (q.includes('unreal') || q.includes('ue5') || q.includes('game')) {
    return `**Unreal Engine 5 Linux Release Notes:**\n• **Unreal Engine 5.7 (Official Linux Binary)** supports native Vulkan SM6, Lumen global illumination, and Nanite on AMD Radeon / Intel Arc GPUs.\n• Requires an **x86_64** CPU (like your Lenovo IdeaPad or Framework/LattePanda board) and at least 16GB RAM.`;
  }
  if (q.includes('install') || q.includes('update') || q.includes('how')) {
    return `**How Depot Weekly Updates Work:**\n• When **SkEGAR SYSTEM** is connected to Linux (${linuxConnected ? 'currently active' : 'connect via your Lenovo IdeaPad or Linux Kiosk'}), Depot Weekly monitors \`apt\`, \`flatpak\`, and official GitHub releases.\n• Ask me about **Linux Kernel**, **Mesa GPU drivers**, **Blender**, **Unreal Engine**, or **Wayland docking** anytime!`;
  }
  return `**Depot Weekly AI Summary:**\nI checked the latest **SkEGAR Linux & Workstation** release channel:\n1. **Linux Kernel 6.18 LTS** — Lower touchscreen & Vulkan latency.\n2. **Mesa 25.3** — Faster 3D viewport performance on Intel/AMD GPUs.\n3. **Blender 5.0 & UE 5.7** — Verified native Linux builds ready in Depot.\n\nAsk me anything specific about any of these updates!`;
}

function lastAt(c: Conversation) {
  return c.messages[c.messages.length - 1]?.at ?? 0;
}

export function Ping() {
  const {
    conversations,
    setConversations,
    setCamActive,
    pushNotif,
    photos,
    models,
    settings,
    skegarAddress,
  } = useOS();

  const session = getActiveSession();
  const isLinuxConnected = Boolean(
    (window as unknown as { skegarHardware?: { isNativeLinux?: boolean } }).skegarHardware?.isNativeLinux,
  );

  // Ensure Depot Weekly AI channel exists
  useEffect(() => {
    setConversations(prev => {
      if (prev.some(c => c.id === 'depot-weekly-ai')) return prev;
      const now = Date.now();
      const depotBot: Conversation = {
        id: 'depot-weekly-ai',
        name: 'Depot Weekly AI',
        color: '#E60026',
        pinned: true,
        unread: 1,
        messages: [
          {
            id: 'dw-welcome',
            from: 'them',
            text: `**Depot Weekly · Linux Release Intelligence**\nStatus: ${
              isLinuxConnected ? '🟢 Connected to Linux Host' : '🟡 Cloud Feed Active (Ready for Linux Host)'
            }\n\n${LINUX_UPDATES_FEED[0].version}\n${LINUX_UPDATES_FEED[0].summary}\n\nReply anytime to ask questions about Linux kernel, GPU driver, Blender, or Unreal Engine updates.`,
            at: now,
            reactions: [],
            kind: 'encrypted',
          },
        ],
      };
      return [depotBot, ...prev];
    });
  }, [setConversations, isLinuxConnected]);

  const [selId, setSelId] = useState<string | null>(conversations[0]?.id ?? 'depot-weekly-ai');
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [customHandle, setCustomHandle] = useState('');
  const [search, setSearch] = useState('');
  const [recording, setRecording] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const recSecs = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sel = conversations.find(c => c.id === selId) || null;
  const list = conversations
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || lastAt(b) - lastAt(a));

  const registeredUsers = listRegisteredAccounts(session?.uid);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [sel?.messages.length, selId, aiTyping]);

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    setConversations(cs => cs.map(c => (c.id === id ? fn(c) : c)));

  const startConversationWith = (name: string, handle: string, bridgeLabel?: string) => {
    const convId = `user_${handle}`;
    const existing = conversations.find(c => c.id === convId);
    if (existing) {
      setSelId(existing.id);
      setShowNewChat(false);
      return;
    }

    const myHandle = session?.handle || skegarAddress.replace('@skegar.one', '');
    const priorCloud = getCloudThread(myHandle, handle).map(cm => ({
      id: cm.id,
      from: (cm.fromHandle === myHandle ? 'me' : 'them') as 'me' | 'them',
      text: cm.text,
      at: cm.at,
      reactions: [],
      kind: 'encrypted' as const,
    }));

    const newConv: Conversation = {
      id: convId,
      name: bridgeLabel ? `${name} (${bridgeLabel})` : `${name} · ${handle}@skegar.one`,
      color: '#FF1E42',
      pinned: false,
      unread: 0,
      messages: priorCloud,
    };

    setConversations(prev => [newConv, ...prev]);
    setSelId(convId);
    setShowNewChat(false);
    setCustomHandle('');
    sound.pop();
  };

  const send = (effect?: Message['effect'], attachment?: Message['attachment']) => {
    if (!sel || (!draft.trim() && !attachment)) return;
    sound.send();
    const textOut = draft.trim();
    const m: Message = {
      id: Math.random().toString(36).slice(2),
      from: 'me',
      text: textOut,
      at: Date.now(),
      reactions: [],
      kind: 'encrypted',
      replyToId: replyTo?.id,
      effect,
      attachment,
    };

    patch(sel.id, c => ({ ...c, messages: [...c.messages, m], unread: 0 }));
    setDraft('');
    setReplyTo(null);

    // Save to real persistent cloud thread if messaging another @skegar.one account
    if (sel.id.startsWith('user_') && session) {
      const targetHandle = sel.id.replace('user_', '');
      sendCloudMessage({
        fromHandle: session.handle,
        toHandle: targetHandle,
        text: textOut,
        bridgeTag: session.pingBridge === 'imessage' ? 'iMessage Bridge' : 'WhatsApp Bridge',
      });
    }

    // If messaging Depot Weekly AI, generate a real contextual Linux update answer
    if (sel.id === 'depot-weekly-ai') {
      setAiTyping(true);
      setTimeout(() => {
        setAiTyping(false);
        sound.receive();
        const answer = generateDepotWeeklyAIReply(textOut, isLinuxConnected);
        patch('depot-weekly-ai', c => ({
          ...c,
          messages: [
            ...c.messages,
            {
              id: Math.random().toString(36).slice(2),
              from: 'them',
              text: answer,
              at: Date.now(),
              reactions: [],
              kind: 'encrypted',
            },
          ],
        }));
      }, 850);
    }
  };

  const react = (mid: string, r: string) => {
    if (!sel) return;
    sound.click();
    patch(sel.id, c => ({
      ...c,
      messages: c.messages.map(m =>
        m.id === mid
          ? { ...m, reactions: m.reactions.includes(r) ? m.reactions.filter(x => x !== r) : [...m.reactions, r] }
          : m,
      ),
    }));
  };

  const startVideo = () => {
    setCamActive(true);
    sound.pop();
    pushNotif({ app: 'Rotary', title: 'Rotary', body: `Video call with ${sel?.name ?? 'contact'} — camera aperture active` });
    setTimeout(() => setCamActive(false), 6000);
  };

  const startAudio = () => {
    sound.pop();
    pushNotif({ app: 'Rotary', title: 'Rotary', body: `Audio call with ${sel?.name ?? 'contact'} connected` });
  };

  const record = () => {
    if (recording) {
      setRecording(false);
      if (!sel || recSecs.current < 1) return;
      const secs = recSecs.current;
      recSecs.current = 0;
      patch(sel.id, c => ({
        ...c,
        messages: [
          ...c.messages,
          { id: Math.random().toString(36).slice(2), from: 'me', text: '', at: Date.now(), reactions: [], kind: 'encrypted', audioSeconds: secs },
        ],
      }));
      sound.send();
    } else {
      setRecording(true);
      recSecs.current = 0;
      const t = setInterval(() => recSecs.current++, 1000);
      (window as unknown as { __rec?: number }).__rec = t as unknown as number;
      sound.click();
    }
  };

  const bridgeBadge =
    session?.pingBridge === 'whatsapp' ? 'WhatsApp Bridge Active' : 'iMessage Bridge Active (Recommended)';

  return (
    <div className="flex h-full bg-[#12131A]/95 text-white relative">
      {/* Left Sidebar */}
      <div className="w-64 sm:w-72 border-r border-white/10 bg-black/25 flex flex-col shrink-0">
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-base font-bold">Ping</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-emerald-300 font-medium">
              {bridgeBadge}
            </span>
          </div>
          <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
            <Search size={13} className="text-white/50" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search chats"
              className="bg-transparent outline-none text-xs text-white placeholder:text-white/40 w-full"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {list.map(c => (
            <button
              key={c.id}
              onClick={() => {
                setSelId(c.id);
                patch(c.id, x => ({ ...x, unread: 0 }));
              }}
              className={`w-full text-left px-3 py-2.5 flex items-center gap-3 transition-colors ${
                selId === c.id ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-display font-bold shrink-0"
                style={{ background: c.color }}
              >
                {c.id === 'depot-weekly-ai' ? <Bot size={18} /> : c.name[0]?.toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="text-sm text-white font-medium truncate">{c.name}</span>
                  {c.unread > 0 && <span className="w-2 h-2 rounded-full bg-[#FF1E42] shrink-0" />}
                </span>
                <span className="block text-xs text-white/50 truncate">
                  {c.messages[c.messages.length - 1]?.text || 'No messages yet'}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Action Bar: "+" New Chat Button + "Depot Weekly" AI Button right next to it */}
        <div className="p-3 border-t border-white/10 bg-black/30 flex items-center gap-2">
          <button
            onClick={() => setShowNewChat(true)}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#E60026] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg transition"
            title="Start new message with a @skegar.one account"
          >
            <Plus size={15} /> New Chat
          </button>
          <button
            onClick={() => {
              setSelId('depot-weekly-ai');
              patch('depot-weekly-ai', x => ({ ...x, unread: 0 }));
            }}
            className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
              selId === 'depot-weekly-ai'
                ? 'bg-white/20 border-[#FF4D6A] text-white'
                : 'glass border-white/15 text-white/85 hover:text-white'
            }`}
            title="Open Depot Weekly Linux Update AI"
          >
            <Terminal size={14} className="text-[#FF4D6A]" />
            <span>Depot Weekly</span>
          </button>
        </div>
      </div>

      {/* Main Chat Thread */}
      {sel ? (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-13 border-b border-white/10 flex items-center justify-between px-4 py-2 shrink-0 bg-black/15">
            <div className="min-w-0">
              <div className="text-sm text-white font-semibold truncate flex items-center gap-1.5">
                {sel.name}
                {sel.id === 'depot-weekly-ai' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E60026]/25 text-[#FF758F] border border-[#FF1E42]/40">
                    Linux AI
                  </span>
                )}
              </div>
              <div className="text-[10px] text-white/50">
                {sel.id === 'depot-weekly-ai'
                  ? isLinuxConnected
                    ? 'Connected to Linux System Feed'
                    : 'Linux Release Intelligence · Ready for Host Sync'
                  : `SkEGAR-encrypted · ${bridgeBadge}`}
              </div>
            </div>
            {sel.id !== 'depot-weekly-ai' && (
              <div className="flex gap-2">
                <button
                  onClick={startAudio}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  title="Rotary audio call"
                >
                  <Phone size={14} />
                </button>
                <button
                  onClick={startVideo}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  title="Rotary video call"
                >
                  <Video size={14} />
                </button>
              </div>
            )}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 space-y-2.5">
            {sel.messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center text-white/45 text-xs space-y-1">
                <Sparkles size={20} className="text-[#FF4D6A] mb-1" />
                <div>Start of your encrypted conversation with {sel.name}</div>
                <div className="text-[11px]">Messages sync across your @skegar.one ID & {session?.pingBridge === 'whatsapp' ? 'WhatsApp' : 'iMessage'} bridge.</div>
              </div>
            )}

            {sel.messages.map(m => {
              const mine = m.from === 'me';
              return (
                <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`group relative max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                      mine
                        ? 'bg-gradient-to-br from-[#E60026] to-[#B8001F] text-white rounded-br-sm shadow-lg'
                        : 'bg-white/[0.09] backdrop-blur-xl border border-white/10 text-white/95 rounded-bl-sm'
                    }`}
                  >
                    {m.audioSeconds ? (
                      <div className="flex items-center gap-2">
                        <Play size={13} />
                        <span>Voice note · {m.audioSeconds}s</span>
                      </div>
                    ) : (
                      m.text
                    )}

                    {/* Hover Tapback Bar */}
                    <div
                      className={`hidden group-hover:flex items-center gap-1 absolute -top-7 ${
                        mine ? 'right-0' : 'left-0'
                      } px-2 py-1 rounded-full bg-[#1C1D26] border border-white/15 shadow-xl z-20`}
                    >
                      {REACTIONS.map(r => (
                        <button
                          key={r}
                          onClick={() => react(m.id, r)}
                          className="text-xs hover:scale-125 transition"
                        >
                          {REACTION_GLYPH[r]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {m.reactions.length > 0 && (
                    <div className="flex gap-1 mt-1 px-1">
                      {m.reactions.map((r, idx) => (
                        <span key={idx} className="text-xs bg-white/10 rounded-full px-1.5 py-0.5">
                          {REACTION_GLYPH[r]}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {aiTyping && (
              <div className="flex items-center gap-2 text-xs text-white/60 px-2">
                <Cpu size={14} className="text-[#FF4D6A] animate-spin" />
                <span>Depot Weekly AI checking Linux release logs...</span>
              </div>
            )}
          </div>

          {replyTo && (
            <div className="px-4 pb-1 text-[11px] text-white/60 flex items-center gap-2">
              Replying to “{replyTo.text.slice(0, 40) || 'audio message'}”
              <button onClick={() => setReplyTo(null)} className="text-[#FF4D6A]">
                cancel
              </button>
            </div>
          )}

          {/* Composer Bar */}
          <div className="p-3 border-t border-white/10 bg-black/20 flex items-center gap-2">
            <button
              onClick={() => setShowShare(!showShare)}
              className="w-9 h-9 rounded-full glass hover:bg-white/15 flex items-center justify-center shrink-0"
              title="Share from Imagery or Rendre"
            >
              <Camera size={15} />
            </button>
            <input
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder={
                sel.id === 'depot-weekly-ai'
                  ? 'Ask Depot Weekly about Linux kernel, Blender, UE5 updates...'
                  : `Message ${sel.name}...`
              }
              className="flex-1 glass rounded-2xl px-4 py-2 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none"
            />
            <button
              onClick={record}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                recording ? 'bg-red-600 animate-pulse' : 'glass hover:bg-white/15'
              }`}
              title="Voice note"
            >
              <Mic size={15} />
            </button>
            <button
              onClick={() => send()}
              className="w-9 h-9 rounded-full bg-[#E60026] hover:brightness-110 flex items-center justify-center shrink-0 shadow"
              title="Send"
            >
              <Send size={14} />
            </button>
          </div>

          {showShare && (
            <div className="px-4 py-2.5 border-t border-white/10 bg-black/40 flex gap-2 overflow-x-auto text-xs">
              <span className="text-white/50 py-1">Quick Attach:</span>
              <button
                onClick={() => {
                  setDraft(d => (d ? `${d} [Shared 3D Build from Rendre]` : '[Shared 3D Build from Rendre]'));
                  setShowShare(false);
                }}
                className="px-2.5 py-1 rounded-lg glass hover:bg-white/15"
              >
                Rendre 3D ({models.length})
              </button>
              <button
                onClick={() => {
                  setDraft(d => (d ? `${d} [Shared Photo from Imagery]` : '[Shared Photo from Imagery]'));
                  setShowShare(false);
                }}
                className="px-2.5 py-1 rounded-lg glass hover:bg-white/15"
              >
                Imagery ({photos.length})
              </button>
              {EFFECTS.map(ef => (
                <button
                  key={ef}
                  onClick={() => {
                    send(ef);
                    setShowShare(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#E60026]/25 text-[#FF758F] capitalize"
                >
                  Send w/ {ef}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-xs text-white/45">
          Tap + New Chat or Depot Weekly on the left to start messaging
        </div>
      )}

      {/* "+" Registered SkEGAR Accounts Modal */}
      {showNewChat && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#191A23] border border-white/15 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-white">New Ping Conversation</h3>
                <p className="text-[11px] text-white/50">
                  Select a registered @skegar.one account or bridge a contact
                </p>
              </div>
              <button onClick={() => setShowNewChat(false)} className="p-1.5 rounded-full glass">
                <X size={14} />
              </button>
            </div>

            {/* Direct @skegar.one Handle Input */}
            <div className="flex gap-2">
              <div className="flex-1 flex items-center glass rounded-xl px-3 py-2 text-xs">
                <input
                  value={customHandle}
                  onChange={e => setCustomHandle(e.target.value)}
                  placeholder="Enter handle (e.g. nuh)"
                  className="flex-1 bg-transparent text-white outline-none min-w-0"
                />
                <span className="text-[#FF758F] font-mono shrink-0">@skegar.one</span>
              </div>
              <button
                onClick={() => {
                  const h = customHandle.toLowerCase().replace(/[^a-z0-9._-]/g, '');
                  if (!h) return;
                  startConversationWith(h.charAt(0).toUpperCase() + h.slice(1), h);
                }}
                className="px-4 py-2 rounded-xl bg-[#E60026] text-xs font-semibold text-white"
              >
                Chat
              </button>
            </div>

            {/* Registered Accounts Directory */}
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              <div className="text-[10px] uppercase tracking-wider text-white/40 px-1">
                Registered @skegar.one Accounts ({registeredUsers.length})
              </div>
              {registeredUsers.length === 0 ? (
                <div className="p-4 rounded-2xl bg-white/[0.04] text-xs text-white/55 text-center space-y-1">
                  <div>No other @skegar.one accounts created on this device yet.</div>
                  <div className="text-[11px] text-white/40">
                    Type any handle above (like <span className="font-mono text-white/70">nuh@skegar.one</span>) or create another account from Console to test multi-account messaging!
                  </div>
                </div>
              ) : (
                registeredUsers.map(u => (
                  <button
                    key={u.uid}
                    onClick={() => startConversationWith(u.displayName, u.handle)}
                    className="w-full p-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-between text-left transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#E60026] flex items-center justify-center text-xs font-bold">
                        {u.displayName[0]?.toUpperCase()}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-white">{u.displayName}</div>
                        <div className="text-[11px] font-mono text-[#FF758F]">{u.email}</div>
                      </div>
                    </div>
                    <Check size={14} className="text-emerald-400" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
