export interface SimulatorQuestion {
  id: string;
  category: 'Tactical Reaction (SRT)' | 'Aircraft & Fleet ID' | 'Radar & Azimuth Bearing' | 'Rank Hierarchy Protocol';
  question: string;
  scenario?: string;
  image?: string;
  imageCredit?: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  timeLimitSeconds: number;
}

export const SIMULATOR_QUESTIONS: SimulatorQuestion[] = [
  {
    id: 'sim-1',
    category: 'Aircraft & Fleet ID',
    question: 'Identify the multirole air superiority fighter aircraft depicted in this tactical cockpit HUD intercept profile:',
    scenario: 'BAF Air Defense radar detects a supersonic interceptor flying at Mach 2.0 with twin vertical fins and high-mounted delta wings. Cockpit instrumentation confirms dual Klimov turbofan thermal signature.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/MiG-29_Fulcrum_Bangladesh_Air_Force_%28264%29_VGHS.jpg?width=1024',
    imageCredit: 'Md Shaifuzzaman Ayon, CC BY-SA 4.0 — BAF MiG-29, via Wikimedia Commons',
    options: [
      'Chengdu F-7BGI Airguard',
      'Mikoyan MiG-29B Fulcrum',
      'Lockheed Martin C-130J Super Hercules',
      'Bell 212 Utility Helicopter'
    ],
    correctAnswerIndex: 1,
    explanation: 'The MiG-29B Fulcrum is a twin-engine 4th generation air superiority fighter operated by No. 8 Squadron BAF with Klimov RD-33 turbofans and beyond-visual-range radar capabilities.',
    timeLimitSeconds: 25,
  },
  {
    id: 'sim-2',
    category: 'Radar & Azimuth Bearing',
    question: 'Your warship bridge radar observes an unidentified contact at Bearing 135° Range 14 Nautical Miles moving toward Chittagong outer anchorage at 22 knots. Which maritime quadrant does Bearing 135° represent?',
    scenario: 'Night watchstanders in the Combat Information Center (CIC) monitor automated radar plotting aids (ARPA) in the Bay of Bengal.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Prottoy_during_Bongosagar_exercise_with_Indian_Navy.jpg?width=1024',
    imageCredit: 'Indian Navy, GODL-India — BNS Prottoy at sea, via Wikimedia Commons',
    options: [
      'North-East (045° quadrant)',
      'South-East (090° to 180° quadrant)',
      'South-West (180° to 270° quadrant)',
      'North-West (270° to 360° quadrant)'
    ],
    correctAnswerIndex: 1,
    explanation: 'True bearing 135° lies exactly midway in the South-East quadrant (between East 090° and South 180°).',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-3',
    category: 'Tactical Reaction (SRT)',
    question: 'During a UN peacekeeping patrol in an isolated sector, your platoon encounters a washed-out river bridge with stranded humanitarian supply trucks on the opposite bank and sunset approaching in 45 minutes. What is the immediate primary leadership decision?',
    scenario: 'Officer Cadets and field commanders at BMA are evaluated on rapid tactical assessment and prioritizing civilian protection under strict mission mandates.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_%C2%B7_Military_Graduation_%26_Passing_Out_Parade_(Long-Course_of_Officers).jpg?width=1024',
    imageCredit: 'Lal Shôbuz Bengal Tigers, CC BY-SA 4.0 — BMA passing-out parade cadets, via Wikimedia Commons',
    options: [
      'Abandon the mission immediately and return to headquarters camp without reporting.',
      'Establish a 360° defensive perimeter, establish encrypted radio contact with HQ, and dispatch a combat engineer reconnaissance team to sound river ford depth.',
      'Order all heavy supply trucks to drive directly into deep water without checking underwater bed firmness.',
      'Instruct troops to dismantle personal weapons to build a temporary crossing.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Standard military doctrine requires securing the perimeter, maintaining communications with operational command, and executing proper technical reconnaissance before committing vehicular assets.',
    timeLimitSeconds: 30,
  },
  {
    id: 'sim-4',
    category: 'Rank Hierarchy Protocol',
    question: 'In joint service operations, which Bangladesh Navy rank possesses the direct military hierarchy equivalence to a Bangladesh Army Major and a Bangladesh Air Force Squadron Leader?',
    scenario: 'Three-service protocol requires instant familiarity with military equivalence during combined-arms exercises.',
    options: [
      'Commander',
      'Commodore',
      'Lieutenant Commander',
      'Sub Lieutenant'
    ],
    correctAnswerIndex: 2,
    explanation: 'Lieutenant Commander (two medium gold rings with one thin ring between them) is the exact naval equivalent to an Army Major and BAF Squadron Leader.',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-5',
    category: 'Tactical Reaction (SRT)',
    question: 'Your UN Peacekeeping patrol convoy encounters an angry crowd blocking a humanitarian food corridor. You observe no weapons among civilians, but tension is rising rapidly. How does an officer proceed under UN Rules of Engagement (ROE)?',
    scenario: 'Bangladesh UN peacekeeper personnel are internationally praised for de-escalation, cultural sensitivity, and measured non-lethal conflict resolution.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladeshi_peacekeepers_offer_hope_to_villagers_in_Northern_Mali.jpg?width=1024',
    imageCredit: 'MONUSCO Photos, CC BY-SA 4.0 — Bangladeshi peacekeepers in northern Mali, via Wikimedia Commons',
    options: [
      'Maintain disciplined standoff posture, use local language interpreters to initiate dialogue with community elders, and request UN civil liaison support while securing relief cargo.',
      'Fire warning shots directly into the crowd immediately.',
      'Surrender all vehicles and supplies to the crowd unconditionally.',
      'Order soldiers to break formation and run in different directions.'
    ],
    correctAnswerIndex: 0,
    explanation: 'UN peacekeeping doctrine stresses calm de-escalation, patient negotiation through interpreters, maintaining unit cohesion, and protecting vital relief supplies without resorting to unauthorized force.',
    timeLimitSeconds: 25,
  },
  {
    id: 'sim-6',
    category: 'Tactical Reaction (SRT)',
    question: 'During a night patrol, your section finds an injured civilian lying by the roadside. The area is not yet fully secured and your radio link to HQ is working. What is the correct immediate action?',
    scenario: 'Officer Cadets are tested on casualty care, reporting discipline, and force protection at the same time.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladeshi_peacekeepers_offer_hope_to_villagers_in_Northern_Mali.jpg?width=1024',
    imageCredit: 'MONUSCO Photos, CC BY-SA 4.0 — Bangladeshi peacekeepers in northern Mali, via Wikimedia Commons',
    options: [
      'Leave the civilian and continue the patrol so the mission is not delayed.',
      'Secure the immediate area, give first aid, and report the casualty to HQ with location and condition.',
      'Move the injured person by dragging them to the nearest vehicle without checking for spinal injury.',
      'Abandon the patrol route and return to camp without informing anyone.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Casualty care comes first, but never at the cost of security: secure the area, apply first aid without moving a casualty with a possible spinal injury, and report to HQ so medical evacuation can be arranged.',
    timeLimitSeconds: 30,
  },
  {
    id: 'sim-7',
    category: 'Tactical Reaction (SRT)',
    question: 'Your team is behind schedule on an obstacle course and one cadet is struggling badly. The team will fail if anyone is left behind. As team leader, what do you do?',
    scenario: 'ISSB group tasks test leadership, teamwork, and how a candidate treats a struggling teammate under pressure.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_%C2%B7_Military_Graduation_%26_Passing_Out_Parade_(Long-Course_of_Officers).jpg?width=1024',
    imageCredit: 'Lal Shôbuz Bengal Tigers, CC BY-SA 4.0 — BMA passing-out parade cadets, via Wikimedia Commons',
    options: [
      'Leave the struggling cadet behind so the rest of the team can finish on time.',
      'Mock the cadet to motivate him, then run ahead alone.',
      'Encourage the cadet, redistribute the load, and keep the team moving together.',
      'Stop the whole team and wait without any plan until the cadet recovers alone.'
    ],
    correctAnswerIndex: 2,
    explanation: 'A leader never abandons a teammate: encourage, share the burden, and finish together. ISSB assessors reward teamwork and initiative, not individual speed at the cost of the group.',
    timeLimitSeconds: 25,
  },
  {
    id: 'sim-8',
    category: 'Aircraft & Fleet ID',
    question: 'Identify the aircraft: a high-wing, four-turboprop tactical transport with a rear loading ramp, used by the Bangladesh Air Force for airlift, disaster relief, and UN peacekeeping flights.',
    scenario: 'BAF transport crews operate this aircraft from Dhaka for domestic relief operations and overseas UN missions.',
    options: [
      'Mikoyan MiG-29B Fulcrum',
      'Chengdu F-7BGI Airguard',
      'Lockheed Martin C-130J Super Hercules',
      'Yakovlev Yak-130 Mitten'
    ],
    correctAnswerIndex: 2,
    explanation: 'The Lockheed Martin C-130J Super Hercules is the BAF tactical airlifter — four turboprops, high wing, rear ramp — used for troop and cargo airlift, disaster relief, and UN peacekeeping aviation.',
    timeLimitSeconds: 25,
  },
  {
    id: 'sim-9',
    category: 'Aircraft & Fleet ID',
    question: 'Identify the ship: the Bangladesh Navy guided-missile frigate with pennant number F-25, a modified Ulsan-class frigate that has served as the fleet flagship.',
    scenario: 'Naval officers must recognise major fleet units by class and pennant number during fleet exercises in the Bay of Bengal.',
    options: [
      'BNS Prottoy (F112)',
      'BNS Somudra Joy (F28)',
      'BNS Bangabandhu (F-25)',
      'BNS Dhaleshwari (F36)'
    ],
    correctAnswerIndex: 2,
    explanation: 'BNS Bangabandhu (F-25) is the modified Ulsan-class guided-missile frigate of the Bangladesh Navy, commissioned in 2001 and long serving as the fleet flagship.',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-10',
    category: 'Radar & Azimuth Bearing',
    question: 'Your bridge radar shows a contact at true bearing 270°. Which cardinal direction is the contact?',
    scenario: 'Bridge watchstanders convert true bearings to cardinal directions instantly during navigation in the Bay of Bengal.',
    options: [
      'North (000°)',
      'East (090°)',
      'South (180°)',
      'West (270°)'
    ],
    correctAnswerIndex: 3,
    explanation: 'True bearing 270° is due West — 000° is North, 090° is East, 180° is South, 270° is West.',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-11',
    category: 'Radar & Azimuth Bearing',
    question: 'A surface contact is reported at Bearing 045° Range 8 Nautical Miles from your ship. Which maritime quadrant is the contact in?',
    scenario: 'Combat Information Center (CIC) watchstanders plot contacts by bearing quadrant for the officer of the watch.',
    options: [
      'North-East (000° to 090° quadrant)',
      'South-East (090° to 180° quadrant)',
      'South-West (180° to 270° quadrant)',
      'North-West (270° to 360° quadrant)'
    ],
    correctAnswerIndex: 0,
    explanation: 'Bearing 045° lies midway in the North-East quadrant (between North 000° and East 090°).',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-12',
    category: 'Rank Hierarchy Protocol',
    question: 'In joint service operations, which Bangladesh Navy rank is the direct equivalent of a Bangladesh Army Captain and a Bangladesh Air Force Flight Lieutenant?',
    scenario: 'Three-service protocol requires instant familiarity with military equivalence during combined-arms exercises.',
    options: [
      'Lieutenant',
      'Lieutenant Commander',
      'Sub Lieutenant',
      'Commander'
    ],
    correctAnswerIndex: 0,
    explanation: 'Lieutenant (Navy) is the exact equivalent of an Army Captain and a BAF Flight Lieutenant — all are the third commissioned rank in their service.',
    timeLimitSeconds: 20,
  },
  {
    id: 'sim-13',
    category: 'Rank Hierarchy Protocol',
    question: 'Which is the highest commissioned rank in the Bangladesh Army, held by the Chief of Army Staff?',
    scenario: 'Officer Cadets must know the top of the hierarchy in each service.',
    options: [
      'Lieutenant General',
      'Major General',
      'General',
      'Brigadier General'
    ],
    correctAnswerIndex: 2,
    explanation: 'General is the four-star rank and the highest commissioned rank in the Bangladesh Army, held by the Chief of Army Staff.',
    timeLimitSeconds: 20,
  }
];
