/**
 * Eyes in the Sky 2.0 — educational radar & surveillance data.
 * General educational level only. No operational frequencies, locations,
 * coverage maps or performance figures for Bangladesh systems beyond what
 * the existing equipment catalogue already publishes with sources.
 * All scope targets in the UI are simulated and labelled as such.
 */

export interface RadarModule {
  id: string; name: string; nameBn: string; tagline: string; taglineBn: string;
  what: string; how: string; purpose: string; components: string[];
  applications: string; history: string; sourceLabel: string; sourceUrl: string;
}

export const RADAR_MODULES: RadarModule[] = [
  {
    id: 'psr', name: 'Primary Surveillance Radar (PSR)', nameBn: 'প্রাইমারি সার্ভেইল্যান্স রাডার',
    tagline: 'Sees reflections from the aircraft itself — no cooperation needed.',
    taglineBn: 'বিমানের নিজের প্রতিফলন দেখে — সহযোগিতা লাগে না।',
    what: 'A radar that transmits radio pulses and listens for echoes bouncing off an aircraft, ship or terrain. The echo alone gives position; the target does not need to reply.',
    how: 'A rotating antenna sends short pulses. The time for an echo to return gives distance (range), and the antenna direction gives bearing. Repeated sweeps build moving tracks.',
    purpose: 'Independent detection and tracking, including aircraft that are not broadcasting or have a failed transponder.',
    components: ['Transmitter', 'Rotating antenna', 'Receiver', 'Signal processor', 'Display / tracker'],
    applications: 'Civil air-traffic surveillance alongside secondary radar; publicly documented military air-defence early warning, including long-range air-surveillance radars of the kind Bangladesh inaugurated in 2025 (see equipment below).',
    history: 'Developed in the 1930s–40s (Britain’s Chain Home, US and German sets) and matured through the Cold War into modern solid-state and AESA designs.',
    sourceLabel: 'FAA — surveillance systems overview', sourceUrl: 'https://www.faa.gov/air_traffic/technology',
  },
  {
    id: 'ssr', name: 'Secondary Surveillance Radar (SSR)', nameBn: 'সেকেন্ডারি সার্ভেইল্যান্স রাডার',
    tagline: 'Asks the aircraft who it is — and the transponder answers.',
    taglineBn: 'বিমানকে জিজ্ঞেস করে সে কে — ট্রান্সপন্ডার উত্তর দেয়।',
    what: 'A cooperative system: the ground station interrogates an aircraft transponder, which replies with identity and altitude codes.',
    how: 'The interrogator sends a coded question; the transponder answers on a paired frequency. Mode S adds selective addressing so each aircraft can be questioned individually.',
    purpose: 'Identification, altitude reporting and traffic management in busy civil airspace.',
    components: ['Interrogator antenna (often atop the PSR)', 'Aircraft transponder', 'Decoder', 'ATC display system'],
    applications: 'Civil air traffic control worldwide; identification friend-or-foe (IFF) is the military relative of the same idea, with protected modes.',
    history: 'Grew from Second World War IFF into civil SSR in the 1950s–60s, then Mode S and ADS-B extended the cooperative idea.',
    sourceLabel: 'ICAO — surveillance guidance (public summaries)', sourceUrl: 'https://www.icao.int/safety/airnavigation/Pages/default.aspx',
  },
  {
    id: 'weather', name: 'Weather Radar', nameBn: 'আবহাওয়া রাডার',
    tagline: 'Reads rain, storms and wind inside clouds.',
    taglineBn: 'মেঘের ভেতরের বৃষ্টি, ঝড় ও বাতাস পড়ে।',
    what: 'A radar tuned to detect precipitation — raindrops, hail and snow — rather than aircraft.',
    how: 'Echo strength shows rainfall intensity; Doppler shift shows motion toward or away from the radar, revealing wind patterns and storm rotation. Dual-polarisation adds shape information about hydrometeors.',
    purpose: 'Storm and cyclone warning, flood forecasting, aviation safety and agriculture.',
    components: ['Parabolic antenna in a radome', 'Transmitter/receiver', 'Doppler processor', 'Weather display & warning products'],
    applications: 'National meteorological services, airports (wind-shear detection) and disaster management — vital in cyclone-prone coastal Bangladesh.',
    history: 'Wartime radar operators noticed weather echoes in the 1940s; dedicated meteorological radars and Doppler networks followed from the 1950s–90s.',
    sourceLabel: 'NOAA / NWS — Doppler weather radar education', sourceUrl: 'https://www.weather.gov/jetstream/doppler',
  },
  {
    id: 'maritime', name: 'Maritime Radar', nameBn: 'সামুদ্রিক রাডার',
    tagline: 'A ship’s eyes in fog, rain and darkness.',
    taglineBn: 'কুয়াশা, বৃষ্টি ও অন্ধকারে জাহাজের চোখ।',
    what: 'Shipborne and coastal radar that detects other vessels, coastline, buoys and hazards.',
    how: 'A rotating scanner (often an open bar antenna) sweeps the sea surface; echoes are plotted relative to the ship, with tracking aids estimating other vessels’ course and closest approach.',
    purpose: 'Collision avoidance, navigation, port traffic management and coastal surveillance.',
    components: ['Scanner antenna', 'Transceiver', 'Display with chart overlay', 'Tracking (ARPA) processor'],
    applications: 'Merchant shipping, fishing fleets, coast guards and navies; vessel traffic services in busy ports and straits.',
    history: 'Naval radar transformed sea warfare in the 1940s; civil marine radar became standard for commercial shipping in the following decades.',
    sourceLabel: 'IMO — navigation safety', sourceUrl: 'https://www.imo.org/en/OurWork/Safety/Pages/NavigationDefault.aspx',
  },
  {
    id: 'atc', name: 'Air Traffic Control Radar', nameBn: 'এয়ার ট্রাফিক কন্ট্রোল রাডার',
    tagline: 'The controller’s picture of every flight in the sky.',
    taglineBn: 'আকাশের প্রতিটি ফ্লাইটের নিয়ন্ত্রকের ছবি।',
    what: 'Not one radar type but a system: primary + secondary radar, ADS-B and flight-plan data fused into one controller display.',
    how: 'Sensors feed a tracker that correlates returns with flight plans, labels each aircraft, predicts conflicts and alerts controllers.',
    purpose: 'Safe separation of aircraft around airports and along air routes.',
    components: ['PSR + SSR sensors', 'ADS-B receivers', 'Tracker / data fusion', 'Controller working positions', 'Voice communications'],
    applications: 'Civil aviation authorities worldwide, including Bangladesh’s CAAB-managed airspace coordination noted in this site’s capability entries.',
    history: 'Radar control began after the Second World War; computerised tracking and data fusion from the 1970s onward created the modern ATC picture.',
    sourceLabel: 'FAA — air traffic technology', sourceUrl: 'https://www.faa.gov/air_traffic/technology',
  },
];

