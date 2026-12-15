import React from 'react';
import { Camera, CameraOff, Images } from 'lucide-react';
import type { PhotoKind } from '../types/tactical';

export type PhotoFilterValue = 'all' | 'with' | 'without';

export const PHOTO_KIND_LABELS: Record<PhotoKind, { en: string; bn: string }> = {
  bangladesh: { en: 'Bangladesh photo', bn: 'বাংলাদেশের ছবি' },
  representative: { en: 'Representative', bn: 'প্রতিনিধি ছবি' },
  similar: { en: 'Similar', bn: 'সদৃশ ছবি' },
  schematic: { en: 'Schematic', bn: 'নকশা' },
  illustration: { en: 'Illustration', bn: 'চিত্রণ' },
  placeholder: { en: 'No photo yet', bn: 'এখনো ছবি নেই' },
};

type PhotoItem = { image?: string; photoCredit?: string; imageCredit?: string; photoKind?: PhotoKind };

/**
 * What the image honestly is. Equipment items carry an explicit photoKind;
 * for other collections (uniforms/badges) and older saved items it is derived
 * from the placeholder image and the credit wording.
 */
export function photoKindOf(item: PhotoItem): PhotoKind {
  if (item.photoKind) return item.photoKind;
  const credit = `${item.photoCredit ?? ''} ${item.imageCredit ?? ''}`.toLowerCase();
  if (!item.image || item.image.includes('no-photo')) return 'placeholder';
  if (credit.includes('no free-licence photo') || credit.includes('photo not faked')) return 'placeholder';
  if (credit.includes('representative')) return 'representative';
  if (credit.includes('similar')) return 'similar';
  if (credit.includes('schematic') || credit.includes('mockup') || credit.includes('line drawing')) return 'schematic';
  if (credit.includes('illustration')) return 'illustration';
  return 'bangladesh';
}

/** "With photo" = a real credited image is shown (labelled by kind), not the placeholder. */
export function hasRealPhoto(item: PhotoItem): boolean {
  return photoKindOf(item) !== 'placeholder';
}

const BADGE_STYLES: Record<PhotoKind, string> = {
  bangladesh: 'bg-emerald-950/90 text-emerald-300 border-emerald-700/70',
  representative: 'bg-black/70 text-[#c5a059] border-[#c5a059]/50',
  similar: 'bg-black/70 text-amber-300 border-amber-600/50',
  schematic: 'bg-black/70 text-sky-300 border-sky-700/60',
  illustration: 'bg-black/70 text-violet-300 border-violet-700/60',
  placeholder: 'bg-black/70 text-stone-400 border-stone-700',
};

/** Small honest label overlaid on a card image: what kind of image this is. */
export const PhotoKindBadge: React.FC<{ item: PhotoItem }> = ({ item }) => {
  const kind = photoKindOf(item);
  const label = PHOTO_KIND_LABELS[kind];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border backdrop-blur-sm text-[10px] font-mono whitespace-nowrap ${BADGE_STYLES[kind]}`}
      title={`${label.en} · ${label.bn}`}
    >
      {label.en} · {label.bn}
    </span>
  );
};

export function matchesPhotoFilter(item: PhotoItem, filter: PhotoFilterValue): boolean {
  if (filter === 'all') return true;
  return filter === 'with' ? hasRealPhoto(item) : !hasRealPhoto(item);
}

interface Props {
  value: PhotoFilterValue;
  onChange: (v: PhotoFilterValue) => void;
  total: number;
  withPhoto: number;
  /** e.g. "equipment items" / "uniforms" / "badges" */
  noun: string;
}

/**
 * One list, three views: everything together, only items with a real
 * credited photo, or only items still waiting for a verified free photo.
 * No duplicated catalogue — the same items, filtered.
 */
export const PhotoFilter: React.FC<Props> = ({ value, onChange, total, withPhoto, noun }) => {
  const withoutPhoto = total - withPhoto;
  const options: { key: PhotoFilterValue; en: string; bn: string; count: number; icon: React.ReactNode }[] = [
    { key: 'all', en: 'All', bn: 'সব', count: total, icon: <Images className="w-3.5 h-3.5" /> },
    { key: 'with', en: 'With photo', bn: 'ছবিসহ', count: withPhoto, icon: <Camera className="w-3.5 h-3.5" /> },
    { key: 'without', en: 'Without photo', bn: 'ছবি ছাড়া', count: withoutPhoto, icon: <CameraOff className="w-3.5 h-3.5" /> },
  ];
  return (
    <div className="space-y-1.5">
      <div
        role="group"
        aria-label={`Filter ${noun} by photo`}
        className="flex flex-wrap items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs w-fit max-w-full"
      >
        {options.map((o) => (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            aria-pressed={value === o.key}
            className={`min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              value === o.key
                ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            {o.icon}
            <span>
              {o.en} · {o.bn} ({o.count})
            </span>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-stone-500 leading-relaxed">
        {value === 'without'
          ? `These ${noun} have no verified free-licence photo yet, so an honest placeholder is shown — never a wrong photo. ছবি ছাড়া আইটেমগুলোতে ভুল ছবি দেওয়া হয়নি।`
          : value === 'with'
            ? `Only ${noun} with a credited free-licence image — each card is labelled Bangladesh photo, Representative, Similar, Schematic or Illustration. প্রতিটি ছবির ধরন ও কৃতিত্ব দেওয়া আছে।`
            : `Everything together in one list — or tap “With photo / ছবিসহ” and “Without photo / ছবি ছাড়া” to separate them.`}
      </p>
    </div>
  );
};
