/**
 * Publicly documented Bangladesh Armed Forces infrastructure dataset (54 records).
 * Researched 2026-12-19, official sources first; see
 * gobdarmy-infra-research-2026-12-19.md. Geographic safety: broad
 * division/area only. No coordinates, addresses, layouts, entry points,
 * readiness or asset locations — enforced by institutionsData.test.ts.
 * Dataset is under update and not yet complete. Where an official Bangla
 * name was not confirmed in research, nameBn is a plain transliteration.
 */
export type InstitutionService = 'army' | 'navy' | 'air-force' | 'joint' | 'independent-organisation';
export type InstitutionCategory = 'education-training' | 'issb-selection' | 'medical-welfare' | 'museum-heritage' | 'recruitment' | 'cantonment-presence';
export type BroadRegion = 'dhaka' | 'chattogram' | 'khulna' | 'rajshahi' | 'rangpur' | 'sylhet' | 'barishal' | 'mymensingh' | 'nationwide-online';
export type VerificationStatus = 'verified' | 'partially-verified' | 'unverified' | 'outdated';
export type PublicAccessibility = 'publicly-accessible' | 'restricted' | 'appointment-required' | 'unknown' | 'not-applicable';

export interface InstitutionRecord {
  id: string;
  officialName: string;
  nameBn: string;
  alternativeNames: string[];
  service: InstitutionService;
  category: InstitutionCategory;
  institutionType: string;
  region: BroadRegion;
  districtOrBroadArea: string | null;
  shortDescription: string;
  shortDescriptionBn: string;
  fullDescription: string;
  historicalContext: string | null;
  officialWebsite: string | null;
  sourceReferences: { title: string; url: string; publisher: string; accessedAt: string; official: boolean }[];
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string;
  publicAccessibility: PublicAccessibility;
  accessibilityNotes: string;
}

