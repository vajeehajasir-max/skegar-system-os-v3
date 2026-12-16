import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Package, Search, Terminal } from 'lucide-react';
import { CATALOG, CATEGORIES, PUBLISHER_VERIFIED } from '../os/catalog';
import { BrandLogo } from '../os/BrandIcons';
import { useOS } from '../os/store';
import { Ring, Stars, Toolbar, TBtn, VerifiedBadge } from '../os/ui';
import type { CatalogApp, Category } from '../os/types';

const TABS = ['Featured', 'Top Charts', 'Categories', 'Linux Store', 'Library'] as const;
type Tab = typeof TABS[number];

interface LinuxStoreItem {
  id: string;
  name: string;
  pkg: string;
  bin: string;
  useSnap?: boolean;
  category: string;
  size: string;
  bg: string;
  glyph: string;
  summary: string;
}

const LINUX_STORE_APPS: LinuxStoreItem[] = [
  { id: 'gimp', name: 'GIMP Image Editor', pkg: 'gimp', bin: 'gimp', category: 'Creative', size: '185 MB', bg: '#5C5543', glyph: 'G', summary: 'GNU Image Manipulation Program for raster editing, retouching & compositing.' },
  { id: 'vlc', name: 'VLC Media Player', pkg: 'vlc', bin: 'vlc', category: 'Media', size: '95 MB', bg: '#E85E00', glyph: 'V', summary: 'Open-source cross-platform multimedia player & streaming engine.' },
  { id: 'firefox', name: 'Mozilla Firefox', pkg: 'firefox', bin: 'firefox', category: 'Internet', size: '240 MB', bg: '#FF7139', glyph: 'F', summary: 'Native Linux web browser running directly inside WSLg.' },
  { id: 'blender', name: 'Blender 3D', pkg: 'blender', bin: 'blender', category: '3D & CAD', size: '310 MB', bg: '#EA7600', glyph: 'B', summary: 'Full 3D modeling, sculpting, rendering, and animation suite.' },
  { id: 'obs', name: 'OBS Studio', pkg: 'obs-studio', bin: 'obs', category: 'Media', size: '140 MB', bg: '#26292E', glyph: 'O', summary: 'Screen recording and live video production studio.' },
  { id: 'inkscape', name: 'Inkscape Vector Studio', pkg: 'inkscape', bin: 'inkscape', category: 'Creative', size: '125 MB', bg: '#1D1D1F', glyph: 'I', summary: 'Professional SVG vector illustration and typography editor.' },
  { id: 'audacity', name: 'Audacity Audio Lab', pkg: 'audacity', bin: 'audacity', category: 'Audio', size: '65 MB', bg: '#0000CC', glyph: 'A', summary: 'Multi-track audio recorder and waveform editor.' },
  { id: 'htop', name: 'htop System Monitor', pkg: 'htop', bin: 'htop', category: 'Utilities', size: '2 MB', bg: '#10B981', glyph: 'H', summary: 'Interactive real-time Linux process & CPU/RAM viewer.' },
];

function getLinuxHardwareBridge() {
  return (
    window as unknown as {
      skegarHardware?: {
        isNativeLinux?: boolean;
        installLinuxApp?: (pkg: string, useSnap?: boolean) => Promise<{ ok: boolean; error?: string }>;
        checkLinuxApp?: (bin: string) => Promise<boolean>;
        launchApp?: (payload: { linuxCmd: string }) => void;
      };
    }
  ).skegarHardware;
}

function AppTileIcon({ a, className = 'w-7 h-7' }: { a: CatalogApp; className?: string }) {
  const logo = <BrandLogo id={a.id} className={className} />;
  return logo || <span>{a.glyph}</span>;
}

