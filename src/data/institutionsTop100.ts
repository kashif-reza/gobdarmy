import { INSTITUTIONS, type InstitutionRecord } from './institutionsData';

/**
 * Top 100 priority infrastructures for the dashboard Bangladesh map
 * (owner design, 19 Dec 2026). Rank = map priority for Go BD Army's
 * audience (ISSB / officer-entry students first), NOT military
 * importance. Selection rubric: officer-entry relevance, national
 * importance/uniqueness, student usefulness, service/category balance,
 * regional spread, verification status; cantonment presence capped at
 * 12 regional representatives, CMH chain 14/20, school chains capped.
 * The other 25 documented records stay in institutionsData.ts for a
 * future full presentation elsewhere — not on the dashboard map.
 * Broad division/area only; no precise locations anywhere.
 */
export const TOP100_IDS: string[] = [
  'issb',
  'bma',
  'bna',
  'bafa',
  'join-bangladesh-army',
  'join-navy',
  'join-air-force',
  'bangladesh-military-museum',
  'afd',
  'ndc',
  'dscsc',
  'mist',
  'bup',
  'afmc',
  'bipsot',
  'bncc',
  'ispr',
  'sit',
  'smi',
  'ebrc',
  'birc',
  'accs',
  'ecsme',
  'asccs',
  'ocs',
  'ncoa',
  'bns-issa-khan',
  'bns-shaheed-moazzam',
  'bns-titumir',
  'smwt',
  'sswds',
  'solam',
  'navy-jco-institute',
  'ati-baf',
  'csti',
  'fis',
  'rts',
  'aaub',
  'baiust',
  'aiba-savar',
  'aiba-sylhet',
  'amc-bogura',
  'amc-chattogram',
  'amc-cumilla',
  'amc-jashore',
  'amc-rangpur',
  'anc-cumilla',
  'anc-rangpur',
  'afmi',
  'afip',
  'amccs',
  'bns-patenga',
  'cadet-college-faujdarhat',
  'cadet-college-mirzapur',
  'cadet-college-jhenaidah',
  'cadet-college-rajshahi',
  'cadet-college-cumilla',
  'cadet-college-rangpur',
  'cadet-college-sylhet',
  'cadet-college-barishal',
  'cadet-college-pabna',
  'cadet-college-mymensingh-girls',
  'cadet-college-feni-girls',
  'cadet-college-joypurhat-girls',
  'mcsk',
  'baf-shaheen-kurmitola',
  'baf-shaheen-chattogram',
  'baf-shaheen-shamshernagar',
  'baf-shaheen-bogura',
  'baf-shaheen-english-medium',
  'bn-college-dhaka',
  'bn-college-khulna',
  'bn-college-kaptai',
  'bn-college-patuakhali',
  'cmh-dhaka',
  'cmh-chattogram',
  'cmh-bogura',
  'cmh-jashore',
  'cmh-cumilla',
  'cmh-rangpur',
  'cmh-jalalabad',
  'cmh-momenshahi',
  'cmh-rajshahi',
  'cmh-savar',
  'cmh-jahanabad',
  'cmh-saidpur',
  'cmh-ramu',
  'cmh-dighinala',
  'cantonment-dhaka',
  'cantonment-savar',
  'cantonment-mymensingh',
  'cantonment-bogura',
  'cantonment-rangpur',
  'cantonment-rajshahi',
  'cantonment-jashore',
  'cantonment-cumilla',
  'cantonment-jalalabad',
  'cantonment-chattogram',
  'cantonment-bandarban',
  'cantonment-rangamati',
];

const byId = new Map(INSTITUTIONS.map((r) => [r.id, r]));

/** Top 100 records in priority order (rank = index + 1). */
export const TOP100_INSTITUTIONS: InstitutionRecord[] = TOP100_IDS.map((id) => {
  const record = byId.get(id);
  if (!record) throw new Error(`Top 100 institution id not in dataset: ${id}`);
  return record;
});

export interface InstitutionImage {
  /** Wikimedia Commons Special:FilePath URL (standard width). */
  src: string;
  /** Commons file page for provenance. */
  filePage: string;
  /** Author + licence credit shown under the image. */
  credit: string;
  licence: string;
  /** What the photo actually depicts (honest label). */
  alt: string;
}

/**
 * Verified free-licence images only, per-file author + licence checked
 * on Wikimedia Commons 2026-12-19. Institutions without an entry show
 * the honest under-update placeholder — never a foreign substitute,
 * never AI, never an unlicensed official-site photo.
 */
