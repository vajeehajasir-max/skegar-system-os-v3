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
