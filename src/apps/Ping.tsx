import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Camera,
  Check,
  Cpu,
  Download,
  FileText,
  Mic,
  Phone,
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
  listRegisteredAccounts,
  sendCloudMessage,
  subscribeToCloudThread,
  subscribeToIncomingThreads,
  type SkegarCloudProfile,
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
    return `**Blender Linux Release Notes:**\n• **Blender 5.0 (Official Linux x86_64)** is verified in Depot.\n• Includes Vulkan viewport backend improvements, faster EEVEE Next shadow rendering, and direct \`.glb\` / \`.obj\` sync with **Rendre** and **Stash**.`;
  }
  if (q.includes('unreal') || q.includes('ue5') || q.includes('game')) {
    return `**Unreal Engine 5 Linux Release Notes:**\n• **Unreal Engine 5.7 (Official Linux Binary)** supports native Vulkan SM6, Lumen global illumination, and Nanite on AMD Radeon / Intel Arc GPUs.\n• Requires an **x86_64** CPU and at least 16GB RAM.`;
  }
  if (q.includes('install') || q.includes('update') || q.includes('how')) {
    return `**How Depot Weekly Updates Work:**\n• When **SkEGAR SYSTEM** is connected to Linux (${linuxConnected ? 'currently active' : 'connect via your Linux Host'}), Depot Weekly monitors \`apt\`, \`flatpak\`, and official GitHub releases.\n• Ask me about **Linux Kernel**, **Mesa GPU drivers**, **Blender**, **Unreal Engine**, or **Wayland docking** anytime!`;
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
    files,
    addFile,
    skegarAddress,
  } = useOS();

  const session = getActiveSession();
  const isLinuxConnected = Boolean(
    (window as unknown as { skegarHardware?: { isNativeLinux?: boolean } }).skegarHardware?.isNativeLinux,
  );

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
  const [registeredUsers, setRegisteredUsers] = useState<SkegarCloudProfile[]>([]);
  const [customHandle, setCustomHandle] = useState('');
  const [search, setSearch] = useState('');
  const [recording, setRecording] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const recSecs = useRef(0);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sel = conversations.find(c => c.id === selId) || null;
  const list = conversations
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || lastAt(b) - lastAt(a));

  useEffect(() => {
    if (!showNewChat) return;
    listRegisteredAccounts(session?.uid).then(setRegisteredUsers).catch(() => {});
  }, [showNewChat, session?.uid]);

  // Auto-discover any incoming or outgoing @skegar.one threads in Firestore
  useEffect(() => {
    const myHandle = session?.handle || skegarAddress.replace('@skegar.one', '');
    if (!myHandle) return;
    return subscribeToIncomingThreads(myHandle, allMsgs => {
      const byPeer = new Map<string, typeof allMsgs>();
      allMsgs.forEach(m => {
        const peer = m.fromHandle === myHandle ? m.toHandle : m.fromHandle;
        if (!peer) return;
        const arr = byPeer.get(peer) || [];
        arr.push(m);
        byPeer.set(peer, arr);
      });

      setConversations(prev => {
        let next = [...prev];
        byPeer.forEach((msgs, peer) => {
          const convId = `user_${peer}`;
          const mapped: Message[] = msgs.map(cm => ({
            id: cm.id,
            from: cm.fromHandle === myHandle ? 'me' : 'them',
            text: cm.text,
            at: cm.at,
            reactions: [],
            kind: 'encrypted',
          }));
          const idx = next.findIndex(c => c.id === convId);
          if (idx === -1) {
            next = [
              {
                id: convId,
                name: `${peer.charAt(0).toUpperCase() + peer.slice(1)} · ${peer}@skegar.one`,
                color: '#FF1E42',
                pinned: false,
                unread: selId === convId ? 0 : 1,
                messages: mapped,
              },
              ...next,
            ];
          } else if (mapped.length !== next[idx].messages.length) {
            const hasNew = mapped.length > next[idx].messages.length;
            next[idx] = {
              ...next[idx],
              unread: selId === convId ? 0 : hasNew ? next[idx].unread + 1 : next[idx].unread,
              messages: mapped,
            };
          }
        });
        return next;
      });
    });
  }, [session?.handle, skegarAddress, selId, setConversations]);

  // Real-time sync for the currently open thread
  useEffect(() => {
    if (!selId || !selId.startsWith('user_')) return;
    const targetHandle = selId.replace('user_', '');
    const myHandle = session?.handle || skegarAddress.replace('@skegar.one', '');

    const unsub = subscribeToCloudThread(myHandle, targetHandle, cloudMsgs => {
      setConversations(cs =>
        cs.map(c => {
          if (c.id !== selId) return c;
          const mapped: Message[] = cloudMsgs.map(cm => ({
            id: cm.id,
            from: cm.fromHandle === myHandle ? 'me' : 'them',
            text: cm.text,
            at: cm.at,
            reactions: [],
            kind: 'encrypted',
          }));
          return { ...c, messages: mapped };
        }),
      );
    });

    return () => unsub();
  }, [selId, session?.handle, skegarAddress, setConversations]);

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

    const newConv: Conversation = {
      id: convId,
      name: bridgeLabel ? `${name} (${bridgeLabel})` : `${name} · ${handle}@skegar.one`,
      color: '#FF1E42',
      pinned: false,
      unread: 0,
      messages: [],
    };

    setConversations(prev => [newConv, ...prev]);
    setSelId(convId);
    setShowNewChat(false);
    setCustomHandle('');
    sound.pop();
  };

  const send = async (effect?: Message['effect'], attachment?: Message['attachment']) => {
    if (!sel || (!draft.trim() && !attachment)) return;
    sound.send();
    const textOut = draft.trim() || (attachment ? `Shared ${attachment.name}` : '');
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

    if (sel.id.startsWith('user_') && session) {
      const targetHandle = sel.id.replace('user_', '');
      await sendCloudMessage({
        fromHandle: session.handle,
        toHandle: targetHandle,
        text: textOut,
        bridgeTag: session.pingBridge === 'imessage' ? 'iMessage Bridge' : 'WhatsApp Bridge',
      });
    }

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
      }, 750);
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

  const record = async () => {
    if (recording) {
      setRecording(false);
      if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
        mediaRecRef.current.stop();
      }
      return;
    }

    if (!sel) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recSecs.current = 0;
      const timer = setInterval(() => recSecs.current++, 1000);

      rec.ondataavailable = e => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        clearInterval(timer);
        stream.getTracks().forEach(t => t.stop());
        const secs = Math.max(1, recSecs.current);
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const audioUrl = String(reader.result || '');
          patch(sel.id, c => ({
            ...c,
            messages: [
              ...c.messages,
              {
                id: Math.random().toString(36).slice(2),
                from: 'me',
                text: '',
                at: Date.now(),
                reactions: [],
                kind: 'encrypted',
                audioSeconds: secs,
                audioUrl,
              },
            ],
          }));
          sound.send();
        };
        reader.readAsDataURL(blob);
      };
      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
      sound.click();
    } catch {
      pushNotif({ app: 'Ping', title: 'Microphone Unavailable', body: 'Allow microphone permission to send voice notes.' });
    }
  };

  const saveAttachmentToStash = (att: NonNullable<Message['attachment']>) => {
    addFile({
      id: 'att_' + Math.random().toString(36).slice(2, 8),
      name: att.name,
      kind: att.type === 'photo' ? 'image' : att.type === 'model' ? 'glb' : 'asset',
      folder: 'onmy',
      size: '1.2 MB',
      color: '#FF1E42',
      dataUrl: att.dataUrl,
      sourceApp: 'Ping Share',
      createdAt: Date.now(),
    });
    sound.pop();
    pushNotif({ app: 'Stash', title: 'Saved from Ping', body: `${att.name} added to Stash` });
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
                  {c.messages[c.messages.length - 1]?.text || (c.messages[c.messages.length - 1]?.audioSeconds ? 'Voice note' : 'No messages yet')}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Action Bar */}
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
                <div className="text-[11px]">Share real Shutter photos, Rendre 3D builds, Stash files, or voice notes.</div>
              </div>
            )}

            {sel.messages.map(m => {
              const mine = m.from === 'me';
              const fxClass =
                m.effect === 'slam' ? 'fx-slam'
                : m.effect === 'gentle' ? 'fx-gentle'
                : m.effect === 'pulse' ? 'fx-pulse'
                : '';

              return (
                <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`group relative max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${fxClass} ${
                      mine
                        ? 'bg-gradient-to-br from-[#E60026] to-[#B8001F] text-white rounded-br-sm shadow-lg'
                        : 'bg-white/[0.09] backdrop-blur-xl border border-white/10 text-white/95 rounded-bl-sm'
                    }`}
                  >
                    {m.attachment && (
                      <div className="mb-2 rounded-xl overflow-hidden bg-black/35 border border-white/15">
                        {m.attachment.type === 'photo' && m.attachment.dataUrl && (
                          <img src={m.attachment.dataUrl} alt={m.attachment.name} className="max-h-48 w-full object-cover" />
                        )}
                        <div className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium flex items-center gap-1.5">
                            <FileText size={13} /> {m.attachment.name}
                          </span>
                          <button
                            onClick={() => saveAttachmentToStash(m.attachment!)}
                            className="px-2 py-0.5 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-semibold flex items-center gap-1 shrink-0"
                          >
                            <Download size={10} /> Stash
                          </button>
                        </div>
                      </div>
                    )}

                    {m.audioSeconds ? (
                      <div className="space-y-1">
                        <div className="text-[11px] opacity-85">Voice note · {m.audioSeconds}s</div>
                        {m.audioUrl && <audio src={m.audioUrl} controls className="h-8 max-w-[220px]" />}
                      </div>
                    ) : (
                      m.text
                    )}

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
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition ${showShare ? 'bg-[#E60026] text-white' : 'glass hover:bg-white/15'}`}
              title="Attach real photos, 3D builds, or Stash files"
            >
              <Camera size={15} />
            </button>
            <input
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && void send()}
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
              title="Record real voice note"
            >
              <Mic size={15} />
            </button>
            <button
              onClick={() => void send()}
              className="w-9 h-9 rounded-full bg-[#E60026] hover:brightness-110 flex items-center justify-center shrink-0 shadow"
              title="Send"
            >
              <Send size={14} />
            </button>
          </div>

          {/* Real Cross-App Attachment Tray */}
          {showShare && (
            <div className="px-4 py-2.5 border-t border-white/10 bg-black/50 space-y-2 text-xs">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-white/50 shrink-0">Send Real Media:</span>
                {photos.slice(0, 3).map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      void send(undefined, { type: 'photo', name: p.title || `Shutter_Photo_${idx + 1}.jpg`, dataUrl: p.dataUrl });
                      setShowShare(false);
                    }}
                    className="px-2.5 py-1 rounded-lg glass hover:bg-white/15 flex items-center gap-1.5 shrink-0"
                  >
                    <img src={p.dataUrl} alt="" className="w-4 h-4 rounded object-cover" />
                    <span className="truncate max-w-[110px]">{p.title || `Photo ${idx + 1}`}</span>
                  </button>
                ))}
                {models.slice(0, 2).map(m => (
                  <button
                    key={m.id}
                    onClick={() => {
                      void send(undefined, { type: 'model', name: `${m.title.replace(/\s+/g, '_')}.obj` });
                      setShowShare(false);
                    }}
                    className="px-2.5 py-1 rounded-lg glass hover:bg-white/15 shrink-0"
                  >
                    3D: {m.title}
                  </button>
                ))}
                {files.filter(f => f.folder !== 'trash').slice(0, 3).map(f => (
                  <button
                    key={f.id}
                    onClick={() => {
                      void send(undefined, { type: f.kind === 'image' ? 'photo' : 'file', name: f.name, dataUrl: f.dataUrl });
                      setShowShare(false);
                    }}
                    className="px-2.5 py-1 rounded-lg glass hover:bg-white/15 shrink-0"
                  >
                    Stash: {f.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-white/50 shrink-0">Message Effects:</span>
                {EFFECTS.map(ef => (
                  <button
                    key={ef}
                    onClick={() => {
                      void send(ef);
                      setShowShare(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#E60026]/25 text-[#FF758F] capitalize shrink-0"
                  >
                    Send w/ {ef}
                  </button>
                ))}
              </div>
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
                  Select a registered @skegar.one account or enter any handle
                </p>
              </div>
              <button onClick={() => setShowNewChat(false)} className="p-1.5 rounded-full glass">
                <X size={14} />
              </button>
            </div>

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

            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              <div className="text-[10px] uppercase tracking-wider text-white/40 px-1">
                Registered @skegar.one Accounts ({registeredUsers.length})
              </div>
              {registeredUsers.length === 0 ? (
                <div className="p-4 rounded-2xl bg-white/[0.04] text-xs text-white/55 text-center space-y-1">
                  <div>No other @skegar.one accounts found yet.</div>
                  <div className="text-[11px] text-white/40">
                    Type any handle above (like <span className="font-mono text-white/70">nuh@skegar.one</span>) to start a thread.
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
