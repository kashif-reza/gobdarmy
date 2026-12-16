import React, { useMemo, useState } from 'react';
import { useShowcase, ViewSection } from '../context/ShowcaseContext';
import { useLang, setLang, t } from '../utils/i18n';
import { Search, ExternalLink, Compass, BookOpen, GraduationCap, MapPin, Globe2, HeartHandshake, Languages, Newspaper } from 'lucide-react';
import { TRAINING_INSTITUTIONS, ORG_NODES } from '../data/organizationData';
import { FlagsSection } from '../components/FlagsSection';
import { ItemImage } from '../components/ItemImage';
import { PhotoKindBadge, PHOTO_KIND_LABELS } from '../components/PhotoFilter';
import { rankInsignia } from '../data/rankInsigniaData';
import { FLAGS } from '../data/flagsFaqData';
import type { PhotoKind } from '../types/tactical';

/**
 * Complete Guide / Explore — added 15 Dec 2026.
 * Coverage map built by exploring the Wikipedia Bangladesh Army, Bangladesh
 * Navy and Bangladesh Air Force pages section by section, cross-checked
 * against official service sites where possible. Facts are paraphrased into
 * showcase cards (not copied text); Wikipedia content is CC BY-SA and is
 * attributed per card with source links. Last verified: 2026-12-15.
 */

type Card = {
  title: string;
  service: 'Army' | 'Navy' | 'Air Force' | 'Joint';
  topic: string;
  body: string;
  bullets?: string[];
  goTo?: ViewSection;
  goLabel?: string;
  source: string;
  sourceUrl: string;
};

const WIKI_ARMY = 'https://en.wikipedia.org/wiki/Bangladesh_Army';
const WIKI_NAVY = 'https://en.wikipedia.org/wiki/Bangladesh_Navy';
const WIKI_BAF = 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force';

