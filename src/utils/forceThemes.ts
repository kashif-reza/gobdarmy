/**
 * Vector Color Palettes for Bangladesh Defense Forces
 * Grounded in authentic military specifications and user-provided vector palettes:
 * 1. Navy: Deep Naval Blue (#0E2F76), Sea Mist Blue (#AAC0E1), Naval White (#F5FEFF), Abyssal Navy (#071533)
 * 2. Air Force: Aerial Flight Blue (18-4250 TCX #006EA5), Cockpit Slate (19-4324 TCX #234253), Sky Haze (12-4805 TCX #C2D3DE), Stealth Asphalt (19-3911 TCX #28282D)
 * 3. Army: MSU Green (#18453B), Camouflage Green (#78866B), Davy Grey (#555555), Onyx (#0F0F0F), Platinum (#E5E4E2)
 */

export interface ColorSwatch {
  name: string;
  hex: string;
  tcxCode?: string;
  role: 'primary' | 'secondary' | 'accent' | 'neutral-dark' | 'neutral-light';
  description: string;
}

export interface ForceTheme {
  id: 'army' | 'navy' | 'air-force';
  name: string;
  vectorTitle: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  darkBase: string;
  lightAccent: string;
  badgeGradient: string;
  borderClass: string;
  bgGlowClass: string;
  swatches: ColorSwatch[];
}

export const FORCE_THEMES: Record<'army' | 'navy' | 'air-force', ForceTheme> = {
  // Vector 1: NAVY
  navy: {
    id: 'navy',
    name: 'Bangladesh Navy',
    vectorTitle: 'Vector 1: Maritime Naval Vector',
    primaryColor: '#0E2F76', // Deep Naval Blue
    secondaryColor: '#AAC0E1', // Sea Mist Blue
    accentColor: '#F5FEFF', // Naval Foam White
    darkBase: '#071533', // Abyssal Oceanic Base
    lightAccent: '#F5FEFF',
    badgeGradient: 'from-[#0E2F76] via-[#163f91] to-[#AAC0E1]',
    borderClass: 'border-[#AAC0E1]/40 hover:border-[#AAC0E1]',
    bgGlowClass: 'bg-[#0E2F76]/15',
    swatches: [
      {
        name: 'Deep Naval Blue',
        hex: '#0E2F76',
        role: 'primary',
        description: 'True Navy blue worn on winter service dress, warship hull markings, and maritime ensign ribbon.'
      },
      {
        name: 'Sea Mist Blue',
        hex: '#AAC0E1',
        role: 'secondary',
        description: 'Coastal maritime sky and coastal patrol vessel light tone seen in littoral operations.'
      },
      {
        name: 'Naval White',
        hex: '#F5FEFF',
        role: 'neutral-light',
        description: 'Pristine white worn on Summer Service Dress No. 1 and formal ceremonial appointments.'
      },
      {
        name: 'Abyssal Oceanic Navy',
        hex: '#071533',
        role: 'neutral-dark',
        description: 'Deep maritime night watch tone for Combat Information Center (CIC) bridge systems.'
      }
    ]
  },

  // Vector 2: AIR FORCE
  'air-force': {
    id: 'air-force',
    name: 'Bangladesh Air Force',
    vectorTitle: 'Vector 2: Blue Aviation Tactical Camouflage',
    primaryColor: '#006EA5', // 18-4250 TCX Aerial Blue
    secondaryColor: '#234253', // 19-4324 TCX Deep Stratosphere Slate
    accentColor: '#C2D3DE', // 12-4805 TCX Sky Haze
    darkBase: '#28282D', // 19-3911 TCX Stealth Night Fighter
    lightAccent: '#C2D3DE',
    badgeGradient: 'from-[#006EA5] via-[#234253] to-[#C2D3DE]',
    borderClass: 'border-[#006EA5]/50 hover:border-[#006EA5]',
    bgGlowClass: 'bg-[#006EA5]/15',
    swatches: [
      {
        name: 'Aerial Blue',
        hex: '#006EA5',
        tcxCode: '18-4250 TCX',
        role: 'primary',
        description: 'Vibrant tactical cobalt blue of the BAF Aviation camouflage scheme and roundel.'
      },
      {
        name: 'Cockpit Slate',
        hex: '#234253',
        tcxCode: '19-4324 TCX',
        role: 'secondary',
        description: 'Deep oceanic air slate tone for high-altitude air superiority fighter liveries.'
      },
      {
        name: 'Sky Haze',
        hex: '#C2D3DE',
        tcxCode: '12-4805 TCX',
        role: 'neutral-light',
        description: 'Low-visibility cloud haze tone for airframe underside counter-shading.'
      },
      {
        name: 'Stealth Asphalt',
        hex: '#28282D',
        tcxCode: '19-3911 TCX',
        role: 'neutral-dark',
        description: 'Anti-radar stealth black-charcoal used on avionics panels and night operations.'
      }
    ]
  },

  // Vector 3: ARMY
  army: {
    id: 'army',
    name: 'Bangladesh Army',
    vectorTitle: 'Vector 3: Woodland Camouflage Tactical Vector',
    primaryColor: '#18453B', // MSU Green
    secondaryColor: '#78866B', // Camouflage Green
    accentColor: '#E5E4E2', // Platinum
    darkBase: '#0F0F0F', // Onyx
    lightAccent: '#E5E4E2',
    badgeGradient: 'from-[#18453B] via-[#78866B] to-[#555555]',
    borderClass: 'border-[#78866B]/50 hover:border-[#18453B]',
    bgGlowClass: 'bg-[#18453B]/20',
    swatches: [
      {
        name: 'MSU Green',
        hex: '#18453B',
        role: 'primary',
        description: 'Deep forest bottle green symbolizing Bangladesh flora, national flag field, and army service beret.'
      },
      {
        name: 'Camouflage Green',
        hex: '#78866B',
        role: 'secondary',
        description: 'Mid olive-drab tactical camouflage tone for delta terrain and field webbings.'
      },
      {
        name: 'Davy Grey',
        hex: '#555555',
        role: 'neutral-dark',
        description: 'Medium charcoal grey used on tactical equipment hardware, buckles, and boots.'
      },
      {
        name: 'Onyx',
        hex: '#0F0F0F',
        role: 'neutral-dark',
        description: 'Matte black shadow tone for tactical plate carriers, night operations, and weapon finish.'
      },
      {
        name: 'Platinum',
        hex: '#E5E4E2',
        role: 'neutral-light',
        description: 'Clean platinum white-grey for insignia star pips, collar flashes, and text contrasts.'
      }
    ]
  }
};
