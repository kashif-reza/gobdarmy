import type { CareerPathway } from '../types/tactical';

/**
 * Phase 7 careers depth: explicit age / application / medical fields and
 * Bangla summaries for the 9 pathways. Exact figures are NOT reproduced
 * where they change per circular — the field says so plainly and points
 * to the official circular linked on each pathway. The one reproduced
 * figure (Sainik age 17–23) is already sourced in the pathway record.
 */
const SEE_CIRCULAR_AGE = 'Exact age limit is fixed in the official circular for each intake — see the circular linked below; no figure is reproduced here.';
const APPLY_OFFICIAL = 'Apply only on the official portal linked below when a circular is open. Go BD Army does not take applications or collect personal data.';
const MEDICAL_CIRCULAR = 'Medical examination by the service medical board as set out in the official circular; standards are not reproduced here.';

export const CAREER_DEPTH: Record<string, Partial<CareerPathway>> = {
  'career-bma-long-course': {
    overviewBn: 'বাংলাদেশ সেনাবাহিনীর নিয়মিত কমিশনপ্রাপ্ত অফিসার হওয়ার প্রধান পথ। ISSB-এর মাধ্যমে ক্যাডেট নির্বাচন হয়ে ভাটিয়ারীর বাংলাদেশ মিলিটারি একাডেমিতে (BMA) প্রশিক্ষণ হয়। বয়স, শিক্ষা ও শারীরিক যোগ্যতা প্রতিটি কোর্সের অফিসিয়াল বিজ্ঞপ্তিতে নির্ধারিত থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: 'ISSB selection followed by service medical examination as set out in the official circular; standards are not reproduced here.',
  },
  'career-bna-officer-cadet': {
    overviewBn: 'বাংলাদেশ নৌবাহিনীর অফিসার ক্যাডেট হিসেবে কমিশন পাওয়ার পথ। ISSB-এর মাধ্যমে নির্বাচন হয়ে পতেঙ্গার বাংলাদেশ নেভাল একাডেমিতে (BNA) প্রশিক্ষণ ও সমুদ্র প্রশিক্ষণ হয়। যোগ্যতা প্রতিটি ব্যাচের অফিসিয়াল বিজ্ঞপ্তিতে থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: 'ISSB selection followed by naval medical examination as set out in the official circular; standards are not reproduced here.',
  },
  'career-bafa-officer-cadet': {
    overviewBn: 'বাংলাদেশ বিমান বাহিনীর অফিসার ক্যাডেট হিসেবে ১২টি শাখায় কমিশন পাওয়ার পথ। যশোরের বাংলাদেশ এয়ার ফোর্স একাডেমিতে (BAFA) তিন ধাপে প্রশিক্ষণ হয়; GD(P) ক্যাডেটরা একক উড্ডয়ন প্রশিক্ষণ পান। যোগ্যতা অফিসিয়াল বিজ্ঞপ্তিতে নির্ধারিত।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: 'Medical standards including vision and colour vision for GD(P) are published in the official course circular; no figures are reproduced here.',
  },
  'career-baf-airmen': {
    overviewBn: 'বিমান বাহিনীর কারিগরি ও সহায়ক মেরুদণ্ড হলেন এয়ারম্যানরা — ২৫টি ট্রেডে নিয়োগ হয়। শমশেরনগরের রিক্রুটস ট্রেনিং স্কুলে (RTS) চার ধাপে প্রশিক্ষণ হয়। বয়স, শিক্ষা ও শারীরিক যোগ্যতা প্রতিটি এন্ট্রির অফিসিয়াল বিজ্ঞপ্তিতে থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: MEDICAL_CIRCULAR,
  },
  'career-baf-modc': {
    overviewBn: 'প্রতিরক্ষা মন্ত্রণালয় কনস্ট্যাবুলারি (এয়ার) বিমান বাহিনীর ঘাঁটি ও স্থাপনা পাহারা দেন। শমশেরনগরের RTS-এ দুই ধাপে প্রশিক্ষণ হয়। যোগ্যতা অফিসিয়াল বিজ্ঞপ্তিতে নির্ধারিত থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: MEDICAL_CIRCULAR,
  },
  'career-navy-sailor-modc': {
    overviewBn: 'নাবিকরা জাহাজ, সাবমেরিন ও তীরবর্তী ঘাঁটিতে বিভিন্ন ট্রেডে কাজ করেন; MODC (নেভি) নৌ ঘাঁটি পাহারা দেন। ব্যাচ অনুযায়ী নিয়োগ হয় — যোগ্যতা প্রতিটি ব্যাচের অফিসিয়াল বিজ্ঞপ্তিতে থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: MEDICAL_CIRCULAR,
  },
  'career-navy-direct-entry-officer': {
    overviewBn: 'স্নাতক ও স্নাতকোত্তরদের জন্য নৌবাহিনীতে সরাসরি অফিসার কমিশন — প্রকৌশল, চিকিৎসা, শিক্ষা, সরবরাহসহ বিশেষজ্ঞ শাখায়। যোগ্যতা ও বয়সসীমা প্রতিটি ব্যাচের অফিসিয়াল বিজ্ঞপ্তিতে থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: MEDICAL_CIRCULAR,
  },
  'career-army-sainik': {
    overviewBn: 'সৈনিক হলো বাংলাদেশ সেনাবাহিনীর সাধারণ দায়িত্বের সৈন্য নিয়োগ — পদাতিক ব্যাটালিয়ন ও সহায়ক বাহিনীর মেরুদণ্ড। নতুন GD ও Technical Trade বিজ্ঞপ্তিতে আবেদন প্রতিবেদিত ১ ডিসেম্বর ২০২৬–৩১ জানুয়ারি ২০২৭; আবেদনের আগে অফিসিয়াল পোর্টালে নিশ্চিত করুন।',
    ageRequirement: 'Age limits are trade-specific in the current circular — check the official circular; reports conflict on the age-as-of date, so no figure is reproduced here.',
    applicationProcess: 'Reported route for the current circular: Teletalk SMS to 16222 and sainik.teletalk.com.bd. Confirm on the official Join Army portal (join.army.mil.bd) before applying or paying any fee. Go BD Army does not take applications.',
    medicalStandard: MEDICAL_CIRCULAR,
  },
  'career-short-service-specialist': {
    overviewBn: 'চিকিৎসক, প্রকৌশলী ও শিক্ষা শাখার স্নাতকদের জন্য সরাসরি স্বল্পমেয়াদি কমিশন। BMA-তে স্বল্পমেয়াদি সামরিক ও নেতৃত্ব প্রশিক্ষণের পর কমিশন হয়। যোগ্যতা অফিসিয়াল বিজ্ঞপ্তিতে নির্ধারিত থাকে।',
    ageRequirement: SEE_CIRCULAR_AGE,
    applicationProcess: APPLY_OFFICIAL,
    medicalStandard: MEDICAL_CIRCULAR,
  },
};