const CARDS: Card[] = [
  { title: 'Army at a glance', service: 'Army', topic: 'Organisation',
    body: 'Principal land-warfare branch of the Armed Forces, headquartered at Dhaka Cantonment. Motto: “In war, in peace, we are everywhere for our nation” (সমরে আমরা, শান্তিতে আমরা, সর্বত্র আমরা দেশের তরে). Armed Forces Day is 21 November. Size figures vary by source, so this site does not present one number as official.',
    bullets: ['Founded 26 March 1971', 'Role: land warfare, disaster response, aid to civil administration', 'Official site: army.mil.bd'],
    goTo: 'forces', goLabel: 'Open Army guide', source: 'Wikipedia — Bangladesh Army (CC BY-SA); army.mil.bd', sourceUrl: WIKI_ARMY },
  { title: 'Army history in one timeline', service: 'Army', topic: 'History',
    body: 'From Bengal’s martial tradition and the East Bengal Regiment (first battalion flag raised 15 February 1948), through the 1971 Liberation War — eleven sectors, K/S/Z Forces — to the post-1971 build-up: corps raised in 1972–73, BMA established in 1974, and Forces Goal 2030 modernisation.',
    bullets: ['1948: 1st East Bengal Regiment', '1971: eleven sectors; K, S and Z Forces', '1974: Bangladesh Military Academy', 'Later: Chattogram Hill Tracts operations, UN peacekeeping'],
    goTo: 'history', goLabel: 'Open History timeline', source: 'Wikipedia — Bangladesh Army, History (CC BY-SA), paraphrased', sourceUrl: WIKI_ARMY },
  { title: 'Army organisation & formations', service: 'Army', topic: 'Organisation',
    body: 'Army Headquarters branches (General Staff, QMG, AG, MGO, Engineer-in-Chief, Military Secretary) sit above divisional area commands, brigades, battalions and the Para Commando Brigade. ARTDOC runs institutional training and doctrine.',
    bullets: ['10 divisional area commands (GOC = Major General)', 'ARTDOC: training & doctrine', 'Para Commando Brigade: special operations'],
    goTo: 'posts', goLabel: 'See command posts', source: 'Wikipedia — Bangladesh Army, Organisation; List of formations (CC BY-SA)', sourceUrl: 'https://en.wikipedia.org/wiki/List_of_formations_of_the_Bangladesh_Army' },
  { title: 'Army corps & branches', service: 'Army', topic: 'Corps & Branches',
    body: 'Combat arms (infantry, armoured, artillery), combat support (engineers, signals, air defence) and combat service support (EME, ordnance, ASC, medical, military police) — each with its own career path.',
    bullets: ['Combat arms: infantry, armour, artillery', 'Combat support: engineers, signals, air defence', 'Service support: EME, ordnance, ASC, medical, CMP'],
    goTo: 'posts', goLabel: 'Explore branch roles', source: 'Wikipedia — Bangladesh Army, Administrative branches (CC BY-SA)', sourceUrl: WIKI_ARMY },
  { title: 'Women in the Army', service: 'Army', topic: 'People',
    body: 'Women serve as officers and soldiers across branches and on UN peacekeeping missions. Figures change over time, so this card avoids a fixed number — check official sources for the latest.',
    goTo: 'careers', goLabel: 'See career pathways', source: 'Wikipedia — Bangladesh Army, Women in Bangladesh Army (CC BY-SA)', sourceUrl: WIKI_ARMY },
  { title: 'Navy at a glance', service: 'Navy', topic: 'Organisation',
    body: 'The maritime branch, headquartered in Dhaka (Banani), guarding the Bay of Bengal and Bangladesh’s Exclusive Economic Zone. Area commands cover Chattogram, Khulna and Dhaka, with functional commands for fleet, aviation, submarines and SWADS.',
    bullets: ['COMCHIT, COMKHUL, COMDHAKA area commands', 'COMBAN fleet, COMNAV aviation, COMSUB submarines, COMSWADS', 'Official site: navy.mil.bd'],
    goTo: 'forces', goLabel: 'Open Navy guide', source: 'Wikipedia — Bangladesh Navy (CC BY-SA); navy.mil.bd Area HQ', sourceUrl: WIKI_NAVY },
  { title: 'Navy history & diplomacy', service: 'Navy', topic: 'History',
    body: 'From naval commandos in 1971 to a blue-water-leaning fleet: submarines, guided-missile frigates and corvettes, UN missions, multinational exercises and naval diplomacy, plus the annual Exercise Somudro Ghurni.',
    bullets: ['1971: naval commando operations', 'Forces Goal 2030 fleet modernisation', 'UN missions & multinational exercises'],
    goTo: 'history', goLabel: 'Open History timeline', source: 'Wikipedia — Bangladesh Navy, History (CC BY-SA), paraphrased', sourceUrl: WIKI_NAVY },
  { title: 'Naval bases & establishments', service: 'Navy', topic: 'Bases',
    body: 'Main bases and establishments cluster around Chattogram (fleet HQ area), Khulna, Dhaka, Mongla and Patenga (Naval Academy), with dockyard repair under the Commodore Superintendent Dockyard. Public locations only — no operational detail.',
    goTo: 'posts', goLabel: 'See naval commands', source: 'Wikipedia — Bangladesh Navy, List of bases (CC BY-SA); navy.mil.bd', sourceUrl: WIKI_NAVY },
  { title: 'Air Force at a glance', service: 'Air Force', topic: 'Organisation',
    body: 'The air branch, headquartered at Dhaka Cantonment, organised into combat air commands, Air Defence Command, Air Logistics Command and Air Training Command, with squadrons for fighters, transport, helicopters and training.',
    bullets: ['Officer branches: GD(P), engineering, ADWC, ATC, logistics, meteorology', 'Airmen trade groups keep aircraft flying', 'Official site: baf.mil.bd'],
    goTo: 'forces', goLabel: 'Open Air Force guide', source: 'Wikipedia — Bangladesh Air Force, Organisation (CC BY-SA)', sourceUrl: WIKI_BAF },
  { title: 'Air Force history', service: 'Air Force', topic: 'History',
    body: 'Born in the Liberation War with Kilo Flight in 1971, then built up after independence — fighter, transport and helicopter fleets, UN mission deployments, COVID-19 relief operations, and recruitment of airwomen.',
    bullets: ['1971: Kilo Flight', 'UN mission deployments', 'Airwomen recruitment'],
    goTo: 'history', goLabel: 'Open History timeline', source: 'Wikipedia — Bangladesh Air Force, History (CC BY-SA), paraphrased', sourceUrl: WIKI_BAF },
  { title: 'BAF bases & installations', service: 'Air Force', topic: 'Bases',
    body: 'Main bases include Bir Uttom A. K. Khandker (Kurmitola), Bashar (Tejgaon), Zahurul Haque (Chattogram), Matiur Rahman (Jashore, with BAFA), Cox’s Bazar, Sultan Mahmud (Tangail) and Shamshernagar. Base names have changed over time — verify the current official name before relying on older lists.',
    goTo: 'posts', goLabel: 'See base commanders', source: 'Wikipedia — Bangladesh Air Force, Installations and bases (CC BY-SA)', sourceUrl: WIKI_BAF },
  { title: 'Ranks of all three services', service: 'Joint', topic: 'Ranks',
    body: 'Commissioned officers, junior commissioned / warrant officers, NCOs and other ranks — with Army, Navy and Air Force equivalents side by side. 38 of 53 ranks show researched insignia illustrations credited to their Commons authors; 10 BAF officers show labelled schematic band patterns; 3 ranks wear no insignia and 2 are labelled unavailable, never invented.',
    goTo: 'ranks', goLabel: 'Open Rank Explorer', source: 'Wikipedia — Military ranks of Bangladesh (CC BY-SA); army.mil.bd Rank Categories', sourceUrl: 'https://en.wikipedia.org/wiki/Military_ranks_of_Bangladesh' },
  { title: 'Equipment & inventory', service: 'Joint', topic: 'Equipment',
    body: 'Tanks, artillery, air defence, small arms, radar, aircraft, UAVs, warships and patrol vessels — now catalogued by category and service with filters and search. Planned/on-order types are not listed as in service.',
    goTo: 'equipment', goLabel: 'Open Equipment Explorer', source: 'Open equipment lists (CC BY-SA) + ISPR for GM 403M radar', sourceUrl: 'https://en.wikipedia.org/wiki/List_of_equipment_of_the_Bangladesh_Army' },
  { title: 'Awards, medals & badges', service: 'Joint', topic: 'Awards',
    body: 'The four 1971 Bir gallantry awards, Liberation War campaign medals, peacetime service medals (Sena/Nou/Biman Bahini Padak, OSP, BSP), long-service and relief medals, qualification badges and UN medals — with free-licence images credited.',
    goTo: 'badges', goLabel: 'Open Badges & Medals', source: 'Military awards and decorations of Bangladesh (CC BY-SA); Army Medal Gallery', sourceUrl: 'https://en.wikipedia.org/wiki/Military_awards_and_decorations_of_Bangladesh' },
  { title: 'UN peacekeeping', service: 'Joint', topic: 'Peacekeeping',
    body: 'Bangladesh is a long-standing major troop contributor to UN peacekeeping, with BIPSOT training peacekeepers before deployment. Contribution figures change monthly, so this site date-stamps figures instead of presenting old numbers as current.',
    bullets: ['BIPSOT: peacekeeping training institute', 'Army, Navy, Air Force and police all contribute', 'Women peacekeepers serve in missions'],
    goTo: 'capabilities', goLabel: 'See capabilities', source: 'AFD / BIPSOT; Wikipedia service pages (CC BY-SA)', sourceUrl: 'https://www.afd.gov.bd/index.php/training/training-institutions/bipsot' },
  { title: 'Disaster response & aid to civil authority', service: 'Joint', topic: 'People',
    body: 'Flood, cyclone and earthquake relief is a core peacetime role — recognised even in medals for the 1988 and 1998 floods and the 1991 cyclone. Citizens request help through civil administration; the Armed Forces support on government direction.',
    goTo: 'badges', goLabel: 'See relief medals', source: 'Wikipedia — Bangladesh Army (CC BY-SA); awards list', sourceUrl: WIKI_ARMY },
  { title: 'Future modernisation — planned, not in service', service: 'Joint', topic: 'Future Plans',
    body: 'Forces Goal 2030 drives modernisation across all three services. Open sources list several aircraft and systems as on order, in negotiation or planned — this site labels those as planned and does not add them to the in-service equipment catalogue.',
    bullets: ['In-service catalogue ≠ wish list', 'On-order / LOI / negotiation items excluded from Equipment', 'Check ISPR and official sites for induction news'],
    goTo: 'equipment', goLabel: 'See what is in service', source: 'Wikipedia service pages, Future modernisation (CC BY-SA)', sourceUrl: WIKI_ARMY },
  { title: 'Photos: with photo / without photo — and legal image sources', service: 'Joint', topic: 'Photos & Credits',
    body: 'Equipment, Uniforms and Badges each have an All · With photo (ছবিসহ) · Without photo (ছবি ছাড়া) filter — everything together in one list, or separated. Items without a verified free-licence photo show an honest placeholder, never a wrong photo. Where to find proper images you can use legally (Wikimedia Commons per-file licence, DVIDS, PID, GODL-India) with the credit format is explained once in About.',
    bullets: ['Check the licence on each file page, not the whole site', 'Credit: author + licence + file-page link', 'Never: Google Images, news, Facebook or seller photos'],
    goTo: 'about', goLabel: 'Open legal image sources guide', source: 'Wikimedia Commons licensing; DVIDS; PID; GODL-India', sourceUrl: 'https://commons.wikimedia.org/wiki/Commons:Licensing' },
  { title: 'Bangladesh Military Museum', service: 'Joint', topic: 'Museum',
    body: 'Visit the tri-service museum at Bijoy Sarani, Farmgate: Navy basement, Toshakhana and Victory Arena, Army and Air Force galleries, UN & CHT gallery, outdoor tanks/aircraft and waterbody models. Visitor guide with hours, tickets, facilities and institutional-visit rules.',
    bullets: ['Closed Wednesday · Bangladeshi ticket 150 TK (verified 2026-12-15)', 'Photos allowed, no video in galleries', 'Official site: bangladeshmilitarymuseum.org'],
    goTo: 'archive', goLabel: 'Open Museum & Archive', source: 'Official museum site; Wikipedia — Bangladesh Military Museum (CC BY-SA)', sourceUrl: 'https://bangladeshmilitarymuseum.org/visit' },
];


