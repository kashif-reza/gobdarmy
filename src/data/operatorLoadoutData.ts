/**
 * Operator Loadout (hybrid preview) — segment data.
 *
 * Honesty rules:
 * - The hero photograph is the already-credited Army uniform catalogue
 *   photo (personnelData -> uniformsData); no new image is introduced.
 * - Front/back figures and the 3D figure are procedural SCHEMATICS in
 *   documented uniform colours — not a scanned person, not official
 *   insignia artwork, and no foreign flag patch is copied.
 * - Gear slots follow the owner's reference layout (Loadout / Gear /
 *   Operator ID). A slot is `documented` only where this site's existing
 *   personnel catalogue documents it for the Army field dress; the rest
 *   are labelled illustrative / not claimed as standard issue. No weapon
 *   model or specification is invented.
 * - `hotspotId` links a slot to the existing Personnel3DExplorer marker
 *   where one exists. Slots without a separable mesh/marker use an
 *   honest overlay marker in the viewer instead.
 */

export type LoadoutEvidence = 'documented' | 'illustrative';

export interface LoadoutSlot {
  id: string;
  name: string;
  nameBn: string;
  note: string;
  noteBn: string;
  evidence: LoadoutEvidence;
  /** Existing Personnel3DExplorer hotspot id, if a marker exists. */
  hotspotId: string | null;
  /** Camera side that best shows this module: front, back or hero. */
  view: 'front' | 'back' | 'hero';
  /** Schematic marker position on the front/back figure, percent. */
  marker: { side: 'front' | 'back'; x: number; y: number };
}

export const LOADOUT_WEAPONS: LoadoutSlot[] = [
  {
    id: 'primary-rifle', name: 'Primary rifle', nameBn: 'প্রধান রাইফেল',
    note: 'Schematic silhouette only. Rifle models in service are listed in the Equipment catalogue — no single model is claimed for this figure.',
    noteBn: 'শুধু স্কিম্যাটিক আকৃতি। সার্ভিসে থাকা রাইফেলের মডেল সরঞ্জাম ক্যাটালগে আছে — এই মূর্তির জন্য কোনো একটি মডেল দাবি করা হয়নি।',
    evidence: 'illustrative', hotspotId: null, view: 'hero',
    marker: { side: 'front', x: 62, y: 52 },
  },
  {
    id: 'sidearm', name: 'Sidearm (pistol)', nameBn: 'সাইডআর্ম (পিস্তল)',
    note: 'Illustrative slot from the reference layout. A pistol is role-dependent and is not claimed as standard issue for every soldier.',
    noteBn: 'রেফারেন্স লেআউটের উদাহরণমূলক স্লট। পিস্তল ভূমিকা-নির্ভর — প্রতিটি সৈনিকের স্ট্যান্ডার্ড ইস্যু বলে দাবি করা হয়নি।',
    evidence: 'illustrative', hotspotId: null, view: 'front',
    marker: { side: 'front', x: 72, y: 64 },
  },
];

