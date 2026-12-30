import type { EquipmentItem, EquipmentStatus } from '../types/tactical';

/**
 * Phase 7 equipment fields.
 *
 * The catalogue's sourced text (manufacturerOrigin, specifications,
 * description, publicVerificationStatus) is the evidence. These helpers
 * split it into explicit manufacturer / country / introduced / status
 * fields WITHOUT inventing anything: when the sourced text does not say,
 * the field honestly reads "Not publicly documented".
 */

export const NOT_DOCUMENTED = 'Not documented in current record';
export const NOT_DOCUMENTED_BN = 'প্রকাশ্যে নথিভুক্ত নয়';

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, { en: string; bn: string; className: string }> = {
  current: { en: 'Current', bn: 'বর্তমান', className: 'bg-emerald-950 text-emerald-300 border-emerald-700' },
  ordered: { en: 'Ordered — not yet delivered', bn: 'অর্ডার হয়েছে — এখনো আসেনি', className: 'bg-sky-950 text-sky-200 border-sky-700' },
  historical: { en: 'Historical', bn: 'ঐতিহাসিক', className: 'bg-stone-900 text-stone-300 border-stone-600' },
  retired: { en: 'Retired', bn: 'অবসরপ্রাপ্ত', className: 'bg-stone-900 text-stone-400 border-stone-700' },
  'proposed-reported': { en: 'Proposed / reported', bn: 'প্রস্তাবিত / প্রতিবেদিত', className: 'bg-sky-950/60 text-sky-300 border-sky-800/60' },
  unconfirmed: { en: 'Unconfirmed', bn: 'অনিশ্চিত', className: 'bg-amber-950/50 text-amber-300 border-amber-800/60' },
};

export const EQUIPMENT_STATUSES: EquipmentStatus[] = [
  'current', 'ordered', 'historical', 'retired', 'proposed-reported', 'unconfirmed',
];

/**
 * Explicit per-item status where the catalogue text itself flags it.
 * Everything else is classified from its own sourced verification text;
 * merely planned types (Eurofighter LOI, JF-17, T-129, UH-60, RQ-21)
 * are deliberately NOT catalogue items. A signed but undelivered type
 * such as J-10CE carries the explicit ordered status in its own record.
 */
const FIELD_OVERRIDES: Record<string, Partial<EquipmentFields>> = {
  'equip-khan-jahan-ali': { manufacturer: NOT_DOCUMENTED, countryOfOrigin: NOT_DOCUMENTED },
  'equip-durjoy-tank': { manufacturer: 'Bangladesh Army 902 Central Workshop (upgrade, Norinco partnership)', countryOfOrigin: 'Bangladesh / China' },
  'equip-bns-shadhinota': { countryOfOrigin: 'China' },
  'equip-vt-5bd': { countryOfOrigin: 'China' },
  'equip-bns-dhaleshwari': { manufacturer: 'Hall, Russell & Company' },
  'equip-bns-bijoy': { manufacturer: 'Hall, Russell & Company' },
  'equip-gm-403m': { manufacturer: 'Thales Ground Master family (reported; not named by ISPR)' },
  'equip-c130j': { countryOfOrigin: 'United States (ex-UK RAF aircraft)' },
};

const STATUS_OVERRIDES: Record<string, EquipmentStatus> = {
  'equip-m101-howitzer': 'unconfirmed', // "status uncertain in open lists"
  'equip-falco-uav': 'unconfirmed',
  'equip-infantry-soldier-system': 'proposed-reported', // programme, rollout unverified
};

export function equipmentStatus(eq: EquipmentItem): EquipmentStatus {
  if (eq.status) return eq.status;
  const override = STATUS_OVERRIDES[eq.id];
  if (override) return override;
  const text = `${eq.name} ${eq.publicVerificationStatus} ${eq.description}`.toLowerCase();
  if (/status uncertain|unconfirmed|not confirmed|unverified/.test(text)) return 'unconfirmed';
  if (/proposed|reported acquisition|letter of intent|on order|planned/.test(text) && !/in service|active/.test(text)) {
    return 'proposed-reported';
  }
  if (/\bretired\b|withdrawn from service|decommissioned/.test(text)) return 'retired';
  if (/historical|formerly operated|no longer in service/.test(text)) return 'historical';
  return 'current';
}

