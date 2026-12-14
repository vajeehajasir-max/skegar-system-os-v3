import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { CATALOG, CATEGORIES, PUBLISHER_VERIFIED } from '../os/catalog';
import { BrandLogo, hasOfficialBrandLogo } from '../os/BrandIcons';
import { useOS } from '../os/store';
import { Ring, Stars, Toolbar, TBtn, VerifiedBadge } from '../os/ui';
import type { CatalogApp, Category } from '../os/types';

const TABS = ['Featured', 'Top Charts', 'Categories', 'Library'] as const;
type Tab = typeof TABS[number];

function AppTileIcon({ a, className = 'w-7 h-7' }: { a: CatalogApp; className?: string }) {
  if (hasOfficialBrandLogo(a.id)) {
    return <BrandLogo id={a.id} className={className} />;
  }
  return <span>{a.glyph}</span>;
}

export function Depot() {
  const { installed, install, uninstall } = useOS();
  const [tab, setTab] = useState<Tab>('Featured');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState<CatalogApp | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [progress, setProgress] = useState<{ id: string; p: number } | null>(null);

  const results = useMemo(() => CATALOG.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase()) || a.publisher.toLowerCase().includes(q.toLowerCase())
  ), [q]);

  const runInstall = (app: CatalogApp) => {
    if (installed.some(a => a.id === app.id)) return;
    setProgress({ id: app.id, p: 0 });
    let p = 0;
    const t = setInterval(() => {
      p += 4 + Math.random() * 7;
      if (p >= 100) {
        clearInterval(t);
        setProgress({ id: app.id, p: 100 });
        setTimeout(() => { install(app); setProgress(null); setDetail(d => d && d.id === app.id ? { ...d } : d); }, 700);
      } else setProgress({ id: app.id, p });
    }, 130);
  };

  if (detail) {
    const isInstalled = installed.some(a => a.id === detail.id);
    const pr = progress && progress.id === detail.id ? progress.p : null;
    return (
      <div className="h-full overflow-y-auto scrollbar-hide">
        <Toolbar>
          <TBtn onClick={() => setDetail(null)}>‹ Depot</TBtn>
        </Toolbar>
        <div className="p-6 max-w-2xl mx-auto fade-up">
          <div className="flex items-center gap-5">
            <div className="squircle w-24 h-24 flex items-center justify-center text-4xl font-display font-bold shadow-xl" style={{ background: detail.bg, color: detail.fg || '#fff' }}>
              <AppTileIcon a={detail} className="w-12 h-12" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-display text-white font-bold">{detail.name}</h1>
                {PUBLISHER_VERIFIED.includes(detail.publisher) && <VerifiedBadge />}
              </div>
              <div className="text-sm text-white/60">{detail.publisher}</div>
              <div className="flex items-center gap-3 mt-1 text-xs text-white/50">
                <Stars n={detail.rating} /> {detail.rating} · {detail.sizeGB} · {detail.category}
              </div>
            </div>
            <div className="shrink-0">
              {pr !== null ? (
                <Ring progress={pr / 100} size={72}>
                  <span className="text-[10px] text-white">{pr < 45 ? 'Downloading' : pr < 85 ? 'Installing' : 'Moving…'}</span>
                </Ring>
              ) : (
                <button
                  onClick={() => (isInstalled ? uninstall(detail.id) : runInstall(detail))}
                  className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${isInstalled ? 'bg-white/15 text-white/80 hover:bg-white/25' : 'bg-crimson hover:bg-crimson-dark text-white'}`}
                >
                  {isInstalled ? 'Uninstall' : 'GET'}
                </button>
              )}
            </div>
          </div>

          <p className="text-sm text-white/80 leading-relaxed mt-6">{detail.desc}</p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="aspect-[9/13] rounded-xl border border-white/10 relative overflow-hidden" style={{ background: `linear-gradient(160deg, ${typeof detail.bg === 'string' && detail.bg.startsWith('#') ? detail.bg : '#E60026'}33, #0a0a0a)` }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-80">
                  <AppTileIcon a={detail} className="w-10 h-10" />
                  <span className="text-[9px] text-white/60 px-2 text-center">{['Workspace view', 'Live session', 'Export flow'][i]}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-2">Compatibility</div>
            <div className="text-sm text-white/80">{detail.workstation ? 'Requires Keyboard Dock (Desktop Mode) and Unleashed thermal mode for full performance.' : 'Runs in Tablet and Desktop Mode. Full window + Stash integration supported.'}</div>
          </div>

          <div className="mt-4 glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-2">Ratings & Reviews</div>
            <div className="flex items-center gap-2"><Stars n={detail.rating} size={16} /><span className="text-white text-sm">{detail.rating} out of 5</span></div>
            <p className="text-xs text-white/60 mt-2">Community ratings sync when the shared Depot database is connected; shown here from cached data.</p>
          </div>
        </div>
      </div>
    );
  }

  const featured = CATALOG.filter(a => a.featured);

  return (
    <div className="h-full flex flex-col">
      <Toolbar>
        <div className="glass rounded-full flex items-center gap-2 px-3 flex-1 max-w-sm">
          <Search size={13} className="text-white/50" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search games, apps, stories…" className="bg-transparent outline-none text-sm text-white placeholder:text-white/40 w-full py-1.5" />
        </div>
        <span className="ml-auto text-xs text-white/50">{installed.length} installed</span>
      </Toolbar>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {q ? (
          <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            {results.map(a => <Row key={a.id} a={a} onOpen={() => setDetail(a)} />)}
            {results.length === 0 && <div className="col-span-3 text-center text-white/40 text-sm py-10">No results for “{q}”</div>}
          </div>
        ) : tab === 'Featured' ? (
          <div className="p-4 space-y-6">
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {featured.map(a => (
                <button key={a.id} onClick={() => setDetail(a)} className="shrink-0 w-[420px] max-w-[85vw] h-44 rounded-2xl relative overflow-hidden text-left group" style={{ background: a.bg }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/70">Featured</div>
                    <div className="text-xl font-display font-bold text-white">{a.featured}</div>
                    <div className="text-xs text-white/70">{a.name} · {a.publisher}</div>
                  </div>
                  <div className="absolute top-4 right-4 squircle w-12 h-12 flex items-center justify-center text-xl font-bold shadow-lg" style={{ background: 'rgba(0,0,0,0.28)', color: '#fff' }}>
                    <AppTileIcon a={a} className="w-7 h-7" />
                  </div>
                </button>
              ))}
            </div>
            <Section title="Top Free" apps={CATALOG.filter(a => a.category !== 'Pro Workstation').slice(0, 6)} onOpen={setDetail} ranked />
            <Section title="Pro on SkEGAR" apps={CATALOG.filter(a => a.workstation)} onOpen={setDetail} ranked />
          </div>
        ) : tab === 'Top Charts' ? (
          <div className="p-4 space-y-6">
            {[...CATALOG].sort((a, b) => b.rating - a.rating).slice(0, 15).map((a, i) => (
              <Row key={a.id} a={a} rank={i + 1} onOpen={() => setDetail(a)} />
            ))}
          </div>
        ) : tab === 'Categories' ? (
          cat ? (
            <div className="p-4">
              <TBtn onClick={() => setCat(null)}>‹ Categories</TBtn>
              <div className="mt-3 space-y-2">
                {CATALOG.filter(a => a.category === cat).map((a, i) => <Row key={a.id} a={a} rank={i + 1} onOpen={() => setDetail(a)} />)}
              </div>
            </div>
          ) : (
            <div className="p-4 grid grid-cols-2 gap-3">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCat(c)} className="glass rounded-2xl p-5 text-left hover:bg-white/15 transition-colors">
                  <div className="font-display text-white font-bold">{c}</div>
                  <div className="text-xs text-white/50 mt-1">{CATALOG.filter(a => a.category === c).length} apps</div>
                </button>
              ))}
            </div>
          )
        ) : (
          <div className="p-4">
            {installed.length === 0 && <div className="text-white/40 text-sm text-center py-10">Nothing installed yet — everything you install appears here for easy re-download.</div>}
            <div className="space-y-2">
              {installed.map(a => <Row key={a.id} a={a} onOpen={() => setDetail(a)} installed />)}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/10 bg-black/30 flex justify-around py-2 shrink-0">
        {TABS.map(t => (
          <button key={t} onClick={() => { setTab(t); setQ(''); }} className={`text-xs px-4 py-1 rounded-full transition-colors ${tab === t ? 'text-crimson-light font-semibold' : 'text-white/50'}`}>{t}</button>
        ))}
      </div>
    </div>
  );
}

function Section({ title, apps, onOpen, ranked }: { title: string; apps: CatalogApp[]; onOpen: (a: CatalogApp) => void; ranked?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <h2 className="font-display text-lg text-white font-bold">{title}</h2>
        <span className="text-xs text-crimson-light">See All</span>
      </div>
      <div className="glass rounded-2xl p-2 space-y-1">
        {apps.map((a, i) => <Row key={a.id} a={a} rank={ranked ? i + 1 : undefined} onOpen={() => onOpen(a)} />)}
      </div>
    </div>
  );
}

function Row({ a, rank, onOpen, installed }: { a: CatalogApp; rank?: number; onOpen: () => void; installed?: boolean }) {
  const { install, uninstall } = useOS();
  return (
    <button onClick={onOpen} className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors text-left">
      {rank !== undefined && <span className="w-5 text-center text-white/40 text-sm">{rank}</span>}
      <span className="squircle w-12 h-12 flex items-center justify-center text-lg font-display font-bold shrink-0" style={{ background: a.bg, color: a.fg || '#fff' }}>
        <AppTileIcon a={a} className="w-7 h-7" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-1.5">
          <span className="text-sm text-white font-medium truncate">{a.name}</span>
          {PUBLISHER_VERIFIED.includes(a.publisher) && <VerifiedBadge />}
        </span>
        <span className="block text-xs text-white/50 truncate">{a.publisher} · {a.category}</span>
        <Stars n={a.rating} />
      </span>
      <span
        role="button"
        onClick={e => { e.stopPropagation(); installed ? uninstall(a.id) : install(a); }}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${installed ? 'bg-white/15 text-white/70' : 'bg-crimson text-white hover:bg-crimson-dark'}`}
      >
        {installed ? '✓' : <Download size={14} />}
      </span>
    </button>
  );
}
