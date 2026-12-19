/**
 * Authentic rank-insignia registry (Phase 5, 15 Dec 2026).
 * Researched Wikimedia Commons illustrations of Bangladesh insignia —
 * NOT official releases. Every available file carries author + licence +
 * file page. Where no Bangladesh-specific file exists the status is
 * 'unavailable' and the UI says so; foreign/generic stand-ins (e.g.
 * British RAF files Wikipedia borrows for BAF officers) are never shown.
 * BAF commissioned officers (16 Dec 2026): no Bangladesh-specific file
 * exists, so the documented light-blue-on-black sleeve/shoulder band
 * pattern is drawn in-house and labelled SCHEMATIC — pattern sourced
 * from Air Chief Marshal (Bangladesh) + Commonwealth rank-pattern
 * descriptions cross-checked with BAF shoulder-epaulette photos;
 * ceremonial star/device shoulder boards are not represented.
 * 'none' = the rank authentically wears no insignia.
 * Source research: gobdarmy-phase5-insignia-research.md (53 rows).
 */
export interface RankInsignia {
  status: 'available' | 'schematic' | 'none' | 'unavailable';
  /** BAF officer sleeve/shoulder band pattern, top to bottom, drawn
   *  in-house as a labelled schematic from the documented pattern. */
  bands?: ('broad' | 'narrow' | 'thin')[];
  pattern?: string;
  url?: string;
  author?: string;
  licence?: string;
  filePage?: string;
  note?: string;
  /** Commons description names a neighbouring rank; mapped by the
   *  Wikipedia rank template — shown with the caution note. */
  caution?: boolean;
}