export interface SkyTech {
  id: string; name: string; nameBn: string; kind: string;
  what: string; difference: string; sourceLabel: string; sourceUrl: string;
}

export const SKY_TECH: SkyTech[] = [
  { id: 'adsb', name: 'ADS-B', nameBn: 'এডিএস-বি', kind: 'Cooperative broadcast',
    what: 'Aircraft broadcast their GPS position, altitude, speed and identity about twice a second; ground stations and other aircraft receive it.',
    difference: 'Unlike radar, the aircraft reports its own position — cheaper ground stations, but it depends on the aircraft equipment working and telling the truth.',
    sourceLabel: 'FAA — ADS-B', sourceUrl: 'https://www.faa.gov/air_traffic/technology/adsb' },
  { id: 'eoir', name: 'EO/IR Systems', nameBn: 'ইও/আইআর সিস্টেম', kind: 'Optical sensing',
    what: 'Electro-optical (visible-light cameras) and infrared (heat) sensors that form images, often stabilised on aircraft, ships or towers.',
    difference: 'Radar detects and ranges; EO/IR identifies what something actually looks like, day or night, but needs line of sight and is limited by cloud and haze.',
    sourceLabel: 'General educational reference — EO/IR', sourceUrl: 'https://en.wikipedia.org/wiki/Electro-optical_sensor' },
  { id: 'satellite', name: 'Satellite Observation', nameBn: 'স্যাটেলাইট পর্যবেক্ষণ', kind: 'Space-based imaging',
    what: 'Earth-observation satellites image land and sea with optical or radar (SAR) sensors on a repeating orbit.',
    difference: 'Huge area coverage and repeat visits, but not continuous staring at one place; SAR can image through cloud and at night.',
    sourceLabel: 'ESA — Earth observation', sourceUrl: 'https://www.esa.int/Applications/Observing_the_Earth' },
  { id: 'ident', name: 'Aircraft Identification', nameBn: 'বিমান শনাক্তকরণ', kind: 'Identity layer',
    what: 'Transponder codes, Mode S addresses, ADS-B identity and military IFF together answer “who is that track?”',
    difference: 'Detection (PSR) says something is there; identification says what it claims to be. Both layers are needed for a trusted picture.',
    sourceLabel: 'ICAO — aircraft identification', sourceUrl: 'https://www.icao.int/safety/airnavigation/Pages/default.aspx' },
  { id: 'ais', name: 'Maritime AIS', nameBn: 'সামুদ্রিক এআইএস', kind: 'Cooperative broadcast',
    what: 'Ships broadcast identity, position, course and speed by VHF radio; shore stations and satellites collect it.',
    difference: 'The sea-going cousin of ADS-B: cooperative and identity-rich, while maritime radar independently sees vessels that are not broadcasting.',
    sourceLabel: 'IMO — AIS', sourceUrl: 'https://www.imo.org/en/OurWork/Safety/Pages/AIS.aspx' },
  { id: 'monitoring', name: 'Air Traffic Monitoring', nameBn: 'এয়ার ট্রাফিক মনিটরিং', kind: 'Fused picture',
    what: 'Fusion of radar, ADS-B, multilateration and flight plans into one monitored traffic picture for controllers and safety analysis.',
    difference: 'No single sensor is trusted alone; monitoring systems cross-check sources and flag inconsistencies.',
    sourceLabel: 'EUROCONTROL — surveillance', sourceUrl: 'https://www.eurocontrol.int/surveillance' },
];

