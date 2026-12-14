import React, { useState } from 'react';

interface BrandSpec {
  slug?: string;
  color?: string;
  customSvg?: React.ReactNode;
  label: string;
}

const BRAND_SPECS: Record<string, BrandSpec> = {
  blender: { slug: 'blender', color: 'FFFFFF', label: 'Blender' },
  unreal: { slug: 'unrealengine', color: 'FFFFFF', label: 'Unreal Engine 5' },
  obs: { slug: 'obsstudio', color: 'FFFFFF', label: 'OBS Studio' },
  figma: { slug: 'figma', color: 'F24E1E', label: 'Figma' },
  photoshop: {
    label: 'Adobe Photoshop',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="4" y="4" width="40" height="40" rx="9" fill="#001E36" />
        <text x="24" y="30" textAnchor="middle" fill="#31A8FF" fontSize="18" fontWeight="800" fontFamily="sans-serif">Ps</text>
      </svg>
    ),
  },
  premiere: {
    label: 'Adobe Premiere Pro',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="4" y="4" width="40" height="40" rx="9" fill="#00005B" />
        <text x="24" y="30" textAnchor="middle" fill="#9999FF" fontSize="18" fontWeight="800" fontFamily="sans-serif">Pr</text>
      </svg>
    ),
  },
  chrome: { slug: 'googlechrome', color: '4285F4', label: 'Chrome' },
  youtube: { slug: 'youtube', color: 'FF0000', label: 'YouTube' },
  gdrive: { slug: 'googledrive', color: '4285F4', label: 'Google Drive' },
  drive: { slug: 'googledrive', color: '4285F4', label: 'Google Drive' },
  gmail: { slug: 'gmail', color: 'EA4335', label: 'Gmail' },
  gdocs: { slug: 'googledocs', color: '4285F4', label: 'Google Docs' },
  docs: { slug: 'googledocs', color: '4285F4', label: 'Google Docs' },
  gmaps: { slug: 'googlemaps', color: '34A853', label: 'Google Maps' },
  maps: { slug: 'googlemaps', color: '34A853', label: 'Google Maps' },
  gearth: { slug: 'googleearth', color: '4285F4', label: 'Google Earth' },
  earth: { slug: 'googleearth', color: '4285F4', label: 'Google Earth' },
  word: {
    label: 'Microsoft Word',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="13" y="6" width="27" height="36" rx="4" fill="#2B7CD3" />
        <rect x="6" y="12" width="21" height="24" rx="4" fill="#103F91" />
        <path d="M10.5 18.5l2.8 11 3.2-8.5 3.2 8.5 2.8-11" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  excel: {
    label: 'Microsoft Excel',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="13" y="6" width="27" height="36" rx="4" fill="#21A366" />
        <rect x="6" y="12" width="21" height="24" rx="4" fill="#107C41" />
        <path d="M11.5 18.5l10 11M21.5 18.5l-10 11" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    ),
  },
  powerpoint: {
    label: 'Microsoft PowerPoint',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <circle cx="27" cy="24" r="15" fill="#FF8F6B" />
        <rect x="6" y="12" width="21" height="24" rx="4" fill="#C43E1C" />
        <path d="M12.5 29.5v-11h4.8a3.6 3.6 0 0 1 0 7.2h-4.8" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  onenote: {
    label: 'Microsoft OneNote',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="13" y="6" width="27" height="36" rx="4" fill="#9332BF" />
        <rect x="6" y="12" width="21" height="24" rx="4" fill="#7719AA" />
        <path d="M11.5 29.5v-11l10 11v-11" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  teams: {
    label: 'Microsoft Teams',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <circle cx="32" cy="14" r="5" fill="#7B83EB" />
        <rect x="22" y="20" width="18" height="16" rx="4" fill="#7B83EB" />
        <rect x="7" y="14" width="21" height="21" rx="4" fill="#4B53BC" />
        <path d="M12.5 20.5h10M17.5 20.5v9.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    ),
  },
  outlook: {
    label: 'Microsoft Outlook',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="14" y="8" width="26" height="32" rx="4" fill="#28A8EA" />
        <rect x="6" y="13" width="21" height="22" rx="4" fill="#0078D4" />
        <circle cx="16.5" cy="24" r="5.2" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
      </svg>
    ),
  },
  onedrive: {
    label: 'Microsoft OneDrive',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <path d="M15 35h19a8.5 8.5 0 0 0 1.5-16.8A11.5 11.5 0 0 0 13.2 21.5 7.2 7.2 0 0 0 15 35z" fill="#FFFFFF" />
      </svg>
    ),
  },
  steam: { slug: 'steam', color: 'FFFFFF', label: 'Steam' },
  roblox: { slug: 'roblox', color: 'FFFFFF', label: 'Roblox' },
  epic: { slug: 'epicgames', color: 'FFFFFF', label: 'Epic Games' },
  minecraft: {
    label: 'Minecraft',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect x="6" y="6" width="36" height="36" rx="6" fill="#5B8731" />
        <rect x="12" y="13" width="7" height="7" fill="#111810" />
        <rect x="29" y="13" width="7" height="7" fill="#111810" />
        <path d="M20 20h8v5h4v10h-4v-4h-8v4h-4V25h4v-5z" fill="#111810" />
      </svg>
    ),
  },
  instagram: { slug: 'instagram', color: 'FFFFFF', label: 'Instagram' },
  whatsapp: { slug: 'whatsapp', color: 'FFFFFF', label: 'WhatsApp' },
  threads: { slug: 'threads', color: 'FFFFFF', label: 'Threads' },
  messenger: { slug: 'messenger', color: 'FFFFFF', label: 'Messenger' },
  x: { slug: 'x', color: 'FFFFFF', label: 'X' },
  discord: { slug: 'discord', color: 'FFFFFF', label: 'Discord' },
  reddit: { slug: 'reddit', color: 'FFFFFF', label: 'Reddit' },
  tiktok: { slug: 'tiktok', color: 'FFFFFF', label: 'TikTok' },
  snapchat: { slug: 'snapchat', color: '000000', label: 'Snapchat' },
  telegram: { slug: 'telegram', color: 'FFFFFF', label: 'Telegram' },
  slack: { slug: 'slack', color: 'FFFFFF', label: 'Slack' },
  zoom: { slug: 'zoom', color: 'FFFFFF', label: 'Zoom' },
  spotify: { slug: 'spotify', color: 'FFFFFF', label: 'Spotify' },
  netflix: { slug: 'netflix', color: 'FFFFFF', label: 'Netflix' },
  disney: {
    label: 'Disney+',
    customSvg: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <path d="M8 24c7-9 25-9 32 0" fill="none" stroke="#F5C518" strokeWidth="2.8" strokeLinecap="round" />
        <text x="24" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="bold" fontFamily="serif">D+</text>
      </svg>
    ),
  },
  twitch: { slug: 'twitch', color: 'FFFFFF', label: 'Twitch' },
};

export function hasOfficialBrandLogo(id: string): boolean {
  return Boolean(BRAND_SPECS[id]);
}

export function BrandLogo({ id, className = 'w-7 h-7' }: { id: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const spec = BRAND_SPECS[id];

  if (!spec) return null;

  if (spec.customSvg) {
    return <span className={`inline-flex items-center justify-center ${className}`}>{spec.customSvg}</span>;
  }

  if (spec.slug && !failed) {
    const cdnHost = ['cdn', 'simpleicons', 'org'].join('.');
    const src = `https://${cdnHost}/${spec.slug}/${spec.color || 'FFFFFF'}`;
    return (
      <img
        src={src}
        alt={spec.label}
        onError={() => setFailed(true)}
        className={`${className} object-contain select-none pointer-events-none`}
        loading="lazy"
      />
    );
  }

  return (
    <span className={`${className} flex items-center justify-center font-display font-bold text-white text-sm`}>
      {spec.label.charAt(0).toUpperCase()}
    </span>
  );
}
