/**
 * Go BD Army Data Models and Types
 *
 * Trust fields: `lastVerified` is the date (ISO, e.g. '2026-12-12') a record's
 * facts were last checked against a source, or the marker
 * 'pre-2026-12 — recheck pending' where the check date is genuinely unknown.
 * `sourceUrl` is an optional link to the source (only when a real URL is known).
 */

export type ForceType = 'Bangladesh Army' | 'Bangladesh Navy' | 'Bangladesh Air Force';

export interface ServiceChief {
  rank: string;
  name: string;
  honours: string;
  title: string;
  since: string;
  bio?: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
  portrait?: string;
  portraitCredit?: string;
}

export interface DefenseForce {
  id: string;
  name: ForceType;
  nativeName: string;
  established: string;
  motto: string;
  nativeMotto: string;
  headquarters: string;
  commanderTitle: string;
  chief?: ServiceChief;
  officialColors: string[];
  bannerImage: string;
  overview: string;
  role: string;
  keyBases: string[];
  personnelEstimate: string;
  historicalFoundation: string;
  officialPortal: string;
}

export type RankCategory = 
  | 'Commissioned Officer' 
  | 'Junior Commissioned Officer' 
  | 'Non-Commissioned Officer' 
  | 'Other Rank';

export interface RankItem {
  id: string;
  name: string;
  nativeName: string;
  force: ForceType;
  category: RankCategory;
  hierarchyLevel: number; // 1 (Highest) to 18 (Entry level)
  insigniaDescription: string;
  insigniaType: 'general' | 'officer' | 'jco' | 'nco' | 'soldier';
  starsCount?: number;
  hasShapla?: boolean;
  hasSwords?: boolean;
  hasAnchor?: boolean;
  hasEagle?: boolean;
  stripesCount?: number;
  generalResponsibilities: string[];
  careerLevel: string;
  equivalentArmy: string;
  equivalentNavy: string;
  equivalentAirForce: string;
  associatedUniform: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface PostRole {
  id: string;
  title: string;
  force: ForceType | 'Joint / Armed Forces';
  /** Named holder ONLY where verified current from an official/ISPR source. */
  holder?: string;
  holderSince?: string;
  department: string;
  rankEligibility: string;
  description: string;
  keyDuties: string[];
  requiredSkills: string[];
  relatedUniform: string;
  relatedEquipment: string[];
  relatedBadges: string[];
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export type UniformCategory = 
  | 'Combat & Field Dress' 
  | 'Service / Office Dress' 
  | 'Ceremonial / Full Dress' 
  | 'Mess Dress' 
  | 'Specialist / Flight Suit'
  | 'Naval Working Dress'
  | 'Cadet / Training Dress'
  | 'Peacekeeping Dress'
  | 'Headgear & Insignia'
  | 'PT / Sports Dress';

export interface UniformItem {
  id: string;
  name: string;
  nativeName?: string;
  banglaSummary?: string;
  force: ForceType | 'Joint / Armed Forces';
  category: UniformCategory;
  image: string;
  imageCredit?: string;
  headgear?: string;
  components?: string[];
  footwear?: string;
  variations?: string[];
  photoContext?: string;
  entryKind?: 'uniform' | 'guide';
  colors: string[];
  colorHexes: string[];
  purpose: string;
  wearOccasions: string[];
  associatedRanks: string;
  insigniaAndAccessories: string[];
  description: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export type BadgeCategory = 
  | 'Rank Insignia' 
  | 'Qualification & Specialist' 
  | 'Service Badge' 
  | 'National Gallantry Decoration' 
  | 'Unit Insignia';

export interface BadgeItem {
  id: string;
  name: string;
  nativeName?: string;
  force: ForceType | 'Joint / Armed Forces';
  category: BadgeCategory;
  meaning: string;
  eligibility: string;
  ribbonColors?: string[];
  iconType: 'parachute' | 'wings' | 'submarine' | 'cross' | 'star' | 'crest' | 'shield' | 'swords';
  image?: string;
  imageCredit?: string;
  description: string;
  relatedRank?: string;
  relatedRole?: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export type EquipmentCategory = 
  | 'Aviation & Combat Aircraft' 
  | 'Naval Fleet & Surface Vessels' 
  | 'Armored Vehicles & Tanks' 
  | 'Air Defense & Missiles' 
  | 'Infantry & Small Arms'
  | 'Artillery & Rocket Systems'
  | 'Sensors, Radar & Comms' 
  | 'Naval Weapons & Systems'
  | 'Engineering, Logistics & Support'
  | 'Protective & Tactical Gear';

/** Honest label for what an equipment image actually shows. */
export type PhotoKind =
  | 'bangladesh'      // photograph of a Bangladesh unit/item
  | 'representative'  // photograph of the same type in other service / civil use
  | 'similar'         // photograph of a similar variant or related item, not this one
  | 'schematic'       // line drawing, diagram or model/mockup
  | 'illustration'    // generic illustration, not a photograph of the item
  | 'placeholder';    // no verified free-licence image yet

/**
 * Honest service-status taxonomy (Phase 7). Planned types are never
 * shown as in service; uncertain items are labelled unconfirmed.
 */
export type EquipmentStatus =
  | 'current'            // documented in Bangladesh service in open sources
  | 'ordered'            // signed procurement agreement, not yet delivered/in service
  | 'historical'         // formerly operated, kept for heritage context
  | 'retired'            // documented as withdrawn/decommissioned
  | 'proposed-reported'  // reported/proposed acquisition, not in service
  | 'unconfirmed';       // listed in open sources, status uncertain

export interface EquipmentItem {
  id: string;
  name: string;
  nativeName?: string;
  category: EquipmentCategory;
  force: ForceType;
  image: string;
  photoKind: PhotoKind;
  photoCredit?: string;
  /** For Similar/Representative/Illustration images: exactly how the pictured item differs. */
  photoDifference?: string;
  photoDifferenceBn?: string;
  description: string;
  descriptionBn?: string;
  generalPurpose: string;
  manufacturerOrigin: string;
  /**
   * Phase 7 explicit fields. Optional in data: when absent they are
   * derived conservatively from the sourced manufacturerOrigin /
   * specifications / verification text (see utils/equipmentFields.ts),
   * reading "Not publicly documented" rather than guessing.
   */
  manufacturer?: string;
  countryOfOrigin?: string;
  introducedPeriod?: string;
  status?: EquipmentStatus;
  specifications: { [key: string]: string };
  relatedRole: string;
  publicVerificationStatus: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
  sourceUrls?: { label: string; url: string }[];
}

export interface CapabilityItem {
  id: string;
  title: string;
  force: ForceType | 'Joint Armed Forces';
  domain: string;
  image?: string;
  imageCredit?: string;
  description: string;
  keyAssets: string[];
  verifiedStatistic: {
    value: string;
    label: string;
    source: string;
  };
  operationalHighlights: string[];
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface CareerPathway {
  id: string;
  title: string;
  force: ForceType;
  category: 'Commissioned Officer' | 'Specialist Entry' | 'Soldier / Sailor / Airman' | 'Female Officer Stream';
  image?: string;
  imageCredit?: string;
  entryRoute: string;
  overview: string;
  /** Bangla summary (Phase 7). Long criteria stay in English + official circular. */
  overviewBn?: string;
  /** Explicit Phase 7 depth fields; "see official circular" where not reproduced. */
  ageRequirement?: string;
  applicationProcess?: string;
  medicalStandard?: string;
  eligibilityEducation: string[];
  physicalStandards: string[];
  selectionSteps: string[];
  trainingAcademy: string;
  trainingDuration: string;
  officialPortalUrl: string;
  additionalPortalUrl?: string;
  additionalPortalLabel?: string;
  circularUrl?: string;
  circularLabel?: string;
  circularDate?: string;
  status?: 'open' | 'closed' | 'check-portal';
  relatedRank: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface ArchivalExhibitItem {
  id: string;
  accessionNumber: string;
  title: string;
  nativeTitle?: string;
  force: ForceType | 'Joint Armed Forces' | 'National Defense Heritage';
  era: '1971 Liberation War' | 'Post-Independence & 1970s' | '1980-2000 Modernization' | '2000-Present Forces Goal 2030';
  category: 'Museum Showcase' | 'Fleet & Warships' | 'Aviation & Pilots' | 'Special Forces & Commandos' | 'Insignia & Regalia' | 'Leadership & Heritage' | 'Humanitarian & Peacekeeping';
  image: string;
  photoCredit?: string;
  photoSource?: string;
  photoKind?: string;
  curatorialSummary: string;
  storyBehindTheImage: string;
  technicalContext?: string;
  locationOrUnit?: string;
  dateOrPeriod?: string;
  significance: string;
  tags: string[];
}

export interface ComparisonItem {
  id: string;
  type: 'rank' | 'uniform' | 'equipment' | 'career';
  data: any;
}

export interface HistoryTimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
  /** Phase 6 timeline depth: sorting + era/service filters + Bangla title. */
  year?: number;
  era?: 'Roots' | 'Liberation War' | 'Build-up' | 'Peacekeeping & Service' | 'Modernization' | 'People & Institutions';
  service?: 'Army' | 'Navy' | 'Air Force' | 'Joint';
  titleBn?: string;
}

export interface ServiceGuideInventoryItem {
  name: string;
  role: string;
  service: ForceType;
  image: string;
  photoNote?: string;
  photoCredit: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface ServiceGuideInventoryGroup {
  id: string;
  title: string;
  summary: string;
  items: ServiceGuideInventoryItem[];
}

export interface ServiceGuideOrgLevel {
  tier: number;
  levelName: string;
  oneLineRole: string;
  examples: string[];
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface ServiceGuideImpactCard {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlightStat?: string;
  image: string;
  photoCredit: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface ServiceGuideFuturePlan {
  title: string;
  category: string;
  statusLabel: string;
  summary: string;
  source: string;
  lastVerified?: string;
  sourceUrl?: string;
}

export interface ServiceGuide {
  forceId: 'army' | 'navy' | 'air-force';
  name: ForceType;
  nativeName: string;
  tagline: string;
  atAGlance: {
    founded: string;
    foundedSource: string;
    size: string;
    sizeSource: string;
    headquarters: string;
    motto: string;
    nativeMotto: string;
    chiefTitle: string;
    mainBases: string[];
    officialPortal: string;
  };
  whatWeHave: ServiceGuideInventoryGroup[];
  howItIsOrganised: {
    intro: string;
    levels: ServiceGuideOrgLevel[];
  };
  whatWeGain: ServiceGuideImpactCard[];
  whatWeWillDo: {
    intro: string;
    plans: ServiceGuideFuturePlan[];
  };
  sources: { label: string; url?: string }[];
}