/** Equipment encyclopedia: catalogue ids + honest status framing. */
export const SKY_EQUIPMENT: { equipmentId: string; status: string; statusBn: string; note: string }[] = [
  { equipmentId: 'equip-gm-403m', status: 'Verified — officially inaugurated 2025', statusBn: 'যাচাই করা — ২০২৫ সালে অফিসিয়াল উদ্বোধন',
    note: 'Long-range air-surveillance radar. Photo shows the base Ground Master 403; the Bangladesh GM 403M variant is not pictured — labelled similar, never as the actual unit.' },
  { equipmentId: 'equip-slc-2', status: 'Verified in service — strength reported', statusBn: 'সেবায় যাচাই করা — সংখ্যা প্রতিবেদিত',
    note: 'Weapon-locating (counter-battery) radar with a Bangladesh Army photograph. Reported quantities conflict in open lists and are shown as reported.' },
  { equipmentId: 'equip-oerlikon-gdf', status: 'Verified system — photo similar', statusBn: 'যাচাই করা সিস্টেম — ছবি সদৃশ',
    note: 'Skyguard-3 fire-control radar paired with twin 35 mm guns. Photo is a GDF-family museum gun; the Bangladesh radar itself is not pictured.' },
  { equipmentId: 'equip-cs-aa3', status: 'Verified in service', statusBn: 'সেবায় যাচাই করা',
    note: 'FW-2 fire-control radar vehicle photographed behind a Bangladesh Army CS/AA3 gun on display.' },
];