const COUNTRIES = [
  'Bangladesh', 'China', 'Russia', 'Soviet Union', 'United States', 'USA', 'United Kingdom', 'UK',
  'Turkey', 'Türkiye', 'Serbia', 'Yugoslavia', 'India', 'Pakistan', 'South Korea', 'Korea', 'Japan',
  'Germany', 'France', 'Italy', 'Spain', 'Switzerland', 'Austria', 'Belgium', 'Argentina', 'Brazil',
  'Ukraine', 'Slovenia', 'Slovakia', 'Australia', 'Czech Republic', 'Netherlands', 'Scotland',
  'South Africa', 'Canada', 'Poland', 'Bulgaria', 'Romania', 'Sweden', 'Norway', 'Finland', 'Israel',
  'Singapore', 'Indonesia', 'Malaysia', 'Thailand', 'Vietnam', 'Myanmar', 'Nepal', 'Sri Lanka', 'Europe',
];

function findCountries(text: string): string[] {
  const found: string[] = [];
  for (const c of COUNTRIES) {
    if (new RegExp(`\\b${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(text) && !found.includes(c)) {
      // Normalise abbreviations so the field reads cleanly.
      const norm = c === 'USA' ? 'United States' : c === 'UK' ? 'United Kingdom' : c;
      if (!found.includes(norm)) found.push(norm);
    }
  }
  // "United States" also matches nothing else; drop bare "Korea" if South Korea present.
  return found.filter((c) => !(c === 'Korea' && found.includes('South Korea')));
}

export interface EquipmentFields {
  status: EquipmentStatus;
  manufacturer: string;
  countryOfOrigin: string;
  introducedPeriod: string;
}

export function equipmentFields(eq: EquipmentItem): EquipmentFields {
  const origin = (eq.manufacturerOrigin ?? '').trim();

  // Country: explicit field wins; else countries named in the sourced
  // manufacturerOrigin text; else honestly not documented.
  const countries = findCountries(origin);
  const countryOfOrigin = eq.countryOfOrigin ?? (countries.length ? countries.join(' / ') : NOT_DOCUMENTED);

  // Manufacturer: explicit field wins; else the part of manufacturerOrigin
  // before the country/comma, only when it is not itself just a country or
  // a "not stated" note.
  let manufacturer = eq.manufacturer;
  if (!manufacturer) {
    if (!origin || /not stated|not publicly/i.test(origin)) {
      manufacturer = NOT_DOCUMENTED;
    } else {
      const head = origin.split(',')[0].split('(')[0].replace(/^Built by /i, '').trim();
      const headParts = head.split('/').map((x) => x.trim());
      const headIsCountry = headParts.every((part) =>
        COUNTRIES.some((c) => part.toLowerCase() === c.toLowerCase()),
      );
      manufacturer = head && !headIsCountry ? head : NOT_DOCUMENTED;
    }
  }

  // Introduced/acquisition period: explicit field, else a specifications
  // entry that names it, else a dated induction phrase in the sourced
  // description/verification text. Never guessed from the type's age.
  let introducedPeriod = eq.introducedPeriod;
  if (!introducedPeriod) {
    const specEntry = Object.entries(eq.specifications ?? {}).find(([k, v]) =>
      /introduc|commission|acquir|deliver|induct|entered/i.test(k) && /\b(19|20)\d{2}\b/.test(v),
    );
    if (specEntry) {
      introducedPeriod = specEntry[1];
    } else {
      const text = `${eq.publicVerificationStatus} ${eq.description} ${Object.values(eq.specifications ?? {}).join(' ')}`;
      const m = text.match(
        /(commissioned|inducted|introduced|acquired|delivered|entered service|joined|ordered|procured|inaugurated)[^.;]{0,60}?\b(19|20)\d{2}\b/i,
      );
      introducedPeriod = m ? m[0].trim() : NOT_DOCUMENTED;
    }
  }

  return { status: equipmentStatus(eq), manufacturer, countryOfOrigin, introducedPeriod, ...FIELD_OVERRIDES[eq.id] };
}
