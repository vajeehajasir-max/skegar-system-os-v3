import React from 'react';

export function BrandLogo({ id, className = 'w-7 h-7' }: { id: string; className?: string }) {
  switch (id) {
    case 'blender':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="26" cy="27" r="13" fill="none" stroke="#FFFFFF" strokeWidth="4.2" />
          <circle cx="26" cy="27" r="5" fill="#38BDF8" />
          <path d="M10 21l14-9M13 31l8-5M22 12l11 7" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
        </svg>
      );

    case 'unreal':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="24" r="19" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M18 15v12c0 3.5 2.5 6 6 6s6-2.5 6-6V15l-3.5 2.5v9.5c0 1.6-1 2.8-2.5 2.8s-2.5-1.2-2.5-2.8v-9.5L18 15z" fill="#FFFFFF" />
        </svg>
      );

    case 'youtube':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="6" y="12" width="36" height="24" rx="7" fill="#FF0000" />
          <polygon points="20,18 31,24 20,30" fill="#FFFFFF" />
        </svg>
      );

    case 'chrome':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="24" r="18" fill="#4285F4" />
          <path d="M24 6a18 18 0 0 1 15.6 9H24V6z" fill="#EA4335" />
          <path d="M8.4 15A18 18 0 0 0 24 42l7.8-13.5L24 24l-15.6-9z" fill="#34A853" />
          <path d="M24 42a18 18 0 0 0 15.6-27H24l7.8 13.5L24 42z" fill="#FBBC05" />
          <circle cx="24" cy="24" r="7.5" fill="#4285F4" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );

    case 'gmail':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M8 15v19a2 2 0 0 0 2 2h4V22l10 7.5L34 22v14h4a2 2 0 0 0 2-2V15l-16 12L8 15z" fill="#EA4335" />
          <path d="M8 15l6 4.5V36h-4a2 2 0 0 1-2-2V15z" fill="#4285F4" />
          <path d="M40 15l-6 4.5V36h4a2 2 0 0 0 2-2V15z" fill="#34A853" />
        </svg>
      );

    case 'gdrive':
    case 'drive':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <polygon points="18,9 30,9 41,28 29,28" fill="#FBBC05" />
          <polygon points="18,9 7,28 13,38 24,19" fill="#34A853" />
          <polygon points="13,38 35,38 41,28 19,28" fill="#4285F4" />
        </svg>
      );

    case 'gdocs':
    case 'docs':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="11" y="7" width="26" height="34" rx="4" fill="#1A73E8" />
          <path d="M17 19h14M17 25h14M17 31h9" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'gmaps':
    case 'maps':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M24 7c-7.7 0-14 6.3-14 14 0 10.5 14 21 14 21s14-10.5 14-21c0-7.7-6.3-14-14-14z" fill="#34A853" />
          <path d="M24 7c-7.7 0-14 6.3-14 14 0 3.2 1.1 6.4 2.8 9.2L24 18V7z" fill="#EA4335" />
          <circle cx="24" cy="20" r="5" fill="#FFFFFF" />
        </svg>
      );

    case 'gearth':
    case 'earth':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="24" r="17" fill="#2563EB" />
          <path d="M9 19c7-4 23-4 30 0M8 26c9-3 23-3 32 0M12 33c7-2 17-2 24 0" stroke="#93C5FD" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'word':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="14" y="8" width="24" height="32" rx="4" fill="#2B7CD3" />
          <rect x="7" y="13" width="20" height="22" rx="4" fill="#103F91" />
          <path d="M11 19l2.5 10 3.5-8 3.5 8 2.5-10" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'excel':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="14" y="8" width="24" height="32" rx="4" fill="#21A366" />
          <rect x="7" y="13" width="20" height="22" rx="4" fill="#107C41" />
          <path d="M12 19l10 10M22 19L12 29" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'powerpoint':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="27" cy="24" r="14" fill="#FF8F6B" />
          <rect x="7" y="13" width="20" height="22" rx="4" fill="#C43E1C" />
          <path d="M13 29V19h4.5a3.5 3.5 0 0 1 0 7H13" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'onenote':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="14" y="8" width="24" height="32" rx="4" fill="#9332BF" />
          <rect x="7" y="13" width="20" height="22" rx="4" fill="#7719AA" />
          <path d="M12 29V19l10 10V19" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'teams':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="31" cy="15" r="5" fill="#7B83EB" />
          <rect x="22" y="21" width="17" height="15" rx="4" fill="#7B83EB" />
          <rect x="8" y="15" width="20" height="20" rx="4" fill="#4B53BC" />
          <path d="M13 21h10M18 21v9" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'outlook':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="15" y="10" width="24" height="28" rx="4" fill="#28A8EA" />
          <rect x="7" y="14" width="20" height="20" rx="4" fill="#0078D4" />
          <circle cx="17" cy="24" r="5" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );

    case 'onedrive':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M16 34h18a8 8 0 0 0 1.4-15.9A11 11 0 0 0 14.3 21 7 7 0 0 0 16 34z" fill="#FFFFFF" />
        </svg>
      );

    case 'instagram':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="9" y="9" width="30" height="30" rx="8" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="24" cy="24" r="7" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="33" cy="15" r="2" fill="#FFFFFF" />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M24 8a15 15 0 0 0-13 22.5L9 39l8.8-2.3A15 15 0 1 0 24 8z" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <path d="M19 18c.5 3.5 3.5 6.5 7 7l2.5-2.5 3.5 1.5v3c-7 1-14-6-13-13h3l1.5 3.5L19 18z" fill="#FFFFFF" />
        </svg>
      );

    case 'threads':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M31 23c0-5-3.5-8-7.5-8-4.5 0-7.5 3.2-7.5 8s3 8 7.5 8c3.2 0 5.5-1.5 6.5-4M27 23a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zm0 0v3c0 2 1.2 3 2.8 3 2.5 0 4.2-2.2 4.2-6 0-6.5-4.5-11-10.5-11S13 16.5 13 24s4.5 12 11 12c3.5 0 6.5-1.3 8.5-3.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'messenger':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M24 9C15.2 9 8 15.5 8 23.5c0 4.6 2.3 8.6 6 11.3V40l5.4-3c1.5.4 3 .6 4.6.6 8.8 0 16-6.5 16-14.5S32.8 9 24 9z" fill="#FFFFFF" />
          <polygon points="15,27 22,19 26,23 33,19 26,27 22,23" fill="#0084FF" />
        </svg>
      );

    case 'x':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M11 10h6l8 11 9-11h3.5L26.5 23l11.5 15h-6l-8.5-11.5L13.5 38H10l12-14L11 10z" fill="#FFFFFF" />
        </svg>
      );

    case 'discord':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M16 14c3-1.5 5-1.8 8-1.8s5 .3 8 1.8c3.5 3.5 5 9 5 15-3 2.5-6 3.5-9 4l-1.5-2.5c-1.7.4-3.3.4-5 0L20 33c-3-.5-6-1.5-9-4 0-6 1.5-11.5 5-15z" fill="#FFFFFF" />
          <circle cx="19.5" cy="23.5" r="2.2" fill="#5865F2" />
          <circle cx="28.5" cy="23.5" r="2.2" fill="#5865F2" />
        </svg>
      );

    case 'reddit':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="26" r="12" fill="#FFFFFF" />
          <circle cx="19.5" cy="25" r="2" fill="#FF4500" />
          <circle cx="28.5" cy="25" r="2" fill="#FF4500" />
          <path d="M19 30c2.5 2 7.5 2 10 0" stroke="#FF4500" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M24 14l3-6 6 1.5" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="10" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M28 10v18a6 6 0 1 1-6-6v4a2 2 0 1 0 2 2V10h4c.5 4 3.5 7 7.5 7v4c-3.2 0-5.8-1.2-7.5-3.2z" fill="#FFFFFF" />
        </svg>
      );

    case 'snapchat':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M24 10c-5 0-8 3.5-8 8.5 0 1.5.3 2.8.3 2.8-1.5.5-3 .3-3 .3-.8 0-1.3.7-1 1.4.4.8 1.8 1.4 3.2 1.8-.5 3.5-3.5 6-6.5 7 .5 1.3 2.5 2 5 2.2.5 1.5 1.5 2.5 3 2.5 1.5 0 3.5-1 7-1s5.5 1 7 1c1.5 0 2.5-1 3-2.5 2.5-.2 4.5-.9 5-2.2-3-1-6-3.5-6.5-7 1.4-.4 2.8-1 3.2-1.8.3-.7-.2-1.4-1-1.4 0 0-1.5.2-3-.3 0 0 .3-1.3.3-2.8 0-5-3-8.5-8-8.5z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.2" />
        </svg>
      );

    case 'telegram':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M38 11L9 22.5l9.5 3.2L33 16l-11 11.5L32 36l6-25z" fill="#FFFFFF" strokeLinejoin="round" />
        </svg>
      );

    case 'spotify':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M13 19c7.5-2.2 16.5-1.8 23 1.5M14.5 25.5c6.2-1.8 13.8-1.4 19 1.3M16 31.5c5-1.4 11-1 15 1" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'netflix':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M15 38V10h5l8 18V10h5v28h-5l-8-18v18h-5z" fill="#FFFFFF" />
        </svg>
      );

    case 'disney':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M10 25c6-8 22-8 28 0" fill="none" stroke="#F5C518" strokeWidth="2.6" strokeLinecap="round" />
          <text x="24" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="serif">D+</text>
        </svg>
      );

    case 'twitch':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M12 10h26v18l-6 6h-6l-5 5v-5h-9V10z" fill="#FFFFFF" />
          <path d="M23 16v7M30 16v7" stroke="#9146FF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'steam':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="30" cy="18" r="6" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="30" cy="18" r="2.5" fill="#FFFFFF" />
          <circle cx="17" cy="31" r="4.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <path d="M10 27l7 4 9-9" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'roblox':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <g transform="rotate(14 24 24)">
            <rect x="11" y="11" width="26" height="26" rx="3" fill="#FFFFFF" />
            <rect x="20.5" y="20.5" width="7" height="7" fill="#E2231A" />
          </g>
        </svg>
      );

    case 'epic':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M13 9h22v22l-11 8-11-8V9z" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
          <path d="M19 15h10M19 21h8M19 27h10M19 15v12" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'minecraft':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="11" y="11" width="26" height="26" rx="3" fill="#4ADE80" />
          <rect x="15" y="16" width="5" height="5" fill="#0A0A0A" />
          <rect x="28" y="16" width="5" height="5" fill="#0A0A0A" />
          <path d="M21 22h6v4h3v7h-3v-3h-6v3h-3v-7h3v-4z" fill="#0A0A0A" />
        </svg>
      );

    case 'photoshop':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="9" y="9" width="30" height="30" rx="6" fill="none" stroke="#31A8FF" strokeWidth="2.8" />
          <text x="24" y="29" textAnchor="middle" fill="#31A8FF" fontSize="15" fontWeight="bold" fontFamily="sans-serif">Ps</text>
        </svg>
      );

    case 'premiere':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="9" y="9" width="30" height="30" rx="6" fill="none" stroke="#9999FF" strokeWidth="2.8" />
          <text x="24" y="29" textAnchor="middle" fill="#9999FF" fontSize="15" fontWeight="bold" fontFamily="sans-serif">Pr</text>
        </svg>
      );

    case 'figma':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="15" y="9" width="9" height="10" rx="4.5" fill="#F24E1E" />
          <rect x="24" y="9" width="9" height="10" rx="4.5" fill="#FF7262" />
          <rect x="15" y="19" width="9" height="10" rx="4.5" fill="#A259FF" />
          <circle cx="28.5" cy="24" r="4.5" fill="#1ABCFE" />
          <path d="M15 33.5A4.5 4.5 0 0 1 19.5 29H24v4.5a4.5 4.5 0 0 1-9 0z" fill="#0ACF83" />
        </svg>
      );

    case 'obs':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="24" r="16" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="24" cy="17" r="5" fill="#FFFFFF" />
          <circle cx="18" cy="28" r="5" fill="#FFFFFF" />
          <circle cx="30" cy="28" r="5" fill="#FFFFFF" />
        </svg>
      );

    case 'slack':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="13" y="20" width="9" height="4" rx="2" fill="#36C5F0" />
          <rect x="24" y="12" width="4" height="9" rx="2" fill="#2EB67D" />
          <rect x="26" y="24" width="9" height="4" rx="2" fill="#ECB22E" />
          <rect x="20" y="27" width="4" height="9" rx="2" fill="#E01E5A" />
        </svg>
      );

    case 'zoom':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="10" y="16" width="20" height="16" rx="4" fill="#FFFFFF" />
          <polygon points="31,20 39,15 39,33 31,28" fill="#FFFFFF" />
        </svg>
      );

    default:
      return null;
  }
}