const GLOSSARY: [string, string, string][] = [
  ['CAS', 'Chief of Army Staff', 'সেনাবাহিনী প্রধান'],
  ['CNS', 'Chief of Naval Staff', 'নৌবাহিনী প্রধান'],
  ['PSO', 'Principal Staff Officer, Armed Forces Division', 'প্রিন্সিপাল স্টাফ অফিসার'],
  ['AFD', 'Armed Forces Division', 'সশস্ত্র বাহিনী বিভাগ'],
  ['GOC', 'General Officer Commanding (division/area)', 'জেনারেল অফিসার কমান্ডিং'],
  ['AOC', 'Air Officer Commanding (BAF base)', 'এয়ার অফিসার কমান্ডিং'],
  ['COMBAN', 'Commander BN Fleet', 'কমান্ডার বিএন ফ্লিট'],
  ['COMCHIT', 'Commander Chattogram Naval Area', 'কমান্ডার চট্টগ্রাম নৌ অঞ্চল'],
  ['COMKHUL', 'Commander Khulna Naval Area', 'কমান্ডার খুলনা নৌ অঞ্চল'],
  ['COMDHAKA', 'Commander Dhaka Naval Area', 'কমান্ডার ঢাকা নৌ অঞ্চল'],
  ['ARTDOC', 'Army Training and Doctrine Command', 'আর্মি ট্রেনিং অ্যান্ড ডকট্রিন কমান্ড'],
  ['BMA / BNA / BAFA', 'Military / Naval / Air Force Academy', 'মিলিটারি / নৌ / বিমান বাহিনী একাডেমি'],
  ['DSCSC (psc)', 'Defence Services Command and Staff College', 'ডিফেন্স সার্ভিসেস কমান্ড অ্যান্ড স্টাফ কলেজ'],
  ['NDC', 'National Defence College', 'জাতীয় প্রতিরক্ষা কলেজ'],
  ['ISPR', 'Inter-Services Public Relations', 'আন্তঃবাহিনী জনসংযোগ পরিদপ্তর'],
  ['EEZ', 'Exclusive Economic Zone', 'একচেটিয়া অর্থনৈতিক অঞ্চল'],
  ['MANPADS', 'Man-portable air-defence system', 'কাঁধে বহনযোগ্য আকাশ প্রতিরক্ষা ব্যবস্থা'],
  ['MRAP', 'Mine-resistant ambush-protected vehicle', 'মাইন-প্রতিরোধী যান'],
  ['UAV', 'Unmanned aerial vehicle (drone)', 'মনুষ্যবিহীন আকাশযান'],
  ['SWADS', 'Special Warfare Diving and Salvage', 'স্পেশাল ওয়ারফেয়ার ডাইভিং অ্যান্ড স্যালভেজ'],
];

const COVERAGE: [string, string][] = [
  ['Wikipedia audit 15 Dec 2026: 95 sections itemised', 'Army 30 · Navy 27 · Air Force 38 · Military Museum 5 — each mapped on-site / partial / missing-later / excluded-with-reason'],
  ['Army: History (early, Pakistan period, 1971, post-1971, CHT, growth, Forces Goal 2030)', 'History timeline + Explore cards'],
  ['Army: UN peacekeeping, Women in Army', 'Explore cards + Capabilities + Uniforms (women & optional hijab)'],
  ['Army: Coups / Controversies', 'Excluded from showcase detail — neutral history timeline only, claims attributed if ever added'],
  ['Army: Organisation, structure, administrative branches (26)', 'Explore + Posts & Roles + service guides'],
  ['Army/Navy/BAF: Rank structure', 'Rank Explorer — insignia 38/53 credited + 10 BAF schematic, 2 unavailable labelled + Uniforms insignia-placement guide'],
  ['Army: Training institutes, medical colleges, universities, ARTDOC (20)', 'Training directory expanded Phase 6 + Organization explorer in Posts'],
  ['Army/Navy/BAF: Equipment / vessels / aircraft / ordnance / radars', 'Equipment Explorer (weapons, systems, fleet & aircraft — expanded 15 Dec 2026)'],
  ['Chiefs of Army/Naval/Air Staff', 'Posts & Roles with verified holders; historical chiefs list = later'],
  ['Navy: Administration, area commanders, bases (18), training, Exercise Somudro Ghurni', 'Organization explorer (commands/bases/branches) + training directory Phase 6'],
  ['Navy: D&R branch/rank table (9 branches)', 'Uniforms working-dress entry + Posts branch roles'],
  ['BAF: Organisation, branches (12), airmen trades, squadrons (20), bases & commands', 'Organization explorer (HQ branches/bases/squadron categories); squadron-by-squadron = later, functional commands labelled unconfirmed'],
  ['BAF: Accidents', 'Excluded — not a showcase topic; no speculation'],
  ['Future modernisation / procurement delays', 'Explore card labelled planned/reported — never in-service equipment'],
  ['Uniforms (no Wikipedia uniforms section on any service page)', 'Uniforms catalogue 5 → 23, researched from official/Commons/DVIDS sources, 15 Dec 2026'],
  ['Bangladesh Military Museum (official site + Wikipedia, 5 sections)', 'Museum visitor guide, galleries by floor, hours/tickets verified 2026-12-15'],
  ['Glossary EN+BN, official updates hub', 'Below on this page'],
  ['Still missing / later', 'Many long catalogue descriptions still English (Bangla names/summaries/chrome done Phase 8), squadrons, sports, welfare & veterans, defence industry, women-in-service page, museum photo provenance per-photo audit'],
  ['Flags & ensigns + FAQ (Phase 8)', 'Flags section below (7 flags credited) + bilingual FAQ in About, both search-indexed'],
];