export const SKY_GLOSSARY: { term: string; termBn: string; meaning: string }[] = [
  { term: 'Range', termBn: 'রেঞ্জ', meaning: 'Distance from radar to target, measured from echo return time.' },
  { term: 'Bearing / Azimuth', termBn: 'বিয়ারিং / আজিমুথ', meaning: 'Direction of the target, usually degrees clockwise from north.' },
  { term: 'Sweep', termBn: 'সুইপ', meaning: 'One rotation of the radar antenna painting the full circle.' },
  { term: 'Blip / Return', termBn: 'ব্লিপ / রিটার্ন', meaning: 'The echo mark a target paints on the display.' },
  { term: 'Track', termBn: 'ট্র্যাক', meaning: 'A target followed across sweeps with estimated course and speed.' },
  { term: 'Doppler shift', termBn: 'ডপলার শিফট', meaning: 'Frequency change from a moving target — reveals speed toward/away.' },
  { term: 'Clutter', termBn: 'ক্লাটার', meaning: 'Unwanted echoes from ground, sea, rain or buildings.' },
  { term: 'Transponder', termBn: 'ট্রান্সপন্ডার', meaning: 'Aircraft device that replies to interrogation with identity/altitude.' },
  { term: 'AESA', termBn: 'এইএসএ', meaning: 'Active electronically scanned array — beam steered electronically, no moving dish needed.' },
  { term: 'Radome', termBn: 'রেডোম', meaning: 'Weatherproof dome protecting a radar antenna while letting radio waves pass.' },
  { term: 'IFF', termBn: 'আইএফএফ', meaning: 'Identification friend or foe — protected military identification system.' },
  { term: 'SAR', termBn: 'এসএআর', meaning: 'Synthetic aperture radar — satellite/aircraft imaging radar, works through cloud.' },
];

export const SKY_COMPARISON: { aspect: string; psr: string; ssrAdsb: string; eoir: string; satellite: string }[] = [
  { aspect: 'Needs target cooperation?', psr: 'No', ssrAdsb: 'Yes — transponder/broadcast', eoir: 'No', satellite: 'No' },
  { aspect: 'Gives identity?', psr: 'No', ssrAdsb: 'Yes', eoir: 'Visual recognition', satellite: 'Visual / pattern' },
  { aspect: 'Works at night?', psr: 'Yes', ssrAdsb: 'Yes', eoir: 'IR yes, EO limited', satellite: 'SAR yes, optical no' },
  { aspect: 'Through cloud?', psr: 'Yes', ssrAdsb: 'Yes', eoir: 'Mostly no', satellite: 'SAR yes' },
  { aspect: 'Continuous watch?', psr: 'Yes, within coverage', ssrAdsb: 'Yes, within coverage', eoir: 'While pointed there', satellite: 'Revisit passes' },
];

export const SKY_QUIZ: { q: string; qBn: string; options: string[]; answer: number; why: string }[] = [
  { q: 'Which radar can detect an aircraft that broadcasts nothing?', qBn: 'কোন রাডার কিছু সম্প্রচার না করা বিমানও শনাক্ত করতে পারে?',
    options: ['Primary Surveillance Radar', 'ADS-B', 'AIS'], answer: 0,
    why: 'PSR listens for echoes from the aircraft itself — no cooperation needed.' },
  { q: 'What does a transponder reply give controllers?', qBn: 'ট্রান্সপন্ডারের উত্তর নিয়ন্ত্রকদের কী দেয়?',
    options: ['Weather inside clouds', 'Identity and altitude', 'Sea state'], answer: 1,
    why: 'SSR replies carry identity code and altitude; position comes from the interrogation timing/direction.' },
  { q: 'Doppler shift in weather radar mainly reveals…', qBn: 'আবহাওয়া রাডারে ডপলার শিফট মূলত কী প্রকাশ করে?',
    options: ['Aircraft identity', 'Wind motion in storms', 'Ship names'], answer: 1,
    why: 'Frequency shift shows precipitation moving toward or away — the wind pattern inside a storm.' },
  { q: 'AIS is best described as…', qBn: 'এআইএস সবচেয়ে ভালোভাবে বর্ণনা করা যায়…',
    options: ['A ship’s cooperative identity/position broadcast', 'A satellite camera', 'A fire-control radar'], answer: 0,
    why: 'AIS is the maritime cousin of ADS-B: ships broadcast who and where they are.' },
  { q: 'EO/IR’s biggest strength over radar is…', qBn: 'রাডারের তুলনায় ইও/আইআরের সবচেয়ে বড় শক্তি…',
    options: ['Seeing through cloud', 'Showing what the target looks like', 'Unlimited range'], answer: 1,
    why: 'Cameras identify visually; radar detects and ranges, including through cloud.' },
  { q: 'The targets on this page’s radar scope are…', qBn: 'এই পৃষ্ঠার রাডার স্কোপের টার্গেটগুলো…',
    options: ['Live military feeds', 'Real flights over Dhaka', 'Simulated for learning'], answer: 2,
    why: 'Always simulated and labelled — this site never shows real surveillance feeds.' },
];
