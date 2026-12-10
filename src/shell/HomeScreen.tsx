import React, { useMemo } from 'react';
import { useOS } from '../os/store';
import { Icon } from '../os/ui';
import { byId } from '../os/catalog';
import type { AppId } from '../os/types';

const BUILTIN_ICONS: Record<string, { glyph: string; bg: string; fg?: string; name: string }> = {
  rotary:   { glyph: 'R', bg: 'linear-gradient(145deg,#3a3a3f,#111114)', name: 'Rotary' },
  shutter:  { glyph: 'S', bg: 'linear-gradient(145deg,#2b2b30,#0a0a0a)', name: 'Shutter' },
  imagery:  { glyph: 'I', bg: 'linear-gradient(145deg,#FF4D6A,#B3001B)', name: 'Imagery' },
  cutline:  { glyph: 'C', bg: 'linear-gradient(145deg,#1f1f24,#000)', name: 'Cutline' },
  rendre:   { glyph: 'R', bg: 'linear-gradient(145deg,#0f0f14,#3d000c)', name: 'Rendre' },
  stash:    { glyph: 'S', bg: 'linear-gradient(145deg,#0F3D2E,#071f17)', name: 'Stash' },
  console:  { glyph: '⚙', bg: 'linear-gradient(145deg,#4a4a52,#2a2a30)', name: 'Console' },
  depot:    { glyph: 'D', bg: 'linear-gradient(145deg,#E60026,#7A0012)', name: 'Depot' },
  ping:     { glyph: 'P', bg: 'linear-gradient(145deg,#22D3EE,#0E7490)', name: 'Ping' },
  blender:  { glyph: 'B', bg: '#E87D0D', name: 'Blender' },
  unreal:   { glyph: 'U', bg: '#0E1420', name: 'Unreal Engine 5' },
};

export function AppIconById({ id, ...rest }: { id: AppId } & Omit<React.ComponentProps<typeof Icon>, 'app'>) {
  const { installed } = useOS();
  const app = useMemo(() => {
    if (BUILTIN_ICONS[id]) return BUILTIN_ICONS[id];
    const c = byId(id);
    if (c) return { glyph: c.glyph, bg: c.bg, fg: c.fg, name: c.name };
    const inst = installed.find(a => a.id === id);
    return inst ? { glyph: inst.glyph, bg: inst.bg, fg: inst.fg, name: inst.name } : { glyph: '?', bg: '#333', name: id };
  }, [id, installed]);
  return <Icon app={app} {...rest} />;
}

export function HomeScreen() {
  const { installed, openApp, setOpenApp, wiggle, setWiggle, uninstall, mode, settings, conversations } = useOS();
  const grid = settings.grid === '4x5' ? 'grid-cols-4' : 'grid-cols-5';
  const home = ['rotary', 'ping', 'shutter', 'imagery', 'cutline', 'rendre', 'stash', 'console'];
  const dock = ['depot'];
  const unread = conversations.reduce((a, c) => a + c.unread, 0);

  const list = [...home, ...installed.map(a => a.id)];

  const open = (id: AppId) => { if (wiggle) return; setOpenApp(id); openApp === undefined && undefined; };

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onContextMenu={e => { e.preventDefault(); setWiggle(!wiggle); }}
    >
      {wiggle && <div className="absolute inset-0 bg-black/30 z-[10]" onClick={() => setWiggle(false)} />}

      <div className={`absolute inset-0 pt-12 px-6 pb-28 grid ${grid} gap-y-5 gap-x-2 content-start`}>
        {list.map(id => (
          <div key={id} className="flex justify-center">
            <AppIconById
              id={id}
              size={58}
              onClick={() => !wiggle && setOpenApp(id)}
              wiggle={wiggle}
              springPop={installed.some(a => a.id === id)}
              onRemove={() => { uninstall(id); setWiggle(false); }}
              badge={id === 'ping' ? unread : undefined}
            />
          </div>
        ))}
      </div>

      {/* dock */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center z-[20]">
        <div className="glass rounded-3xl px-5 py-3 flex items-end gap-5">
          {dock.map(id => (
            <AppIconById key={id} id={id} size={60} onClick={() => setOpenApp(id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
