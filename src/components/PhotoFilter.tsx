import React from 'react';
import { Camera, CameraOff, Images } from 'lucide-react';

export type PhotoFilterValue = 'all' | 'with' | 'without';

/** An item has a real photo unless it uses the honest no-photo placeholder. */
export function hasRealPhoto(item: { image?: string; photoCredit?: string; imageCredit?: string }): boolean {
  const credit = `${item.photoCredit ?? ''} ${item.imageCredit ?? ''}`.toLowerCase();
  if (!item.image) return false;
  if (item.image.includes('no-photo')) return false;
  if (credit.includes('no free-licence photo') || credit.includes('photo not faked')) return false;
  return true;
}

export function matchesPhotoFilter(
  item: { image?: string; photoCredit?: string; imageCredit?: string },
  filter: PhotoFilterValue,
): boolean {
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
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
            ? `Only ${noun} with a real, credited free-licence photo. প্রতিটি ছবির কৃতিত্ব দেওয়া আছে।`
            : `Everything together in one list — or tap “With photo / ছবিসহ” and “Without photo / ছবি ছাড়া” to separate them.`}
      </p>
    </div>
  );
};
