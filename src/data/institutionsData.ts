/**
 * GBA-3D-RADAR-002 prototype sample dataset (12 records).
 * Geographic safety: broad division/area only. No coordinates, addresses,
 * layouts, entry points, readiness or asset locations — enforced by
 * institutionsData.test.ts. Sources are official-first; see research package
 * GBA-3D-RADAR-002-SOURCE-VERIFICATION-REPORT.md (verified 2026-12-19).
 */
export type InstitutionService = 'army' | 'navy' | 'air-force' | 'joint' | 'independent-organisation';
export type InstitutionCategory = 'education-training' | 'issb-selection' | 'medical-welfare' | 'museum-heritage' | 'recruitment';
export type BroadRegion = 'dhaka' | 'chattogram' | 'khulna' | 'nationwide-online';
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
  }
];
