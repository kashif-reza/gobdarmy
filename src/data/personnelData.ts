import { UNIFORMS_DATA } from './uniformsData';

/**
 * Cinematic Personnel Experience V1 — structured local data.
 *
 * Honesty rules (same as the rest of Go BD Army):
 * - Photos are the already-verified, credited uniform photos from
 *   uniformsData.ts — no new image is introduced here, so credits and
 *   photo-context notes can never drift from the Uniforms catalogue.
 * - The three "characters" are illustrative guide personas, NOT the real
 *   people in the photographs. The UI says so on every screen.
 * - A hotspot is labelled `photo` only when the item is documented as
 *   visible in that photo, `general` when it is standard documented kit
 *   for the role but not clearly shown, and `not-documented` when open
 *   sources do not specify it. Nothing is invented to fill a slot.
 *
 * Future-ready: `model3d` reserves the slot for a GLB/GLTF character,
 * 360° inspection and animation/voice metadata. V1 points at the
 * existing procedural 3D guide instead of generating new 3D assets.
 */

export type HotspotEvidence = 'photo' | 'general' | 'not-documented';

export interface PersonnelHotspot {
  id: string;
  name: string;
  nameBn: string;
  /** Marker position on the character photo, percent of width/height. */
  x: number;
  y: number;
  purpose: string;
  description: string;
  evidence: HotspotEvidence;
  sourceLabel: string;
  sourceUrl: string;
}

export interface PersonnelCharacter {
  id: 'army-soldier' | 'navy-sailor' | 'air-force-pilot';
  service: 'Bangladesh Army' | 'Bangladesh Navy' | 'Bangladesh Air Force';
  serviceBn: string;
  designation: string;
  designationBn: string;
  tagline: string;
  taglineBn: string;
  /** Uniform catalogue entry that supplies the verified photo + credit. */
  uniformId: string;
  /** CSS object-position so the subject stays framed in tall crops. */
  focal: string;
  accent: string;
  accentSoft: string;
  dialogue: { title: string; titleBn: string; text: string; textBn: string }[];
  hotspots: PersonnelHotspot[];
  model3d: {
    kind: 'existing-guide' | 'glb';
    /** Reserved for a future GLB/GLTF asset; unused in V1. */
    src?: string;
    animations?: string[];
    voiceNarration?: boolean;
  };
}

const uniform = (id: string) => {
  const found = UNIFORMS_DATA.find((u) => u.id === id);
  if (!found) throw new Error(`personnelData: unknown uniform id ${id}`);
  return found;
};

export const personnelPhoto = (c: PersonnelCharacter) => uniform(c.uniformId);

const ARMY_SOURCE = {
  sourceLabel: 'List of equipment of the Bangladesh Army — soldier gear (Wikipedia, CC BY-SA)',
  sourceUrl: 'https://en.wikipedia.org/wiki/List_of_equipment_of_the_Bangladesh_Army',
};
const NAVY_SOURCE = {
  sourceLabel: 'Bangladesh Navy official — rank & sailors pages',
  sourceUrl: 'https://navy.mil.bd/About/sailors.html',
};
const BAF_SOURCE = {
  sourceLabel: 'DGDP tender specification — Coverall Flying CWU-27/P, sage green',
  sourceUrl: 'https://dgdp.gov.bd/storage/tender_file/schedule_20251120151232.pdf',
};