export function Depot() {
  const { installed, install, uninstall, pushNotif } = useOS();
  const [tab, setTab] = useState<Tab>('Featured');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState<CatalogApp | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [progress, setProgress] = useState<{ id: string; p: number } | null>(null);

  const hw = getLinuxHardwareBridge();
  const [linuxInstalled, setLinuxInstalled] = useState<Record<string, boolean>>({});
  const [linuxInstallingId, setLinuxInstallingId] = useState<string | null>(null);
  const [linuxStatus, setLinuxStatus] = useState<string | null>(null);
  const [customPkg, setCustomPkg] = useState('');

  useEffect(() => {
    if (!hw?.checkLinuxApp) return;
    LINUX_STORE_APPS.forEach(async item => {
      const exists = await hw.checkLinuxApp!(item.bin);
      if (exists) setLinuxInstalled(prev => ({ ...prev, [item.id]: true }));
    });
  }, []);

  const installLinuxPackage = async (item: LinuxStoreItem) => {
    if (!hw?.installLinuxApp) {
      setLinuxStatus('Linux Store installer requires native SkEGAR Linux OS mode.');
      return;
    }
    setLinuxInstallingId(item.id);
    setLinuxStatus(`Installing ${item.name} (${item.pkg}) from Ubuntu Linux repository...`);
    const res = await hw.installLinuxApp(item.pkg, item.useSnap);
    setLinuxInstallingId(null);
    if (res.ok) {
      setLinuxInstalled(prev => ({ ...prev, [item.id]: true }));
      setLinuxStatus(`${item.name} installed! Tap Open to launch.`);
      pushNotif({ app: 'Depot', title: 'Linux App Installed', body: `${item.name} is ready to launch.` });
    } else {
      setLinuxStatus(res.error || `Failed to install ${item.pkg}.`);
    }
  };

  const handleCustomLinuxInstall = async () => {
    const clean = customPkg.trim().toLowerCase();
    if (!clean) return;
    await installLinuxPackage({
      id: clean,
      name: clean,
      pkg: clean,
      bin: clean,
      category: 'Linux Package',
      size: 'APT / Snap',
      bg: '#E60026',
      glyph: clean.charAt(0).toUpperCase(),
      summary: `Custom Linux repository package (${clean})`,
    });
    setCustomPkg('');
  };

  const launchLinuxBinary = (bin: string) => {
    if (!hw?.launchApp) return;
    hw.launchApp({ linuxCmd: `DISPLAY=:0 ${bin} &` });
  };

  const results = useMemo(() => CATALOG.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase()) || a.publisher.toLowerCase().includes(q.toLowerCase())
  ), [q]);

  const linuxResults = useMemo(() => LINUX_STORE_APPS.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase()) || a.pkg.toLowerCase().includes(q.toLowerCase())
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
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search apps, games, Linux packages…" className="bg-transparent outline-none text-sm text-white placeholder:text-white/40 w-full py-1.5" />
        </div>
        <span className="ml-auto text-xs text-white/50">{installed.length} installed</span>
      </Toolbar>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {q ? (
          <div className="p-4 space-y-5">
            {results.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {results.map(a => <Row key={a.id} a={a} onOpen={() => setDetail(a)} />)}
              </div>
            )}
            {linuxResults.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-wider text-white/45 mb-2">Linux Store Packages</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {linuxResults.map(item => (
                    <LinuxAppCard
                      key={item.id}
                      item={item}
                      installed={Boolean(linuxInstalled[item.id])}
                      installing={linuxInstallingId === item.id}
                      disabled={Boolean(linuxInstallingId)}
                      onInstall={() => void installLinuxPackage(item)}
                      onOpen={() => launchLinuxBinary(item.bin)}
                    />
                  ))}
                </div>
              </div>
            )}
            {results.length === 0 && linuxResults.length === 0 && (
              <div className="text-center text-white/40 text-sm py-10">No results for “{q}”</div>
            )}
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
        ) : tab === 'Linux Store' ? (
          <div className="p-4 space-y-4">
            <div className="glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-display font-bold text-white flex items-center gap-2">
                  <Package size={16} className="text-crimson-light" />
                  Ubuntu & Snap Linux Store
                </div>
                <p className="text-xs text-white/55 mt-0.5">
                  Install native Linux desktop applications directly into SkEGAR SYSTEM OS.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={customPkg}
                  onChange={e => setCustomPkg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && void handleCustomLinuxInstall()}
                  placeholder="Any apt package (e.g. gimp)"
                  className="glass rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-white/40 bg-transparent outline-none w-44"
                />
                <button
                  onClick={() => void handleCustomLinuxInstall()}
                  disabled={!customPkg.trim() || Boolean(linuxInstallingId)}
                  className="px-3.5 py-1.5 rounded-xl bg-crimson hover:bg-crimson-dark disabled:opacity-40 text-xs font-semibold text-white"
                >
                  Install
                </button>
              </div>
            </div>

            {linuxStatus && (
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-emerald-300 flex items-center gap-2">
                <Terminal size={13} className="shrink-0" />
                <span>{linuxStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LINUX_STORE_APPS.map(item => (
                <LinuxAppCard
                  key={item.id}
                  item={item}
                  installed={Boolean(linuxInstalled[item.id])}
                  installing={linuxInstallingId === item.id}
                  disabled={Boolean(linuxInstallingId)}
                  onInstall={() => void installLinuxPackage(item)}
                  onOpen={() => launchLinuxBinary(item.bin)}
                />
              ))}
            </div>
          </div>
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
          <button key={t} onClick={() => { setTab(t); setQ(''); }} className={`text-xs px-3 py-1 rounded-full transition-colors ${tab === t ? 'text-crimson-light font-semibold' : 'text-white/50'}`}>{t}</button>
        ))}
      </div>
    </div>
  );
}

function LinuxAppCard({
  item, installed, installing, disabled, onInstall, onOpen,
}: {
  item: LinuxStoreItem;
  installed: boolean;
  installing: boolean;
  disabled: boolean;
  onInstall: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="glass rounded-2xl p-4 flex items-center gap-3.5">
      <div
        className="squircle w-12 h-12 flex items-center justify-center text-lg font-display font-bold text-white shrink-0 shadow"
        style={{ background: item.bg }}
      >
        {item.glyph}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm text-white font-semibold truncate">{item.name}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 shrink-0">{item.category}</span>
        </div>
        <p className="text-xs text-white/55 truncate mt-0.5">{item.summary}</p>
        <div className="text-[10px] text-white/40 font-mono mt-1">apt: {item.pkg} · {item.size}</div>
      </div>
      {installed ? (
        <button
          onClick={onOpen}
          className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 shrink-0"
        >
          <ExternalLink size={12} />
          OPEN
        </button>
      ) : (
        <button
          onClick={onInstall}
          disabled={disabled}
          className="px-4 py-1.5 rounded-full bg-crimson hover:bg-crimson-dark disabled:opacity-40 text-white text-xs font-semibold shrink-0"
        >
          {installing ? 'Installing…' : 'GET'}
        </button>
      )}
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
