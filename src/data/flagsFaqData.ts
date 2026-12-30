/**
 * Phase 8 — Flags & FAQ (15 Dec 2026).
 * Flag files verified per-file on Wikimedia Commons 2026-12-15, credits/licences re-verified 2026-12-18: author,
 * licence and file page are credited on every card. Descriptions and dates
 * paraphrased from Wikipedia "Flag of Bangladesh" / "List of Bangladeshi
 * flags" (CC BY-SA). No official symbolism is invented for service flags —
 * where no sourced symbolism exists, only the design is described.
 * Display uses Commons 500px thumbnails — a standard Wikimedia width
 * (the Armed Forces SVG original is ~394 KB); ItemImage must only
 * generate standard-width srcSet candidates or Wikimedia returns 400.
 * The file page link always points to the original.
 */

export interface FlagEntry {
  id: string;
  name: string;
  nameBn: string;
  service: 'National' | 'Joint' | 'Army' | 'Navy' | 'Air Force' | 'Civil' | 'Coast Guard';
  period: string;
  periodBn: string;
  description: string;
  descriptionBn: string;
  image: string;
  credit: string;
  licence: string;
  filePage: string;
  sourceUrl: string;
  lastVerified: string;
}

const thumb = (hash: string, file: string) =>
  `https://upload.wikimedia.org/wikipedia/commons/thumb/${hash}/${file}/500px-${file}.png`;
const filePage = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const LIST = 'https://en.wikipedia.org/wiki/List_of_Bangladeshi_flags';