const BANGLA_SECTION: { title: string; body: string; view?: ViewSection; href?: string }[] = [
  { title: 'বাংলাদেশ সশস্ত্র বাহিনী — এক নজরে', body: 'বাংলাদেশ সশস্ত্র বাহিনীর তিনটি শাখা: সেনাবাহিনী (স্থলযুদ্ধ), নৌবাহিনী (বঙ্গোপসাগর ও সমুদ্রসীমা রক্ষা) এবং বিমান বাহিনী (আকাশ প্রতিরক্ষা)। তিন বাহিনীর সদর দপ্তর ঢাকায়। সশস্ত্র বাহিনী দিবস ২১ নভেম্বর। এই সাইটটি স্বাধীন শিক্ষামূলক গাইড — এটি কোনো বাহিনীর অফিসিয়াল ওয়েবসাইট নয়।', view: 'forces' },
  { title: 'সেনাবাহিনী', body: 'সেনাবাহিনীর মূলমন্ত্র: “সমরে আমরা, শান্তিতে আমরা, সর্বত্র আমরা দেশের তরে।” ১৯৪৮ সালে প্রথম ইস্ট বেঙ্গল রেজিমেন্ট, ১৯৭১ সালে মুক্তিযুদ্ধে এগারোটি সেক্টর এবং কে, এস ও জেড ফোর্স গঠিত হয়। বর্তমানে ডিভিশনাল এরিয়া কমান্ড, প্যারা কমান্ডো ব্রিগেড এবং ARTDOC-এর অধীনে প্রশিক্ষণ প্রতিষ্ঠান রয়েছে।', view: 'forces' },
  { title: 'নৌবাহিনী', body: 'নৌবাহিনী বঙ্গোপসাগর ও বাংলাদেশের একচেটিয়া অর্থনৈতিক অঞ্চল (EEZ) রক্ষা করে। চট্টগ্রাম, খুলনা ও ঢাকা নৌ অঞ্চল এবং ফ্লিট, নৌ-বিমান, সাবমেরিন ও SWADS কমান্ড রয়েছে। ফ্রিগেট, কর্ভেট, সাবমেরিন ও টহল জাহাজ নৌবহরের মূল শক্তি।', view: 'forces' },
  { title: 'বিমান বাহিনী', body: '১৯৭১ সালে কিলো ফ্লাইট দিয়ে বিমান বাহিনীর যাত্রা শুরু। বর্তমানে যুদ্ধবিমান, পরিবহন বিমান, হেলিকপ্টার ও প্রশিক্ষণ বিমানের স্কোয়াড্রন এবং কুর্মিটোলা, তেজগাঁও, চট্টগ্রাম, যশোরসহ বিভিন্ন ঘাঁটি রয়েছে।', view: 'forces' },
  { title: 'পদমর্যাদা, ইউনিফর্ম ও ব্যাজ-পদক', body: 'তিন বাহিনীর অফিসার, জুনিয়র কমিশন্ড/ওয়ারেন্ট অফিসার, এনসিও ও অন্যান্য পদের তুলনামূলক তালিকা দেখুন। বীরশ্রেষ্ঠসহ চারটি বীরত্বের পুরস্কার, মুক্তিযুদ্ধের পদক, শান্তিকালীন সেবা পদক (সেনা/নৌ/বিমান বাহিনী পদক) এবং যোগ্যতার ব্যাজ এখানে সাজানো আছে। ৫৩টি পদের ৩৮টিতে গবেষণাভিত্তিক আসল পদচিহ্ন চিত্র কৃতিত্বসহ আছে; ৩টিতে পদচিহ্ন নেই, ১২টি পাওয়া যায়নি বলে লেখা — বানানো নয়।', view: 'badges' },
  { title: 'সরঞ্জাম ও নৌবহর', body: 'ট্যাংক, কামান, আকাশ প্রতিরক্ষা, ছোট অস্ত্র, রাডার, যুদ্ধবিমান, ড্রোন (UAV), যুদ্ধজাহাজ ও টহল জাহাজ — বাহিনী ও ধরন অনুযায়ী ফিল্টার করে খুঁজুন। যেসব সরঞ্জামের ফ্রি লাইসেন্সের ছবি পাওয়া যায়নি, সেখানে ভুল ছবি না দিয়ে স্পষ্ট প্লেসহোল্ডার দেওয়া হয়েছে। ভবিষ্যতে আসার কথা থাকা সরঞ্জামকে বর্তমানে আছে বলে দেখানো হয়নি।', view: 'equipment' },
  { title: 'পদ ও দায়িত্ব', body: 'সেনা, নৌ ও বিমান বাহিনী প্রধান, PSO, ডিভিশন কমান্ডার (GOC), নৌ অঞ্চল কমান্ডার, বিমান ঘাঁটি কমান্ডার (AOC) এবং বিভিন্ন কোর/শাখার অফিসারদের দায়িত্ব জানুন। যাঁদের বর্তমান দায়িত্ব অফিসিয়াল/ISPR সূত্রে যাচাই করা গেছে, শুধু তাঁদের নাম দেওয়া হয়েছে।', view: 'posts' },
  { title: 'প্রশিক্ষণ প্রতিষ্ঠান', body: 'বাংলাদেশ মিলিটারি একাডেমি (BMA, ভাটিয়ারি), নৌ একাডেমি (BNA, পতেঙ্গা), বিমান বাহিনী একাডেমি (BAFA, যশোর), DSCSC ও NDC (মিরপুর), MIST, সশস্ত্র বাহিনী মেডিকেল কলেজ এবং শান্তিরক্ষী প্রশিক্ষণের জন্য BIPSOT।', view: 'explore' },
  { title: 'শান্তিরক্ষা ও দুর্যোগ মোকাবিলা', body: 'বাংলাদেশ জাতিসংঘ শান্তিরক্ষা মিশনে দীর্ঘদিন ধরে বড় অবদান রাখছে। বন্যা, ঘূর্ণিঝড় ও ভূমিকম্পে ত্রাণ ও উদ্ধারকাজ সশস্ত্র বাহিনীর গুরুত্বপূর্ণ শান্তিকালীন দায়িত্ব — ১৯৮৮ ও ১৯৯৮ সালের বন্যা এবং ১৯৯১ সালের ঘূর্ণিঝড়ের পদক তার প্রমাণ।', view: 'capabilities' },
  { title: 'বাংলাদেশ সামরিক জাদুঘর', body: 'বিজয় সরণি, ফার্মগেটে তিন বাহিনীর জাদুঘর: নৌ গ্যালারি, তোষাখানা, সেনা ও বিমান বাহিনীর গ্যালারি, জাতিসংঘ ও পার্বত্য চট্টগ্রাম গ্যালারি এবং বাইরে ট্যাংক ও বিমান প্রদর্শনী। বুধবার বন্ধ; বাংলাদেশি দর্শনার্থীর টিকিট ১৫০ টাকা (১৫ ডিসেম্বর ২০২৬ যাচাই)। যাওয়ার আগে অফিসিয়াল সাইট দেখুন।', view: 'archive' },
  { title: 'ক্যারিয়ার ও ISSB প্রস্তুতি', body: 'অফিসার হিসেবে যোগ দিতে চাইলে প্রথমে এই সাইটে বাহিনী, পদমর্যাদা, সরঞ্জাম ও দায়িত্ব সম্পর্কে জানুন। তারপর ISSB Bro-তে যোগ্যতা যাচাই, প্রিলিমিনারি, মনোবিজ্ঞান, GTO ও সাক্ষাৎকারের অনুশীলন করুন। দুটোই ফ্রি, সাইন-আপ লাগে না। সবসময় অফিসিয়াল বিজ্ঞপ্তি অনুসরণ করুন।', href: 'https://issbbro-three.vercel.app/' },
];