const ENTRIES: Record<string, RankInsignia> = {
  "Bangladesh Army|General": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Bangladesh-army-OF-9.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-9.svg" },
  "Bangladesh Army|Lieutenant General": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/6/62/Bangladesh-army-OF-8.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-8.svg" },
  "Bangladesh Army|Major General": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/d/d4/Bangladesh-army-OF-7.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-7.svg" },
  "Bangladesh Army|Brigadier General": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/6/69/Bangladesh-army-OF-6.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-6.svg" },
  "Bangladesh Army|Colonel": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/5/5d/Bangladesh-army-OF-5.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-5.svg" },
  "Bangladesh Army|Lieutenant Colonel": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Bangladesh-army-OF-4.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-4.svg" },
  "Bangladesh Army|Major": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Bangladesh-army-OF-3.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-3.svg" },
  "Bangladesh Army|Captain": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Bangladesh-army-OF-2.svg", author: "Skjoldbro", licence: "Public domain", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-2.svg" },
  "Bangladesh Army|Lieutenant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Bangladesh-army-OF-1b.svg", author: "Skjoldbro", licence: "Public domain", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-1b.svg", note: "OF-1b = Lieutenant (description); OF-1a is Second Lieutenant — do not swap" },
  "Bangladesh Army|Second Lieutenant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Bangladesh-army-OF-1a.svg", author: "Skjoldbro", licence: "Public domain", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OF-1a.svg" },
  "Bangladesh Army|Master Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/8/87/Bangladesh-army-WO-3.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-WO-3.svg" },
  "Bangladesh Army|Senior Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/1/15/Bangladesh-army-WO-2.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-WO-2.svg" },
  "Bangladesh Army|Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/d/d6/Bangladesh-army-WO-1.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-WO-1.svg" },
  "Bangladesh Army|Sergeant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Bangladesh-army-OR-5.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OR-5.svg" },
  "Bangladesh Army|Corporal": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Bangladesh-army-OR-4.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OR-4.svg" },
  "Bangladesh Army|Lance Corporal": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Bangladesh-army-OR-3.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OR-3.svg", note: "No OR-2 file; OR-3 is Lance Corporal per description" },
  "Bangladesh Army|Sainik (Soldier)": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/6/63/Bangladesh-army-OR-1.svg", author: "Skjoldbro", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-army-OR-1.svg" },
  "Bangladesh Navy|Admiral": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/2/20/14.BNF-ADMF.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:14.BNF-ADMF.svg", note: "Filename code ADMF, but Commons description + enwiki template = Admiral" },
  "Bangladesh Navy|Vice Admiral": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/7/7c/13.BNF-ADM.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:13.BNF-ADM.svg", note: "Filename code ADM, but description + template = Vice Admiral" },
  "Bangladesh Navy|Rear Admiral": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/e/ee/12.BNF-VADM.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:12.BNF-VADM.svg", note: "Filename code VADM, but description + template = Rear Admiral" },
  "Bangladesh Navy|Commodore": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/2/20/10.BNF-CDRE.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:10.BNF-CDRE.svg", note: "enwiki template currently uses Generic-Navy-9.svg instead; this is the Bangladesh-specific file" },
  "Bangladesh Navy|Captain (Navy)": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/3/31/09.BNF-CPT.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:09.BNF-CPT.svg", note: "Template uses Generic-Navy-8.svg; this is Bangladesh-specific" },
  "Bangladesh Navy|Commander": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/1/1e/08.BNF-CDR.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:08.BNF-CDR.svg", note: "Template uses Generic-Navy-6.svg; this is Bangladesh-specific" },
  "Bangladesh Navy|Lieutenant Commander": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/d/d1/07.BNF-LTCDR.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:07.BNF-LTCDR.svg", note: "Template uses Generic-Navy-5.svg; this is Bangladesh-specific" },
  "Bangladesh Navy|Lieutenant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/5/55/06.BNF-LT.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:06.BNF-LT.svg", note: "Template uses Generic-Navy-4.svg; this is Bangladesh-specific" },
  "Bangladesh Navy|Sub Lieutenant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/a/ad/05.BNF-SLT.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:05.BNF-SLT.svg", note: "Template uses Generic-Navy-3.svg; this is Bangladesh-specific" },
  "Bangladesh Navy|Acting Sub Lieutenant": { status: 'unavailable', note: "No Bangladesh-specific Commons file found; enwiki template uses Generic-Navy-2.svg (generic stand-in, not counted)" },
  "Bangladesh Navy|Midshipman": { status: 'unavailable', note: "No Bangladesh-specific Commons file found; enwiki template uses 07.RNO-MIDN.svg (not Bangladesh, not counted)" },
  "Bangladesh Navy|Master Chief Petty Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Bangladesh-Navy-OR-9.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:Bangladesh-Navy-OR-9.svg", note: "Derived from 04.BNF-MCPO.svg per its source field" },
  "Bangladesh Navy|Senior Chief Petty Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/b/b0/04.BNF-MCPO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:04.BNF-MCPO.svg", note: "enwiki OR template maps this file to Senior Chief Petty Officer, but the Commons description says 'Master Chief Petty Officer'. Verify visually before use; do not credit it as a verified SCPO insignia on description alone", caution: true },
  "Bangladesh Navy|Chief Petty Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/3/3d/03.BNF-CPO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:03.BNF-CPO.svg" },
  "Bangladesh Navy|Petty Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/9/90/02.BNF-PO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:02.BNF-PO.svg" },
  "Bangladesh Navy|Leading Seaman": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/2/23/01.BNF-LSM.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:01.BNF-LSM.svg" },
  "Bangladesh Navy|Able Seaman": { status: 'none', note: "enwiki OR template: 'No insignia' — no file to fetch" },
  "Bangladesh Navy|Ordinary Seaman": { status: 'none', note: "enwiki OR template: 'No insignia' — no file to fetch" },
  "Bangladesh Air Force|Air Chief Marshal": { status: 'schematic', bands: ['narrow', 'narrow', 'narrow', 'broad'], pattern: 'Three narrow light-blue bands (each on a slightly wider black band) over a light-blue band on a broad black band; lower sleeve of service jacket, or shoulder of flying/working uniform.', note: 'Three narrow light-blue bands (each on a slightly wider black band) over a light-blue band on a broad black band; lower sleeve of service jacket, or shoulder of flying/working uniform. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Air Marshal": { status: 'schematic', bands: ['narrow', 'narrow', 'broad'], pattern: 'Two narrow light-blue bands over a light-blue band on a broad black band.', note: 'Two narrow light-blue bands over a light-blue band on a broad black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Air Vice Marshal": { status: 'schematic', bands: ['narrow', 'broad'], pattern: 'One narrow light-blue band over a light-blue band on a broad black band.', note: 'One narrow light-blue band over a light-blue band on a broad black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Air Commodore": { status: 'schematic', bands: ['broad'], pattern: 'One light-blue band on a broad black band.', note: 'One light-blue band on a broad black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Group Captain": { status: 'schematic', bands: ['narrow', 'narrow', 'narrow', 'narrow'], pattern: 'Four narrow light-blue bands, each on a slightly wider black band.', note: 'Four narrow light-blue bands, each on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Wing Commander": { status: 'schematic', bands: ['narrow', 'narrow', 'narrow'], pattern: 'Three narrow light-blue bands, each on a slightly wider black band.', note: 'Three narrow light-blue bands, each on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Squadron Leader": { status: 'schematic', bands: ['narrow', 'thin', 'narrow'], pattern: 'A thin light-blue band between two narrow light-blue bands, each on a slightly wider black band.', note: 'A thin light-blue band between two narrow light-blue bands, each on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Flight Lieutenant": { status: 'schematic', bands: ['narrow', 'narrow'], pattern: 'Two narrow light-blue bands, each on a slightly wider black band.', note: 'Two narrow light-blue bands, each on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Flying Officer": { status: 'schematic', bands: ['narrow'], pattern: 'One narrow light-blue band on a slightly wider black band.', note: 'One narrow light-blue band on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Pilot Officer": { status: 'schematic', bands: ['thin'], pattern: 'One thin light-blue band on a slightly wider black band.', note: 'One thin light-blue band on a slightly wider black band. Schematic drawn in-house from the documented BAF/Commonwealth band pattern — not an official release and not a British RAF file. Ceremonial shoulder boards with stars/devices are a different dress item and are not shown here.' },
  "Bangladesh Air Force|Master Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/c/cb/08.BAF-CWO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:08.BAF-CWO.svg", note: "enwiki OR template maps this file to Master Warrant Officer, but Commons description says 'Chief Warrant Officer of Bangladesh Air Force'. Verify naming visually/with BAF source before labelling", caution: true },
  "Bangladesh Air Force|Senior Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/f/f2/07.BAF-SWO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:07.BAF-SWO.svg" },
  "Bangladesh Air Force|Warrant Officer": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/2/28/06.BAF-WO.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:06.BAF-WO.svg" },
  "Bangladesh Air Force|Sergeant": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/f/f3/04.BAF-SGT.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:04.BAF-SGT.svg", note: "05.BAF-FSGT.svg (Flight Sergeant) is listed under 'Other appointments' on enwiki, not in the 18-rank OR ladder" },
  "Bangladesh Air Force|Corporal": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/a/a9/03.BAF-CPL.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:03.BAF-CPL.svg" },
  "Bangladesh Air Force|Leading Aircraftman": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/b/b9/02.BAF-LACM.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:02.BAF-LACM.svg", note: "Commons description spells 'Leading Aircraftsman'" },
  "Bangladesh Air Force|Aircraftman 1": { status: 'available', url: "https://upload.wikimedia.org/wikipedia/commons/4/4d/01.BAF-ACM1.svg", author: "MrInfo2012", licence: "CC BY-SA 4.0", filePage: "https://commons.wikimedia.org/wiki/File:01.BAF-ACM1.svg", note: "Commons description: 'Aircraftsman of Bangladesh Air Force'" },
  "Bangladesh Air Force|Aircraftman 2": { status: 'none', note: "enwiki OR template: 'No insignia' — no file to fetch" },
};

export function rankInsignia(force: string, name: string): RankInsignia {
  return ENTRIES[`${force}|${name}`] ?? { status: 'unavailable', note: 'No Bangladesh-specific insignia file verified.' };
}

export const INSIGNIA_COUNTS = {
  total: 53,
  available: 38,
  schematic: 10,
  none: 3,
  unavailable: 2,
  byForce: {
    'Bangladesh Army': { available: 17, schematic: 0, none: 0, unavailable: 0, total: 17 },
    'Bangladesh Navy': { available: 14, schematic: 0, none: 2, unavailable: 2, total: 18 },
    'Bangladesh Air Force': { available: 7, schematic: 10, none: 1, unavailable: 0, total: 18 },
  } as Record<string, { available: number; schematic: number; none: number; unavailable: number; total: number }>,
};