export const FLAGS: FlagEntry[] = [
  {
    id: 'flag-national',
    name: 'National Flag of Bangladesh',
    nameBn: 'বাংলাদেশের জাতীয় পতাকা',
    service: 'National',
    period: 'Adopted 17 January 1972 · proportion 10:6',
    periodBn: 'গৃহীত ১৭ জানুয়ারি ১৯৭২ · অনুপাত ১০:৬',
    description:
      'Green field with a red disc offset toward the hoist, so it looks centred when flying. Designed in current form by Quamrul Hassan, who removed the gold map carried by the 1971 version. Widely accepted reading: green for the lush landscape, the red disc for the rising sun and the sacrifice of the Liberation War. Digital colours are approximations of the official dye specification.',
    descriptionBn:
      'সবুজ জমিনে দণ্ডের দিকে সরানো লাল বৃত্ত, যাতে উড়ন্ত অবস্থায় মাঝখানে মনে হয়। বর্তমান রূপের নকশা কামরুল হাসানের; ১৯৭১ সালের সংস্করণের সোনালি মানচিত্র তিনি সরিয়ে দেন। প্রচলিত ব্যাখ্যা: সবুজ মানে সবুজ প্রকৃতি, লাল বৃত্ত মানে উদীয়মান সূর্য ও মুক্তিযুদ্ধের আত্মত্যাগ।',
    image: thumb('f/f9', 'Flag_of_Bangladesh.svg'),
    credit: 'Flag of Bangladesh.svg via Wikimedia Commons',
    licence: 'Public domain (PD-Bangladesh / PD-shape)',
    filePage: filePage('Flag_of_Bangladesh.svg'),
    sourceUrl: 'https://en.wikipedia.org/wiki/Flag_of_Bangladesh',
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-armed-forces',
    name: 'Bangladesh Armed Forces Flag',
    nameBn: 'বাংলাদেশ সশস্ত্র বাহিনীর পতাকা',
    service: 'Joint',
    period: '1972–present',
    periodBn: '১৯৭২–বর্তমান',
    description:
      'Three-coloured flag with the joint-services emblem in the centre, representing the Army, Navy and Air Force together. No sourced official symbolism for the individual colours was found, so none is claimed here.',
    descriptionBn:
      'মাঝখানে যৌথ বাহিনীর প্রতীকসহ তিন রঙের পতাকা — সেনা, নৌ ও বিমান বাহিনী একসঙ্গে। রঙগুলোর অফিসিয়াল ব্যাখ্যা সূত্রে পাওয়া যায়নি, তাই এখানে দাবি করা হয়নি।',
    image: thumb('3/3a', 'Bangladesh_Armed_Forces_Flag.svg'),
    credit: 'Bangladesh Armed Forces / Xi Knight, via Wikimedia Commons',
    licence: 'CC BY 3.0',
    filePage: filePage('Bangladesh_Armed_Forces_Flag.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-army',
    name: 'Flag of the Bangladesh Army',
    nameBn: 'বাংলাদেশ সেনাবাহিনীর পতাকা',
    service: 'Army',
    period: '1972–present',
    periodBn: '১৯৭২–বর্তমান',
    description:
      'Army badge/monogram on a green field. Shown as a researched Commons illustration credited to its authors — not an official release.',
    descriptionBn:
      'সবুজ জমিনে সেনাবাহিনীর ব্যাজ/মনোগ্রাম। এটি গবেষণাভিত্তিক কমন্স চিত্র, কৃতিত্বসহ — অফিসিয়াল প্রকাশনা নয়।',
    image: thumb('c/cb', 'Flag_of_the_Bangladesh_Army.svg'),
    credit: 'Bangladesh Army / Armanaziz, via Wikimedia Commons',
    licence: 'CC BY-SA 2.5',
    filePage: filePage('Flag_of_the_Bangladesh_Army.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-naval-ensign',
    name: 'Naval Ensign of Bangladesh',
    nameBn: 'বাংলাদেশ নৌবাহিনীর এনসাইন',
    service: 'Navy',
    period: '1972–present',
    periodBn: '১৯৭২–বর্তমান',
    description:
      'White ensign with the national flag in the canton — the ensign flown by Bangladesh Navy warships. Not the red civil ensign.',
    descriptionBn:
      'সাদা এনসাইনের কোণে জাতীয় পতাকা — নৌবাহিনীর যুদ্ধজাহাজে ওড়ানো পতাকা। এটি লাল বেসামরিক এনসাইন নয়।',
    image: thumb('6/63', 'Naval_Ensign_of_Bangladesh.svg'),
    credit: 'Denelson83, via Wikimedia Commons',
    licence: 'Public domain (PD-self)',
    filePage: filePage('Naval_Ensign_of_Bangladesh.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-air-force-ensign',
    name: 'Air Force Ensign of Bangladesh',
    nameBn: 'বাংলাদেশ বিমান বাহিনীর এনসাইন',
    service: 'Air Force',
    period: '1972–present · proportion 1:2',
    periodBn: '১৯৭২–বর্তমান · অনুপাত ১:২',
    description:
      'Air-force-blue ensign with the national flag in the canton and the Air Force roundel in the fly.',
    descriptionBn:
      'বিমান বাহিনীর নীল এনসাইনের কোণে জাতীয় পতাকা ও উড়ন্ত অংশে বিমান বাহিনীর রাউন্ডেল।',
    image: thumb('b/b0', 'Air_Force_Ensign_of_Bangladesh.svg'),
    credit: 'Amit6, via Wikimedia Commons',
    licence: 'Public domain (PD-self)',
    filePage: filePage('Air_Force_Ensign_of_Bangladesh.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-civil-ensign',
    name: 'Civil Ensign of Bangladesh (merchant)',
    nameBn: 'বাংলাদেশের বেসামরিক এনসাইন (বাণিজ্যিক জাহাজ)',
    service: 'Civil',
    period: '1972–present · civil/merchant use, not military',
    periodBn: '১৯৭২–বর্তমান · বেসামরিক/বাণিজ্যিক ব্যবহার, সামরিক নয়',
    description:
      'Red ensign with the national flag in the canton, flown by Bangladeshi merchant vessels. Included only to prevent confusion with the white naval ensign — it is not a military flag.',
    descriptionBn:
      'লাল এনসাইনের কোণে জাতীয় পতাকা, বাংলাদেশি বাণিজ্যিক জাহাজে ওড়ানো হয়। সাদা নৌ এনসাইনের সঙ্গে গুলিয়ে না ফেলার জন্যই এখানে দেওয়া — এটি সামরিক পতাকা নয়।',
    image: thumb('2/25', 'Civil_Ensign_of_Bangladesh.svg'),
    credit: 'Denelson83, via Wikimedia Commons',
    licence: 'Public domain (PD-self)',
    filePage: filePage('Civil_Ensign_of_Bangladesh.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
  {
    id: 'flag-coast-guard-ensign',
    name: 'Ensign of the Bangladesh Coast Guard',
    nameBn: 'বাংলাদেশ কোস্ট গার্ডের এনসাইন',
    service: 'Coast Guard',
    period: '1995–present · Coast Guard, not Navy',
    periodBn: '১৯৯৫–বর্তমান · কোস্ট গার্ড, নৌবাহিনী নয়',
    description:
      'Light-blue ensign with the national flag in the canton, for the Bangladesh Coast Guard — a separate service under the Ministry of Home Affairs, not part of the Navy.',
    descriptionBn:
      'হালকা নীল এনসাইনের কোণে জাতীয় পতাকা — বাংলাদেশ কোস্ট গার্ডের জন্য, যা স্বরাষ্ট্র মন্ত্রণালয়ের অধীন পৃথক বাহিনী, নৌবাহিনীর অংশ নয়।',
    image: thumb('a/af', 'Ensign_of_the_Bangladesh_Coast_Guard.svg'),
    credit: 'Fry1989, via Wikimedia Commons',
    licence: 'Public domain (PD-self)',
    filePage: filePage('Ensign_of_the_Bangladesh_Coast_Guard.svg'),
    sourceUrl: LIST,
    lastVerified: '2026-12-18',
  },
];

export interface FaqEntry {
  id: string;
  q: string;
  qBn: string;
  a: string;
  aBn: string;
  view?: 'careers' | 'ranks' | 'uniforms' | 'equipment' | 'archive' | 'explore' | 'about';
  href?: string;
  hrefLabel?: string;
}

export const FAQS: FaqEntry[] = [
  {
    id: 'faq-official',
    q: 'Is this an official Bangladesh Armed Forces website?',
    qBn: 'এটি কি বাংলাদেশ সশস্ত্র বাহিনীর অফিসিয়াল ওয়েবসাইট?',
    a: 'No. Go BD Army is an independent educational showcase, not affiliated with ISPR, ISSB or any service. Always follow official circulars and verify facts on army.mil.bd, navy.mil.bd and baf.mil.bd.',
    aBn: 'না। Go BD Army একটি স্বাধীন শিক্ষামূলক শোকেস — ISPR, ISSB বা কোনো বাহিনীর সঙ্গে যুক্ত নয়। সবসময় অফিসিয়াল বিজ্ঞপ্তি অনুসরণ করুন এবং army.mil.bd, navy.mil.bd ও baf.mil.bd-তে যাচাই করুন।',
    view: 'about',
  },
  {
    id: 'faq-join-officer',
    q: 'How do I join as an officer?',
    qBn: 'অফিসার হিসেবে কীভাবে যোগ দেব?',
    a: 'Officer entry is through BMA Long Course (Army), Navy Officer Cadet and BAFA GD(P)/branches (Air Force). Careers shows each pathway with honest open/closed/check-portal status, official portal links and the date last verified. Exact age/education figures change per circular — the official circular decides.',
    aBn: 'অফিসার প্রবেশ BMA লং কোর্স (সেনা), নৌ অফিসার ক্যাডেট এবং BAFA (বিমান) দিয়ে। ক্যারিয়ার পৃষ্ঠায় প্রতিটি পথের খোলা/বন্ধ/পোর্টালে দেখুন অবস্থা, অফিসিয়াল লিংক ও যাচাইয়ের তারিখ আছে। বয়স/শিক্ষার সঠিক শর্ত বিজ্ঞপ্তি অনুযায়ী বদলায় — অফিসিয়াল বিজ্ঞপ্তিই চূড়ান্ত।',
    view: 'careers',
  },
  {
    id: 'faq-join-soldier',
    q: 'How do I join as a soldier, sailor or airman?',
    qBn: 'সৈনিক, নাবিক বা এয়ারম্যান হিসেবে কীভাবে যোগ দেব?',
    a: 'Sainik (Army), Sailor & MODC (Navy) and Airmen/MODC (Air Force) intakes open by circular, usually applied online through the official joining portals. Check Careers for current status and confirm on the official portal before applying or paying anything.',
    aBn: 'সৈনিক (সেনা), নাবিক ও MODC (নৌ) এবং এয়ারম্যান/MODC (বিমান) ভর্তি বিজ্ঞপ্তি অনুযায়ী খোলে, সাধারণত অফিসিয়াল পোর্টালে অনলাইনে আবেদন। বর্তমান অবস্থা ক্যারিয়ারে দেখুন এবং আবেদন বা টাকা দেওয়ার আগে অফিসিয়াল পোর্টালে নিশ্চিত হোন।',
    view: 'careers',
  },
  {
    id: 'faq-issb',
    q: 'What is ISSB and where can I prepare?',
    qBn: 'ISSB কী এবং কোথায় প্রস্তুতি নেব?',
    a: 'The Inter Services Selection Board tests officer candidates over four days: preliminary written, psychology (PPDT/TAT/WAT/SRT/SDT), GTO tasks, interview and medical. Go BD Army helps you know and understand the forces; sister site ISSB Bro helps you practise and prepare — eligibility, mocks, fitness and roadmap, free with no sign-up.',
    aBn: 'ইন্টার সার্ভিসেস সিলেকশন বোর্ড চার দিনে অফিসার প্রার্থীদের যাচাই করে: প্রিলিমিনারি লিখিত, মনোবিজ্ঞান (PPDT/TAT/WAT/SRT/SDT), GTO কাজ, সাক্ষাৎকার ও মেডিকেল। Go BD Army দিয়ে বাহিনীকে জানুন ও বুঝুন; বোন সাইট ISSB Bro-তে অনুশীলন ও প্রস্তুতি নিন — ফ্রি, সাইন-আপ লাগে না।',
    href: 'https://issbbro-three.vercel.app/',
    hrefLabel: 'ISSB Bro ↗',
  },
  {
    id: 'faq-ranks-insignia',
    q: 'Are the rank insignia authentic? Why are some unavailable?',
    qBn: 'পদচিহ্নগুলো কি আসল? কিছু কেন পাওয়া যায়নি?',
    a: '38 of 53 ranks show researched insignia illustrations from Wikimedia Commons, credited to their authors with licence and file-page links. 3 ranks genuinely wear no insignia. 12 are labelled unavailable — including all Air Force commissioned officers, because open sources only offer British RAF stand-ins, which must not be presented as Bangladesh Air Force insignia. Nothing is invented.',
    aBn: '৫৩টি পদের ৩৮টিতে উইকিমিডিয়া কমন্সের গবেষণাভিত্তিক পদচিহ্ন চিত্র আছে, লেখক ও লাইসেন্সের কৃতিত্বসহ। ৩টি পদে সত্যিই কোনো পদচিহ্ন নেই। ১২টি “পাওয়া যায়নি” লেখা — বিমান বাহিনীর সব কমিশন্ড অফিসারসহ, কারণ খোলা সূত্রে শুধু ব্রিটিশ RAF-এর বিকল্প ছবি আছে, যা বাংলাদেশ বিমান বাহিনীর বলে দেখানো যাবে না। কিছুই বানানো নয়।',
    view: 'ranks',
  },
  {
    id: 'faq-uniforms',
    q: 'Which uniform does each service wear?',
    qBn: 'কোন বাহিনী কোন ইউনিফর্ম পরে?',
    a: 'Uniforms is a student encyclopedia in learning order: service dress, combat/working, ceremonial, cadet, specialist, mess, PT and peacekeeping, with a cross-service comparison table. Every entry states purpose, occasion, headgear, footwear and components where publicly documented — otherwise it honestly says “not publicly documented”, and photo-context notes warn when a photo shows parade display rather than daily wear.',
    aBn: 'ইউনিফর্ম পৃষ্ঠা শিক্ষার্থীদের জন্য শেখার ক্রমে সাজানো: সার্ভিস ড্রেস, কমব্যাট/ওয়ার্কিং, আনুষ্ঠানিক, ক্যাডেট, বিশেষায়িত, মেস, PT ও শান্তিরক্ষা, সঙ্গে তিন বাহিনীর তুলনা টেবিল। প্রতিটিতে উদ্দেশ্য, উপলক্ষ, মাথার পোশাক, জুতা ও অংশসমূহ যেখানে নথিভুক্ত আছে — না থাকলে সৎভাবে “প্রকাশ্যে নথিভুক্ত নয়” লেখা, আর ছবি প্যারেড প্রদর্শনীর হলে সতর্ক নোট আছে।',
    view: 'uniforms',
  },
  {
    id: 'faq-equipment-status',
    q: 'Is every equipment item currently in service?',
    qBn: 'সব সরঞ্জামই কি বর্তমানে সার্ভিসে আছে?',
    a: 'Equipment carries a status filter: Current, Ordered — not yet delivered, Proposed-reported and Unconfirmed (Historical/Retired are defined but currently empty). The J-10CE agreement was signed on 24 December 2026, but the aircraft is not yet delivered or in BAF service. Manufacturer, country and introduced period are shown only where documented in the record — otherwise “Not documented in current record”.',
    aBn: 'সরঞ্জামে অবস্থা ফিল্টার আছে: বর্তমান, অর্ডার হয়েছে — এখনো আসেনি, প্রস্তাবিত-প্রতিবেদিত ও অনিশ্চিত (ঐতিহাসিক/অবসরপ্রাপ্ত সংজ্ঞা আছে, এখন খালি)। ২৪ ডিসেম্বর ২০২৬ জে-১০সিই চুক্তি স্বাক্ষরিত হয়েছে, কিন্তু বিমানটি এখনো সরবরাহ হয়নি বা বাংলাদেশ বিমান বাহিনীর সেবায় যোগ দেয়নি। প্রস্তুতকারক, দেশ ও চালুর সময় শুধু নথিভুক্ত থাকলেই দেখানো হয় — না থাকলে “বর্তমান রেকর্ডে নথিভুক্ত নয়”।',
    view: 'equipment',
  },
  {
    id: 'faq-photo-kinds',
    q: 'What do Bangladesh photo / Representative / Similar / Schematic mean?',
    qBn: 'বাংলাদেশের ছবি / প্রতিনিধি / সদৃশ / নকশা মানে কী?',
    a: 'Every image is classified: Bangladesh photo (actual Bangladesh subject), Representative (same type, other service/country — labelled “not a Bangladesh unit”), Similar variant (difference explained in English and Bangla), Schematic/Illustration (drawing, not a photograph, never official insignia), or Placeholder (no verified free-licence photo yet — never a wrong photo). Use All · With photo ছবিসহ · Without photo ছবি ছাড়া to separate them.',
    aBn: 'প্রতিটি ছবির ধরন লেখা আছে: বাংলাদেশের ছবি (আসল বাংলাদেশি বিষয়), প্রতিনিধি (একই ধরন, অন্য বাহিনী/দেশ — “বাংলাদেশি ইউনিট নয়” লেখা), সদৃশ সংস্করণ (পার্থক্য ইংরেজি ও বাংলায়), নকশা/চিত্রণ (আঁকা ছবি, ফটোগ্রাফ নয়, অফিসিয়াল পদচিহ্ন নয়), অথবা প্লেসহোল্ডার (যাচাই করা ফ্রি লাইসেন্সের ছবি এখনো নেই — ভুল ছবি কখনো নয়)। সব · ছবিসহ · ছবি ছাড়া ফিল্টারে আলাদা করুন।',
    view: 'equipment',
  },
  {
    id: 'faq-museum',
    q: 'How do I visit the Bangladesh Military Museum?',
    qBn: 'বাংলাদেশ সামরিক জাদুঘরে কীভাবে যাব?',
    a: 'Bijoy Sarani, Farmgate, Dhaka-1215. Closed Wednesday; other days roughly 10:30–18:00/19:00, Friday afternoon. Bangladeshi ticket 150 TK (verified 15 Dec 2026), free for freedom fighters, under-5s and persons with special needs. Photos allowed, no video in galleries. Hours and prices change — check bangladeshmilitarymuseum.org before visiting. Full guide in Museum & Archive.',
    aBn: 'বিজয় সরণি, ফার্মগেট, ঢাকা-১২১৫। বুধবার বন্ধ; অন্য দিন প্রায় ১০:৩০–১৮:০০/১৯:০০, শুক্রবার বিকেলে। বাংলাদেশি টিকিট ১৫০ টাকা (১৫ ডিসেম্বর ২০২৬ যাচাই), মুক্তিযোদ্ধা, ৫ বছরের নিচে শিশু ও বিশেষ চাহিদাসম্পন্নদের জন্য ফ্রি। ছবি তোলা যায়, গ্যালারিতে ভিডিও নয়। সময় ও দাম বদলাতে পারে — যাওয়ার আগে bangladeshmilitarymuseum.org দেখুন। বিস্তারিত গাইড জাদুঘর ও আর্কাইভে।',
    view: 'archive',
  },
  {
    id: 'faq-bangla-light',
    q: 'How do Bangla and Day/Dark mode work? Is everything in Bangla?',
    qBn: 'বাংলা ও Day/Dark মোড কীভাবে কাজ করে? সবকিছু কি বাংলায়?',
    a: 'Use the EN/বাংলা and Day/Dark toggles in the top bar; both choices are remembered on your device. Navigation, headings, filters, summaries and FAQ are in Bangla, and equipment/rank/uniform names carry Bangla names — but many long catalogue descriptions are still English, so the site does not claim full Bangla translation. Light mode is the same design in a white/day variant; dark remains the default.',
    aBn: 'উপরের বারে EN/বাংলা ও Day/Dark টগল ব্যবহার করুন; দুটি পছন্দই ডিভাইসে মনে থাকে। নেভিগেশন, শিরোনাম, ফিল্টার, সারসংক্ষেপ ও প্রশ্নোত্তর বাংলায়, সরঞ্জাম/পদ/ইউনিফর্মের বাংলা নামও আছে — তবে অনেক দীর্ঘ ক্যাটালগ বিবরণ এখনো ইংরেজিতে, তাই সাইট পুরোপুরি বাংলা অনুবাদের দাবি করে না। লাইট মোড একই ডিজাইনের সাদা/দিনের রূপ; ডার্কই ডিফল্ট।',
    view: 'explore',
  },
  {
    id: 'faq-legal-images',
    q: 'Where can I find proper images I can use legally?',
    qBn: 'বৈধভাবে ব্যবহারযোগ্য সঠিক ছবি কোথায় পাব?',
    a: 'Wikimedia Commons (check each file page: CC0/CC BY/CC BY-SA/Public Domain, credit author + licence + file link), DVIDS/U.S. government public domain, Bangladesh PID public domain, and GODL-India. Never Google Images, news, Facebook or seller photos. The full guide with credit format is in About.',
    aBn: 'উইকিমিডিয়া কমন্স (প্রতিটি ফাইলের পৃষ্ঠায় লাইসেন্স দেখুন: CC0/CC BY/CC BY-SA/পাবলিক ডোমেইন, লেখক + লাইসেন্স + ফাইল লিংকের কৃতিত্ব দিন), DVIDS/মার্কিন সরকারের পাবলিক ডোমেইন, বাংলাদেশ PID এবং GODL-India। কখনো Google Images, সংবাদ, Facebook বা বিক্রেতার ছবি নয়। কৃতিত্বের ফরম্যাটসহ পুরো গাইড About-এ।',
    view: 'about',
  },
  {
    id: 'faq-account-privacy',
    q: 'Do I need an account? What data is collected?',
    qBn: 'অ্যাকাউন্ট লাগবে কি? কী তথ্য সংগ্রহ হয়?',
    a: 'No account, no sign-in, nothing to install. Favourites, compare selections and any Showcase Editor entries stay only in your own browser (localStorage) and never leave your device. No advertising and no analytics tracking are installed.',
    aBn: 'অ্যাকাউন্ট নেই, সাইন-ইন নেই, ইনস্টলও লাগে না। পছন্দ, তুলনা ও Showcase Editor-এর এন্ট্রি শুধু আপনার ব্রাউজারেই (localStorage) থাকে, ডিভাইস ছেড়ে যায় না। বিজ্ঞাপন বা অ্যানালিটিক্স ট্র্যাকিং নেই।',
    view: 'about',
  },
];