export const LOADOUT_GEAR: LoadoutSlot[] = [
  {
    id: 'helmet', name: 'Helmet', nameBn: 'হেলমেট',
    note: 'Documented field/display kit in the credited photo. Exact helmet model is not specified in open sources used by this site.',
    noteBn: 'কৃতিত্বপ্রাপ্ত ছবিতে নথিভুক্ত মাঠ/প্রদর্শনী কিট। এই সাইটের খোলা উৎসে হেলমেটের নির্দিষ্ট মডেল বলা নেই।',
    evidence: 'documented', hotspotId: 'army-helmet', view: 'front',
    marker: { side: 'front', x: 50, y: 12 },
  },
  {
    id: 'glasses', name: 'Ballistic glasses', nameBn: 'ব্যালিস্টিক চশমা',
    note: 'Illustrative slot (amber accent from the reference). Not documented as standard issue in this site’s sources.',
    noteBn: 'উদাহরণমূলক স্লট (রেফারেন্সের অ্যাম্বার রঙ)। এই সাইটের উৎসে স্ট্যান্ডার্ড ইস্যু হিসেবে নথিভুক্ত নয়।',
    evidence: 'illustrative', hotspotId: null, view: 'hero',
    marker: { side: 'front', x: 50, y: 19 },
  },
  {
    id: 'plate-carrier', name: 'Plate carrier / tactical vest', nameBn: 'প্লেট ক্যারিয়ার / ট্যাকটিক্যাল ভেস্ট',
    note: 'Documented in the credited photo — parade display kit, heavier than everyday dress. Configuration varies by unit and task.',
    noteBn: 'কৃতিত্বপ্রাপ্ত ছবিতে নথিভুক্ত — প্যারেড প্রদর্শনীর কিট, প্রতিদিনের পোশাকের চেয়ে ভারী। ইউনিট ও কাজ অনুযায়ী বিন্যাস বদলায়।',
    evidence: 'documented', hotspotId: 'army-vest', view: 'front',
    marker: { side: 'front', x: 50, y: 40 },
  },
  {
    id: 'combat-shirt', name: 'Combat shirt / woodland dress', nameBn: 'কমব্যাট শার্ট / উডল্যান্ড পোশাক',
    note: 'Documented woodland combat dress (BDU) for field training, operations and unit duties.',
    noteBn: 'মাঠ প্রশিক্ষণ, অভিযান ও ইউনিট দায়িত্বের নথিভুক্ত উডল্যান্ড কমব্যাট পোশাক (BDU)।',
    evidence: 'documented', hotspotId: 'army-uniform', view: 'front',
    marker: { side: 'front', x: 34, y: 48 },
  },
  {
    id: 'night-vision', name: 'Night-vision device', nameBn: 'নাইট-ভিশন ডিভাইস',
    note: 'Illustrative slot. Night-vision issue is role-dependent; no model is claimed here.',
    noteBn: 'উদাহরণমূলক স্লট। নাইট-ভিশন ইস্যু ভূমিকা-নির্ভর; এখানে কোনো মডেল দাবি করা হয়নি।',
    evidence: 'illustrative', hotspotId: null, view: 'hero',
    marker: { side: 'front', x: 50, y: 8 },
  },
  {
    id: 'radio', name: 'Radio', nameBn: 'রেডিও',
    note: 'Illustrative slot. Communications kit varies by role and unit; no set or model is claimed here.',
    noteBn: 'উদাহরণমূলক স্লট। যোগাযোগ কিট ভূমিকা ও ইউনিট অনুযায়ী বদলায়; এখানে কোনো সেট বা মডেল দাবি করা হয়নি।',
    evidence: 'illustrative', hotspotId: null, view: 'back',
    marker: { side: 'back', x: 68, y: 34 },
  },
  {
    id: 'torch', name: 'Torch', nameBn: 'টর্চ',
    note: 'Illustrative slot from the reference layout — a general field essential, not a claimed issued model.',
    noteBn: 'রেফারেন্স লেআউটের উদাহরণমূলক স্লট — সাধারণ মাঠের প্রয়োজন, দাবি করা ইস্যু মডেল নয়।',
    evidence: 'illustrative', hotspotId: null, view: 'front',
    marker: { side: 'front', x: 66, y: 44 },
  },
  {
    id: 'breacher', name: 'Breacher tools', nameBn: 'ব্রিচার সরঞ্জাম',
    note: 'Illustrative specialist slot. Breaching tools belong to specialist roles and are not standard infantry issue.',
    noteBn: 'উদাহরণমূলক বিশেষজ্ঞ স্লট। ব্রিচিং সরঞ্জাম বিশেষজ্ঞ ভূমিকার — স্ট্যান্ডার্ড পদাতিক ইস্যু নয়।',
    evidence: 'illustrative', hotspotId: null, view: 'back',
    marker: { side: 'back', x: 30, y: 58 },
  },
];

export const OPERATOR_ID = {
  code: 'GBA-OP-001',
  label: 'Illustrative operator ID — not a real service number',
  labelBn: 'উদাহরণমূলক অপারেটর আইডি — আসল সার্ভিস নম্বর নয়',
};

export const ALL_LOADOUT_SLOTS = [...LOADOUT_WEAPONS, ...LOADOUT_GEAR];