const JOURNEY: { step: string; title: string; body: string; view?: ViewSection; href?: string }[] = [
  { step: '1', title: 'Start: three forces overview', body: 'Army, Navy and Air Force at a glance — who does what.', view: 'forces' },
  { step: '2', title: 'Know each service', body: 'Deep guides for Army, Navy and Air Force. Shared history lives once in History, not copied three times.', view: 'forces' },
  { step: '3', title: 'Ranks, uniforms & badges', body: 'Who wears what, rank equivalence across services, medals and qualification badges.', view: 'ranks' },
  { step: '4', title: 'Equipment & fleet', body: 'Tanks to frigates to fighters and UAVs — filter by service and type.', view: 'equipment' },
  { step: '5', title: 'Organization, posts & roles', body: 'Hierarchy explorer HQ → commands → formations/bases, plus chiefs, commanders, corps and branch careers.', view: 'posts' },
  { step: '6', title: 'History & museum', body: '1971 to today, plus the Bangladesh Military Museum visitor guide and archive. One shared timeline for all three services.', view: 'archive' },
  { step: '7', title: 'Careers & joining', body: 'Officer and soldier/sailor/airman pathways with official portals and circular status.', view: 'careers' },
  { step: '8', title: 'Prepare with ISSB Bro', body: 'Go BD Army = know and understand. ISSB Bro = practise and prepare: eligibility, prelim, psychology, GTO, interview, roadmap. Free, no sign-up.', href: 'https://issbbro-three.vercel.app/' },
];

