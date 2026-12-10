import React, { useMemo, useState } from 'react';
import { Folder, Grid, List, Search, Trash2, Undo2 } from 'lucide-react';
import { useOS } from '../os/store';
import { Toolbar, TBtn } from '../os/ui';

const FOLDERS = [
  { id: 'onmy', label: 'On My SkEGAR' },
  { id: 'cloud', label: 'Cloud Sync' },
  { id: 'trash', label: 'Trash' },
] as const;

export function Stash() {
  const { files, trashFile, restoreFile } = useOS();
  const [folder, setFolder] = useState<'onmy' | 'cloud' | 'trash'>('onmy');
  const [view, setView] = useState<'grid' | 'list'>('list');
  const [q, setQ] = useState('');
  const [colorSel, setColorSel] = useState<string | null>(null);

  const shown = useMemo(() => files.filter(f =>
    f.folder === folder &&
    f.name.toLowerCase().includes(q.toLowerCase()) &&
    (!colorSel || f.color === colorSel)
  ), [files, folder, q, colorSel]);

  return (
    <div className="h-full flex bg-[#0a0d0b]">
      <div className="w-52 border-r border-white/10 p-3 space-y-1 shrink-0">
        {FOLDERS.map(f => (
          <button key={f.id} onClick={() => setFolder(f.id)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors ${folder === f.id ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}>
            <Folder size={13} /> {f.label}
            <span className="ml-auto text-white/30">{files.filter(x => x.folder === f.id).length}</span>
          </button>
        ))}
        <div className="pt-3 border-t border-white/10">
          <div className="text-[9px] uppercase tracking-wider text-white/40 px-3 pb-1">Color tags</div>
          <div className="flex gap-1.5 px-3 pt-1 flex-wrap">
            {['#E60026', '#E87D0D', '#31A8FF', '#7CE8B5', '#FF4D6A'].map(c => (
              <button key={c} onClick={() => setColorSel(s => (s === c ? null : c))} className={`w-5 h-5 rounded-full border-2 ${colorSel === c ? 'border-white' : 'border-transparent'}`} style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <Toolbar>
          <div className="glass rounded-full flex items-center gap-2 px-3 flex-1 max-w-xs">
            <Search size={12} className="text-white/50" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Instant search" className="bg-transparent outline-none text-xs text-white placeholder:text-white/40 w-full py-1" />
          </div>
          <TBtn active={view === 'list'} onClick={() => setView('list')}><List size={11} /></TBtn>
          <TBtn active={view === 'grid'} onClick={() => setView('grid')}><Grid size={11} /></TBtn>
        </Toolbar>
        <div className="flex-1 overflow-y-auto scrollbar-hide p-3">
          {shown.length === 0 && <div className="text-white/40 text-sm text-center py-10">Nothing here{q ? ` for “${q}”` : ''}.</div>}
          <div className={view === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 gap-3' : 'space-y-1'}>
            {shown.map(f => (
              <div key={f.id} className={`flex items-center gap-3 ${view === 'grid' ? 'glass rounded-xl p-4 flex-col' : 'rounded-xl px-3 py-2 hover:bg-white/5'}`}>
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: f.color }} />
                <span className="flex-1 min-w-0 w-full">
                  <span className="block text-sm text-white truncate">{f.name}</span>
                  <span className="block text-[10px] text-white/40 uppercase">{f.kind} · {f.size}</span>
                </span>
                {folder === 'trash' ? (
                  <button onClick={() => restoreFile(f.id)} className="text-white/50 hover:text-white"><Undo2 size={14} /></button>
                ) : (
                  <button onClick={() => trashFile(f.id)} className="text-white/40 hover:text-crimson-light"><Trash2 size={14} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
