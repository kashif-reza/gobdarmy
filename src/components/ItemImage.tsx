import React, { useEffect, useState } from 'react';
import type { PhotoKind } from '../types/tactical';
import { photoKindOf } from './PhotoFilter';

export const NO_PHOTO_SRC = '/equipment-no-photo.svg';

/**
 * Phase 3 — one image system for the whole site.
 *
 * Every catalogue/gallery image goes through ItemImage so crop, focal
 * point, placeholder, credit and broken-image behaviour are identical
 * in every section, inside the existing theme/components:
 *
 * - variant decides the slot's job:
 *   equipment  subject centred, cover for real photos
 *   uniform    WHOLE uniform visible (contain) — headgear/boots never cut
 *   badge      contain with padding, never stretched, neutral well
 *   museum     cover, centred
 *   banner     cover, centred (force/home/history heroes)
 *   portrait   cover, focal top (faces / chiefs)
 *   thumb      small cover thumbnail (favourites, dashboard rows)
 *   detail     contain in modal wells (full item, no crop)
 * - kind decides honesty handling: schematic / illustration / placeholder
 *   are always contain + padded, never cover-cropped like a photograph.
 * - a broken/failed image falls back to the honest "no photo yet"
 *   placeholder instead of a broken-image icon.
 * - lazy loading + async decoding by default; heroes pass eager.
 */
export type ItemImageVariant =
  | 'equipment'
  | 'uniform'
  | 'badge'
  | 'museum'
  | 'banner'
  | 'portrait'
  | 'thumb'
  | 'detail';

interface Props {
  src?: string;
  alt: string;
  variant?: ItemImageVariant;
  /** Explicit photo kind; derived from src/credit when omitted. */
  kind?: PhotoKind;
  credit?: string;
  /** Wrapper classes (size/aspect/rounding come from the existing card). */
  className?: string;
  /** Extra img classes, e.g. the existing group-hover zoom. */
  imgClassName?: string;
  eager?: boolean;
  onClick?: () => void;
  /** e.g. modal zoom transform, applied to the img itself. */
  imgStyle?: React.CSSProperties;
}

const CONTAIN_VARIANTS: ItemImageVariant[] = ['uniform', 'badge', 'detail'];
const PADDED_KINDS: PhotoKind[] = ['schematic', 'illustration', 'placeholder'];

export const ItemImage: React.FC<Props> = ({
  src,
  alt,
  variant = 'equipment',
  kind,
  credit,
  className = '',
  imgClassName = '',
  eager = false,
  onClick,
  imgStyle,
}) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const resolvedKind: PhotoKind =
    kind ?? photoKindOf({ image: src, photoCredit: credit });
  const showPlaceholder = !src || failed;
  const effectiveKind: PhotoKind = showPlaceholder ? 'placeholder' : resolvedKind;
  const contain = CONTAIN_VARIANTS.includes(variant) || PADDED_KINDS.includes(effectiveKind);
  const focal = variant === 'portrait' ? 'object-top' : 'object-center';

  return (
    <div
      onClick={onClick}
      className={`item-image item-image--${variant} item-image--${effectiveKind} relative overflow-hidden ${className}`}
    >
      <img
        src={showPlaceholder ? NO_PHOTO_SRC : src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        style={imgStyle}
        onError={() => {
          if (!failed) setFailed(true);
        }}
        className={`item-image__img w-full h-full ${contain ? 'object-contain' : 'object-cover'} ${focal} ${imgClassName}`}
      />
    </div>
  );
};

const CREDIT_PREFIX: Record<PhotoKind, string> = {
  bangladesh: 'Photo',
  representative: 'Photo',
  similar: 'Photo',
  schematic: 'Schematic',
  illustration: 'Illustration',
  placeholder: 'Image',
};

/**
 * One consistent credit line everywhere: same size (readable, not 9px),
 * same prefix by kind, wraps instead of truncating. Renders nothing when
 * there is no credit to show.
 */
export const ImageCredit: React.FC<{
  credit?: string;
  kind?: PhotoKind;
  src?: string;
  className?: string;
}> = ({ credit, kind, src, className = '' }) => {
  if (!credit) return null;
  const resolved = kind ?? photoKindOf({ image: src, photoCredit: credit });
  return (
    <div className={`text-[11px] leading-relaxed text-stone-500 break-words ${className}`}>
      {CREDIT_PREFIX[resolved]}: {credit}
    </div>
  );
};