export const ExploreView: React.FC = () => {
  const { setActiveView, equipment, badges, posts, uniforms, archivalExhibits } = useShowcase();
  const lang = useLang();
  const [q, setQ] = useState('');
  const [service, setService] = useState('all');
  const [trainService, setTrainService] = useState('all');
  const [trainType, setTrainType] = useState('all');
  const filtered = useMemo(() => CARDS.filter((c) =>
    (service === 'all' || c.service === service) &&
    (c.title + c.topic + c.body).toLowerCase().includes(q.toLowerCase())), [q, service]);

  // Card background images (user request): journey + showcase cards carry a
  // proper image as background, taken from its own catalogue entry so the
  // honest photo-kind chip and author + licence credit travel with it and
  // can never drift. Exact Bangladesh photos first; medal / flag / rank
  // insignia are labelled illustration, never passed as photos. Text sits
  // on a dark gradient overlay (photo-overlay) so it stays readable on
  // phone and in Day mode; the credit line is part of the card.
  interface CardImg { src: string; alt: string; credit: string; kind: PhotoKind }
  const shortCredit = (c?: string) => (c ?? '').split('—')[0].trim();
  const equipImg = (id: string): CardImg | undefined => {
    const e = equipment.find((x) => x.id === id);
    return e?.image ? { src: e.image, alt: e.name, credit: shortCredit(e.photoCredit), kind: e.photoKind } : undefined;
  };
  const uniformImg = (id: string): CardImg | undefined => {
    const u = uniforms.find((x) => x.id === id);
    return u?.image ? { src: u.image, alt: u.name, credit: shortCredit(u.imageCredit), kind: 'bangladesh' } : undefined;
  };
  const exhibitImg = (id: string): CardImg | undefined => {
    const x = archivalExhibits.find((e) => e.id === id) as
      | (typeof archivalExhibits)[number] & { photoCredit?: string }
      | undefined;
    return x?.image ? { src: x.image, alt: x.title, credit: shortCredit(x.photoCredit), kind: 'bangladesh' } : undefined;
  };
  const badgeImg = (id: string): CardImg | undefined => {
    const b = badges.find((x) => x.id === id);
    return b?.image ? { src: b.image, alt: b.name, credit: shortCredit(b.imageCredit), kind: 'illustration' } : undefined;
  };
  const flagImg = (id: string): CardImg | undefined => {
    const f = FLAGS.find((x) => x.id === id);
    return f ? { src: f.image, alt: f.name, credit: `${f.credit}, ${f.licence}`, kind: 'illustration' } : undefined;
  };
  const rankImg = (force: string, name: string): CardImg | undefined => {
    const r = rankInsignia(force, name);
    return r.status === 'available' && r.url
      ? { src: r.url, alt: `${name} rank insignia`, credit: `${r.author}, ${r.licence}`, kind: 'illustration' }
      : undefined;
  };
  const journeyImages: Record<string, CardImg | undefined> = {
    '1': uniformImg('uniform-joint-contingent-rajpath'),
    '2': equipImg('equip-bns-somudra-joy'),
    '3': uniformImg('uniform-army-service-dress'),
    '4': equipImg('equip-mig-29'),
    '5': uniformImg('uniform-para-commando-maroon-beret'),
    '6': exhibitImg('exhibit-surrender-1971'),
    '7': uniformImg('uniform-bma-cadet-parade'),
    '8': uniformImg('uniform-bafa-cadet'),
  };
  const cardImages: Record<string, CardImg | undefined> = {
    'Army at a glance': exhibitImg('exhibit-armoured-column-parade'),
    'Army history in one timeline': exhibitImg('exhibit-mukti-bahini-1971'),
    'Army organisation & formations': uniformImg('uniform-army-parade-ceremonial'),
    'Army corps & branches': exhibitImg('exhibit-army-commandos-parade'),
    'Women in the Army': exhibitImg('exhibit-female-soldiers-parade'),
    'Navy at a glance': equipImg('equip-bns-prottoy'),
    'Navy history & diplomacy': exhibitImg('exhibit-navy-fleet-carat-2011'),
    'Naval bases & establishments': exhibitImg('exhibit-swads-rhib-padra'),
    'Air Force at a glance': equipImg('equip-f7bgi'),
    'Air Force history': exhibitImg('exhibit-baf-mig21-gate-guard'),
    'BAF bases & installations': exhibitImg('exhibit-baf-airmen-c130b'),
    'Ranks of all three services': rankImg('Bangladesh Army', 'General'),
    'Equipment & inventory': equipImg('equip-durjoy-tank'),
    'Awards, medals & badges': badgeImg('badge-bir-sreshtho'),
    'UN peacekeeping': exhibitImg('exhibit-peacekeepers-mali'),
    'Disaster response & aid to civil authority': badgeImg('badge-mahaplaban-1998'),
    'Future modernisation — planned, not in service': equipImg('equip-gm-403m'),
    'Photos: with photo / without photo — and legal image sources': flagImg('flag-national'),
    'Bangladesh Military Museum': exhibitImg('exhibit-military-museum-front'),
  };
  const CardBackground: React.FC<{ img?: CardImg }> = ({ img }) =>
    img ? (
      <>
        <span aria-hidden="true" className="absolute inset-0 block">
          <ItemImage src={img.src} alt={img.alt} variant="banner" kind={img.kind} credit={img.credit}
            className="w-full h-full" imgClassName="opacity-75" />
        </span>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
        <span className="absolute right-2 top-2 z-10"><PhotoKindBadge item={{ image: img.src, photoKind: img.kind }} /></span>
      </>
    ) : null;
  const CardCredit: React.FC<{ img?: CardImg }> = ({ img }) =>
    img ? (
      <span className="block text-[10px] leading-snug text-stone-400">
        {lang === 'bn' ? PHOTO_KIND_LABELS[img.kind].bn : PHOTO_KIND_LABELS[img.kind].en} · {img.alt} — {img.credit}
      </span>
    ) : null;

  const glossary = GLOSSARY.filter((g) => g.join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5" /> {t(lang, 'Complete Guide — nothing missing, easy to browse', 'সম্পূর্ণ গাইড — কিছু বাদ নেই, সহজে ঘুরে দেখুন')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">{t(lang, 'Explore the Armed Forces', 'সশস্ত্র বাহিনী ঘুরে দেখুন')}</h1>
        <p className="text-sm text-stone-400 mt-1 max-w-3xl leading-relaxed">
          The whole picture in showcase cards: organisation, corps and branches, bases, training, peacekeeping,
          disaster response, ranks, equipment, awards and future plans — for Army, Navy and Air Force.
          Now catalogued: {equipment.length} equipment items, {badges.length} badges & medals, {posts.length} posts & roles, {uniforms.length} uniforms.
          Independent educational guide, not an official Armed Forces website. Facts paraphrased from open sources
          (Wikipedia CC BY-SA + official service sites), checked 15 Dec 2026.
        </p>
      </div>

      <nav aria-label="Visitor journey" className="rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-5 shadow-lg space-y-3">
        <h2 className="text-lg font-bold text-stone-100 font-display">{t(lang, 'Your journey — curiosity to ISSB preparation', 'আপনার যাত্রা — কৌতূহল থেকে ISSB প্রস্তুতি')}</h2>
        <p className="text-xs text-stone-400">Follow the steps in order, or jump anywhere with search. Shared topics (1971 history, rank equivalence, peacekeeping, Forces Goal 2030) live once and are linked from each service — no repeated copy-paste.</p>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {JOURNEY.map((j) => {
            const img = journeyImages[j.step];
            const inner = (
              <>
                <CardBackground img={img} />
                <span className="relative z-10 flex h-full flex-col gap-1 p-3.5 pt-9 photo-overlay">
                  <span className="text-[10px] font-mono text-[#e8cf8f]">STEP {j.step}</span>
                  <span className="text-sm font-bold text-stone-100 leading-snug">{j.title}{j.href ? ' ↗' : ''}</span>
                  <span className="text-xs text-stone-300 leading-relaxed">{j.body}</span>
                  <span className="mt-auto pt-2"><CardCredit img={img} /></span>
                </span>
              </>
            );
            return (
            <li key={j.step} className="h-full">
              {j.href ? (
                <a href={j.href} target="_blank" rel="noreferrer" className="keep-dark relative block h-full min-h-40 overflow-hidden rounded-xl bg-emerald-950 border border-emerald-700/60 hover:border-[#c5a059] transition-colors">
                  {inner}
                </a>
              ) : (
                <button onClick={() => setActiveView(j.view!)} className="keep-dark relative block w-full h-full min-h-40 overflow-hidden text-left rounded-xl bg-stone-900 border border-stone-800 hover:border-emerald-700/60 transition-colors cursor-pointer">
                  {inner}
                </button>
              )}
            </li>
            );
          })}
        </ol>
      </nav>

      {lang === 'bn' && (
        <section aria-label="বাংলা বিভাগ" className="rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-5 sm:p-6 shadow-lg space-y-4">
          <h2 className="text-2xl font-bold text-stone-100 font-display">বাংলা বিভাগ — মূল বিষয় বাংলায়</h2>
          <p className="text-sm text-stone-300 leading-relaxed">
            এই বিভাগে সশস্ত্র বাহিনীর মূল ধারণা বাংলায় দেওয়া হলো — সব পৃষ্ঠা এখনো পুরোপুরি বাংলায় হয়নি। সরঞ্জাম, জাহাজ ও বিমানের নাম ইংরেজিতে রাখা হয়েছে যাতে ISSB শিক্ষার্থীরা আসল নাম চিনতে পারে, ব্যাখ্যা বাংলায়।
            বিস্তারিত ক্যাটালগের কিছু দীর্ঘ বিবরণ এখনো ইংরেজিতে আছে — শিরোনাম, নেভিগেশন ও সারসংক্ষেপ বাংলায় করা হয়েছে।
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BANGLA_SECTION.map((b) => (
              <article key={b.title} className="rounded-xl bg-stone-900/60 border border-stone-800 p-4 space-y-2">
                <h3 className="text-base font-bold text-stone-100">{b.title}</h3>
                <p className="text-sm text-stone-300 leading-relaxed">{b.body}</p>
                {b.href ? (
                  <a href={b.href} target="_blank" rel="noreferrer" className="text-xs text-[#c5a059] font-semibold hover:underline">ISSB Bro-তে অনুশীলন করুন ↗</a>
                ) : (
                  <button onClick={() => setActiveView(b.view!)} className="min-h-11 text-xs text-[#c5a059] font-semibold hover:underline cursor-pointer">বিস্তারিত দেখুন →</button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      {lang === 'en' && (
        <button onClick={() => setLang('bn')} className="w-full text-left rounded-2xl bg-emerald-950 border border-emerald-700/60 p-4 text-sm text-stone-100 hover:border-[#c5a059] transition-colors cursor-pointer">
          <strong>বাংলা বিভাগ:</strong> মূল বিষয় বাংলায় পড়তে এখানে চাপ দিন — সেনা, নৌ ও বিমান বাহিনী, সরঞ্জাম, পদক, পদ ও দায়িত্ব, প্রশিক্ষণ এবং ISSB প্রস্তুতি।
        </button>
      )}

      <div className="p-4 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-3 shadow-lg">
        <div className="relative">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(lang, 'Search topics, e.g. peacekeeping, bases, corps, PSO…', 'বিষয় খুঁজুন, যেমন শান্তিরক্ষা, ঘাঁটি, কোর, PSO…')}
            className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]" />
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['all', 'Army', 'Navy', 'Air Force', 'Joint'].map((s) => (
            <button key={s} onClick={() => setService(s)}
              className={`min-h-11 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${service === s ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60' : 'text-stone-400 hover:text-stone-200'}`}>
              {s === 'all' ? t(lang, 'All Services', 'সব বাহিনী') : s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <article key={c.title} className="keep-dark relative overflow-hidden rounded-2xl bg-[#090f0c] border border-stone-800 hover:border-stone-700 shadow-lg flex flex-col">
            <CardBackground img={cardImages[c.title]} />
            <div className="relative z-10 flex flex-1 flex-col gap-3 p-5 pt-11 photo-overlay">
            <div className="text-[10px] font-mono uppercase text-emerald-300">{c.service} · {c.topic}</div>
            <h2 className="text-lg font-bold text-stone-100 font-display leading-snug">{c.title}</h2>
            <p className="text-sm text-stone-200 leading-relaxed">{c.body}</p>
            {c.bullets && (
              <ul className="text-xs text-stone-300 space-y-1 list-disc pl-4">
                {c.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            )}
            <div className="mt-auto pt-2 border-t border-white/20 flex items-center justify-between gap-2">
              {c.goTo ? (
                <button onClick={() => setActiveView(c.goTo!)} className="min-h-11 inline-flex items-center text-xs text-[#c5a059] font-semibold hover:underline cursor-pointer">{c.goLabel} →</button>
              ) : <span />}
              <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="min-h-11 text-[10px] text-stone-300 hover:text-emerald-300 inline-flex items-center gap-1 px-1 -mr-1">
                Source <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="text-[10px] text-stone-400">{c.source} · Verified 2026-12-15</div>
            <CardCredit img={cardImages[c.title]} />
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="text-sm text-stone-400">{t(lang, 'No topic matches — try a different search.', 'কোনো বিষয় মেলেনি — অন্য শব্দে খুঁজুন।')}</p>}
      </div>

      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 sm:p-6 shadow-lg space-y-4">
        <h2 className="text-xl font-bold text-stone-100 font-display flex items-center gap-2"><GraduationCap className="w-5 h-5 text-emerald-400" /> {t(lang, 'Training Institutions Directory', 'প্রশিক্ষণ প্রতিষ্ঠানের তালিকা')}</h2>
        <p className="text-xs text-stone-400 leading-relaxed">
          {t(lang,
            `${TRAINING_INSTITUTIONS.length} publicly documented academies, staff colleges, specialist/technical/medical schools and universities — filter by service and type, or use the search above. Organization hierarchy (${ORG_NODES.length} nodes) lives in Posts & Roles.`,
            `${TRAINING_INSTITUTIONS.length}টি নথিভুক্ত একাডেমি, স্টাফ কলেজ, বিশেষায়িত/কারিগরি/মেডিকেল স্কুল ও বিশ্ববিদ্যালয় — বাহিনী ও ধরন অনুযায়ী ফিল্টার করুন।`)}
          {' '}<button onClick={() => setActiveView('posts')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">{t(lang, 'Open Organization Explorer →', 'সংগঠন এক্সপ্লোরার খুলুন →')}</button>
        </p>
        <div className="flex flex-wrap gap-1.5 text-xs" aria-label="Training service filter">
          {['all', 'Joint', 'Army', 'Navy', 'Air Force'].map((sv) => (
            <button key={sv} onClick={() => setTrainService(sv)} aria-pressed={trainService === sv}
              className={`min-h-11 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${trainService === sv ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60' : 'text-stone-400 hover:text-stone-200 border border-stone-800'}`}>
              {sv === 'all' ? t(lang, 'All services', 'সব বাহিনী') : sv} ({sv === 'all' ? TRAINING_INSTITUTIONS.length : TRAINING_INSTITUTIONS.filter((x) => x.service === sv).length})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs" aria-label="Training type filter">
          {['all', ...Array.from(new Set(TRAINING_INSTITUTIONS.map((x) => x.type)))].map((ty) => (
            <button key={ty} onClick={() => setTrainType(ty)} aria-pressed={trainType === ty}
              className={`min-h-11 px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${trainType === ty ? 'bg-stone-800 text-[#c5a059] font-medium' : 'text-stone-400 hover:text-stone-300'}`}>
              {ty === 'all' ? t(lang, 'All types', 'সব ধরন') : ty}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TRAINING_INSTITUTIONS.filter((x) =>
            (trainService === 'all' || x.service === trainService) &&
            (trainType === 'all' || x.type === trainType) &&
            [x.name, x.nameBn, x.who, x.purpose, x.type, x.service].join(' ').toLowerCase().includes(q.toLowerCase())
          ).map((x) => (
            <a key={x.id} href={x.url} target="_blank" rel="noreferrer" className="rounded-xl bg-stone-900/60 border border-stone-800 p-3.5 hover:border-emerald-700/60 transition-colors flex flex-col gap-1">
              <div className="text-[10px] font-mono uppercase text-emerald-400">{x.service} · {x.type}</div>
              <div className="text-xs font-semibold text-stone-100">{lang === 'bn' && x.nameBn ? `${x.nameBn} · ${x.name}` : x.name}</div>
              <div className="text-[11px] text-[#c5a059]">{x.who}</div>
              <div className="text-[11px] text-stone-400 leading-relaxed">{x.purpose}</div>
              <div className="text-[10px] text-stone-500 mt-auto pt-1">{x.source} · {t(lang, 'Verified', 'যাচাই')} {x.lastVerified} ↗</div>
            </a>
          ))}
        </div>
        {TRAINING_INSTITUTIONS.filter((x) => (trainService === 'all' || x.service === trainService) && (trainType === 'all' || x.type === trainType) && [x.name, x.nameBn, x.who, x.purpose].join(' ').toLowerCase().includes(q.toLowerCase())).length === 0 && (
          <p className="text-xs text-stone-400">{t(lang, 'No institution matches — clear search or filters.', 'কোনো প্রতিষ্ঠান মেলেনি — খোঁজ বা ফিল্টার মুছুন।')}</p>
        )}
      </section>

      <FlagsSection />

      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 sm:p-6 shadow-lg space-y-4">
        <h2 className="text-xl font-bold text-stone-100 font-display flex items-center gap-2"><Languages className="w-5 h-5 text-emerald-400" /> {t(lang, 'Glossary — English + Bangla', 'শব্দকোষ — ইংরেজি + বাংলা')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {glossary.map(([abbr, en, bn]) => (
            <div key={abbr} className="rounded-xl bg-stone-900/60 border border-stone-800 px-3.5 py-2.5">
              <span className="text-xs font-mono font-bold text-[#c5a059]">{abbr}</span>
              <div className="text-xs text-stone-200 mt-0.5">{en}</div>
              <div className="text-xs text-stone-400">{bn}</div>
            </div>
          ))}
        </div>
        {glossary.length === 0 && <p className="text-xs text-stone-400">{t(lang, 'No glossary term matches your search.', 'কোনো শব্দ মেলেনি।')}</p>}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 sm:p-6 shadow-lg space-y-3">
          <h2 className="text-xl font-bold text-stone-100 font-display flex items-center gap-2"><Newspaper className="w-5 h-5 text-emerald-400" /> {t(lang, 'Official Updates', 'অফিসিয়াল আপডেট')}</h2>
          <p className="text-xs text-stone-400 leading-relaxed">For circulars, appointments and exercises, always check the official source — this independent guide links out rather than copying releases.</p>
          <ul className="text-xs space-y-2">
            {[
              ['ISPR — Inter-Services Public Relations', 'https://ispr.gov.bd/'],
              ['Bangladesh Army', 'https://www.army.mil.bd/'],
              ['Bangladesh Navy', 'https://navy.mil.bd/'],
              ['Bangladesh Air Force', 'https://www.baf.mil.bd/'],
              ['Armed Forces Division', 'https://www.afd.gov.bd/'],
            ].map(([label, url]) => (
              <li key={url}><a href={url} target="_blank" rel="noreferrer" className="min-h-11 text-emerald-400 hover:underline inline-flex items-center gap-1">{label} <ExternalLink className="w-3 h-3" /></a></li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 sm:p-6 shadow-lg space-y-3">
          <h2 className="text-xl font-bold text-stone-100 font-display flex items-center gap-2"><BookOpen className="w-5 h-5 text-emerald-400" /> {t(lang, 'Coverage Map', 'কভারেজ মানচিত্র')}</h2>
          <p className="text-xs text-stone-400">How each Wikipedia service-page section maps onto this showcase site.</p>
          <ul className="text-xs text-stone-300 space-y-1.5">
            {COVERAGE.map(([a, b]) => (
              <li key={a} className="flex gap-2"><span className="text-emerald-400">•</span><span><strong className="text-stone-100">{a}:</strong> {b}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-[11px] text-stone-500 flex items-start gap-1.5">
        <Globe2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>Sources: Wikipedia Bangladesh Army / Navy / Air Force pages (CC BY-SA, paraphrased with attribution), army.mil.bd, navy.mil.bd, baf.mil.bd, ISPR and AFD. Where Wikipedia and official sources differ (for example chief’s name spelling Waqar-Uz-Zaman), the official spelling is used. <HeartHandshake className="inline w-3.5 h-3.5" /> <MapPin className="inline w-3.5 h-3.5" /> Public organisational information only.</span>
      </p>
    </div>
  );
};
