import { describe, expect, test } from 'vitest';
import {
  normalizeWikimediaThumbSrc,
  wikimediaSrcSet,
  WIKIMEDIA_STANDARD_WIDTHS,
  type ItemImageVariant,
} from './ItemImage';
import { FLAGS } from '../data/flagsFaqData';

// D1 regression guard (Issue #27): Wikimedia rejects direct thumbnails at
// non-standard widths (160/320/480 -> HTTP 400). Every generated srcSet
// candidate must stay on the standard ladder.
const VARIANTS: ItemImageVariant[] = [
  'thumb',
  'badge',
  'uniform',
  'equipment',
  'museum',
  'portrait',
  'banner',
  'detail',
];

function candidateWidths(srcSet: string | undefined): number[] {
  if (!srcSet) return [];
  return srcSet.split(', ').map((candidate) => {
    const match = candidate.match(/ (\d+)w$/);
    if (!match) throw new Error(`Bad srcSet candidate: ${candidate}`);
    return Number(match[1]);
  });
}

describe('Wikimedia srcSet widths (D1)', () => {
  test('all 7 flags: unique ids, credited, standard 500px image, valid srcSet', () => {
    expect(FLAGS).toHaveLength(7);
    expect(new Set(FLAGS.map((f) => f.id)).size).toBe(7);

    for (const flag of FLAGS) {
      expect(flag.credit.trim()).not.toBe('');
      expect(flag.licence.trim()).not.toBe('');
      expect(flag.filePage).toContain('commons.wikimedia.org/wiki/File:');
      expect(flag.image).toContain('/500px-');
      expect(flag.image.endsWith('.svg.png')).toBe(true);
      expect(normalizeWikimediaThumbSrc(flag.image)).toBe(flag.image);

      const widths = candidateWidths(wikimediaSrcSet(flag.image, 'badge'));
      expect(widths).toEqual([120, 250, 330, 500]);
      for (const width of widths) {
        expect(WIKIMEDIA_STANDARD_WIDTHS).toContain(width);
      }
    }
  });

  test('every variant emits only standard widths for thumb and FilePath URLs', () => {
    const sources = [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Flag_of_Bangladesh.svg/500px-Flag_of_Bangladesh.svg.png',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Flag_of_Bangladesh.svg/500px-Flag_of_Bangladesh.svg.png',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Example.jpg?width=1024',
    ];

    for (const src of sources) {
      for (const variant of VARIANTS) {
        const widths = candidateWidths(wikimediaSrcSet(src, variant));
        expect(widths.length).toBeGreaterThan(0);
        for (const width of widths) {
          expect(WIKIMEDIA_STANDARD_WIDTHS).toContain(width);
          expect([160, 320, 480, 640, 800, 1024]).not.toContain(width);
        }
      }
    }
  });

  test('fallback src normalization replaces non-standard stored widths', () => {
    expect(
      normalizeWikimediaThumbSrc(
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Example.jpg/1024px-Example.jpg'
      )
    ).toBe(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Example.jpg/960px-Example.jpg'
    );
    expect(
      normalizeWikimediaThumbSrc(
        'https://commons.wikimedia.org/wiki/Special:FilePath/Example.jpg?width=1024'
      )
    ).toBe(
      'https://commons.wikimedia.org/wiki/Special:FilePath/Example.jpg?width=960'
    );
    expect(normalizeWikimediaThumbSrc('/local-image.jpg')).toBe('/local-image.jpg');
    expect(wikimediaSrcSet('/local-image.jpg', 'badge')).toBeUndefined();
  });
});