export const INSTITUTION_IMAGES: Record<string, InstitutionImage> = {
  'bma': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Main_Gate_of_BMA_1.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Main_Gate_of_BMA_1.jpg',
    credit: 'কামরুল ইসলাম শাহীন, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Main gate, Bangladesh Military Academy, Bhatiary',
  },
  'bna': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Portal_of_Bangladesh_Naval_Academy_(01).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Portal_of_Bangladesh_Naval_Academy_(01).jpg',
    credit: 'Roy Upam, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Portal/gate of Bangladesh Naval Academy, Chattogram',
  },
  'bafa': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BAFA_Cadets_at_training.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BAFA_Cadets_at_training.jpg',
    credit: 'Bangladesh Air Force, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'BAFA cadets at arms training',
  },
  'mist': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Amithasansisir2_MIST.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Amithasansisir2_MIST.jpg',
    credit: 'Minzamamulislamkhan, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'MIST Admin Building front view, Dhaka',
  },
  'afmc': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Academic_building_of_Armed_Forces_Medical_College_(Bangladesh).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Academic_building_of_Armed_Forces_Medical_College_(Bangladesh).jpg',
    credit: '787 Mamun, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'AFMC (Bangladesh) academic building',
  },
  'bangladesh-military-museum': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangabandhu_Military_Museum_(Front_View).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Bangabandhu_Military_Museum_(Front_View).jpg',
    credit: 'NiloyBCPSC, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Front view of Bangladesh Military Museum, Bijoy Sarani',
  },
  'bup': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BUP_Front.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BUP_Front.jpg',
    credit: 'Rezaur R. Deepto, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Front of Bangladesh University of Professionals building',
  },
  'bncc': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BNCC_women_cadet_in_uniform.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BNCC_women_cadet_in_uniform.jpg',
    credit: 'Nahid.rajbd, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'BNCC cadet in uniform',
  },
  'birc': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Infantry_Regimental_Centre_Corps_Reunion_Parade_Rajshahi_Cantonment_2017-02-16.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Bangladesh_Infantry_Regimental_Centre_Corps_Reunion_Parade_Rajshahi_Cantonment_2017-02-16.jpg',
    credit: 'Press Information Department, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'BIRC Corps Reunion Parade, Rajshahi Cantonment',
  },
  'bns-issa-khan': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Portal_of_BNS_Issa_Khan_(01).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Portal_of_BNS_Issa_Khan_(01).jpg',
    credit: 'Moheen Reeyad, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Portal of BNS Issa Khan, Chattogram',
  },
  'bns-shaheed-moazzam': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Moazzem_National_Standard_Presentation_Ceremony_Kaptai_Parade_Ground_2021-11-04_(PID-0026715).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BNS_Moazzem_National_Standard_Presentation_Ceremony_Kaptai_Parade_Ground_2021-11-04_(PID-0026715).jpg',
    credit: 'Press Information Department, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'National Standard ceremony, BNS Shaheed Moazzam parade ground, Kaptai',
  },
  'bns-titumir': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_BNS_Titumir_National_Standard_Award_Ceremony_2019-10-02_(PID-0036748).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Bangladesh_Navy_BNS_Titumir_National_Standard_Award_Ceremony_2019-10-02_(PID-0036748).jpg',
    credit: 'Press Information Department, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'National Standard ceremony at BNS Titumir parade ground, Khulna',
  },
  'baf-shaheen-kurmitola': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BAF_Shaheen_College_Kurmitola_Campus_Front_View.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BAF_Shaheen_College_Kurmitola_Campus_Front_View.jpg',
    credit: 'Masnoon Abrar (মাসনুন আবরার), CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Campus front view, BAF Shaheen College Kurmitola (2025)',
  },
  'cmh-cumilla': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Brigadier_General_Sakhawat_Hossain_Inquires_About_Injured_Students_Cumilla_CMH_2024-08-31_(PID-0006662).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Brigadier_General_Sakhawat_Hossain_Inquires_About_Injured_Students_Cumilla_CMH_2024-08-31_(PID-0006662).jpg',
    credit: 'Press Information Department, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'Visit inside Cumilla CMH',
  },
  'baf-shaheen-chattogram': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/BAF_Shaheen_College_Chattogram_front_view.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:BAF_Shaheen_College_Chattogram_front_view.jpg',
    credit: 'M. Ishmam Abdullah, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Front view, BAF Shaheen College Chattogram',
  },
  'cadet-college-faujdarhat': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Faujdarhat_Cadet_College_Front_View.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Faujdarhat_Cadet_College_Front_View.jpg',
    credit: 'Rafi Bin Tofa, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Front view, Faujdarhat Cadet College',
  },
  'cadet-college-mirzapur': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Administrative_building%2C_Mirzapur_Cadet_College%2C_2007.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Administrative_building%2C_Mirzapur_Cadet_College%2C_2007.jpg',
    credit: 'Hermitage17, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'Administration building, Mirzapur Cadet College (2007)',
  },
  'cadet-college-jhenaidah': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jcc_Academic_Block.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Jcc_Academic_Block.jpg',
    credit: 'Mrislamreaz, CC BY-SA 3.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 3.0',
    alt: 'Academic block, Jhenaidah Cadet College',
  },
  'cadet-college-rajshahi': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Academic_Block_of_RCC.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Academic_Block_of_RCC.jpg',
    credit: 'Rajshahi Cadet College, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Academic block, Rajshahi Cadet College',
  },
  'cadet-college-cumilla': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cumilla_Cadet_College_2018-09-22_(2).jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Cumilla_Cadet_College_2018-09-22_(2).jpg',
    credit: 'Shahidul Hasan Roman, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Cumilla Cadet College campus',
  },
  'cadet-college-rangpur': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/CCR_academic_building.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:CCR_academic_building.jpg',
    credit: 'Shafeey, CC BY-SA 3.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 3.0',
    alt: 'Main academic building, Rangpur Cadet College',
  },
  'cadet-college-sylhet': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sylhet_cadet_college_.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Sylhet_cadet_college_.jpg',
    credit: 'Hussen Mahbub, CC BY-SA 3.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 3.0',
    alt: 'Sylhet Cadet College (sole file in its Commons category; sparse description)',
  },
  'cadet-college-barishal': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Barishal_Cadet_College_Administration_Building.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Barishal_Cadet_College_Administration_Building.jpg',
    credit: 'Nfdul, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Administration building, Barishal Cadet College',
  },
  'cadet-college-mymensingh-girls': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Entrance_of_Mymensingh_Girls%27_Cadet_College_01.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Entrance_of_Mymensingh_Girls%27_Cadet_College_01.jpg',
    credit: 'Rocky Masum, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Main entrance, Mymensingh Girls\' Cadet College',
  },
  'cadet-college-feni-girls': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Feni_Girls_Cadet_College_administrative_building.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Feni_Girls_Cadet_College_administrative_building.jpg',
    credit: 'A junaid alam khan, Public domain — via Wikimedia Commons',
    licence: 'Public domain',
    alt: 'Administration building, Feni Girls\' Cadet College',
  },
  'cadet-college-joypurhat-girls': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Academy_bldg%2C_Joypurhat_girls%27_cadet_college.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Academy_bldg%2C_Joypurhat_girls%27_cadet_college.jpg',
    credit: 'Kaikobad, CC BY-SA 3.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 3.0',
    alt: 'Academic block, Joypurhat Girls\' Cadet College',
  },
  'cantonment-dhaka': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Birsreshto_Shaheed_Jahangir_Gate.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Birsreshto_Shaheed_Jahangir_Gate.jpg',
    credit: 'Ali Haidar Khan, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Bir Sreshtho Shaheed Jahangir Gate, Dhaka Cantonment',
  },
  'cantonment-savar': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Savar_Cantonment.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Savar_Cantonment.jpg',
    credit: 'আদিব এহসান, CC BY-SA 3.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 3.0',
    alt: 'Savar Cantonment',
  },
  'cantonment-rangpur': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rangpur_Cantonment.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Rangpur_Cantonment.jpg',
    credit: 'Ruhan, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Rangpur Cantonment gate',
  },
  'cantonment-rajshahi': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rajshahi_Cantonment_gate.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Rajshahi_Cantonment_gate.jpg',
    credit: 'Mainul2204, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Rajshahi Cantonment gate',
  },
  'cantonment-cumilla': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cumilla_Cantonment_in_2022.01.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Cumilla_Cantonment_in_2022.01.jpg',
    credit: 'CAPTAIN RAJU, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Cumilla Cantonment',
  },
  'cantonment-chattogram': {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Chattagram_Cantonment_Road.jpg?width=500',
    filePage: 'https://commons.wikimedia.org/wiki/File:Chattagram_Cantonment_Road.jpg',
    credit: 'চিত্রকথক, CC BY-SA 4.0 — via Wikimedia Commons',
    licence: 'CC BY-SA 4.0',
    alt: 'Chattogram Cantonment road',
  },
};