export const INSTITUTIONS: InstitutionRecord[] = [
  {
    "id": "bma",
    "officialName": "Bangladesh Military Academy",
    "alternativeNames": [
      "BMA",
      "বাংলাদেশ মিলিটারি একাডেমি"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "officer-academy",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram area",
    "shortDescription": "Army officer cadet academy.",
    "fullDescription": "Prepares officer cadets for commission in Bangladesh Army with military and academic training.",
    "historicalContext": "Established 1974.",
    "officialWebsite": "https://bma.army.mil.bd/",
    "sourceReferences": [
      {
        "title": "BMA official",
        "url": "https://bma.army.mil.bd/",
        "publisher": "Bangladesh Army",
        "accessedAt": "2026-12-19",
        "official": true
      },
      {
        "title": "Mission",
        "url": "https://bma.army.mil.bd/about/bma/mission-vision-objectives",
        "publisher": "Bangladesh Army",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Academy; not a public visitor attraction.",
    "nameBn": "বাংলাদেশ মিলিটারি একাডেমি",
    "shortDescriptionBn": "সেনাবাহিনীর অফিসার ক্যাডেট একাডেমি।"
  },
  {
    "id": "bna",
    "officialName": "Bangladesh Naval Academy",
    "alternativeNames": [
      "BNA",
      "বাংলাদেশ নেভাল একাডেমি"
    ],
    "service": "navy",
    "category": "education-training",
    "institutionType": "officer-academy",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram area",
    "shortDescription": "Naval officer cadet academy.",
    "fullDescription": "Imparts moral, physical, professional and academic training to officer cadets and officers under training.",
    "historicalContext": "Started July 1976; independent functioning 2 June 1988.",
    "officialWebsite": "https://bna.navy.mil.bd/AboutUs",
    "sourceReferences": [
      {
        "title": "BNA About",
        "url": "https://bna.navy.mil.bd/AboutUs",
        "publisher": "Bangladesh Navy",
        "accessedAt": "2026-12-19",
        "official": true
      },
      {
        "title": "Training bases",
        "url": "https://navy.mil.bd/training/Trainingbases.html",
        "publisher": "Bangladesh Navy",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Academy; not public.",
    "nameBn": "বাংলাদেশ নেভাল একাডেমি",
    "shortDescriptionBn": "নৌবাহিনীর অফিসার ক্যাডেট একাডেমি।"
  },
  {
    "id": "bafa",
    "officialName": "Bangladesh Air Force Academy",
    "alternativeNames": [
      "BAFA",
      "বাংলাদেশ বিমান বাহিনী একাডেমি"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "officer-academy",
    "region": "khulna",
    "districtOrBroadArea": "Jashore area",
    "shortDescription": "Air Force officer cadet academy.",
    "fullDescription": "Trains prospective pilot and ground-branch officer cadets and under-trainee officers.",
    "historicalContext": "Cadets Training Unit 1974; shifted Jashore 1977; academy 1982 (BUP).",
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "BUP affiliate BAFA",
        "url": "https://bup.edu.bd/affiliate-institute/21",
        "publisher": "Bangladesh University of Professionals",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Academy; entry via official recruitment.",
    "nameBn": "বাংলাদেশ বিমান বাহিনী একাডেমি",
    "shortDescriptionBn": "বিমান বাহিনীর অফিসার ক্যাডেট একাডেমি।"
  },
  {
    "id": "ati-baf",
    "officialName": "Airmen Training Institute",
    "alternativeNames": [
      "ATI",
      "বিমানসেনা প্রশিক্ষণ প্রতিষ্ঠান"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "airmen-training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram area",
    "shortDescription": "Airmen trade-training institute.",
    "fullDescription": "Bangladesh Air Force training institution for airmen; detailed trade curriculum needs official confirmation.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "ISPR ATI foundation",
        "url": "https://ispr.gov.bd/en/bangabandhu-complex-at-baf-academy-inaugurated/",
        "publisher": "ISPR",
        "accessedAt": "2026-12-19",
        "official": true
      },
      {
        "title": "BUP affiliates",
        "url": "https://bup.edu.bd/all-affiliate-institutes",
        "publisher": "BUP",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "unknown",
    "accessibilityNotes": "Public accessibility not confirmed in official sources checked.",
    "nameBn": "বিমানসেনা প্রশিক্ষণ প্রতিষ্ঠান",
    "shortDescriptionBn": "বিমানসেনাদের ট্রেড প্রশিক্ষণ প্রতিষ্ঠান।"
  },
  {
    "id": "issb",
    "officialName": "Inter Services Selection Board",
    "alternativeNames": [
      "ISSB",
      "আন্তঃবাহিনী নির্বাচন পর্ষদ"
    ],
    "service": "joint",
    "category": "issb-selection",
    "institutionType": "selection-board",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Officer selection board for the Armed Forces.",
    "fullDescription": "Conducts selection assessment for candidates seeking commission across Army, Navy and Air Force.",
    "historicalContext": "Army Selection Board 1974; ISSB formed 1976.",
    "officialWebsite": "https://www.issb-bd.org/",
    "sourceReferences": [
      {
        "title": "ISSB official",
        "url": "https://www.issb-bd.org/",
        "publisher": "ISSB",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "appointment-required",
    "accessibilityNotes": "Candidates attend by call-up; not a public attraction.",
    "nameBn": "আন্তঃবাহিনী নির্বাচন পর্ষদ",
    "shortDescriptionBn": "সশস্ত্র বাহিনীর অফিসার নির্বাচন পর্ষদ।"
  },
  {
    "id": "mist",
    "officialName": "Military Institute of Science and Technology",
    "alternativeNames": [
      "MIST",
      "মিলিটারি ইনস্টিটিউট অফ সায়েন্স অ্যান্ড টেকনোলজি"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "technical-university",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Government engineering institution.",
    "fullDescription": "Engineering education and research institution under defence education ecosystem.",
    "historicalContext": "Journey began 19 April 1998.",
    "officialWebsite": "https://mist.ac.bd/research-and-development",
    "sourceReferences": [
      {
        "title": "MIST official",
        "url": "https://mist.ac.bd/research-and-development",
        "publisher": "MIST",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "unknown",
    "accessibilityNotes": "Campus public access not confirmed; admissions via official notices.",
    "nameBn": "মিলিটারি ইনস্টিটিউট অফ সায়েন্স অ্যান্ড টেকনোলজি",
    "shortDescriptionBn": "সরকারি প্রকৌশল শিক্ষা প্রতিষ্ঠান।"
  },
  {
    "id": "dscsc",
    "officialName": "Defence Services Command and Staff College",
    "alternativeNames": [
      "DSCSC"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "staff-college",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Tri-service staff college.",
    "fullDescription": "Professional military education for selected mid-career officers of the three services.",
    "historicalContext": "Established 30 December 1977.",
    "officialWebsite": "https://www.dscsc.mil.bd:443/",
    "sourceReferences": [
      {
        "title": "DSCSC official",
        "url": "https://www.dscsc.mil.bd:443/",
        "publisher": "DSCSC",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Selected officers; not public.",
    "nameBn": "ডিফেন্স সার্ভিসেস কমান্ড অ্যান্ড স্টাফ কলেজ",
    "shortDescriptionBn": "ত্রি-বাহিনী স্টাফ কলেজ।"
  },
  {
    "id": "ndc",
    "officialName": "National Defence College",
    "alternativeNames": [
      "NDC"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "strategic-studies",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Strategic defence and development studies institute.",
    "fullDescription": "Premier institute for defence, security, strategic and development studies; runs National Defence, Armed Forces War and Capstone courses.",
    "historicalContext": "Government decision 7 Dec 1996; foundation stone 10 Jan 1998.",
    "officialWebsite": "https://ndc.gov.bd/",
    "sourceReferences": [
      {
        "title": "NDC official",
        "url": "https://ndc.gov.bd/",
        "publisher": "NDC",
        "accessedAt": "2026-12-19",
        "official": true
      },
      {
        "title": "AFD NDC",
        "url": "https://www.afd.gov.bd/index.php/training/training-institutions/ndc",
        "publisher": "Armed Forces Division",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Selected course members; not public.",
    "nameBn": "জাতীয় প্রতিরক্ষা কলেজ",
    "shortDescriptionBn": "কৌশলগত প্রতিরক্ষা ও উন্নয়ন অধ্যয়ন প্রতিষ্ঠান।"
  },
  {
    "id": "afmc",
    "officialName": "Armed Forces Medical College",
    "alternativeNames": [
      "AFMC"
    ],
    "service": "joint",
    "category": "medical-welfare",
    "institutionType": "medical-college",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Government medical college.",
    "fullDescription": "Medical education institution under Ministry of Defence producing doctors for Armed Forces and nation.",
    "historicalContext": "Established 19 March 1998 (AFD).",
    "officialWebsite": "https://afmc.edu.bd/",
    "sourceReferences": [
      {
        "title": "AFMC official",
        "url": "https://afmc.edu.bd/",
        "publisher": "AFMC",
        "accessedAt": "2026-12-19",
        "official": true
      },
      {
        "title": "AFD AFMC",
        "url": "https://www.afd.gov.bd/index.php/training/training-institutions/afmc",
        "publisher": "Armed Forces Division",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Students/patients routes via official notices; campus not a visitor attraction.",
    "nameBn": "আর্মড ফোর্সেস মেডিকেল কলেজ",
    "shortDescriptionBn": "সরকারি মেডিকেল কলেজ।"
  },
  {
    "id": "bangladesh-military-museum",
    "officialName": "Bangladesh Military Museum",
    "alternativeNames": [
      "বাংলাদেশ সামরিক জাদুঘর"
    ],
    "service": "joint",
    "category": "museum-heritage",
    "institutionType": "museum",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "Public military history museum.",
    "fullDescription": "Public museum presenting armed-forces history and heritage; check official site for hours/tickets before visiting.",
    "historicalContext": null,
    "officialWebsite": "https://www.bangladeshmilitarymuseum.org/visit",
    "sourceReferences": [
      {
        "title": "Museum visit",
        "url": "https://www.bangladeshmilitarymuseum.org/visit",
        "publisher": "Bangladesh Military Museum",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "publicly-accessible",
    "accessibilityNotes": "Ticketed; closed Wednesdays per official site at verification; check before visiting.",
    "nameBn": "বাংলাদেশ সামরিক জাদুঘর",
    "shortDescriptionBn": "জনসাধারণের জন্য সামরিক ইতিহাস জাদুঘর।"
  },
  {
    "id": "join-bangladesh-army",
    "officialName": "Join Bangladesh Army (official recruitment portal)",
    "alternativeNames": [
      "Army recruitment"
    ],
    "service": "army",
    "category": "recruitment",
    "institutionType": "recruitment-portal",
    "region": "nationwide-online",
    "districtOrBroadArea": null,
    "shortDescription": "Official Army recruitment information/application route.",
    "fullDescription": "Online portal for Army recruitment information and applications; always follow current official circular.",
    "historicalContext": null,
    "officialWebsite": "https://join.army.mil.bd/home/page/faq",
    "sourceReferences": [
      {
        "title": "Join Army FAQ",
        "url": "https://join.army.mil.bd/home/page/faq",
        "publisher": "Bangladesh Army",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "not-applicable",
    "accessibilityNotes": "Online service.",
    "nameBn": "বাংলাদেশ সেনাবাহিনীতে যোগ দিন (অফিসিয়াল নিয়োগ পোর্টাল)",
    "shortDescriptionBn": "সেনাবাহিনীর অফিসিয়াল নিয়োগ তথ্য ও আবেদনের মাধ্যম।"
  },
  {
    "id": "bup",
    "officialName": "Bangladesh University of Professionals",
    "alternativeNames": [
      "BUP",
      "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "university",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka area",
    "shortDescription": "University affiliating armed-forces institutes.",
    "fullDescription": "Public university connected with professional/armed-forces affiliated institutes including academies and staff colleges.",
    "historicalContext": null,
    "officialWebsite": "https://bup.edu.bd/all-affiliate-institutes",
    "sourceReferences": [
      {
        "title": "BUP affiliated institutes",
        "url": "https://bup.edu.bd/all-affiliate-institutes",
        "publisher": "BUP",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "unknown",
    "accessibilityNotes": "Public campus access not confirmed in sources checked.",
    "nameBn": "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস",
    "shortDescriptionBn": "সশস্ত্র বাহিনীর প্রতিষ্ঠানসমূহের অধিভুক্ত বিশ্ববিদ্যালয়।"
  },
  {
    "id": "afd",
    "officialName": "Armed Forces Division",
    "nameBn": "সশস্ত্র বাহিনী বিভাগ",
    "alternativeNames": [
      "সশস্ত্র বাহিনী বিভাগ"
    ],
    "service": "joint",
    "category": "cantonment-presence",
    "institutionType": "institutional-presence",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Joint coordinating headquarters for Army, Navy and Air Force under Prime Minister's Office.",
    "shortDescriptionBn": "সেনা, নৌ ও বিমান বাহিনীর যৌথ সমন্বয় সদর দপ্তর।",
    "fullDescription": "Joint coordinating headquarters for Army, Navy and Air Force under Prime Minister's Office.",
    "historicalContext": null,
    "officialWebsite": "https://afd.gov.bd/",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://afd.gov.bd/",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "ispr",
    "officialName": "Inter-Services Public Relations Directorate",
    "nameBn": "আন্তঃবাহিনী জনসংযোগ পরিদপ্তর",
    "alternativeNames": [
      "আন্তঃবাহিনী জনসংযোগ পরিদপ্তর"
    ],
    "service": "joint",
    "category": "cantonment-presence",
    "institutionType": "institutional-presence",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Official coordination/release of Armed Forces news and publicity.",
    "shortDescriptionBn": "সশস্ত্র বাহিনীর সংবাদ ও প্রচারের অফিসিয়াল সমন্বয়।",
    "fullDescription": "Official coordination/release of Armed Forces news and publicity.",
    "historicalContext": null,
    "officialWebsite": "https://ispr.gov.bd/en/functions/",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://ispr.gov.bd/en/functions/",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (online information public). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bipsot",
    "officialName": "Bangladesh Institute of Peace Support Operation Training (BIPSOT)",
    "nameBn": "বাংলাদেশ ইনস্টিটিউট অব পিস সাপোর্ট অপারেশন ট্রেইনিং",
    "alternativeNames": [
      "BIPSOT",
      "বাংলাদেশ ইনস্টিটিউট অব পিস সাপোর্ট অপারেশন ট্রেইনিং"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "training",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka (Gazipur area)",
    "shortDescription": "Specialised UN peace-operations training for military, police and civilian participants.",
    "shortDescriptionBn": "জাতিসংঘ শান্তি কার্যক্রমের বিশেষায়িত প্রশিক্ষণ।",
    "fullDescription": "Specialised UN peace-operations training for military, police and civilian participants.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.afd.gov.bd/index.php/training/training-institutions/bipsot",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bncc",
    "officialName": "Bangladesh National Cadet Corps (BNCC) Headquarters",
    "nameBn": "বাংলাদেশ ন্যাশনাল ক্যাডেট কোর",
    "alternativeNames": [
      "BNCC",
      "বাংলাদেশ ন্যাশনাল ক্যাডেট কোর"
    ],
    "service": "joint",
    "category": "education-training",
    "institutionType": "education-training",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka; nationwide units",
    "shortDescription": "Tri-service cadet organisation for school, college and university students.",
    "shortDescriptionBn": "স্কুল, কলেজ ও বিশ্ববিদ্যালয় শিক্ষার্থীদের ত্রি-বাহিনী ক্যাডেট সংগঠন।",
    "fullDescription": "Tri-service cadet organisation for school, college and university students.",
    "historicalContext": null,
    "officialWebsite": "https://www.bncc.info/about/glance",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.bncc.info/about/glance",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "appointment-required",
    "accessibilityNotes": "Appointment-required. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "cantonment-network",
    "officialName": "Cantonment network (institutional presence, grouped record)",
    "nameBn": "সেনানিবাসসমূহ",
    "alternativeNames": [
      "সেনানিবাসসমূহ"
    ],
    "service": "army",
    "category": "cantonment-presence",
    "institutionType": "cantonment",
    "region": "nationwide-online",
    "districtOrBroadArea": "Nationwide (multiple cantonment areas)",
    "shortDescription": "Where officers and soldiers work, train and live; grouped broad-area record only, no individual layout/entry/readiness.",
    "shortDescriptionBn": "যেখানে অফিসার ও সৈনিকরা কাজ, প্রশিক্ষণ ও বসবাস করেন — দলবদ্ধ বিস্তৃত এলাকার রেকর্ড।",
    "fullDescription": "Where officers and soldiers work, train and live; grouped broad-area record only, no individual layout/entry/readiness. Broad areas listed officially: Dhaka, Mymensingh, Tangail, Gazipur, Bogura, Rangpur, Nilphamari, Dinajpur, Natore, Rajshahi, Jashore, Khulna, Cumilla, Sylhet, Chattogram, Bandarban, Khagrachhari, Rangamati, Kaptai and Cox's Bazar areas. Grouped record only — no individual layout, entry or readiness information.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://join.army.mil.bd/home/page/cantonment-locations",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "afmi",
    "officialName": "Armed Forces Medical Institute",
    "nameBn": "আর্মড ফোর্সেস মেডিকেল ইনস্টিটিউট",
    "alternativeNames": [
      "আর্মড ফোর্সেস মেডিকেল ইনস্টিটিউট"
    ],
    "service": "joint",
    "category": "medical-welfare",
    "institutionType": "medical",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Premier educational institute of Army Medical Corps; medical/dental/nursing/paramedic professional training.",
    "shortDescriptionBn": "আর্মি মেডিকেল কোরের প্রধান শিক্ষা প্রতিষ্ঠান; চিকিৎসা পেশাগত প্রশিক্ষণ।",
    "fullDescription": "Premier educational institute of Army Medical Corps; medical/dental/nursing/paramedic professional training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Armed%20Forces",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "afip",
    "officialName": "Armed Forces Institute of Pathology",
    "nameBn": "আর্মড ফোর্সেস ইনস্টিটিউট অব প্যাথলজি",
    "alternativeNames": [
      "আর্মড ফোর্সেস ইনস্টিটিউট অব প্যাথলজি"
    ],
    "service": "joint",
    "category": "medical-welfare",
    "institutionType": "medical",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Premier diagnostic laboratory institution; postgraduate pathology training and research.",
    "shortDescriptionBn": "প্রধান ডায়াগনস্টিক ল্যাবরেটরি প্রতিষ্ঠান; স্নাতকোত্তর প্যাথলজি প্রশিক্ষণ ও গবেষণা।",
    "fullDescription": "Premier diagnostic laboratory institution; postgraduate pathology training and research.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://dgmsbd.net/afip-institution",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "appointment-required",
    "accessibilityNotes": "Appointment-required / restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "cmh-dhaka",
    "officialName": "Combined Military Hospital, Dhaka",
    "nameBn": "সম্মিলিত সামরিক হাসপাতাল, ঢাকা",
    "alternativeNames": [
      "সম্মিলিত সামরিক হাসপাতাল, ঢাকা"
    ],
    "service": "joint",
    "category": "medical-welfare",
    "institutionType": "medical",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Tertiary military hospital in CMH chain across cantonments.",
    "shortDescriptionBn": "সেনানিবাসজুড়ে CMH শৃঙ্খলের তৃতীয় পর্যায়ের সামরিক হাসপাতাল।",
    "fullDescription": "Tertiary military hospital in CMH chain across cantonments.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.army.mil.bd/UserFile/Tender/supply-of-life-saving-drugsmedicine-spare-parts-of-electro-medical-equipment-to-cmh-dhaka.pdf",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "appointment-required",
    "accessibilityNotes": "Appointment-required (eligible patients). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amc-bogura",
    "officialName": "Army Medical College, Bogura",
    "nameBn": "আর্মি মেডিকেল কলেজ, বগুড়া",
    "alternativeNames": [
      "আর্মি মেডিকেল কলেজ, বগুড়া"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-education",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi (Bogura area)",
    "shortDescription": "Military medical college, MBBS, BUP-affiliated (est. 2014).",
    "shortDescriptionBn": "সামরিক মেডিকেল কলেজ, MBBS, BUP-অধিভুক্ত।",
    "fullDescription": "Military medical college, MBBS, BUP-affiliated (est. 2014).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amc-chattogram",
    "officialName": "Army Medical College, Chattogram",
    "nameBn": "আর্মি মেডিকেল কলেজ, চট্টগ্রাম",
    "alternativeNames": [
      "আর্মি মেডিকেল কলেজ, চট্টগ্রাম"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-education",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Military medical college, five-year MBBS (est. 2015).",
    "shortDescriptionBn": "সামরিক মেডিকেল কলেজ, পাঁচ বছরের MBBS।",
    "fullDescription": "Military medical college, five-year MBBS (est. 2015).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amc-cumilla",
    "officialName": "Army Medical College, Cumilla",
    "nameBn": "আর্মি মেডিকেল কলেজ, কুমিল্লা",
    "alternativeNames": [
      "আর্মি মেডিকেল কলেজ, কুমিল্লা"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-education",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram (Cumilla area)",
    "shortDescription": "Army-run medical college, BUP-affiliated.",
    "shortDescriptionBn": "সেনাবাহিনী পরিচালিত মেডিকেল কলেজ, BUP-অধিভুক্ত।",
    "fullDescription": "Army-run medical college, BUP-affiliated.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amc-jashore",
    "officialName": "Army Medical College, Jashore",
    "nameBn": "আর্মি মেডিকেল কলেজ, যশোর",
    "alternativeNames": [
      "আর্মি মেডিকেল কলেজ, যশোর"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-education",
    "region": "khulna",
    "districtOrBroadArea": "Khulna (Jashore area)",
    "shortDescription": "Army-run medical college, BUP-affiliated (est. 2015).",
    "shortDescriptionBn": "সেনাবাহিনী পরিচালিত মেডিকেল কলেজ, BUP-অধিভুক্ত।",
    "fullDescription": "Army-run medical college, BUP-affiliated (est. 2015).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amc-rangpur",
    "officialName": "Army Medical College, Rangpur",
    "nameBn": "আর্মি মেডিকেল কলেজ, রংপুর",
    "alternativeNames": [
      "আর্মি মেডিকেল কলেজ, রংপুর"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-education",
    "region": "rangpur",
    "districtOrBroadArea": "Rangpur",
    "shortDescription": "Military medical college (est. 2014).",
    "shortDescriptionBn": "সামরিক মেডিকেল কলেজ।",
    "fullDescription": "Military medical college (est. 2014).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "sit",
    "officialName": "School of Infantry and Tactics (SI&T)",
    "nameBn": "স্কুল অব ইনফ্যান্ট্রি অ্যান্ড ট্যাকটিকস",
    "alternativeNames": [
      "SI&T",
      "স্কুল অব ইনফ্যান্ট্রি অ্যান্ড ট্যাকটিকস"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "sylhet",
    "districtOrBroadArea": "Sylhet",
    "shortDescription": "Weapons, tactics and special-warfare training.",
    "shortDescriptionBn": "অস্ত্র, কৌশল ও বিশেষ যুদ্ধ প্রশিক্ষণ।",
    "fullDescription": "Weapons, tactics and special-warfare training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.army.mil.bd/Army-Training-Institute",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "smi",
    "officialName": "School of Military Intelligence (SMI)",
    "nameBn": "স্কুল অব মিলিটারি ইন্টেলিজেন্স",
    "alternativeNames": [
      "SMI",
      "স্কুল অব মিলিটারি ইন্টেলিজেন্স"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram (Cumilla area)",
    "shortDescription": "Army intelligence training institute.",
    "shortDescriptionBn": "সেনাবাহিনীর গোয়েন্দা প্রশিক্ষণ প্রতিষ্ঠান।",
    "fullDescription": "Army intelligence training institute.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "ncoa",
    "officialName": "Non-Commissioned Officers Academy (NCOA)",
    "nameBn": "নন-কমিশনড অফিসার্স একাডেমি",
    "alternativeNames": [
      "NCOA"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi (Bogura area)",
    "shortDescription": "Leadership/professional development for Army NCOs.",
    "shortDescriptionBn": "সেনাবাহিনীর NCO-দের নেতৃত্ব ও পেশাগত উন্নয়ন।",
    "fullDescription": "Leadership/professional development for Army NCOs.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.army.mil/article-amp/295819/oregon_guard_bangladesh_army_build_ties_through_nco_development",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "ebrc",
    "officialName": "East Bengal Regimental Centre (EBRC)",
    "nameBn": "ইস্ট বেঙ্গল রেজিমেন্টাল সেন্টার",
    "alternativeNames": [
      "EBRC"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram area",
    "shortDescription": "Regimental centre: recruit training, records, regimental home.",
    "shortDescriptionBn": "রেজিমেন্টাল সেন্টার: রিক্রুট প্রশিক্ষণ ও রেজিমেন্টের ঘর।",
    "fullDescription": "Regimental centre: recruit training, records, regimental home.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "birc",
    "officialName": "Bangladesh Infantry Regimental Centre (BIRC)",
    "nameBn": "বাংলাদেশ ইনফ্যান্ট্রি রেজিমেন্টাল সেন্টার",
    "alternativeNames": [
      "BIRC"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi",
    "shortDescription": "Infantry training centre (est. 1999).",
    "shortDescriptionBn": "পদাতিক প্রশিক্ষণ কেন্দ্র।",
    "fullDescription": "Infantry training centre (est. 1999).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "accs",
    "officialName": "Armoured Corps Centre and School (ACC&S)",
    "nameBn": "আর্মার্ড কোর সেন্টার অ্যান্ড স্কুল",
    "alternativeNames": [
      "ACC&S"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi (Bogura area)",
    "shortDescription": "Armour training for officers and soldiers.",
    "shortDescriptionBn": "অফিসার ও সৈনিকদের আর্মার প্রশিক্ষণ।",
    "fullDescription": "Armour training for officers and soldiers.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "ecsme",
    "officialName": "Engineering Centre and School of Military Engineering (ECSME)",
    "nameBn": "ইঞ্জিনিয়ারিং সেন্টার অ্যান্ড স্কুল অব মিলিটারি ইঞ্জিনিয়ারিং",
    "alternativeNames": [
      "ECSME"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi (Natore area, to re-confirm)",
    "shortDescription": "Military engineering training.",
    "shortDescriptionBn": "সামরিক প্রকৌশল প্রশিক্ষণ।",
    "fullDescription": "Military engineering training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "asccs",
    "officialName": "Army Service Corps Centre & School (ASCC&S)",
    "nameBn": "আর্মি সার্ভিস কোর সেন্টার অ্যান্ড স্কুল",
    "alternativeNames": [
      "ASCC&S"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "khulna",
    "districtOrBroadArea": "Khulna area",
    "shortDescription": "Supply and transport training.",
    "shortDescriptionBn": "সরবরাহ ও পরিবহন প্রশিক্ষণ।",
    "fullDescription": "Supply and transport training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "amccs",
    "officialName": "Army Medical Corps Centre & School (AMCC&S)",
    "nameBn": "আর্মি মেডিকেল কোর সেন্টার অ্যান্ড স্কুল",
    "alternativeNames": [
      "AMCC&S"
    ],
    "service": "army",
    "category": "medical-welfare",
    "institutionType": "medical-training",
    "region": "khulna",
    "districtOrBroadArea": "Khulna area",
    "shortDescription": "Medical corps training.",
    "shortDescriptionBn": "মেডিকেল কোর প্রশিক্ষণ।",
    "fullDescription": "Medical corps training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "ocs",
    "officialName": "Ordnance Centre and School (OC&S)",
    "nameBn": "অর্ডন্যান্স সেন্টার অ্যান্ড স্কুল",
    "alternativeNames": [
      "OC&S"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "training",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka (Gazipur area, to re-confirm)",
    "shortDescription": "Ordnance training.",
    "shortDescriptionBn": "অর্ডন্যান্স প্রশিক্ষণ।",
    "fullDescription": "Ordnance training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "aiba-savar",
    "officialName": "Army Institute of Business Administration, Savar (AIBA Savar)",
    "nameBn": "আর্মি ইনস্টিটিউট অব বিজনেস অ্যাডমিনিস্ট্রেশন, সাভার",
    "alternativeNames": [],
    "service": "army",
    "category": "education-training",
    "institutionType": "education",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka (Savar area)",
    "shortDescription": "Business education under Bangladesh Army, BUP-affiliated.",
    "shortDescriptionBn": "সেনাবাহিনীর অধীনে ব্যবসায় শিক্ষা, BUP-অধিভুক্ত।",
    "fullDescription": "Business education under Bangladesh Army, BUP-affiliated.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institutes-by-type?Army",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "aiba-sylhet",
    "officialName": "Army Institute of Business Administration, Sylhet (AIBA Sylhet)",
    "nameBn": "আর্মি ইনস্টিটিউট অব বিজনেস অ্যাডমিনিস্ট্রেশন, সিলেট",
    "alternativeNames": [],
    "service": "army",
    "category": "education-training",
    "institutionType": "education",
    "region": "sylhet",
    "districtOrBroadArea": "Sylhet",
    "shortDescription": "Army-run business school, BUP-affiliated.",
    "shortDescriptionBn": "সেনাবাহিনী পরিচালিত ব্যবসায় স্কুল, BUP-অধিভুক্ত।",
    "fullDescription": "Army-run business school, BUP-affiliated.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bup.edu.bd/affiliate-institute/20",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "cadet-colleges",
    "officialName": "Cadet Colleges of Bangladesh (12, grouped system record)",
    "nameBn": "ক্যাডেট কলেজসমূহ",
    "alternativeNames": [
      "ক্যাডেট কলেজসমূহ"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "education",
    "region": "nationwide-online",
    "districtOrBroadArea": "Nationwide (8 divisions)",
    "shortDescription": "Residential military-style secondary/higher-secondary colleges (9 boys, 3 girls) under Ministry of Defence / Army governing body.",
    "shortDescriptionBn": "আবাসিক সামরিক-ধাঁচের মাধ্যমিক/উচ্চমাধ্যমিক কলেজসমূহ (৯টি ছেলেদের, ৩টি মেয়েদের)।",
    "fullDescription": "Residential military-style secondary/higher-secondary colleges (9 boys, 3 girls) under Ministry of Defence / Army governing body. Broad divisions: Chattogram, Khulna, Dhaka, Rajshahi, Sylhet, Rangpur, Barishal and Mymensingh. Grouped system record.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.army.mil.bd/cadetcollege",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "mcsk",
    "officialName": "Military Collegiate School Khulna (MCSK)",
    "nameBn": "মিলিটারি কলেজিয়েট স্কুল খুলনা",
    "alternativeNames": [
      "MCSK",
      "মিলিটারি কলেজিয়েট স্কুল খুলনা"
    ],
    "service": "army",
    "category": "education-training",
    "institutionType": "education",
    "region": "khulna",
    "districtOrBroadArea": "Khulna",
    "shortDescription": "Residential English-version military high school under Army supervision (opened 2002).",
    "shortDescriptionBn": "সেনাবাহিনীর তত্ত্বাবধানে আবাসিক ইংরেজি মাধ্যম সামরিক উচ্চ বিদ্যালয়।",
    "fullDescription": "Residential English-version military high school under Army supervision (opened 2002).",
    "historicalContext": null,
    "officialWebsite": "https://www.mcsk.edu.bd/page/history-milestones",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.mcsk.edu.bd/page/history-milestones",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bns-issa-khan",
    "officialName": "BNS Issa Khan (naval training establishment)",
    "nameBn": "বিএনএস ঈসা খান",
    "alternativeNames": [],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Executive Branch schools, Music School, fire-fighting/damage-control simulator training.",
    "shortDescriptionBn": "এক্সিকিউটিভ শাখার স্কুল ও অগ্নিনির্বাপণ/ক্ষতি-নিয়ন্ত্রণ সিমুলেটর প্রশিক্ষণ।",
    "fullDescription": "Executive Branch schools, Music School, fire-fighting/damage-control simulator training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bns-shaheed-moazzam",
    "officialName": "BNS Shaheed Moazzam",
    "nameBn": "বিএনএস শহীদ মোয়াজ্জম",
    "alternativeNames": [],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram (Rangamati area)",
    "shortDescription": "All Navy technical schools; engineering/electrical specialisation, technical diploma, seaman basic training.",
    "shortDescriptionBn": "নৌবাহিনীর কারিগরি স্কুলসমূহ ও নাবিক মৌলিক প্রশিক্ষণ।",
    "fullDescription": "All Navy technical schools; engineering/electrical specialisation, technical diploma, seaman basic training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bns-titumir",
    "officialName": "BNS Titumir",
    "nameBn": "বিএনএস তিতুমীর",
    "alternativeNames": [],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "khulna",
    "districtOrBroadArea": "Khulna",
    "shortDescription": "New-entry sailor boot camp; Regulating Branch training.",
    "shortDescriptionBn": "নতুন নাবিকদের মৌলিক প্রশিক্ষণ।",
    "fullDescription": "New-entry sailor boot camp; Regulating Branch training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "bns-patenga",
    "officialName": "BNS Patenga (Navy hospital)",
    "nameBn": "বিএনএস পতেঙ্গা (নৌ হাসপাতাল)",
    "alternativeNames": [],
    "service": "navy",
    "category": "medical-welfare",
    "institutionType": "medical",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Navy hospital; medical branch sailor training.",
    "shortDescriptionBn": "নৌ হাসপাতাল; মেডিকেল শাখার নাবিক প্রশিক্ষণ।",
    "fullDescription": "Navy hospital; medical branch sailor training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "appointment-required",
    "accessibilityNotes": "Appointment-required (eligible patients). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "smwt",
    "officialName": "School of Maritime Warfare & Tactics (SMWT)",
    "nameBn": "স্কুল অব মেরিটাইম ওয়ারফেয়ার অ্যান্ড ট্যাকটিকস",
    "alternativeNames": [
      "SMWT"
    ],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Simulator-based maritime warfare and tactics training.",
    "shortDescriptionBn": "সিমুলেটরভিত্তিক সামুদ্রিক যুদ্ধ ও কৌশল প্রশিক্ষণ।",
    "fullDescription": "Simulator-based maritime warfare and tactics training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "sswds",
    "officialName": "School of Special Warfare Diving and Salvage",
    "nameBn": "স্কুল অব স্পেশাল ওয়ারফেয়ার ডাইভিং অ্যান্ড স্যালভেজ",
    "alternativeNames": [],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Specialist commando, diving and explosive-ordnance-disposal training (name/purpose only).",
    "shortDescriptionBn": "বিশেষজ্ঞ কমান্ডো, ডাইভিং ও বিস্ফোরক নিষ্ক্রিয়করণ প্রশিক্ষণ (শুধু নাম/উদ্দেশ্য)।",
    "fullDescription": "Specialist commando, diving and explosive-ordnance-disposal training (name/purpose only).",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "solam",
    "officialName": "School of Logistics and Management (SOLAM)",
    "nameBn": "স্কুল অব লজিস্টিকস অ্যান্ড ম্যানেজমেন্ট",
    "alternativeNames": [
      "SOLAM"
    ],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "khulna",
    "districtOrBroadArea": "Khulna",
    "shortDescription": "Supply Branch officer and sailor training.",
    "shortDescriptionBn": "সাপ্লাই শাখার অফিসার ও নাবিক প্রশিক্ষণ।",
    "fullDescription": "Supply Branch officer and sailor training.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "navy-jco-institute",
    "officialName": "Junior Commissioned Officers' Training Institute (Navy)",
    "nameBn": "জুনিয়র কমিশনড অফিসার্স ট্রেনিং ইনস্টিটিউট (নৌবাহিনী)",
    "alternativeNames": [],
    "service": "navy",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram",
    "shortDescription": "Leadership training for naval Junior Commissioned Officers.",
    "shortDescriptionBn": "নৌ জুনিয়র কমিশনড অফিসারদের নেতৃত্ব প্রশিক্ষণ।",
    "fullDescription": "Leadership training for naval Junior Commissioned Officers.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://navy.mil.bd/training/location.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "csti",
    "officialName": "Command and Staff Training Institute (CSTI), Bangladesh Air Force",
    "nameBn": "কমান্ড অ্যান্ড স্টাফ ট্রেনিং ইনস্টিটিউট, বাংলাদেশ বিমান বাহিনী",
    "alternativeNames": [
      "CSTI"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "training",
    "region": "chattogram",
    "districtOrBroadArea": "Chattogram (Cox's Bazar area)",
    "shortDescription": "Junior Command and Staff Course and Squadron Commanders' Course for BAF officers.",
    "shortDescriptionBn": "বিমান বাহিনী অফিসারদের জুনিয়র কমান্ড অ্যান্ড স্টাফ কোর্স।",
    "fullDescription": "Junior Command and Staff Course and Squadron Commanders' Course for BAF officers.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://ispr.gov.bd/en/certificate-award-ceremony-of-no-11-squadron-commanders-course/",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "fis",
    "officialName": "Flying Instructors' School (FIS)",
    "nameBn": "ফ্লাইং ইনস্ট্রাক্টরস স্কুল",
    "alternativeNames": [
      "FIS"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "training",
    "region": "rajshahi",
    "districtOrBroadArea": "Rajshahi (Bogura area)",
    "shortDescription": "Trains qualified flying instructors.",
    "shortDescriptionBn": "যোগ্য ফ্লাইং ইনস্ট্রাক্টর তৈরি করে।",
    "fullDescription": "Trains qualified flying instructors.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://ispr.gov.bd/en/certificate-award-ceremony-of-bangladesh-air-force-flying-instructors-course-held-4/",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "rts",
    "officialName": "Recruits' Training School (RTS), Bangladesh Air Force",
    "nameBn": "রিক্রুটস ট্রেনিং স্কুল, বাংলাদেশ বিমান বাহিনী",
    "alternativeNames": [
      "RTS"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "training",
    "region": "sylhet",
    "districtOrBroadArea": "Sylhet (Moulvibazar area)",
    "shortDescription": "Initial training for new airmen recruits.",
    "shortDescriptionBn": "নতুন বিমানসেনা রিক্রুটদের প্রাথমিক প্রশিক্ষণ।",
    "fullDescription": "Initial training for new airmen recruits.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://ispr.gov.bd/en/recruits-passing-out-parade-of-bangladesh-air-force-held-3/",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "aaub",
    "officialName": "Aviation and Aerospace University, Bangladesh (AAUB)",
    "nameBn": "অ্যাভিয়েশন অ্যান্ড অ্যারোস্পেস বিশ্ববিদ্যালয়, বাংলাদেশ",
    "alternativeNames": [
      "AAUB",
      "অ্যাভিয়েশন অ্যান্ড অ্যারোস্পেস বিশ্ববিদ্যালয়, বাংলাদেশ"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "education",
    "region": "rangpur",
    "districtOrBroadArea": "Rangpur (Lalmonirhat area); Dhaka administrative presence",
    "shortDescription": "Public university for aviation/aerospace engineering education.",
    "shortDescriptionBn": "এভিয়েশন ও মহাকাশ প্রকৌশল শিক্ষার সরকারি বিশ্ববিদ্যালয়।",
    "fullDescription": "Public university for aviation/aerospace engineering education.",
    "historicalContext": null,
    "officialWebsite": null,
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://www.afd.gov.bd/training/training-institutions",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "unknown",
    "accessibilityNotes": "Unknown. Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "baf-shaheen-kurmitola",
    "officialName": "BAF Shaheen College Kurmitola",
    "nameBn": "বিএএফ শাহীন কলেজ কুর্মিটোলা",
    "alternativeNames": [
      "বিএএফ শাহীন কলেজ কুর্মিটোলা"
    ],
    "service": "air-force",
    "category": "education-training",
    "institutionType": "education",
    "region": "dhaka",
    "districtOrBroadArea": "Dhaka",
    "shortDescription": "Air Force-run school and college (KG-XII), Bangla and English versions.",
    "shortDescriptionBn": "বিমান বাহিনী পরিচালিত স্কুল ও কলেজ (KG–XII)।",
    "fullDescription": "Air Force-run school and college (KG-XII), Bangla and English versions.",
    "historicalContext": null,
    "officialWebsite": "https://bafsk.edu.bd/about.html",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://bafsk.edu.bd/about.html",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "restricted",
    "accessibilityNotes": "Restricted (admission only). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "join-navy",
    "officialName": "Join Bangladesh Navy (official recruitment portal)",
    "nameBn": "বাংলাদেশ নৌবাহিনীতে যোগ দিন (অফিসিয়াল নিয়োগ পোর্টাল)",
    "alternativeNames": [],
    "service": "navy",
    "category": "recruitment",
    "institutionType": "recruitment",
    "region": "nationwide-online",
    "districtOrBroadArea": "nationwide-online",
    "shortDescription": "Officer cadet and sailor/MODC online applications.",
    "shortDescriptionBn": "অফিসার ক্যাডেট ও নাবিক অনলাইন আবেদন।",
    "fullDescription": "Officer cadet and sailor/MODC online applications.",
    "historicalContext": null,
    "officialWebsite": "https://joinnavy.navy.mil.bd",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://joinnavy.navy.mil.bd",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "not-applicable",
    "accessibilityNotes": "Not-applicable (online). Broad region only; not presented as a public visitor site unless stated."
  },
  {
    "id": "join-air-force",
    "officialName": "Join Bangladesh Air Force (official recruitment portal)",
    "nameBn": "বাংলাদেশ বিমান বাহিনীতে যোগ দিন (অফিসিয়াল নিয়োগ পোর্টাল)",
    "alternativeNames": [],
    "service": "air-force",
    "category": "recruitment",
    "institutionType": "recruitment",
    "region": "nationwide-online",
    "districtOrBroadArea": "nationwide-online",
    "shortDescription": "Officer cadet (BAFA course) and airmen online applications.",
    "shortDescriptionBn": "অফিসার ক্যাডেট ও বিমানসেনা অনলাইন আবেদন।",
    "fullDescription": "Officer cadet (BAFA course) and airmen online applications.",
    "historicalContext": null,
    "officialWebsite": "https://joinairforce.baf.mil.bd",
    "sourceReferences": [
      {
        "title": "Official source",
        "url": "https://joinairforce.baf.mil.bd",
        "publisher": "Official",
        "accessedAt": "2026-12-19",
        "official": true
      }
    ],
    "verificationStatus": "partially-verified",
    "lastVerifiedAt": "2026-12-19",
    "publicAccessibility": "not-applicable",
    "accessibilityNotes": "Not-applicable (online). Broad region only; not presented as a public visitor site unless stated."
  }
];
