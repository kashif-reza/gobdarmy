import { HistoryTimelineEvent } from '../types/tactical';

/**
 * Phase 6 — Organization explorer, Training directory, History depth.
 * Researched 15 Dec 2026 from official sources first (AFD, army.mil.bd,
 * navy.mil.bd, baf.mil.bd/ATI, ISPR, BUP, BIPSOT) and Wikipedia (CC BY-SA,
 * paraphrased with attribution). Public structure only: no deployment
 * detail, no invented relationships, holders not named here (Posts does
 * that where verified). Uncertain items are labelled in their summary or
 * omitted: BAF functional "commands" are shown as functions, not confirmed
 * formal commands; division HQ cantonments that sources dispute are given
 * as Area only; renamed establishments use current names.
 */

export type OrgService = 'Joint' | 'Army' | 'Navy' | 'Air Force';

export interface OrgNode {
  id: string;
  name: string;
  nameBn?: string;
  service: OrgService;
  level: string;
  parentId?: string;
  summary: string;
  summaryBn?: string;
  source: string;
  sourceUrl?: string;
  lastVerified: string;
}

const V = '2026-12-15';
const AFD = { source: 'Armed Forces Division (official)', sourceUrl: 'https://www.afd.gov.bd/index.php/about-afd' };
const ARMY = { source: 'Bangladesh Army (official)', sourceUrl: 'https://www.army.mil.bd/Officer' };
const FORM = { source: 'Wikipedia — List of formations of the Bangladesh Army (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/List_of_formations_of_the_Bangladesh_Army' };
const WARMY = { source: 'Wikipedia — Bangladesh Army (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Army' };
const NAVY = { source: 'Bangladesh Navy — Area Headquarters (official)', sourceUrl: 'https://navy.mil.bd/Command/Area-HQ.html' };
const NAVYTR = { source: 'Bangladesh Navy — Training (official)', sourceUrl: 'https://navy.mil.bd/training/location.html' };
const WNAVY = { source: 'Wikipedia — Bangladesh Navy (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Navy' };
const WBAF = { source: 'Wikipedia — Bangladesh Air Force (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force' };

type N = Omit<OrgNode, 'lastVerified'>;
const n = (x: N): OrgNode => ({ ...x, lastVerified: V });