export const PERSONNEL_CHARACTERS: PersonnelCharacter[] = [
  {
    id: 'army-soldier',
    service: 'Bangladesh Army',
    serviceBn: 'বাংলাদেশ সেনাবাহিনী',
    designation: 'Infantry Soldier — Field Dress',
    designationBn: 'পদাতিক সৈনিক — মাঠের পোশাক',
    tagline: 'Woodland camouflage, helmet and vest — the everyday face of the Army on the ground.',
    taglineBn: 'উডল্যান্ড ছদ্মবেশ, হেলমেট ও ভেস্ট — মাঠে সেনাবাহিনীর প্রতিদিনের রূপ।',
    uniformId: 'uniform-army-combat-camo',
    focal: '50% 30%',
    accent: '#7fb069',
    accentSoft: 'rgba(127,176,105,0.16)',
    dialogue: [
      {
        title: 'Meet the soldier',
        titleBn: 'সৈনিকের সঙ্গে পরিচিত হোন',
        text: 'This is the Bangladesh Army infantryman in woodland combat dress — the uniform of field training, operations and unit duties. The photograph shows parade display kit, so the helmet and vest are heavier than everyday dress.',
        textBn: 'ইনি উডল্যান্ড কমব্যাট পোশাকে বাংলাদেশ সেনাবাহিনীর পদাতিক সৈনিক — মাঠ প্রশিক্ষণ, অভিযান ও ইউনিট দায়িত্বের পোশাক। ছবিতে প্যারেড প্রদর্শনীর কিট, তাই হেলমেট ও ভেস্ট প্রতিদিনের পোশাকের চেয়ে ভারী।',
      },
      {
        title: 'Read the uniform',
        titleBn: 'ইউনিফর্ম পড়ুন',
        text: 'Chest tapes carry the soldier’s name and “BANGLADESH ARMY”. The sleeve carries the national flag and formation patch, and rank is shown on shoulder slides — identity, unit and seniority at a glance.',
        textBn: 'বুকের টেপে সৈনিকের নাম ও “BANGLADESH ARMY” থাকে। হাতায় জাতীয় পতাকা ও ফরমেশন প্যাচ, আর কাঁধের স্লাইডে পদমর্যাদা — এক নজরে পরিচয়, ইউনিট ও জ্যেষ্ঠতা।',
      },
      {
        title: 'Headgear tells the corps',
        titleBn: 'মাথার পোশাকেই কোরের পরিচয়',
        text: 'In unit lines the beret colour identifies the corps or regiment — maroon for Para Commandos, black for the Armoured Corps, scarlet for Military Police. In the field, the helmet replaces the beret.',
        textBn: 'ইউনিটে বেরেটের রঙে কোর বা রেজিমেন্ট চেনা যায় — প্যারা কমান্ডো মেরুন, আর্মার্ড কোর কালো, মিলিটারি পুলিশ স্কারলেট। মাঠে বেরেটের বদলে হেলমেট।',
      },
      {
        title: 'Inspect the kit',
        titleBn: 'কিট পরীক্ষা করুন',
        text: 'Now explore the equipment yourself. Tap any glowing marker on the soldier — uniform, helmet, vest, boots and more — and read what each item is for, with its source.',
        textBn: 'এবার নিজে সরঞ্জাম দেখুন। সৈনিকের ওপর জ্বলজ্বলে যেকোনো মার্কারে চাপ দিন — ইউনিফর্ম, হেলমেট, ভেস্ট, বুটসহ আরও — আর উৎসসহ জানুন প্রতিটির কাজ।',
      },
    ],
    hotspots: [
      { id: 'army-uniform', name: 'Woodland Combat Dress (BDU)', nameBn: 'উডল্যান্ড কমব্যাট পোশাক', x: 50, y: 52, purpose: 'Standard field and combat dress for training, operations and unit duties.', description: 'Camouflage shirt and trousers in greens, browns and black, listed as BDU with pattern “Woodland” in open equipment lists. The exact current pattern name and adoption date are not confirmed in open sources, so this site does not claim a “BD-PAT” designation.', evidence: 'photo', ...ARMY_SOURCE },
      { id: 'army-rank', name: 'Rank Slides & Chest Tapes', nameBn: 'র‍্যাংক স্লাইড ও বুকের টেপ', x: 50, y: 34, purpose: 'Show rank, name and service at a glance.', description: 'Shoulder rank slides show seniority; chest tapes carry the name and “BANGLADESH ARMY”; the sleeve carries the Bangladesh flag patch and formation/unit patch. Officer insignia use the shapla (water lily).', evidence: 'general', sourceLabel: 'Official Army ranks-insignia page; Wikipedia — Military ranks of Bangladesh (CC BY-SA)', sourceUrl: 'https://en.wikipedia.org/wiki/Military_ranks_of_Bangladesh' },
      { id: 'army-helmet', name: 'Helmet', nameBn: 'হেলমেট', x: 50, y: 16, purpose: 'Head protection in the field and on display duties.', description: 'Worn in the field and in the parade display kit shown here. In unit lines, a corps-colour beret or patrol cap is worn instead. The exact helmet model is not specified in open sources used by this site.', evidence: 'photo', ...ARMY_SOURCE },
      { id: 'army-vest', name: 'Tactical Vest', nameBn: 'ট্যাকটিক্যাল ভেস্ট', x: 38, y: 48, purpose: 'Carries magazines, pouches and field essentials on the body.', description: 'Part of the field/display kit in this photograph — heavier than everyday dress. Vest configuration varies by unit and task; no single issued model is claimed here.', evidence: 'photo', ...ARMY_SOURCE },
      { id: 'army-belt', name: 'Web Belt', nameBn: 'ওয়েব বেল্ট', x: 50, y: 68, purpose: 'Supports trousers and carries pouches and kit at the waist.', description: 'Listed among the combat-dress components in this site’s uniform catalogue: web belt with tactical vest in field kit.', evidence: 'general', ...ARMY_SOURCE },
      { id: 'army-boots', name: 'Black Combat Boots', nameBn: 'কালো কমব্যাট বুট', x: 50, y: 92, purpose: 'Foot protection and grip for field movement.', description: 'Black combat boots are documented in the photo and catalogue entry for this dress.', evidence: 'photo', ...ARMY_SOURCE },
      { id: 'army-backpack', name: 'Field Pack / Backpack', nameBn: 'মাঠের ব্যাকপ্যাক', x: 82, y: 55, purpose: 'Carries personal field equipment on marches and deployments.', description: 'Standard personal field equipment for infantry duties. It is not clearly shown in this display photograph, and no specific issued model is publicly documented in the sources used here — so none is claimed.', evidence: 'not-documented', ...ARMY_SOURCE },
      { id: 'army-personal', name: 'Personal Equipment', nameBn: 'ব্যক্তিগত সরঞ্জাম', x: 18, y: 55, purpose: 'The soldier’s individual kit for living and fighting in the field.', description: 'Open equipment lists document soldier gear as a category; item-by-item issue scales are not public. This marker opens the honest summary rather than an invented kit list.', evidence: 'general', ...ARMY_SOURCE },
    ],
    model3d: { kind: 'existing-guide', animations: ['idle', 'welcome', 'salute', 'explain', 'point', 'think', 'goodbye'] },
  },
  {
    id: 'navy-sailor',
    service: 'Bangladesh Navy',
    serviceBn: 'বাংলাদেশ নৌবাহিনী',
    designation: 'Sailor — Working Rig at Sea',
    designationBn: 'নাবিক — সমুদ্রে কর্মপোশাক',
    tagline: 'Dark working rig, helmet and life vest — life on deck in the Bay of Bengal.',
    taglineBn: 'গাঢ় কর্মপোশাক, হেলমেট ও লাইফ ভেস্ট — বঙ্গোপসাগরে ডেকের জীবন।',
    uniformId: 'uniform-navy-working-blue',
    focal: '50% 35%',
    accent: '#5aa9e6',
    accentSoft: 'rgba(90,169,230,0.16)',
    dialogue: [
      {
        title: 'Meet the sailor',
        titleBn: 'নাবিকের সঙ্গে পরিচিত হোন',
        text: 'This is a Bangladesh Navy sailor in working rig at sea — photographed at a deck gun during exercise CARAT 2011. Everyday ship and shore duties are done in working dress, not ceremonial whites.',
        textBn: 'ইনি সমুদ্রে কর্মপোশাকে বাংলাদেশ নৌবাহিনীর নাবিক — CARAT 2011 মহড়ায় ডেক গানের পাশে তোলা ছবি। জাহাজ ও ঘাঁটির প্রতিদিনের দায়িত্ব কর্মপোশাকেই হয়, আনুষ্ঠানিক সাদা পোশাকে নয়।',
      },
      {
        title: 'Safety first at sea',
        titleBn: 'সমুদ্রে নিরাপত্তাই আগে',
        text: 'On deck the rig changes: helmet and life vest come on. The life vest is not decoration — it is the sailor’s survival equipment if they go overboard.',
        textBn: 'ডেকে পোশাক বদলে যায়: হেলমেট ও লাইফ ভেস্ট পরতে হয়। লাইফ ভেস্ট সাজ নয় — পানিতে পড়লে এটাই নাবিকের বাঁচার সরঞ্জাম।',
      },
      {
        title: 'Branch badges',
        titleBn: 'শাখার ব্যাজ',
        text: 'Sailors belong to branches — seaman, communication, mechanical, electrical, medical, supply and more. Branch and trade badges identify that specialisation, alongside rank epaulettes or arm badges.',
        textBn: 'নাবিকরা বিভিন্ন শাখার — সিম্যান, কমিউনিকেশন, মেকানিক্যাল, ইলেকট্রিক্যাল, মেডিকেল, সাপ্লাইসহ আরও। শাখা ও ট্রেড ব্যাজে সেই বিশেষত্ব চেনা যায়, সঙ্গে র‍্যাংক এপোলেট বা আর্ম ব্যাজ।',
      },
      {
        title: 'Inspect the kit',
        titleBn: 'কিট পরীক্ষা করুন',
        text: 'Tap the glowing markers — uniform, headgear, life jacket and badges — to see what each item does, and which details open sources do not document.',
        textBn: 'জ্বলজ্বলে মার্কারগুলোতে চাপ দিন — ইউনিফর্ম, মাথার পোশাক, লাইফ জ্যাকেট ও ব্যাজ — জানুন প্রতিটির কাজ, আর কোন তথ্য খোলা উৎসে নেই।',
      },
    ],
    hotspots: [
      { id: 'navy-uniform', name: 'Navy Working Dress', nameBn: 'নৌবাহিনীর কর্মপোশাক', x: 50, y: 55, purpose: 'Everyday ship and shore working dress, by branch.', description: 'At sea, dark navy-blue working rig as photographed here; ashore, white short-sleeve working rig with shoulder boards is also photographed. Earlier unverified “flame-retardant” claims were removed from this site.', evidence: 'photo', ...NAVY_SOURCE },
      { id: 'navy-headgear', name: 'Helmet / Headgear', nameBn: 'হেলমেট / মাথার পোশাক', x: 50, y: 22, purpose: 'Head protection on deck; cap or beret ashore as ordered.', description: 'Catalogue entry: helmet at sea, cap ashore as ordered for the duty. Ceremonial whites use a white-topped peaked cap (officers) or white helmet with blue band (honours guard).', evidence: 'photo', ...NAVY_SOURCE },
      { id: 'navy-lifejacket', name: 'Life Jacket / Life Vest', nameBn: 'লাইফ জ্যাকেট / লাইফ ভেস্ট', x: 36, y: 48, purpose: 'Buoyancy and survival if a sailor goes overboard.', description: 'Worn over the working rig on deck in this photograph. Exact issued model is not specified in the open sources used here.', evidence: 'photo', ...NAVY_SOURCE },
      { id: 'navy-badges', name: 'Branch & Rank Badges', nameBn: 'শাখা ও র‍্যাংক ব্যাজ', x: 64, y: 42, purpose: 'Identify the sailor’s branch, trade and rank.', description: 'Branch/trade badges (the official Navy rank page lists e.g. clearance diver, PT and regulating badges) with rank epaulettes or arm badges. Badges are not clearly visible in this deck photograph.', evidence: 'general', sourceLabel: 'Bangladesh Navy official — rank page', sourceUrl: 'https://navy.mil.bd/About/rank.html' },
      { id: 'navy-comms', name: 'Communication Accessories', nameBn: 'যোগাযোগ সরঞ্জাম', x: 78, y: 30, purpose: 'Shipboard communication between deck, bridge and stations.', description: 'Communication is a documented sailor branch, but specific headset/communication kit issued to Bangladesh Navy sailors is not described in the open sources used here — so no model is claimed.', evidence: 'not-documented', ...NAVY_SOURCE },
      { id: 'navy-footwear', name: 'Footwear', nameBn: 'জুতা', x: 50, y: 92, purpose: 'Safe footing on wet, moving decks.', description: 'Footwear for this rig is not publicly documented in the sources used by this site and is not clearly shown in the photograph. Marked honestly instead of guessed.', evidence: 'not-documented', ...NAVY_SOURCE },
    ],
    model3d: { kind: 'existing-guide' },
  },
  {
    id: 'air-force-pilot',
    service: 'Bangladesh Air Force',
    serviceBn: 'বাংলাদেশ বিমান বাহিনী',
    designation: 'Fighter Pilot — Flying Coverall',
    designationBn: 'ফাইটার পাইলট — ফ্লাইং কভারঅল',
    tagline: 'Sage-green Nomex coverall of the F-7BG pilot — confirmed by official specification.',
    taglineBn: 'F-7BG পাইলটের সেজ-সবুজ নোমেক্স কভারঅল — সরকারি স্পেসিফিকেশনে নিশ্চিত।',
    uniformId: 'uniform-baf-flight-suit',
    focal: '50% 30%',
    accent: '#9db4ff',
    accentSoft: 'rgba(157,180,255,0.16)',
    dialogue: [
      {
        title: 'Meet the pilot',
        titleBn: 'পাইলটের সঙ্গে পরিচিত হোন',
        text: 'These are Bangladesh Air Force F-7BG pilots of 5th Squadron in sage-green flying coveralls, during a mission discussion at Exercise Cope South, BAF Base Bangabandhu, 2015.',
        textBn: 'এরা বাংলাদেশ বিমান বাহিনীর ৫ম স্কোয়াড্রনের F-7BG পাইলট, সেজ-সবুজ ফ্লাইং কভারঅলে — ২০১৫ সালে বিএএফ বেস বঙ্গবন্ধুতে Cope South মহড়ার মিশন আলোচনায়।',
      },
      {
        title: 'A suit with a specification',
        titleBn: 'স্পেসিফিকেশনসহ পোশাক',
        text: 'This is not guessed from the photo. An official DGDP tender specification confirms it: Nomex lightweight summer coverall, CWU-27/P pattern, sage green for normal operation.',
        textBn: 'এটি ছবি দেখে অনুমান নয়। সরকারি DGDP টেন্ডার স্পেসিফিকেশন নিশ্চিত করে: নোমেক্স হালকা গ্রীষ্মকালীন কভারঅল, CWU-27/P প্যাটার্ন, স্বাভাবিক অপারেশনের জন্য সেজ-সবুজ।',
      },
      {
        title: 'Rank and wings',
        titleBn: 'র‍্যাংক ও উইংস',
        text: 'Rank bands are worn on the shoulders of flying and working uniform, and qualified aircrew wear the aviator badge — the wings that say this person flies for Bangladesh.',
        textBn: 'ফ্লাইং ও কর্মপোশাকে কাঁধে র‍্যাংক ব্যান্ড থাকে, আর যোগ্য এয়ারক্রু পরেন অ্যাভিয়েটর ব্যাজ — সেই উইংস যা বলে, এই মানুষটি বাংলাদেশের জন্য ওড়েন।',
      },
      {
        title: 'Inspect the kit',
        titleBn: 'কিট পরীক্ষা করুন',
        text: 'Tap the markers for the flight suit, helmet, oxygen mask, gloves and boots. Where this briefing-room photo does not show an item, the panel says so plainly.',
        textBn: 'ফ্লাইট স্যুট, হেলমেট, অক্সিজেন মাস্ক, গ্লাভস ও বুটের মার্কারে চাপ দিন। এই ব্রিফিং-রুমের ছবিতে কোনো জিনিস না থাকলে প্যানেলে তা স্পষ্ট বলা আছে।',
      },
    ],
    hotspots: [
      { id: 'baf-flightsuit', name: 'Flying Coverall (Flight Suit)', nameBn: 'ফ্লাইং কভারঅল (ফ্লাইট স্যুট)', x: 50, y: 55, purpose: 'Fire-resistant flying clothing for aircrew.', description: 'Official DGDP specification: Nomex lightweight summer type, CWU-27/P model, colour sage green for normal operation. Photographed here on F-7BG pilots in a briefing — full legs and boots are not shown.', evidence: 'photo', ...BAF_SOURCE },
      { id: 'baf-rank-wings', name: 'Shoulder Rank & Aviator Wings', nameBn: 'কাঁধের র‍্যাংক ও অ্যাভিয়েটর উইংস', x: 50, y: 36, purpose: 'Show rank and qualified-aircrew status on flying dress.', description: 'Rank bands on shoulders of flying/working uniform; aviator badge/wings for qualified aircrew; name tape as ordered. Air Force rank stripes are light-blue bands on black on dress jackets.', evidence: 'general', sourceLabel: 'Wikipedia — Bangladesh Air Force (CC BY-SA, paraphrased)', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force' },
      { id: 'baf-helmet', name: 'Flight Helmet', nameBn: 'ফ্লাইট হেলমেট', x: 50, y: 16, purpose: 'Head, hearing and impact protection in the aircraft.', description: 'Flying helmet is worn in the aircraft, type by aircraft role. It is not shown in this briefing-room photograph, and no specific helmet model is claimed from open sources here.', evidence: 'general', ...BAF_SOURCE },
      { id: 'baf-oxygen', name: 'Oxygen Mask', nameBn: 'অক্সিজেন মাস্ক', x: 34, y: 24, purpose: 'Breathing oxygen and communications at altitude.', description: 'Part of fast-jet aircrew equipment by aircraft type. Not shown in this photograph; mask model for BAF F-7BG operations is not specified in the open sources used here.', evidence: 'not-documented', ...BAF_SOURCE },
      { id: 'baf-headset', name: 'Aviation Headset / Comms', nameBn: 'অ্যাভিয়েশন হেডসেট / যোগাযোগ', x: 66, y: 24, purpose: 'Radio communication with tower, formation and crew.', description: 'In fast jets, communications are integrated with the helmet and mask system rather than a separate headset. Specific BAF equipment is not documented in the sources used here.', evidence: 'not-documented', ...BAF_SOURCE },
      { id: 'baf-gloves', name: 'Flight Gloves', nameBn: 'ফ্লাইট গ্লাভস', x: 30, y: 68, purpose: 'Hand protection, grip and fire resistance in the cockpit.', description: 'Standard aircrew item by aircraft role; not clearly shown in this photograph and not specified in the DGDP coverall specification.', evidence: 'general', ...BAF_SOURCE },
      { id: 'baf-boots', name: 'Flight Boots', nameBn: 'ফ্লাইট বুট', x: 50, y: 92, purpose: 'Foot protection for flying and emergency egress.', description: 'Flying boots by aircraft type — not specified in the DGDP coverall specification and not shown in this seated briefing photograph.', evidence: 'not-documented', ...BAF_SOURCE },
    ],
    model3d: { kind: 'existing-guide' },
  },
];
