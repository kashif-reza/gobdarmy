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

/**
 * Responsive widths per slot. Catalogue cards render ~300–450px wide, so
 * shipping every Wikimedia photo at its stored width=1024 wastes most of
 * the bytes on mobile; thumbs/badges need far less again.
 */
const SRCSET_WIDTHS: Record<ItemImageVariant, number[]> = {
  thumb: [96, 192, 320],
  badge: [160, 320, 480, 640],
  uniform: [240, 400, 640, 800],
  equipment: [320, 480, 640, 800, 1024],
  museum: [320, 480, 640, 800, 1024],
  portrait: [320, 480, 640, 800, 1024],
  banner: [480, 768, 1024],
  detail: [480, 768, 1024],
};

const SRCSET_SIZES: Record<ItemImageVariant, string> = {
  thumb: '96px',
  badge: '(max-width: 640px) 40vw, 240px',
  uniform: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px',
  equipment: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px',
  museum: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px',
  portrait: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px',
  banner: '(max-width: 1024px) 100vw, 1024px',
  detail: '(max-width: 768px) 100vw, 800px',
};

/**
 * Build a srcSet ONLY for Wikimedia URLs whose thumbnail width can be
 * rewritten mechanically and safely:
 *  - upload.wikimedia.org .../thumb/.../<N>px-<file>  -> swap N
 *  - commons.wikimedia.org/wiki/Special:FilePath/<file>?width=N -> swap N
 *    (the form 104 of the catalogue photos actually use)
 * Widths are capped at the stored width, so we never request a larger
 * rendition than the site already shipped. Anything else (local files,
 * other hosts, unparseable URLs) returns undefined and the original src
 * is used untouched.
 */
function wikimediaSrcSet(
  src: string | undefined,
  variant: ItemImageVariant
): string | undefined {
  if (!src) return undefined;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:') return undefined;
  // A literal comma/space would corrupt srcSet candidate parsing.
  if (/[,\s]/.test(url.pathname)) return undefined;

  const widthsFor = (cap: number) => {
    const widths = SRCSET_WIDTHS[variant].filter((w) => w < cap);
    widths.push(cap);
    return widths;
  };

  if (url.hostname === 'upload.wikimedia.org') {
    // .../thumb/<h>/<hh>/<file>/<N>px-<file>[.png] — only the final segment.
    const match = url.pathname.match(/^(.*\/thumb\/.+\/)(\d+)px-([^/]+)$/);
    if (!match) return undefined;
    const [, prefix, widthText, rest] = match;
    const cap = Number(widthText);
    if (!Number.isFinite(cap) || cap <= 0) return undefined;
    return widthsFor(cap)
      .map((w) => `${url.origin}${prefix}${w}px-${rest}${url.search} ${w}w`)
      .join(', ');
  }

  if (
    url.hostname === 'commons.wikimedia.org' &&
    url.pathname.startsWith('/wiki/Special:FilePath/')
  ) {
    const cap = Number(url.searchParams.get('width'));
    if (!Number.isFinite(cap) || cap <= 0) return undefined;
    return widthsFor(cap)
      .map((w) => {
        const variantUrl = new URL(url);
        variantUrl.searchParams.set('width', String(w));
        return `${variantUrl.toString()} ${w}w`;
      })
      .join(', ');
  }

  return undefined;
}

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
  const srcSet = showPlaceholder ? undefined : wikimediaSrcSet(src, variant);

  return (
    <div
      onClick={onClick}
      className={`item-image item-image--${variant} item-image--${effectiveKind} relative overflow-hidden ${className}`}
    >
      <img
        src={showPlaceholder ? NO_PHOTO_SRC : src}
        srcSet={srcSet}
        sizes={srcSet ? SRCSET_SIZES[variant] : undefined}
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