export const ORG_NODES: OrgNode[] = [
  // ---- Joint ----
  n({ id: 'afd', name: 'Armed Forces Division (AFD)', nameBn: 'সশস্ত্র বাহিনী বিভাগ', service: 'Joint', level: 'Joint Headquarters', summary: 'Joint coordinating headquarters for the Army, Navy and Air Force under the Prime Minister’s Office, with ministerial status parallel to the Ministry of Defence.', summaryBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীনে সেনা, নৌ ও বিমান বাহিনীর যৌথ সমন্বয় সদর দপ্তর।', ...AFD }),
  n({ id: 'pso', name: 'Principal Staff Officer (PSO), AFD', nameBn: 'প্রিন্সিপাল স্টাফ অফিসার', service: 'Joint', level: 'Head of AFD', parentId: 'afd', summary: 'Heads AFD and is the principal military adviser to the Prime Minister on tri-service matters. Holder is named in Posts & Roles where verified.', summaryBn: 'AFD-এর প্রধান এবং তিন বাহিনীর বিষয়ে প্রধানমন্ত্রীর প্রধান সামরিক উপদেষ্টা।', ...AFD }),
  n({ id: 'ispr', name: 'Inter-Services Public Relations (ISPR)', nameBn: 'আন্তঃবাহিনী জনসংযোগ পরিদপ্তর', service: 'Joint', level: 'Joint Directorate', parentId: 'afd', summary: 'The official channel that coordinates and releases news, photos and publicity for the three services.', summaryBn: 'তিন বাহিনীর সংবাদ ও প্রচারের অফিসিয়াল মাধ্যম।', source: 'ISPR (official)', sourceUrl: 'https://ispr.gov.bd/en/functions/' }),
  n({ id: 'joint-training', name: 'Joint higher institutions (NDC · DSCSC · BIPSOT)', nameBn: 'যৌথ উচ্চতর প্রতিষ্ঠান', service: 'Joint', level: 'Joint Institutions', parentId: 'afd', summary: 'National Defence College, Defence Services Command & Staff College and BIPSOT train senior/mid-career officers and peacekeepers from all three services — see the Training directory in Explore.', summaryBn: 'NDC, DSCSC ও BIPSOT তিন বাহিনীর অফিসার ও শান্তিরক্ষীদের প্রশিক্ষণ দেয়।', source: 'AFD — Training Institutions (official)', sourceUrl: 'https://www.afd.gov.bd/training/training-institutions' }),
  n({ id: 'bup', name: 'Bangladesh University of Professionals (BUP)', nameBn: 'বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস', service: 'Joint', level: 'Armed Forces University', parentId: 'afd', summary: 'Public university run by the Armed Forces; degree-awarding umbrella for military institutes including BMA, BNA, BAFA, DSCSC, NDC, MIST and AFMC.', summaryBn: 'সশস্ত্র বাহিনী পরিচালিত পাবলিক বিশ্ববিদ্যালয়; সামরিক প্রতিষ্ঠানগুলোর ডিগ্রি প্রদানকারী ছাতা।', source: 'AFD / BUP (official)', sourceUrl: 'https://bup.edu.bd/all-affiliate-institutes' }),

  // ---- Army ----
  n({ id: 'ahq', name: 'Army Headquarters (AHQ), Dhaka Cantonment', nameBn: 'সেনা সদর দপ্তর', service: 'Army', level: 'Service Headquarters', summary: 'Central headquarters of the Bangladesh Army under the Chief of Army Staff, organised into principal staff branches above the divisional area commands and ARTDOC.', summaryBn: 'সেনাবাহিনী প্রধানের অধীনে সেনাবাহিনীর কেন্দ্রীয় সদর দপ্তর।', ...FORM }),
  n({ id: 'ahq-gs', name: 'General Staff Branch (GS) — Chief of General Staff', service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Operations, military intelligence, training and the arm/service directorates (infantry, artillery, armour, air defence, signals, aviation and more).', ...FORM }),
  n({ id: 'ahq-ag', name: "Adjutant General's Branch (AG)", service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Personnel administration and services, medical services, welfare, pay and pension, and military police matters.', ...FORM }),
  n({ id: 'ahq-qmg', name: "Quartermaster General's Branch (QMG)", service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Movement and quartering, supply and transport, and remount/veterinary matters.', ...FORM }),
  n({ id: 'ahq-mgo', name: "Master General of Ordnance's Branch (MGO)", service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Ordnance, electrical and mechanical engineering, and inspection/technical development.', ...FORM }),
  n({ id: 'ahq-einc', name: "Engineer-in-Chief's Branch (E-in-C)", service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Military engineering policy, works and construction oversight.', ...FORM }),
  n({ id: 'ahq-ms', name: "Military Secretary's Branch (MS)", service: 'Army', level: 'AHQ Branch', parentId: 'ahq', summary: 'Officer career, posting and promotion secretariat work for Army Headquarters (exact public charter not published).', ...FORM }),
  n({ id: 'ahq-jag', name: "Judge Advocate General's Department (JAG)", service: 'Army', level: 'AHQ Department', parentId: 'ahq', summary: 'Military legal advice and the court-martial judicial system for Army personnel.', ...ARMY }),
  n({ id: 'artdoc', name: 'Army Training and Doctrine Command (ARTDOC)', nameBn: 'আর্মি ট্রেনিং অ্যান্ড ডকট্রিন কমান্ড', service: 'Army', level: 'Training Command', parentId: 'ahq', summary: 'Nodal formation for institutional training and doctrine: its headquarters, a battle group and the Army’s training institutions (BMA, SI&T, BIPSOT, corps centres and schools).', summaryBn: 'সেনাবাহিনীর প্রাতিষ্ঠানিক প্রশিক্ষণ ও ডকট্রিনের মূল কমান্ড।', source: 'Wikipedia — ARTDOC (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/ARTDOC' }),
  n({ id: 'logistics-area', name: 'Logistics Area, Dhaka Cantonment', service: 'Army', level: 'Area Command', parentId: 'ahq', summary: 'Logistics area headquarters at Dhaka Cantonment supporting the capital garrison and Army logistics.', ...FORM }),
  ...([
    ['7th Infantry Division — Barishal Area', '৭ম পদাতিক ডিভিশন'],
    ['9th Infantry Division — Savar Area', '৯ম পদাতিক ডিভিশন'],
    ['10th Infantry Division — Cox’s Bazar Area (Ramu)', '১০ম পদাতিক ডিভিশন'],
    ['11th Infantry Division — Bogura Area', '১১তম পদাতিক ডিভিশন'],
    ['17th Infantry Division — Sylhet Area (Jalalabad)', '১৭তম পদাতিক ডিভিশন'],
    ['19th Infantry Division — Ghatail Area', '১৯তম পদাতিক ডিভিশন'],
    ['24th Infantry Division — Chattogram Area', '২৪তম পদাতিক ডিভিশন'],
    ['33rd Infantry Division — Cumilla Area', '৩৩তম পদাতিক ডিভিশন'],
    ['55th Infantry Division — Jashore Area', '৫৫তম পদাতিক ডিভিশন'],
    ['66th Infantry Division — Rangpur Area', '৬৬তম পদাতিক ডিভিশন'],
  ] as const).map(([name, nameBn], i) => n({
    id: `army-div-${i + 1}`, name, nameBn, service: 'Army', level: 'Infantry Division / Area Command', parentId: 'ahq',
    summary: 'One of ten divisional area commands. The General Officer Commanding (Major General) is also the Area Commander; brigades and battalions serve under the division. Public area shown only — no unit locations.',
    summaryBn: 'দশটি ডিভিশনাল এরিয়া কমান্ডের একটি; GOC একই সঙ্গে এরিয়া কমান্ডার।', ...FORM,
  })),
  n({ id: 'para-commando', name: 'Para Commando Brigade', nameBn: 'প্যারা কমান্ডো ব্রিগেড', service: 'Army', level: 'Independent Brigade', parentId: 'ahq', summary: 'The Army’s special-operations brigade, publicly listed at Jalalabad Cantonment, Sylhet. Battalion count differs between sources, so no number is stated.', summaryBn: 'সেনাবাহিনীর বিশেষ অভিযান ব্রিগেড।', source: 'Wikipedia — Para Commando Brigade (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Para_Commando_Brigade_(Bangladesh)' }),
  n({ id: 'army-aviation', name: 'Army Aviation Group', nameBn: 'আর্মি এভিয়েশন গ্রুপ', service: 'Army', level: 'Independent Formation', parentId: 'ahq', summary: 'Conducts Army air operations — transport, liaison, observation and casualty evacuation — publicly listed at Tejgaon, Dhaka.', summaryBn: 'সেনাবাহিনীর আকাশ অভিযান পরিচালনা করে।', source: 'Wikipedia — Bangladesh Army Aviation Group (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Army_Aviation_Group' }),
  n({ id: 'army-corps', name: 'Arms & services (corps)', nameBn: 'কোর ও শাখা', service: 'Army', level: 'Corps & Branches', parentId: 'ahq', summary: 'Combat arms: East Bengal Regiment and Bangladesh Infantry Regiment, Armoured Corps, Regiment of Artillery. Combat support: Engineers, Signals, Air Defence. Service support: EME, Ordnance, ASC, Army Medical Corps, Military Police, Education Corps, JAG — each with its own centre/school under ARTDOC and career path in Posts & Roles.', summaryBn: 'যুদ্ধাস্ত্র, যুদ্ধ-সহায়ক ও সেবা-সহায়ক কোর — প্রতিটির নিজস্ব প্রশিক্ষণ কেন্দ্র ও ক্যারিয়ার পথ আছে।', ...WARMY }),

  // ---- Navy ----
  n({ id: 'nhq', name: 'Naval Headquarters (NHQ), Banani, Dhaka', nameBn: 'নৌ সদর দপ্তর', service: 'Navy', level: 'Service Headquarters', summary: 'Central headquarters directing the Navy’s operations and administration under the Chief of Naval Staff, through four Assistant Chief of Naval Staff branches.', summaryBn: 'নৌবাহিনী প্রধানের অধীনে নৌবাহিনীর কেন্দ্রীয় সদর দপ্তর।', ...NAVY }),
  n({ id: 'nhq-acns', name: 'ACNS Branches — Operations · Personnel · Materiel · Logistics', service: 'Navy', level: 'NHQ Branches', parentId: 'nhq', summary: 'Four principal staff branches under Assistant Chiefs of Naval Staff: operations, personnel, materiel readiness and logistics support.', ...NAVY }),
  ...([
    ['comchit', 'Commander Chattogram Naval Area (COMCHIT)', 'Area Command', 'Administers, trains and logistically supports ships and establishments in the Chattogram naval area.'],
    ['comkhul', 'Commander Khulna Naval Area (COMKHUL)', 'Area Command', 'Administers, trains, operates and logistically supports the Khulna naval area.'],
    ['comdhaka', 'Commander Dhaka Naval Area (COMDHAKA)', 'Area Command', 'Administers, trains and logistically supports the Dhaka naval area.'],
    ['comban', 'Commander BN Fleet (COMBAN)', 'Fleet Command', 'Flotilla commander in the Chattogram area, responsible for sea operations and operational sea training.'],
    ['comflot-west', 'Commander Flotilla West (COMFLOT WEST)', 'Flotilla Command', 'Flotilla commander in the Khulna area for sea operations and operational sea training.'],
    ['comnav', 'Commodore Naval Aviation (COMNAV)', 'Functional Command', 'Responsible for the Naval Aviation Wing — helicopters and maritime patrol aircraft.'],
    ['comsub', 'Commander Submarine (COMSUB)', 'Functional Command', 'Responsible for submarine administration, training, operations and logistic support.'],
    ['comswads', 'Commodore SWADS (COMSWADS)', 'Functional Command', 'Responsible for special warfare, diving and salvage operations.'],
    ['csd', 'Commodore Superintendent Dockyard (CSD)', 'Dockyard Authority', 'Responsible for repair and maintenance of Navy ships and craft.'],
    ['natdoc', 'Naval Training and Doctrine Command (NATDOC)', 'Training Command', 'Oversees naval training and doctrine. Secondary sources differ on its location, so only name and purpose are shown.'],
  ] as const).map(([id, name, level, summary]) => n({ id, name, service: 'Navy', level, parentId: 'nhq', summary, ...NAVY })),
  n({ id: 'navy-bases', name: 'Main bases & establishments', nameBn: 'প্রধান নৌ ঘাঁটি', service: 'Navy', level: 'Bases', parentId: 'nhq', summary: 'Publicly listed establishments include BNS Issa Khan and BNS Patenga (Chattogram), BNS Shaheed Moazzam (Kaptai), BNS Titumir and BNS Mongla (Khulna area), BNS Haji Mohshin and BNS Dhaka (Dhaka), BNS Pekua submarine base (Cox’s Bazar, renamed 2025) and BNS Sher-e-Bangla (Patuakhali). Not an exhaustive list; no operational detail.', summaryBn: 'চট্টগ্রাম, খুলনা, ঢাকা, পেকুয়া ও পটুয়াখালীসহ প্রধান নৌ ঘাঁটি ও প্রতিষ্ঠান।', ...WNAVY }),
  n({ id: 'navy-branches', name: 'Officer branches & sailor rates', nameBn: 'অফিসার শাখা ও নাবিক ট্রেড', service: 'Navy', level: 'Branches', parentId: 'nhq', summary: 'Officers serve in Executive, Engineering, Electrical, Supply, Education and Medical branches. Sailors specialise in rate groups such as Seaman, Communication, Engineering, Electrical, Supply/Store, Regulating and Medical after boot camp.', summaryBn: 'অফিসারদের ছয়টি শাখা; নাবিকদের বিভিন্ন ট্রেড গ্রুপ।', source: 'Bangladesh Navy — Branch System of Officers (official)', sourceUrl: 'https://navy.mil.bd/About/branches.html' }),

  // ---- Air Force ----
  n({ id: 'air-hq', name: 'Air Headquarters, Dhaka Cantonment', nameBn: 'বিমান বাহিনী সদর দপ্তর', service: 'Air Force', level: 'Service Headquarters', summary: 'Central headquarters overseeing operational, training and support units under the Chief of Air Staff, through principal staff branches.', summaryBn: 'বিমান বাহিনী প্রধানের অধীনে কেন্দ্রীয় সদর দপ্তর।', ...WBAF }),
  n({ id: 'air-hq-branches', name: 'ACAS Branches — Operations & Training · Administration · Maintenance · Plans', service: 'Air Force', level: 'HQ Branches', parentId: 'air-hq', summary: 'Four principal staff branches under Assistant Chiefs of Air Staff. Exact current branch titles vary slightly between sources.', ...WBAF }),
  n({ id: 'baf-functions', name: 'Air defence, logistics & training functions', nameBn: 'আকাশ প্রতিরক্ষা, লজিস্টিকস ও প্রশিক্ষণ', service: 'Air Force', level: 'Functions (not confirmed formal commands)', parentId: 'air-hq', summary: 'Air defence (SAM and radar units), air logistics (transport and maintenance) and air training (academy and technical schools) are documented functions. Some lists name them as commands; without an official BAF organogram this site shows them as functions, not confirmed formal commands.', summaryBn: 'আকাশ প্রতিরক্ষা, লজিস্টিকস ও প্রশিক্ষণ নথিভুক্ত কাজ; অফিসিয়াল কাঠামো ছাড়া এগুলোকে নিশ্চিত কমান্ড বলা হয়নি।', ...WBAF }),
  ...([
    ['BAF Base Bir Uttam A. K. Khandker, Kurmitola, Dhaka', 'ঢাকার কুর্মিটোলা ঘাঁটি; ২০২৫ সালে প্রথম বিমান বাহিনী প্রধানের নামে নামকরণ।'],
    ['BAF Base Khademul Bashar, Tejgaon, Dhaka', 'ঢাকার তেজগাঁও ঘাঁটি।'],
    ['BAF Base Zahurul Haque, Chattogram', 'চট্টগ্রাম ঘাঁটি; বিমানসেনা প্রশিক্ষণ প্রতিষ্ঠান এই এলাকায়।'],
    ['BAF Base Birshreshtho Matiur Rahman, Jashore', 'যশোর ঘাঁটি; বিমান বাহিনী একাডেমি এই এলাকায়।'],
    ['BAF Base Cox’s Bazar', 'কক্সবাজার উপকূলীয় ঘাঁটি।'],
    ['BAF Base Bir Uttam Sultan Mahmud, Tangail (Paharkanchanpur)', 'টাঙ্গাইলের পাহাড়কাঞ্চনপুর ঘাঁটি।'],
    ['BAF Base Shamshernagar, Moulvibazar', 'শমশেরনগর ঘাঁটি; রিক্রুট প্রশিক্ষণ স্কুল এখানে।'],
    ['BAF Station Bogura', 'বগুড়া স্টেশন; ফ্লাইং ইনস্ট্রাক্টর স্কুল এখানে তালিকাভুক্ত।'],
    ['BAF Station Barishal', 'বরিশাল স্টেশন।'],
  ] as const).map(([name, summaryBn], i) => n({
    id: `baf-base-${i + 1}`, name, service: 'Air Force', level: name.includes('Station') ? 'Station' : 'Base', parentId: 'air-hq',
    summary: 'Publicly listed BAF base/station under Air Headquarters. Squadron locations are not mapped on this site.', summaryBn, ...WBAF,
  })),
  n({ id: 'baf-squadrons', name: 'Squadron categories', nameBn: 'স্কোয়াড্রনের ধরন', service: 'Air Force', level: 'Squadrons', parentId: 'air-hq', summary: 'Flying squadrons by role — fighter/interceptor, transport/airlift, helicopter, training and UAV/reconnaissance — plus engineering and field/support units. Exact squadron count changes and is not stated without a dated official source.', summaryBn: 'ভূমিকা অনুযায়ী উড়ন্ত স্কোয়াড্রন ও সহায়ক ইউনিট।', ...WBAF }),
  n({ id: 'baf-branches', name: 'Officer branches & airmen trades', nameBn: 'অফিসার শাখা ও বিমানসেনা ট্রেড', service: 'Air Force', level: 'Branches', parentId: 'air-hq', summary: 'Officers: GD(P) pilots, GD(N) navigators, Engineering, ADWC, ATC, Logistics, Meteorology, Administration, Finance, Education, Legal and Medical (seconded). Airmen serve in about 23 trade groups from aircraft engineering and radar operating to provost, catering and music.', summaryBn: 'পাইলট, নেভিগেটর, প্রকৌশলসহ অফিসার শাখা ও প্রায় ২৩টি বিমানসেনা ট্রেড গ্রুপ।', ...WBAF }),
];

export interface TrainingInstitution {
  id: string;
  name: string;
  nameBn?: string;
  service: OrgService;
  type: 'Academy' | 'Staff & Strategy' | 'Specialist' | 'Technical' | 'Medical' | 'Peacekeeping' | 'Leadership' | 'University';
  who: string;
  purpose: string;
  url: string;
  source: string;
  lastVerified: string;
}

type T = Omit<TrainingInstitution, 'lastVerified'>;
const tr = (x: T): TrainingInstitution => ({ ...x, lastVerified: V });
const BUP = 'https://bup.edu.bd/all-affiliate-institutes';
const AFDTR = 'https://www.afd.gov.bd/training/training-institutions';

export const TRAINING_INSTITUTIONS: TrainingInstitution[] = [
  tr({ id: 'bma', name: 'Bangladesh Military Academy (BMA), Bhatiary', nameBn: 'বাংলাদেশ মিলিটারি একাডেমি', service: 'Army', type: 'Academy', who: 'Army officer cadets', purpose: 'Initial officer-cadet training and commissioning, plus joint/orientation courses for Navy, Air Force, BCS and BNCC.', url: 'https://en.wikipedia.org/wiki/Bangladesh_Military_Academy', source: 'Wikipedia (CC BY-SA); BUP affiliates' }),
  tr({ id: 'bna', name: 'Bangladesh Naval Academy (BNA), Patenga', nameBn: 'বাংলাদেশ নৌবাহিনী একাডেমি', service: 'Navy', type: 'Academy', who: 'Naval officer cadets', purpose: 'Basic training of naval officers; also conducts the Junior Staff Course.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'bafa', name: 'Bangladesh Air Force Academy (BAFA), Jashore', nameBn: 'বাংলাদেশ বিমান বাহিনী একাডেমি', service: 'Air Force', type: 'Academy', who: 'Air Force officer cadets', purpose: 'Initial training and education of officer cadets, including basic flying training for GD(P) cadets.', url: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force_Academy', source: 'Wikipedia (CC BY-SA); BUP affiliates' }),
  tr({ id: 'dscsc', name: 'Defence Services Command & Staff College (DSCSC), Mirpur', service: 'Joint', type: 'Staff & Strategy', who: 'Mid-career tri-service officers (psc)', purpose: 'Professional military education for selected mid-career Army, Navy and Air Force officers (and foreign officers) for command and staff appointments; established 30 Dec 1977.', url: 'https://www.afd.gov.bd/index.php/training/training-institutions/dscsc', source: 'AFD (official)' }),
  tr({ id: 'ndc', name: 'National Defence College (NDC), Mirpur', nameBn: 'জাতীয় প্রতিরক্ষা কলেজ', service: 'Joint', type: 'Staff & Strategy', who: 'Senior officers & civil officials', purpose: 'Premier institute for defence, security, strategic and development studies; runs National Defence, Armed Forces War and Capstone courses since 1999.', url: 'https://www.afd.gov.bd/index.php/training/training-institutions/ndc', source: 'AFD (official)' }),
  tr({ id: 'bipsot', name: 'BIPSOT, Rajendrapur', nameBn: 'বিপসট', service: 'Joint', type: 'Peacekeeping', who: 'UN peacekeepers (military, police, civilian)', purpose: 'Specialised peace-operations training to international standards before UN deployment; raised 1999, renamed BIPSOT in 2002.', url: 'https://www.afd.gov.bd/index.php/training/training-institutions/bipsot', source: 'AFD / BIPSOT (official)' }),
  tr({ id: 'mist', name: 'Military Institute of Science and Technology (MIST)', service: 'Joint', type: 'University', who: 'Engineering & technology students', purpose: 'Engineering and technology degree education for military personnel and civilian students at Mirpur Cantonment.', url: BUP, source: 'BUP affiliates (official)' }),
  tr({ id: 'bup', name: 'Bangladesh University of Professionals (BUP)', service: 'Joint', type: 'University', who: 'Military & civilian students', purpose: 'Armed Forces public university and degree-awarding umbrella for affiliated military institutes.', url: 'https://afd.gov.bd/training/training-institutions/bup', source: 'AFD (official)' }),
  tr({ id: 'afmc', name: 'Armed Forces Medical College (AFMC)', service: 'Joint', type: 'Medical', who: 'Medical cadets', purpose: 'MBBS training of medical cadets to produce doctors for the Armed Forces and the nation.', url: BUP, source: 'BUP affiliates (official)' }),
  tr({ id: 'afmi', name: 'Armed Forces Medical Institute (AFMI)', service: 'Joint', type: 'Medical', who: 'Medical, dental, nursing officers & paramedics', purpose: 'Professional training for Army Medical Corps, Dental Corps, Nursing Services officers and paramedics.', url: BUP, source: 'BUP affiliates (official)' }),
  tr({ id: 'sit', name: 'School of Infantry and Tactics (SI&T), Sylhet', service: 'Army', type: 'Specialist', who: 'Army officers & soldiers', purpose: 'Weapons, tactics and special-warfare training under ARTDOC.', url: 'https://www.army.mil.bd/Army-Training-Institute', source: 'Bangladesh Army (official)' }),
  tr({ id: 'smi', name: 'School of Military Intelligence (SMI), Cumilla', service: 'Army', type: 'Specialist', who: 'Intelligence officers', purpose: 'The Army’s intelligence training institute, also training other security organisations and friendly-country officers.', url: 'https://bup.edu.bd/affiliate-institute/5', source: 'BUP (official)' }),
  tr({ id: 'ncoa', name: 'Non-Commissioned Officers Academy (NCOA), Bogura area', service: 'Army', type: 'Leadership', who: 'Army NCOs', purpose: 'Leadership and professional development training for non-commissioned officers.', url: 'https://en.wikipedia.org/wiki/ARTDOC', source: 'Wikipedia — ARTDOC (CC BY-SA)' }),
  ...([
    ['East Bengal Regimental Centre', 'EBR recruit training, records and regimental home.'],
    ['Bangladesh Infantry Regimental Centre', 'BIR recruit training, records and regimental home.'],
    ['Armoured Corps Centre & School', 'Armour training for officers and soldiers.'],
    ['Artillery Centre and School', 'Artillery training.'],
    ['Engineer Centre and School of Military Engineering', 'Military engineering training.'],
    ['Signal Training Centre and School', 'Signals and communications training.'],
    ['Army Medical Corps Centre & School', 'Medical corps training.'],
    ['Electrical and Mechanical Engineering Centre and School', 'EME technical training.'],
    ['Ordnance Centre & School', 'Ordnance training.'],
    ['Army Service Corps Centre & School', 'Supply and transport training.'],
    ['Corps of Military Police Centre & School', 'Military police training.'],
    ['Army School of Education and Administration', 'Education and administration training.'],
    ['Army School of Physical Training and Sports', 'Physical training and sports instruction.'],
    ['Army School of Music', 'Military music training.'],
    ['Army Hill & Jungle Warfare School', 'Hill and jungle warfare training (location not published here).'],
  ] as const).map(([name, purpose], i) => tr({
    id: `army-school-${i + 1}`, name, service: 'Army', type: 'Specialist',
    who: 'Army officers & soldiers (ARTDOC)', purpose,
    url: 'https://en.wikipedia.org/wiki/ARTDOC', source: 'Wikipedia — ARTDOC installations (CC BY-SA)',
  })),
  tr({ id: 'bns-issa-khan', name: 'BNS Issa Khan, Chattogram', service: 'Navy', type: 'Specialist', who: 'Executive Branch sailors & officers', purpose: 'Executive Branch schools, Music School and fire-fighting/damage-control simulator training.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'bns-moazzam', name: 'BNS Shaheed Moazzam, Kaptai', service: 'Navy', type: 'Technical', who: 'Technical officers & sailors', purpose: 'All Navy technical schools: Engineering/Electrical specialisation, technical diploma courses and Seaman basic training.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'bns-titumir', name: 'BNS Titumir, Khulna', service: 'Navy', type: 'Leadership', who: 'New-entry sailors', purpose: 'Boot-camp training for new-entry sailors and Regulating Branch training.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'smwt', name: 'School of Maritime Warfare & Tactics, Chattogram', service: 'Navy', type: 'Specialist', who: 'Naval officers & sailors', purpose: 'Simulator-based maritime warfare and tactics training.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'sswds', name: 'School of Special Warfare Diving and Salvage, Patia', service: 'Navy', type: 'Specialist', who: 'SWADS personnel', purpose: 'Specialist commando, diving and explosive-ordnance-disposal training (name and purpose only).', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'solam', name: 'School of Logistics and Management (SOLAM), Khulna', service: 'Navy', type: 'Specialist', who: 'Supply Branch officers & sailors', purpose: 'Supply Branch officer and sailor training.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'jco-institute', name: 'Junior Commissioned Officers’ Training Institute, Chattogram', service: 'Navy', type: 'Leadership', who: 'Naval JCOs', purpose: 'Leadership training for Junior Commissioned Officers.', url: 'https://navy.mil.bd/training/location.html', source: 'Bangladesh Navy (official)' }),
  tr({ id: 'fis', name: 'Flying Instructors’ School (FIS), Bogura', service: 'Air Force', type: 'Specialist', who: 'Qualified pilots', purpose: 'Trains qualified flying instructors for the Air Force.', url: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force', source: 'Wikipedia — BAF (CC BY-SA)' }),
  tr({ id: 'ati', name: 'Airmen Training Institute (ATI), Chattogram', nameBn: 'বিমানসেনা প্রশিক্ষণ প্রতিষ্ঠান', service: 'Air Force', type: 'Technical', who: 'Airmen', purpose: 'Basic and advanced trade training for airmen, especially aviation maintenance and technical trades.', url: 'https://ati.baf.mil.bd/missionVision', source: 'ATI, BAF (official)' }),
  tr({ id: 'rts', name: 'Recruits Training School (RTS), Shamshernagar', service: 'Air Force', type: 'Leadership', who: 'New airmen recruits', purpose: 'Initial recruit training for airmen before trade training.', url: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force', source: 'Wikipedia — BAF (CC BY-SA)' }),
  tr({ id: 'baf-technical-schools', name: 'BAF technical & air-defence schools', service: 'Air Force', type: 'Technical', who: 'Airmen & officers', purpose: 'Aircraft maintenance, electronics/communication, air engineering, air defence and supply/administration schooling. Their grouping under a single command is unconfirmed, so they are listed as schools, not a command.', url: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force', source: 'Wikipedia — BAF (CC BY-SA), grouping flagged' }),
];

/** Era/service/Bangla classification for the 20 pre-Phase-6 timeline events. */
export const HISTORY_META: Record<string, Partial<HistoryTimelineEvent>> = {
  'hist-operation-searchlight': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'অপারেশন সার্চলাইট — যুদ্ধের শুরু' },
  'hist-declaration-independence': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'স্বাধীনতার ঘোষণা' },
  'hist-teliapara': { year: 1971, era: 'Liberation War', service: 'Army', titleBn: 'তেলিয়াপাড়া সম্মেলন' },
  'hist-provisional-government': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'অস্থায়ী সরকার গঠন' },
  'hist-osmani-command': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'ওসমানীর নেতৃত্ব গ্রহণ' },
  'hist-mujibnagar': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'মুজিবনগর সরকারের শপথ' },
  'hist-sectors': { year: 1971, era: 'Liberation War', service: 'Army', titleBn: 'এগারোটি সেক্টর ও নিয়মিত ব্রিগেড' },
  'hist-operation-jackpot': { year: 1971, era: 'Liberation War', service: 'Navy', titleBn: 'অপারেশন জ্যাকপট — নৌ কমান্ডো অভিযান' },
  'hist-matiur-rahman': { year: 1971, era: 'Liberation War', service: 'Air Force', titleBn: 'ফ্লাইট লেফটেন্যান্ট মতিউর রহমান' },
  'hist-kilo-flight': { year: 1971, era: 'Liberation War', service: 'Air Force', titleBn: 'কিলো ফ্লাইট — বিমান বাহিনীর জন্ম' },
  'hist-three-services': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'তিন বাহিনী গঠন — সশস্ত্র বাহিনী দিবস' },
  'hist-india-joins': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'ভারতের যুদ্ধে যোগদান' },
  'hist-victory-day': { year: 1971, era: 'Liberation War', service: 'Joint', titleBn: 'বিজয় দিবস — ঢাকায় আত্মসমর্পণ' },
  'hist-bir-sreshtho': { year: 1973, era: 'People & Institutions', service: 'Joint', titleBn: 'বীরশ্রেষ্ঠ গেজেট প্রকাশ' },
  'hist-bma-founded': { year: 1974, era: 'Build-up', service: 'Army', titleBn: 'বাংলাদেশ মিলিটারি একাডেমি প্রতিষ্ঠা' },
  'hist-first-peacekeeping': { year: 1988, era: 'Peacekeeping & Service', service: 'Joint', titleBn: 'প্রথম জাতিসংঘ শান্তিরক্ষা মোতায়েন' },
  'hist-mig29-arrive': { year: 1999, era: 'Modernization', service: 'Air Force', titleBn: 'মিগ-২৯ আগমন' },
  'hist-unifil': { year: 2010, era: 'Peacekeeping & Service', service: 'Navy', titleBn: 'লেবাননে UNIFIL-এ নৌ জাহাজ' },
  'hist-female-peacekeepers': { year: 2015, era: 'Peacekeeping & Service', service: 'Joint', titleBn: 'প্রথম সম্পূর্ণ নারী শান্তিরক্ষী ইউনিট' },
  'hist-first-submarines': { year: 2017, era: 'Modernization', service: 'Navy', titleBn: 'বাংলাদেশের প্রথম সাবমেরিন' },
  'hist-pekua-submarine-base': { year: 2023, era: 'Modernization', service: 'Navy', titleBn: 'পেকুয়ায় সাবমেরিন ঘাঁটি উদ্বোধন' },
  'hist-baf-chief-2024': { year: 2024, era: 'People & Institutions', service: 'Air Force', titleBn: 'নতুন বিমান বাহিনী প্রধানের দায়িত্ব গ্রহণ' },
  'hist-army-chief-2024': { year: 2024, era: 'People & Institutions', service: 'Army', titleBn: 'নতুন সেনাবাহিনী প্রধানের দায়িত্ব গ্রহণ' },
  'hist-eurofighter-loi': { year: 2025, era: 'Modernization', service: 'Air Force', titleBn: 'ইউরোফাইটার টাইফুনের সমঝোতা পত্র' },
  'hist-navy-chief-2026': { year: 2026, era: 'People & Institutions', service: 'Navy', titleBn: 'নতুন নৌবাহিনী প্রধানের দায়িত্ব গ্রহণ' },
};

type H = HistoryTimelineEvent;
const h = (x: H): H => ({ lastVerified: V, ...x });

export const HISTORY_EXPANSION: HistoryTimelineEvent[] = [
  h({ id: 'hist-ebr-1948', date: '15 Feb 1948', year: 1948, era: 'Roots', service: 'Army', title: 'East Bengal Regiment raised', titleBn: 'ইস্ট বেঙ্গল রেজিমেন্ট গঠন', description: 'The first East Bengal Regiment battalion was raised at Kurmitola, Dhaka. By 1971 its eight battalions formed a core of the Liberation War forces — the Army’s oldest regimental root.', source: 'Bangladesh Army — History (official)', sourceUrl: 'https://www.army.mil.bd/History' }),
  h({ id: 'hist-corps-1972', date: '1972–73', year: 1972, era: 'Build-up', service: 'Army', title: 'Army corps and services established', titleBn: 'সেনাবাহিনীর কোর ও সার্ভিস গঠন', description: 'Engineers, Signals, Army Service, Ordnance, Military Police, Remount Veterinary & Farms and Medical corps were established in 1972–73, building the support structure the new Army lacked at independence.', source: 'Wikipedia — Bangladesh Army (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Army' }),
  h({ id: 'hist-bna-1976', date: '1976 · commissioned Patenga 2 Jun 1988', year: 1976, era: 'Build-up', service: 'Navy', title: 'Bangladesh Naval Academy established', titleBn: 'বাংলাদেশ নৌবাহিনী একাডেমি প্রতিষ্ঠা', description: 'The Naval Academy began temporarily at the Marine Academy, Juldia, Chattogram in 1976 and was officially commissioned at its permanent Patenga site on 2 June 1988 — sources citing either year are dating different stages.', source: 'Bangladesh Navy — History (official); Banglapedia', sourceUrl: 'https://navy.mil.bd/About/history.html' }),
  h({ id: 'hist-army-aviation-1978', date: '1 Jan 1978', year: 1978, era: 'Build-up', service: 'Army', title: 'Army Aviation begins', titleBn: 'আর্মি এভিয়েশনের যাত্রা শুরু', description: 'Raised as Army Aviation Flight with no aircraft of its own; its first aircraft were two Bell 205 helicopters gifted by Iran in 1978. It grew into today’s Army Aviation Group.', source: 'The Business Standard', sourceUrl: 'https://www.tbsnews.net/economy/corporates/aviation-basic-course-thirteen-concludes-army-aviation-group-1016286' }),
  h({ id: 'hist-bafa-1982', date: 'Apr 1982 · training from Nov 1974', year: 1982, era: 'Build-up', service: 'Air Force', title: 'Bangladesh Air Force Academy formed', titleBn: 'বাংলাদেশ বিমান বাহিনী একাডেমি গঠন', description: 'Cadet training started at Kurmitola in November 1974, moved to Jashore in 1977, and was upgraded to a full-fledged academy, BAFA, in April 1982.', source: 'Bangladesh University of Professionals (official)', sourceUrl: 'https://bup.edu.bd/affiliate-institute/21' }),
  h({ id: 'hist-cyclone-1991', date: '29–30 Apr 1991', year: 1991, era: 'Peacekeeping & Service', service: 'Joint', title: '1991 cyclone relief — Operation Sea Angel', titleBn: '১৯৯১ ঘূর্ণিঝড়ে ত্রাণ অভিযান', description: 'After the cyclone devastated the Chattogram coast, the Armed Forces assisted the civil authority and Bangladeshi personnel guided a large multinational relief effort. Death tolls vary by source, so no precise figure is stated.', source: 'The Daily Star', sourceUrl: 'https://www.thedailystar.net/opinion/perspective/news/model-disaster-management-1736545' }),
  h({ id: 'hist-cht-accord-1997', date: '2 Dec 1997', year: 1997, era: 'Build-up', service: 'Joint', title: 'Chittagong Hill Tracts Peace Accord', titleBn: 'পার্বত্য চট্টগ্রাম শান্তি চুক্তি', description: 'The government and PCJSS signed an accord recognising the Hill Tracts’ special status, providing for a Regional Council and gradual withdrawal of temporary camps with permanent cantonments remaining. Implementation remains contested and is not judged here.', source: 'Banglapedia', sourceUrl: 'https://en.banglapedia.org/index.php/Chittagong_Hill_Tracts_Peace_Accord,_1997' }),
  h({ id: 'hist-flood-1998', date: 'Jul–Sep 1998', year: 1998, era: 'Peacekeeping & Service', service: 'Joint', title: '1998 flood relief', titleBn: '১৯৯৮ বন্যায় ত্রাণ ও উদ্ধার', description: 'In floods that inundated about three-quarters of the country, the Armed Forces Division joined relief coordination, Army logistics were mobilised, and relief goods were handled at Chattogram port.', source: 'ReliefWeb / OCHA Situation Report No. 9', sourceUrl: 'https://reliefweb.int/report/bangladesh/bangladesh-floods-ocha-situation-report-no-9' }),
  h({ id: 'hist-bipsot-1999', date: '24 Jun 1999 · renamed BIPSOT 2002', year: 1999, era: 'Peacekeeping & Service', service: 'Joint', title: 'Peacekeeping training institute founded', titleBn: 'শান্তিরক্ষা প্রশিক্ষণ ইনস্টিটিউট প্রতিষ্ঠা', description: 'The Peacekeeping Operation Training Centre was raised at Rajendrapur Cantonment to train personnel before UN deployment; remodelled and renamed BIPSOT in 2002.', source: 'BIPSOT (official)', sourceUrl: 'https://bipsot.net/index.php?option=com_content&view=article&id=46&Itemid=177' }),
  h({ id: 'hist-women-cadets-2000', date: 'Jan 2000', year: 2000, era: 'People & Institutions', service: 'Joint', title: 'First women officer cadets in all three services', titleBn: 'তিন বাহিনীতে প্রথম নারী অফিসার ক্যাডেট', description: 'Women joined the Naval Academy, the Army inducted women in BMA’s 47th Long Course, and the Air Force began inducting women officers — all in 2000. Sources differ on which service was first, so it is shown as a joint milestone.', source: 'Banglapedia; Prothom Alo', sourceUrl: 'https://en.banglapedia.org/index.php/Bangladesh_Naval_Academy' }),
  h({ id: 'hist-frigate-2001', date: '20 Jun 2001', year: 2001, era: 'Modernization', service: 'Navy', title: 'Guided-missile frigate commissioned', titleBn: 'গাইডেড মিসাইল ফ্রিগেট কমিশন', description: 'A Korean-built modified Ulsan-class guided-missile frigate was commissioned — then the Navy’s most modern frigate. The ship has been renamed since; see Equipment for its current name.', source: 'The Daily Star archive', sourceUrl: 'https://archive.thedailystar.net/2007/07/13/d7071301086.htm' }),
  h({ id: 'hist-sidr-2007', date: '15 Nov 2007', year: 2007, era: 'Peacekeeping & Service', service: 'Joint', title: 'Cyclone Sidr relief', titleBn: 'ঘূর্ণিঝড় সিডরে ত্রাণ অভিযান', description: 'Cyclone Sidr made landfall on 15 November 2007; Bangladeshi forces led the domestic response, with international aid delivered under Bangladeshi guidance.', source: 'GlobalSecurity — Operation Sea Angel II', sourceUrl: 'https://www.globalsecurity.org/military/ops/sea_angel-ii.htm' }),
  h({ id: 'hist-forces-goal-2030', date: '2009 · revised 2017', year: 2009, era: 'Modernization', service: 'Joint', title: 'Forces Goal 2030 adopted', titleBn: 'ফোর্সেস গোল ২০৩০ গ্রহণ', description: 'A long-term modernisation programme for all three services — restructuring, expansion, indigenous defence industry and new equipment — commenced in 2009 and revised in 2017. Planned items are never listed as in service on this site.', source: 'New Age; The Cove (Australian Army)', sourceUrl: 'https://cove.army.gov.au/article/kyr-bangladesh-military' }),
  h({ id: 'hist-naval-aviation-2011', date: '14 Jul 2011', year: 2011, era: 'Modernization', service: 'Navy', title: 'Naval Aviation wing opens', titleBn: 'নৌ বিমান শাখার উদ্বোধন', description: 'The Navy opened its aviation wing with two AW109 helicopters, becoming a two-dimensional force; Dornier 228NG patrol aircraft followed in 2013 and submarines in 2017 completed three dimensions.', source: 'Wikipedia — Bangladesh Naval Aviation (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Naval_Aviation' }),
  h({ id: 'hist-100k-peacekeepers', date: 'By Jan 2013', year: 2013, era: 'Peacekeeping & Service', service: 'Joint', title: '100,000+ peacekeepers served', titleBn: 'এক লাখের বেশি শান্তিরক্ষীর অংশগ্রহণ', description: 'By early 2013 more than 100,000 Bangladeshi troops had served in UN missions since 1988. Contribution rankings change year to year, so figures here are always dated.', source: 'Financial Express; UN Bangladesh', sourceUrl: 'https://bangladesh.un.org/en/234140-speech-ms-gwyn-lewis-un-resident-coordinator-bangladesh' }),
  h({ id: 'hist-female-combat-pilots', date: '16 Dec 2014', year: 2014, era: 'People & Institutions', service: 'Air Force', title: 'First female combat pilots (Air Force)', titleBn: 'বিমান বাহিনীর প্রথম নারী যুদ্ধবিমান চালক', description: 'Flight Lieutenant Nayma Haque and Flying Officer Tamanna-E-Lutfi completed solo flights in Bell 206 helicopters at Jashore, becoming the country’s first female combat pilots.', source: 'The Daily Star', sourceUrl: 'https://www.thedailystar.net/country-gets-first-female-combat-pilots-55874' }),
  h({ id: 'hist-durjoy-2015', date: '2015', year: 2015, era: 'Modernization', service: 'Army', title: 'Type 59G Durjoy enters service', titleBn: 'টাইপ ৫৯জি দুর্জয় ট্যাংক সার্ভিসে', description: 'Type 59 tanks upgraded to Type 59G “Durjoy” standard at Bangladesh Machine Tools Factory entered service in 2015. Fleet counts conflict between sources, so no number is stated.', source: 'Wikipedia — Type 59G Durjoy (CC BY-SA), paraphrased', sourceUrl: 'https://en.wikipedia.org/wiki/Type_59G_Durjoy' }),
  h({ id: 'hist-female-army-pilots', date: 'Jun–Oct 2015', year: 2015, era: 'People & Institutions', service: 'Army', title: 'First female Army pilots', titleBn: 'সেনাবাহিনীর প্রথম নারী পাইলট', description: 'Captains Nazia Nusrat Hossain and Shahrina Bintea Anwar, the Army’s first women trainee pilots, completed first solo flights in June 2015.', source: 'Prothom Alo', sourceUrl: 'https://en.prothomalo.com/amp/story/bangladesh/Army-gets-first-female-pilots' }),
  h({ id: 'hist-c295-2017', date: '2017', year: 2017, era: 'Modernization', service: 'Army', title: 'First C-295W for Army Aviation', titleBn: 'আর্মি এভিয়েশনে প্রথম সি-২৯৫ডব্লিউ', description: 'A C-295W transport ordered from Spain was delivered in 2017 — Army Aviation’s first multi-engine fixed-wing aircraft (Army, not Air Force); a second followed in 2022.', source: 'Army Recognition (Airbus announcement)', sourceUrl: 'https://www.armyrecognition.com/archives/archives-aerospace-defense/aerospace-defense-2016/bangladesh-joins-airbus-c295w-medium-airlifter-operators-family' }),
  h({ id: 'hist-rat31-2019', date: '2019', year: 2019, era: 'Modernization', service: 'Air Force', title: 'RAT-31DL long-range radar received', titleBn: 'দূরপাল্লার রাডার র‌্যাট-৩১ডিএল', description: 'The Air Force received an Italian Selex RAT-31DL long-range air-defence radar in 2019, strengthening air surveillance.', source: 'Daily Observer', sourceUrl: 'https://www.observerbd.com/news/345250' }),
  h({ id: 'hist-museum-2022', date: '6 Jan 2022', year: 2022, era: 'People & Institutions', service: 'Joint', title: 'Military museum inaugurated at Bijoy Sarani', titleBn: 'বিজয় সরণিতে সামরিক জাদুঘর উদ্বোধন', description: 'The rebuilt tri-service museum at Bijoy Sarani, Dhaka — Army, Navy and Air Force galleries, Toshakhana, outdoor exhibits and waterbody — was inaugurated on 6 January 2022. The original museum dated to 1987 in Mirpur. See Museum & Archive for the visitor guide.', source: 'BSS; Bangladesh Military Museum (official)', sourceUrl: 'https://www.bangladeshmilitarymuseum.org/history' }),
  h({ id: 'hist-gm403-2025', date: '16 Apr 2025', year: 2025, era: 'Modernization', service: 'Air Force', title: 'GM 403M air-defence radar inaugurated', titleBn: 'জিএম ৪০৩এম আকাশ প্রতিরক্ষা রাডার উদ্বোধন', description: 'The Air Force inaugurated a GM 403M air-defence radar at Mirpur, Dhaka, incorporating it into operational assets; a second unit followed at Bogura in June 2025.', source: 'JagoNews24', sourceUrl: 'https://www.jagonews24.com/en/national/news/81953' }),
];
