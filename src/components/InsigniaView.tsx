import React from 'react';
import { RankItem, BadgeItem } from '../types/tactical';
import { rankInsignia } from '../data/rankInsigniaData';
import { useLang, t } from '../utils/i18n';
import { ImageOff, Ban } from 'lucide-react';

interface InsigniaViewProps {
  rank?: RankItem;
  badge?: BadgeItem;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Show the "schematic — not the official insignia" caption. Card grids
   *  pass false and carry one legend line instead, so thumbnails stay compact. */
  showLabel?: boolean;
}

export const InsigniaView: React.FC<InsigniaViewProps> = ({
  rank,
  badge,
  className = '',
  size = 'md',
  showLabel = true,
}) => {
  const schematicLabel = (
    <span className="block text-center text-[9px] leading-tight font-mono text-stone-500">
      Schematic illustration — not the official insignia
    </span>
  );
  const lang = useLang();
  const sizeMap = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32',
  };
  // Most Bangladesh rank files are tall shoulder boards (about 0.4 width/height).
  // A square base shrank them to an unreadable strip, so rank wells follow the
  // artwork: portrait boards stay portrait; BAF chevrons stay landscape.
  const rankSizeMap = {
    portrait: {
      xs: 'w-10 h-14',
      sm: 'w-12 h-16',
      md: 'w-16 h-24',
      lg: 'w-24 h-36',
      xl: 'w-32 h-48',
    },
    landscape: {
      xs: 'w-14 h-10',
      sm: 'w-16 h-12',
      md: 'w-24 h-16',
      lg: 'w-36 h-24',
      xl: 'w-48 h-32',
    },
  };

  if (badge) {
    return (
      <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div
        className={`flex items-center justify-center insignia-well rounded-xl bg-[#0a120e] border border-stone-800 p-2 shadow-inner ${sizeMap[size]}`}
      >
        {badge.iconType === 'star' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#d4af37]">
            {/* Eight-pointed gallantry star */}
            <polygon
              points="50,5 61,35 95,35 68,56 79,88 50,70 21,88 32,56 5,35 39,35"
              fill="currentColor"
              stroke="#991b1b"
              strokeWidth="2"
            />
            <circle cx="50" cy="50" r="16" fill="#15803d" stroke="#fef08a" strokeWidth="2" />
            <path
              d="M50 38 C 45 44, 45 54, 50 58 C 55 54, 55 44, 50 38 Z"
              fill="#ffffff"
            />
          </svg>
        )}
        {badge.iconType === 'wings' && (
          <svg viewBox="0 0 120 60" className="w-full h-full text-[#c5a059]">
            {/* Pilot Wings */}
            <path
              d="M60 25 C 40 10, 15 15, 5 35 C 20 32, 40 38, 55 35 Z"
              fill="currentColor"
            />
            <path
              d="M60 25 C 80 10, 105 15, 115 35 C 100 32, 80 38, 65 35 Z"
              fill="currentColor"
            />
            <circle cx="60" cy="30" r="12" fill="#1e3a8a" stroke="#d4af37" strokeWidth="2" />
            <circle cx="60" cy="30" r="6" fill="#dc2626" />
          </svg>
        )}
        {badge.iconType === 'parachute' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#22c55e]">
            {/* Parachute Canopy */}
            <path
              d="M20 40 Q 50 10 80 40 Q 65 42 50 40 Q 35 42 20 40 Z"
              fill="#d4af37"
              stroke="#15803d"
              strokeWidth="2"
            />
            {/* Shroud Lines */}
            <line x1="22" y1="40" x2="50" y2="75" stroke="#a3e635" strokeWidth="1.5" />
            <line x1="38" y1="41" x2="50" y2="75" stroke="#a3e635" strokeWidth="1.5" />
            <line x1="62" y1="41" x2="50" y2="75" stroke="#a3e635" strokeWidth="1.5" />
            <line x1="78" y1="40" x2="50" y2="75" stroke="#a3e635" strokeWidth="1.5" />
            {/* Wings */}
            <path
              d="M50 75 Q 30 70 15 55 Q 30 60 50 75"
              fill="#d4af37"
            />
            <path
              d="M50 75 Q 70 70 85 55 Q 70 60 50 75"
              fill="#d4af37"
            />
          </svg>
        )}
        {badge.iconType === 'submarine' && (
          <svg viewBox="0 0 120 60" className="w-full h-full text-[#38bdf8]">
            {/* Submarine Hull */}
            <ellipse cx="60" cy="32" rx="36" ry="10" fill="#0f2942" stroke="#38bdf8" strokeWidth="2" />
            <rect x="54" y="16" width="12" height="12" fill="#0f2942" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M60 16 L 60 8 L 65 8" stroke="#38bdf8" strokeWidth="2" fill="none" />
            {/* Stylized Dolphins */}
            <path d="M15 32 Q 25 20 35 28 Q 28 36 15 32 Z" fill="#d4af37" />
            <path d="M105 32 Q 95 20 85 28 Q 92 36 105 32 Z" fill="#d4af37" />
          </svg>
        )}
        {badge.iconType === 'cross' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#c5a059]" role="img" aria-label="Schematic cross badge illustration">
            {/* Cross pattée — schematic only */}
            <path d="M42 12 h16 v22 h22 v16 h-22 v38 h-16 v-38 h-22 v-16 h22 z" fill="#13271d" stroke="#d4af37" strokeWidth="2.5" />
            <circle cx="50" cy="42" r="8" fill="#991b1b" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        )}
        {badge.iconType === 'crest' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#c5a059]" role="img" aria-label="Schematic crest badge illustration">
            {/* Crest: shield under an open book — schematic only */}
            <path d="M25 22 q25 -10 50 0 v8 q-25 -10 -50 0 z" fill="#d4af37" />
            <polygon points="50,34 84,46 76,84 50,96 24,84 16,46" fill="#13271d" stroke="#d4af37" strokeWidth="2.5" />
            <line x1="30" y1="58" x2="70" y2="58" stroke="#c5a059" strokeWidth="3" />
            <polygon points="50,62 53,69 60,70 54,75 56,82 50,78 44,82 46,75 40,70 47,69" fill="#d4af37" />
          </svg>
        )}
        {badge.iconType === 'shield' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#c5a059]" role="img" aria-label="Schematic shield badge illustration">
            {/* Shield with vertical bands — schematic only */}
            <polygon points="50,8 86,24 78,78 50,94 22,78 14,24" fill="#13271d" stroke="#d4af37" strokeWidth="2.5" />
            <line x1="38" y1="22" x2="38" y2="80" stroke="#c5a059" strokeWidth="2" />
            <line x1="50" y1="18" x2="50" y2="86" stroke="#c5a059" strokeWidth="2" />
            <line x1="62" y1="22" x2="62" y2="80" stroke="#c5a059" strokeWidth="2" />
            <polygon points="50,40 53,47 60,48 54,53 56,60 50,56 44,60 46,53 40,48 47,47" fill="#d4af37" />
          </svg>
        )}
        {badge.iconType === 'swords' && (
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#c5a059]" role="img" aria-label="Schematic crossed swords badge illustration">
            {/* Crossed swords with hilts, no shield — schematic only */}
            <line x1="24" y1="20" x2="70" y2="76" stroke="#d4af37" strokeWidth="4" strokeLinecap="round" />
            <line x1="76" y1="20" x2="30" y2="76" stroke="#d4af37" strokeWidth="4" strokeLinecap="round" />
            <line x1="18" y1="26" x2="32" y2="12" stroke="#c5a059" strokeWidth="4" strokeLinecap="round" />
            <line x1="82" y1="26" x2="68" y2="12" stroke="#c5a059" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="48" r="7" fill="#991b1b" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        )}
      </div>
      {showLabel && (size === 'lg' || size === 'xl') && schematicLabel}
      </div>
    );
  }

  if (!rank) return null;

  const insignia = rankInsignia(rank.force, rank.name);
  const landscapeRank =
    rank.force === 'Bangladesh Air Force' &&
    ['Sergeant', 'Corporal', 'Leading Aircraftman', 'Aircraftman 1'].includes(rank.name);
  const rankWellSize = rankSizeMap[landscapeRank ? 'landscape' : 'portrait'][size];
  const credit =
    insignia.status === 'available'
      ? `${t(lang, 'Insignia', 'পদচিহ্ন')}: ${insignia.author}, ${insignia.licence}, via Wikimedia Commons`
      : insignia.status === 'schematic'
        ? t(lang, 'Schematic — documented band pattern, not official insignia', 'নকশা — নথিভুক্ত ব্যান্ডের ধরন, অফিসিয়াল পদচিহ্ন নয়')
        : insignia.status === 'none'
        ? t(lang, 'This rank wears no insignia', 'এই পদে কোনো পদচিহ্ন নেই')
        : t(lang, 'Insignia image unavailable — not invented', 'পদচিহ্নের ছবি পাওয়া যায়নি — বানানো নয়');

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div
        className={`insignia-well relative flex items-center justify-center rounded-xl bg-[#0a120e] p-1 shadow-inner shrink-0 ${rankWellSize} ${
          insignia.status === 'unavailable'
            ? 'border-2 border-dashed border-amber-500/80 bg-amber-950/40'
            : 'border border-stone-800'
        }`}
        title={`${rank.name} — ${credit}`}
        role={insignia.status === 'available' ? undefined : 'img'}
        aria-label={insignia.status === 'available' ? undefined : `${rank.name} — ${credit}${insignia.pattern ? `. ${insignia.pattern}` : ''}`}
      >
        {insignia.status === 'available' && insignia.url ? (
          <img
            src={insignia.url}
            alt={`${rank.name} (${rank.nativeName}) rank insignia — ${credit}`}
            loading="lazy"
            decoding="async"
            className="max-w-full max-h-full object-contain"
          />
        ) : insignia.status === 'schematic' && insignia.bands ? (
          /* BAF officers: no Bangladesh-specific insignia file exists and
             British RAF stand-ins are never shown. This in-house drawing
             follows only the documented light-blue-on-black sleeve/shoulder
             band pattern and is labelled SCHEMATIC in the well itself. */
          <>
            <svg viewBox="0 0 80 120" className="max-w-full max-h-full" aria-hidden="true">
              <rect x="14" y="4" width="52" height="112" rx="10" fill="#10243e" stroke="#3b5b7d" strokeWidth="2" />
              {(() => {
                const heights = { broad: 20, narrow: 9, thin: 5 } as const;
                const total = insignia.bands.reduce((sum, b) => sum + heights[b] + 5, -5);
                let y = 108 - total;
                return insignia.bands.map((band, i) => {
                  const h = heights[band];
                  const top = y;
                  y += h + 5;
                  return (
                    <g key={i}>
                      <rect x="17" y={top - 2} width="46" height={h + 4} fill="#05080d" />
                      <rect x="17" y={top} width="46" height={h} fill="#7dd3fc" />
                    </g>
                  );
                });
              })()}
            </svg>
            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-400 px-1 text-[7px] font-black tracking-wide text-black">
              SCHEMATIC
            </span>
          </>
        ) : insignia.status === 'none' ? (
          <span className="flex flex-col items-center gap-1 text-center px-0.5">
            <Ban className="w-4 h-4 text-stone-300" aria-hidden="true" />
            <span className="text-[10px] leading-tight font-bold text-stone-100">
              {t(lang, 'No insignia worn', 'পদচিহ্ন পরা হয় না')}
            </span>
          </span>
        ) : (
          /* Unavailable must be unmissable, never an empty-looking well:
             e.g. Air Chief Marshal — no Bangladesh-specific insignia file
             exists (Wikipedia borrows a British RAF stand-in, never shown
             here), so the honest state itself is the visible badge. */
          <span className="flex flex-col items-center gap-1 text-center px-0.5">
            <ImageOff className="w-5 h-5 text-amber-300" aria-hidden="true" />
            <span className="text-[10px] leading-tight font-bold text-amber-100">
              {t(lang, 'Badge image unavailable', 'ব্যাজের ছবি পাওয়া যায়নি')}
            </span>
            <span className="text-[9px] leading-tight font-mono text-amber-200/90">
              {t(lang, 'not invented', 'বানানো নয়')}
            </span>
          </span>
        )}
      </div>
      {showLabel && (size === 'lg' || size === 'xl') && (
        <span className="block text-center text-[9px] leading-tight font-mono text-stone-500 max-w-[11rem]">
          {credit}
          {insignia.pattern && <span className="block">{insignia.pattern}</span>}
          {insignia.caution && (
            <span className="block text-amber-400/90">
              {t(lang, 'File description uses a neighbouring rank name; mapped by the Wikipedia rank template.', 'ফাইলের বর্ণনায় পাশের পদের নাম আছে; উইকিপিডিয়া টেমপ্লেট অনুযায়ী মিলানো।')}
            </span>
          )}
        </span>
      )}
    </div>
  );
};
