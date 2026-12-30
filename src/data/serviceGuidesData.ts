import { ServiceGuide } from '../types/tactical';

export const SERVICE_GUIDES: Record<'army' | 'navy' | 'air-force', ServiceGuide> = {
  army: {
    forceId: 'army',
    name: 'Bangladesh Army',
    nativeName: 'বাংলাদেশ সেনাবাহিনী',
    tagline:
      'The land warfare branch safeguarding Bangladesh’s borders, supporting disaster rescue, and leading global UN peacekeeping deployments.',
    atAGlance: {
      founded: '26 March 1971 (Liberation War; formally organised July 1971)',
      foundedSource: 'Wikipedia — Bangladesh Army',
      size: '~175,000 active personnel (public estimate; exact figures are not officially published)',
      sizeSource: 'IISS The Military Balance / Wikipedia',
      headquarters: 'Army Headquarters (AHQ), Dhaka Cantonment, Dhaka',
      motto: 'In War, In Peace, We are Everywhere for our Country',
      nativeMotto: 'সমরে আমরা, শান্তিতে আমরা, সর্বত্র আমরা দেশের তরে',
      chiefTitle: 'Chief of Army Staff (CAS)',
      mainBases: [
        'Dhaka Cantonment (Army HQ & Savar Area)',
        'Chattogram Cantonment & BMA Bhatiary',
        'Cumilla Cantonment',
        'Bogura Cantonment',
        'Jashore Cantonment',
        'Sylhet Cantonment (Jalalabad)',
        'Rangpur & Ghatail Cantonments',
        'Ramu Cantonment (Cox’s Bazar)',
        'Patuakhali Cantonment (7th Division)',
      ],
      officialPortal: 'https://army.mil.bd',
    },
    whatWeHave: [
      {
        id: 'army-infantry',
        title: 'Infantry',
        summary:
          'Rifle regiments and special operations units that hold ground, patrol borders, and lead counter-terrorism and peacekeeping missions.',
        items: [
          {
            name: 'BD-08 / Type 56-2 Assault Rifle',
            role: 'Standard individual 7.62×39mm rifle carried by infantry soldiers, manufactured under license in Bangladesh at BOF Gazipur.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Modular_Infantry_Bangladesh_Army_%2823445743710%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Bangladesh Ordnance Factories (BOF) / Wikimedia Commons',
          },
          {
            name: 'Para Commando Brigade ("The Cheetahs")',
            role: 'Airborne special forces brigade trained for hostage rescue, counter-terrorism, and rapid special operations.',
            service: 'Bangladesh Army',
            image: '/equipment-no-photo.svg',
            photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
            source: 'Wikipedia — Para Commando Brigade (Bangladesh)',
          },
        ],
      },
      {
        id: 'army-armour',
        title: 'Armour',
        summary:
          'Main battle tanks and armoured vehicles that provide protected firepower and fast troop movement.',
        items: [
          {
            name: 'Type 59G (Durjoy) Main Battle Tank',
            role: 'Upgraded main battle tank fitted with a 125mm smoothbore gun, explosive reactive armour, and digital fire-control sights.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_upgraded_T-59G_%27Durjoy%27_MBT._%2827682919308%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'IISS The Military Balance / Wikimedia Commons',
          },
          {
            name: 'BTR-80 Armoured Personnel Carrier',
            role: 'Amphibious 8×8 wheeled armoured carrier widely used at home and on UN peacekeeping patrols.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_BTR-80_%2824412822511%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of equipment of the Bangladesh Army',
          },
          {
            name: 'Otokar Cobra II 4×4 Tactical Vehicle',
            role: 'Mine-resistant 4×4 armoured vehicle used for convoy escort, reconnaissance, and rapid reaction patrols.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Otokar_Cobra_II.jpg?width=1024',
            photoNote: 'Illustrative photo of a display Cobra II vehicle.',
            photoCredit: 'Dutch Ministry of Defence (CC BY-SA 4.0)',
            source: 'UN Register of Conventional Arms / Wikipedia',
          },
        ],
      },
      {
        id: 'army-artillery',
        title: 'Artillery',
        summary:
          'Long-range guns, rocket launchers, and air-defence artillery that support ground troops from a distance.',
        items: [
          {
            name: 'Nora B-52 155mm Self-Propelled Howitzer',
            role: 'Truck-mounted 155mm artillery system that fires long-range shells and moves quickly to avoid counter-fire.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_Nora_B-52_155mm_SPG_%2831586399521%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of equipment of the Bangladesh Army',
          },
          {
            name: 'WS-22 Guided Multiple Rocket Launcher',
            role: 'Truck-launched 122mm precision rocket artillery used for long-range area and point fire support.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_WS-22_MLRS._%2833659597465%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of equipment of the Bangladesh Army',
          },
        ],
      },
      {
        id: 'army-engineers',
        title: 'Engineers',
        summary:
          'Combat engineers and road-building units that clear obstacles, lay tactical bridges, and build mountain and border highways.',
        items: [
          {
            name: 'Corps of Engineers & UN Engineering Companies',
            role: 'Builds tactical bridges, clears routes, constructs mountain highways (Special Works Organization), and repairs roads on UN missions.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_engineer_company_in_South_Sudan.jpg?width=1024',
            photoCredit: 'UNMISS Multimedia (CC BY-SA 4.0)',
            source: 'Wikipedia — Corps of Engineers (Bangladesh Army) / UNMISS',
          },
        ],
      },
      {
        id: 'army-signals',
        title: 'Signals',
        summary:
          'Communications specialists who keep command links, field radios, and secure networks running across brigades and UN contingents.',
        items: [
          {
            name: 'Corps of Signals & Tactical Communications Units',
            role: 'Maintains encrypted radio, satellite, and field command networks linking Army HQ, divisions, and UN peacekeeping contingents.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Army_vehicles_for_UN_mission._%2832432469581%29.jpg?width=1024',
            photoNote: 'Illustrative photo showing Bangladesh Army UN mission vehicles and convoy equipment.',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — Bangladesh Army / Corps of Signals',
          },
        ],
      },
      {
        id: 'army-aviation',
        title: 'Aviation',
        summary:
          'Army-operated helicopters and light transport planes providing rapid troop movement, medical evacuation, and flood relief.',
        items: [
          {
            name: 'Army Aviation Bell 206L-4 & Mil Mi-171Sh Fleet',
            role: 'Provides light observation, pilot training, troop airlift, and disaster relief support directly for ground commanders.',
            service: 'Bangladesh Army',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/S3-BPH_Bangladesh_Army_Aviation_Bell_206_L-4_%2824397184295%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — Army Aviation Group (Bangladesh)',
          },
        ],
      },
    ],
    howItIsOrganised: {
      intro:
        'The Bangladesh Army follows a clear four-step chain of command from national headquarters down to the battalions on the ground.',
      levels: [
        {
          tier: 1,
          levelName: 'Army Headquarters (AHQ)',
          oneLineRole:
            'Led by the Chief of Army Staff in Dhaka Cantonment; sets national land-defence policy, training, logistics, and operations.',
          examples: ['General Staff Branch', 'Adjutant General Branch', 'Quartermaster General Branch', 'Engineer-in-Chief Branch'],
          source: 'Wikipedia — Bangladesh Army',
        },
        {
          tier: 2,
          levelName: 'Divisions & Area Commands',
          oneLineRole:
            'Ten infantry divisions and area commands across Bangladesh, each led by a Major General (GOC), responsible for defending a geographic zone.',
          examples: ['7th Division — Patuakhali', '9th Division — Savar', '10th Division — Ramu', '11th Division — Bogura', '17th Division — Sylhet', '19th Division — Ghatail', '24th Division — Chattogram', '33rd Division — Cumilla', '55th Division — Jashore', '66th Division — Rangpur'],
          source: 'Wikipedia — Bangladesh Army',
        },
        {
          tier: 3,
          levelName: 'Brigades',
          oneLineRole:
            'Self-contained fighting and support groups (infantry, armour, artillery, air defence, engineers, signals, and Para Commandos) commanded by a Brigadier General.',
          examples: ['Infantry & Armoured Brigades', 'Independent Air Defence & Engineer Brigades', 'Para Commando Brigade', 'Army Training and Doctrine Command (ARTDOC)', 'Army Aviation Group'],
          source: 'Wikipedia — Bangladesh Army',
        },
        {
          tier: 4,
          levelName: 'Battalions & Regiments',
          oneLineRole:
            'Frontline tactical units commanded by a Lieutenant Colonel that carry out day-to-day patrols, field exercises, and peacekeeping rotations.',
          examples: ['East Bengal Regiment', 'Bangladesh Infantry Regiment', 'Armoured & Artillery Regiments'],
          source: 'Wikipedia — Bangladesh Army',
        },
      ],
    },
    whatWeGain: [
      {
        id: 'gain-army-un',
        title: 'Global UN Peacekeeping',
        category: 'International Peace',
        summary:
          'Bangladesh Army infantry, engineers, signals, and medical teams protect civilians and rebuild roads in UN missions across Africa and the Middle East.',
        highlightStat: 'Nearly 190,000 peacekeepers served in 54 missions since 1988; 4,003 deployed — 4th in the world (UN, Jul 2026)',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_UN_Peacekeeping_Force.jpg?width=1024',
        photoCredit: 'Sqr.Ld Zaman (CC BY-SA 4.0)',
        source: 'UN Peacekeeping Data Hub (31 Jul 2026) / Wikipedia — Bangladesh in UN peacekeeping',
      },
      {
        id: 'gain-army-disaster',
        title: 'Disaster Relief & Flood Rescue',
        category: 'Civil Support',
        summary:
          'During cyclones and severe monsoonal floods, Army soldiers deploy rescue boats, medical teams, emergency bridges, and food supplies within hours.',
        highlightStat: 'Rapid nationwide deployment alongside civil administration',
        image: '/equipment-no-photo.svg',
        photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
        source: 'Armed Forces Division / ISPR Public Releases',
      },
      {
        id: 'gain-army-border',
        title: 'Border & National Infrastructure Security',
        category: 'Sovereignty & Nation-Building',
        summary:
          'Maintains land deterrence along national frontiers and builds strategic roads and bridges in remote terrain through the Corps of Engineers.',
        highlightStat: '1,000+ km of hill-tract and border roads built by SWO',
        image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_%C2%B7_Military_Graduation_%26_Passing_Out_Parade_(Long-Course_of_Officers).jpg?width=1024',
        photoCredit: 'Lal Shôbuz Bengal Tigers, CC BY-SA 4.0 — BMA passing-out parade cadets shown; border/infrastructure works are not pictured, via Wikimedia Commons',
        source: 'Special Works Organization / Army Headquarters',
      },
      {
        id: 'gain-army-bma',
        title: 'Training Future Officers at BMA',
        category: 'Leadership Academy',
        summary:
          'Bangladesh Military Academy (BMA) in Bhatiary, Chattogram trains officer cadets in leadership, military tactics, and university degrees before commissioning.',
        highlightStat: '3-year BMA Long Course with BUP degree',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Military_Academy_Commissioning_Parade_76th_BMA_Long_Course_2018-12-08_%28PID-0041236%29.jpg?width=1024',
        photoCredit: 'Press Information Department, Bangladesh (Public Domain)',
        source: 'Bangladesh Army / Wikipedia — Bangladesh Military Academy',
      },
    ],
    whatWeWillDo: {
      intro:
        'Under Forces Goal 2030 (launched in 2009 and updated over time), publicly announced plans focus on modernising ground firepower, mobility, air defence, and local manufacturing. All items below are planned modernisation goals, not confirmed deliveries unless stated.',
      plans: [
        {
          title: 'Modernised Armour, Mechanised Infantry & Anti-Tank Systems',
          category: 'Land Warfare Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Gradually upgrading older tanks, expanding modern light tanks and wheeled APCs, and equipping infantry units with anti-tank guided missiles and night-vision gear.',
          source: 'Wikipedia — Forces Goal 2030 / Bangladesh Army',
        },
        {
          title: 'Long-Range Artillery & Layered Ground Air Defence',
          category: 'Firepower & Protection Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Adding self-propelled howitzers, guided rocket systems, and medium-to-short-range surface-to-air missiles to protect troops and key cantonments.',
          source: 'Wikipedia — Forces Goal 2030',
        },
        {
          title: 'Expanded Army Aviation & Domestic Production (BOF / BMTF)',
          category: 'Mobility & Self-Reliance Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Growing utility helicopter and tactical transport capacity for Army Aviation while increasing ammunition, rifle, and vehicle assembly at Bangladesh Ordnance Factories and Bangladesh Machine Tools Factory.',
          source: 'Wikipedia — Forces Goal 2030 / BIPSS',
        },
      ],
    },
    sources: [
      { label: 'Official Bangladesh Army Portal (army.mil.bd)', url: 'https://army.mil.bd' },
      { label: 'Join Bangladesh Army (join.army.mil.bd)', url: 'https://join.army.mil.bd' },
      { label: 'ISPR — Inter Services Public Relations (ispr.gov.bd)', url: 'https://ispr.gov.bd' },
      { label: 'Wikipedia — Bangladesh Army', url: 'https://en.wikipedia.org/wiki/Bangladesh_Army' },
      { label: 'Wikipedia — Forces Goal 2030', url: 'https://en.wikipedia.org/wiki/Forces_Goal_2030' },
      { label: 'IISS The Military Balance (Public Personnel Estimates)' },
    ],
  },

  navy: {
    forceId: 'navy',
    name: 'Bangladesh Navy',
    nativeName: 'বাংলাদেশ নৌবাহিনী',
    tagline:
      'The three-dimensional maritime force guarding Bangladesh’s Bay of Bengal waters, sea lanes, and offshore resources.',
    atAGlance: {
      founded: '1971 (Liberation War; naval commandos & gunboats BNS Padma and BNS Palash)',
      foundedSource: 'Wikipedia — Bangladesh Navy',
      size: '~25,000 active personnel (public estimate; exact figures are not officially published)',
      sizeSource: 'IISS The Military Balance / Wikipedia',
      headquarters: 'Naval Headquarters (NHQ), Banani, Dhaka 1213',
      motto: 'In War and Peace Invincible at Sea',
      nativeMotto: 'শান্তিতে সংগ্রামে সমুদ্রে দুর্জয়',
      chiefTitle: 'Chief of Naval Staff (CNS)',
      mainBases: [
        'BNS Issa Khan (Chattogram — Fleet & Training Hub)',
        'BNS Pekua Submarine Base (Pekua, Cox’s Bazar)',
        'BNS Titumir & BNS Mongla (Khulna Naval Area)',
        'BNS Sher-e-Bangla (Patuakhali)',
        'BNS Haji Mohsin & BNS Dhaka (Dhaka Naval Area)',
      ],
      officialPortal: 'https://navy.mil.bd',
    },
    whatWeHave: [
      {
        id: 'navy-frigates',
        title: 'Frigates',
        summary:
          'Large ocean-going warships that anchor the surface fleet for air defence, anti-ship strike, and long patrols.',
        items: [
          {
            name: 'BNS Somudra Joy (Hamilton-class Frigate)',
            role: 'High-endurance frigate used for long-range Bay of Bengal patrols, maritime security, and disaster relief voyages.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_navy_frigate_Somudro_Joy_%28F-28%29_at_Pearl_Harbor_2013.JPG?width=1024',
            photoCredit: 'U.S. Navy (Public Domain)',
            source: 'Wikipedia — BNS Somudra Joy',
          },
          {
            name: 'BNS Abu Bakr (Type 053H3 Guided-Missile Frigate)',
            role: 'Guided-missile frigate armed with anti-ship missiles, surface-to-air missiles, and a shipborne helicopter deck.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Abu_Bakr_during_Bongosagar_exercise_with_Indian_Navy.jpg?width=1024',
            photoCredit: 'Indian Navy (GODL-India)',
            source: 'Wikipedia — List of active ships of the Bangladesh Navy',
          },
          {
            name: 'BNS Bangabandhu (Modified Ulsan-class Frigate)',
            role: 'Guided-missile frigate serving as a flagship surface combatant for fleet exercises and maritime defence.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_Ship_Bangabandhu_%28F-25%29.jpg?width=1024',
            photoCredit: 'Commander, U.S. 7th Fleet (CC BY-SA 2.0)',
            source: 'Wikipedia — List of active ships of the Bangladesh Navy',
          },
        ],
      },
      {
        id: 'navy-corvettes',
        title: 'Corvettes',
        summary:
          'Compact, fast missile warships built to patrol coastal seas and defend Bangladesh’s Exclusive Economic Zone.',
        items: [
          {
            name: 'BNS Shadhinota (Type 056 Corvette)',
            role: 'Modern stealth-shaped corvette carrying C-802A anti-ship missiles, air-defence missiles, and a 76mm main gun.',
            service: 'Bangladesh Navy',
            image: 'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Prottoy_during_Bongosagar_exercise_with_Indian_Navy.jpg?width=1024',
            photoCredit: 'Indian Navy, GODL-India — sister ship BNS Prottoy (F112) shown; BNS Shadhinota (F111) is not pictured, via Wikimedia Commons',
            source: 'Wikipedia — List of active ships of the Bangladesh Navy',
          },
          {
            name: 'BNS Dhaleshwari (Castle-class Corvette)',
            role: 'Offshore patrol corvette upgraded with anti-ship missiles and a flight deck for maritime security operations.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Dhaleshwari_%28F36%29_arriving_at_Port_Blair_for_MILAN_2018_-_1.jpg?width=1024',
            photoCredit: 'Indian Navy (CC BY 2.5 India)',
            source: 'Wikipedia — BNS Dhaleshwari',
          },
        ],
      },
      {
        id: 'navy-submarines',
        title: 'Submarines',
        summary:
          'Diesel-electric attack submarines that give the Bangladesh Navy underwater deterrence and anti-submarine training.',
        items: [
          {
            name: 'Type 035G (Ming-class) Submarines — BNS Nabajatra & BNS Joyjatra',
            role: 'Two diesel-electric submarines inducted in 2017 for underwater patrol, training, and sea-lane deterrence.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_submarine_mockup._%2830801518704%29.jpg?width=1024',
            photoNote: 'Public exhibition scale model representing Bangladesh Navy Type 035G submarines.',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of active ships of the Bangladesh Navy',
          },
        ],
      },
      {
        id: 'navy-patrol',
        title: 'Patrol Craft',
        summary:
          'Offshore patrol vessels, locally built gunboats, and special-forces boats guarding rivers, ports, and fishing grounds.',
        items: [
          {
            name: 'Island / Padma / Durjoy-class Patrol Vessels (e.g. BNS Sangu)',
            role: 'Coastal and offshore patrol craft—many built locally at Khulna Shipyard—for anti-smuggling and fishery protection.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/The_Bangladesh_navy_offshore_patrol_vessel_BNS_Sangu_%28P-713%29.jpg?width=1024',
            photoCredit: 'U.S. Navy / Petty Officer 2nd Class Lou Burton (Public Domain)',
            source: 'Wikipedia — List of active ships of the Bangladesh Navy',
          },
          {
            name: 'SWADS Fast Combat RHIBs',
            role: 'High-speed inflatable boats used by Special Warfare Diving and Salvage (SWADS) teams for boarding and riverine raids.',
            service: 'Bangladesh Navy',
            image: '/equipment-no-photo.svg',
            photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
            source: 'Bangladesh Navy / Bangladesh Military Museum',
          },
        ],
      },
      {
        id: 'navy-aviation',
        title: 'Naval Aviation',
        summary:
          'Maritime patrol planes and shipborne helicopters providing airborne radar search and rescue across the Bay of Bengal.',
        items: [
          {
            name: 'Dornier Do-228NG Maritime Patrol Aircraft',
            role: 'Twin-turboprop surveillance aircraft used for maritime patrol, search and rescue, and monitoring the EEZ.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/S3-VHR_-_Bangladesh_Navy_-_Dornier_Do-228NG_-_VGHS.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — Bangladesh Naval Aviation',
          },
          {
            name: 'AgustaWestland AW109 Power Naval Helicopter',
            role: 'Twin-engine shipborne helicopter used for maritime patrol, casualty evacuation, and search and rescue.',
            service: 'Bangladesh Navy',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_AW109_Powers._%2838870375922%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — Bangladesh Naval Aviation',
          },
        ],
      },
    ],
    howItIsOrganised: {
      intro:
        'The Bangladesh Navy organises its ships, submarines, aircraft, and shore bases into three levels of command.',
      levels: [
        {
          tier: 1,
          levelName: 'Naval Headquarters (NHQ)',
          oneLineRole:
            'Led by the Chief of Naval Staff (4-star) in Banani, Dhaka, assisted by four 2-star Assistant Chiefs of Naval Staff — Operations, Personnel, Material and Logistics; directs fleet strategy, shipbuilding, personnel, and maritime security.',
          examples: ['ACNS (Operations)', 'ACNS (Personnel)', 'ACNS (Material)', 'ACNS (Logistics)'],
          source: 'navy.mil.bd — organogram',
        },
        {
          tier: 2,
          levelName: 'Fleets, Flotillas & Area Commands',
          oneLineRole:
            'Administrative authorities led by senior flag officers and commodores: three naval areas plus the fleet, submarine, naval aviation and special warfare commands.',
          examples: ['COMCHIT (Chattogram)', 'COMKHUL (Khulna)', 'COMDHAKA (Dhaka)', 'COMBAN (Fleet)', 'COMSUB (Submarines)', 'COMNAV (Naval Aviation)', 'COMSWADS (Special Warfare)', 'COMFLOT WEST', 'Chief Hydrographer'],
          source: 'navy.mil.bd — organogram',
        },
        {
          tier: 3,
          levelName: 'Ships, Submarines & Bases',
          oneLineRole:
            'Individual warships, submarines, air squadrons, and shore bases (BNS establishments) carrying out daily sea patrols and crew training.',
          examples: ['Frigates & Corvettes', 'Submarines at BNS Pekua (commissioned 2023 as BNS Sheikh Hasina)', 'Shore Bases like BNS Issa Khan & BNS Titumir'],
          source: 'Wikipedia — Bangladesh Navy',
        },
      ],
    },
    whatWeGain: [
      {
        id: 'gain-navy-eez',
        title: 'Bay of Bengal Maritime Security & Blue Economy',
        category: 'Maritime Sovereignty',
        summary:
          'Patrols 118,813 km² of sea waters, protecting shipping lanes into Chattogram and Mongla, offshore gas fields, and national fisheries.',
        highlightStat: '118,813 km² maritime zone safeguarded',
        image: '/equipment-no-photo.svg',
        photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
        source: 'Wikipedia — Bangladesh Navy / ITLOS Maritime Rulings',
      },
      {
        id: 'gain-navy-un',
        title: 'UN Maritime Peacekeeping (UNIFIL)',
        category: 'International Peace',
        summary:
          'Bangladesh Navy warships have deployed to the Mediterranean with the UN Interim Force in Lebanon (UNIFIL) Maritime Task Force. The Navy has served in UN peacekeeping since 1993; current units include BANCON-15 / BANCON-13 (UNIFIL, Lebanon) and BANMARU-14 / BANCON-9 (UNMISS, South Sudan).',
        highlightStat: 'Navy in UN peacekeeping since 1993; continuous naval frigate/corvette rotations since 2010',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_ships_%2827798620646%29.jpg?width=1024',
        photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
        source: 'navy.mil.bd / Wikipedia — Bangladesh in UN peacekeeping',
      },
      {
        id: 'gain-navy-roles',
        title: 'Fourteen Roles of the Navy',
        category: 'Mandate & Duties',
        summary:
          'The Navy’s fourteen roles, set by a Ministry of Defence letter of 25 November 1975, cover: defending against external threats; protecting sea resources and sea lines; safeguarding maritime interests including fishing and trade; hydrographic and oceanographic survey; safety of navigation and search & rescue; helping stop smuggling, drug and human trafficking; protecting the marine environment; disaster and emergency support; maritime security and UN peacekeeping; and supporting shipbuilding, ports and the blue economy, plus naval diplomacy.',
        highlightStat: '14 roles — MoD letter No 1/1/72/D-VI/684, 25 Nov 1975',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Navy_ships_%2827798620646%29.jpg?width=1024',
        photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
        source: 'navy.mil.bd — Role of the Navy',
      },
      {
        id: 'gain-navy-relief',
        title: 'Coastal Cyclone Rescue & Relief Convoys',
        category: 'Disaster Response',
        summary:
          'Navy landing craft, patrol ships, and medical teams deliver drinking water, food, and emergency rescue to coastal islands after cyclones.',
        highlightStat: 'Amphibious LCU/LCT sealift to coastal districts',
        image: '/equipment-no-photo.svg',
        photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
        source: 'Bangladesh Navy / ISPR Public Releases',
      },
      {
        id: 'gain-navy-bna',
        title: 'Training Officers at Bangladesh Naval Academy (BNA)',
        category: 'Leadership Academy',
        summary:
          'Located at Patenga, Chattogram, BNA prepares naval officer cadets in navigation, seamanship, marine engineering, and naval warfare. Training is a high priority across the Navy, centred on ships: NHQ/DNT, the administrative authorities, training ships and establishments, with OSTG and SMWT auditors. Specialist routes run through the School of Maritime Warfare & Tactics and the School of Logistics & Management; sailors train at the New Entry Training School (NETS).',
        highlightStat: 'BNA Patenga, Chattogram · Sailors train at NETS',
        image: 'https://commons.wikimedia.org/wiki/Special:FilePath/BNS_Prottoy_during_Bongosagar_exercise_with_Indian_Navy.jpg?width=1024',
        photoCredit: 'Indian Navy, GODL-India — BNS Prottoy at sea shown; BNA cadets are not pictured, via Wikimedia Commons',
        source: 'Bangladesh Naval Academy / navy.mil.bd',
      },
    ],
    whatWeWillDo: {
      intro:
        'Under Forces Goal 2030, the Bangladesh Navy aims to strengthen its three-dimensional capability—surface, underwater, and naval air—while building more ships inside Bangladesh. Items below are publicly reported plans.',
      plans: [
        {
          title: 'Local Warship Construction at Domestic Shipyards',
          category: 'Shipbuilding Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Expanding frigate, corvette, and offshore patrol vessel building at Khulna Shipyard, Dockyard & Engineering Works Narayanganj, and Chittagong Dry Dock.',
          source: 'Wikipedia — Forces Goal 2030 / Bangladesh Navy',
        },
        {
          title: 'Expanded Naval Aviation & Anti-Submarine Capability',
          category: 'Air & Undersea Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Adding maritime patrol aircraft, anti-submarine helicopters, and full submarine support operations at the Pekua submarine base.',
          source: 'Wikipedia — Forces Goal 2030 / Bangladesh Naval Aviation',
        },
        {
          title: 'Modern Fleet Air Defence & Coastal Radar Surveillance',
          category: 'Maritime Domain Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Upgrading shipborne radar, surface-to-air missiles, and coastal monitoring networks across the Chattogram and Payra maritime approaches.',
          source: 'Wikipedia — Forces Goal 2030',
        },
      ],
    },
    sources: [
      { label: 'Official Bangladesh Navy Portal (navy.mil.bd)', url: 'https://navy.mil.bd' },
      { label: 'Join Bangladesh Navy (joinnavy.navy.mil.bd)', url: 'https://joinnavy.navy.mil.bd' },
      { label: 'Role of the Navy (navy.mil.bd)', url: 'https://navy.mil.bd/role-of-bn/role.html' },
      { label: 'ISPR — Inter Services Public Relations (ispr.gov.bd)', url: 'https://ispr.gov.bd' },
      { label: 'Wikipedia — Bangladesh Navy', url: 'https://en.wikipedia.org/wiki/Bangladesh_Navy' },
      { label: 'Wikipedia — List of active ships of the Bangladesh Navy', url: 'https://en.wikipedia.org/wiki/List_of_active_ships_of_the_Bangladesh_Navy' },
      { label: 'Wikipedia — Forces Goal 2030', url: 'https://en.wikipedia.org/wiki/Forces_Goal_2030' },
    ],
  },

  'air-force': {
    forceId: 'air-force',
    name: 'Bangladesh Air Force',
    nativeName: 'বাংলাদেশ বিমান বাহিনী',
    tagline:
      'The aerial warfare branch guarding Bangladesh’s skies 24/7, providing airlift and helicopter rescue, and training military aviators.',
    atAGlance: {
      founded: '28 September 1971 (formed as "Kilo Flight" in Dimapur during the Liberation War)',
      foundedSource: 'Wikipedia — Bangladesh Air Force',
      size: '~14,000 active personnel (public estimate; exact figures are not officially published)',
      sizeSource: 'IISS The Military Balance / Wikipedia',
      headquarters: 'Air Headquarters (AHQ), Dhaka Cantonment, Dhaka',
      motto: 'Free Shall We Keep the Sky of Bengal',
      nativeMotto: 'বাংলার আকাশ রাখিব মুক্ত',
      chiefTitle: 'Chief of Air Staff (COAS)',
      mainBases: [
        'BAF Base Bir Uttom A. K. Khandker / Bangabandhu (Kurmitola, Dhaka)',
        'BAF Base Khademul Bashar (Tejgaon, Dhaka)',
        'BAF Base Zahurul Haq (Chattogram)',
        'BAF Base Birshreshto Matiur Rahman & BAFA (Jashore)',
        'BAF Base Bir Uttam Sultan Mahmud (Tangail)',
        'BAF Base Cox’s Bazar',
        'BAF Base Shamshernagar (Maulvibazar)',
        'BAF Station Bogura & BAF Station Barishal',
      ],
      officialPortal: 'https://baf.mil.bd',
    },
    whatWeHave: [
      {
        id: 'baf-fighters',
        title: 'Fighters',
        summary:
          'Supersonic interceptor and multirole combat jets tasked with defending national airspace and deterrence.',
        items: [
          {
            name: 'Mikoyan MiG-29B / UB Fulcrum',
            role: 'Twin-engine supersonic air-superiority fighter operated by No. 8 Squadron for high-speed air interception.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/MiG-29_Fulcrum_Bangladesh_Air_Force_%28264%29_VGHS.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — Bangladesh Air Force / World Air Forces',
          },
          {
            name: 'Chengdu F-7BGI Airguard',
            role: 'Upgraded Mach 2 point-defence interceptor equipped with digital glass-cockpit displays and air-to-air missiles.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/2711_-_Bangladesh_Air_Force_-_Chengdu_F-7BGI_-_VGHS.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — Bangladesh Air Force / World Air Forces',
          },
        ],
      },
      {
        id: 'baf-transport',
        title: 'Transport',
        summary:
          'Tactical cargo aircraft that carry troops, paratroopers, humanitarian aid, and UN peacekeeping rotations.',
        items: [
          {
            name: 'Lockheed Martin C-130J Super Hercules',
            role: 'Four-engine turboprop airlifter used for long-range troop transport, UN logistics, paratroop drops, and disaster relief.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Air_Force_-_Lockheed_C-130J_Hercules_-_S3-AGE_-_VGHS.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY 4.0)',
            source: 'Wikipedia — Bangladesh Air Force / BAF Induction Records',
          },
          {
            name: 'Antonov An-32',
            role: 'Twin-turboprop medium tactical transport aircraft suited for short regional airstrips and cargo airlifts.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/An-32B%28Bangladesh%29.jpg?width=1024',
            photoCredit: 'SGT Benn Barr, U.S. Air Force (Public Domain)',
            source: 'Wikipedia — List of active Bangladesh military aircraft',
          },
        ],
      },
      {
        id: 'baf-helicopters',
        title: 'Helicopters',
        summary:
          'Utility and search-and-rescue helicopters used for flood rescue, casualty evacuation, and UN aviation missions.',
        items: [
          {
            name: 'Mil Mi-17 / Mi-171Sh Utility Helicopter',
            role: 'Heavy-lift helicopter deployed for disaster rescue, troop airlift, and UN peacekeeping aviation units.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Air_Force_Mi-17_black_216._%2822996586843%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of active Bangladesh military aircraft',
          },
          {
            name: 'Bell 212 Twin-Engine Helicopter',
            role: 'Versatile medium utility helicopter used for search and rescue, VIP transport, and disaster supply drops.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bell_212_Helicopter._Bangladesh_Air_Force.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — List of active Bangladesh military aircraft',
          },
        ],
      },
      {
        id: 'baf-trainers',
        title: 'Trainers',
        summary:
          'Propeller and jet training aircraft that take cadets from their first solo flight to supersonic fighter readiness.',
        items: [
          {
            name: 'Yakovlev Yak-130 Advanced Jet Trainer',
            role: 'Modern twin-engine lead-in fighter trainer with digital avionics and secondary light-attack capability.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/15106_Bangladesh_Air_Force_Yak-130._%2843239406714%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — List of active Bangladesh military aircraft',
          },
          {
            name: 'Hongdu K-8W Karakorum Jet Trainer',
            role: 'Intermediate jet trainer bridging basic propeller flight training and frontline fighter squadrons.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Hongdu_K-8_Karakorum_Light_Attack_and_Jet_Trainer_Aircraft_Bangladesh_Air_Force.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — List of active Bangladesh military aircraft',
          },
          {
            name: 'Grob G120TP & Nanchang PT-6 Basic Trainers',
            role: 'Primary turboprop and piston trainers at BAFA Jashore used to teach student pilots core flying skills.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/1196_Grob_G120TP_Bangladesh_-_Air_Force_VGHS.jpg?width=1024',
            photoCredit: 'Md Shaifuzzaman Ayon (CC BY-SA 4.0)',
            source: 'Wikipedia — Bangladesh Air Force Academy',
          },
        ],
      },
      {
        id: 'baf-air-defence',
        title: 'Air Defence',
        summary:
          'Ground-based surface-to-air missiles and long-range surveillance radars watching Bangladesh’s airspace around the clock.',
        items: [
          {
            name: 'FM-90 (HQ-7B) Air Defence Missile & Radar Network',
            role: 'Mobile short-range surface-to-air missile system linked with long-range 3D radars to defend key airbases and airspace.',
            service: 'Bangladesh Air Force',
            image:
              'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Air_Force_FM-90_Crotale_SAM_%2831545368571%29.jpg?width=1024',
            photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
            source: 'Wikipedia — Bangladesh Air Force / Air Defense Command',
          },
        ],
      },
    ],
    howItIsOrganised: {
      intro:
        'The Bangladesh Air Force operates through a three-tier structure linking Air Headquarters to airbases and flying/support squadrons.',
      levels: [
        {
          tier: 1,
          levelName: 'Air Headquarters (AHQ)',
          oneLineRole:
            'Led by the Chief of Air Staff in Dhaka Cantonment; manages air defence policy, operations, engineering, and training.',
          examples: ['Air Operations, Maintenance, Administration & Plans Branches'],
          source: 'Wikipedia — Bangladesh Air Force',
        },
        {
          tier: 2,
          levelName: 'Air Bases & Stations',
          oneLineRole:
            'Nine bases and stations across Dhaka, Chattogram, Jashore, Tangail, Cox’s Bazar, Maulvibazar, Bogura and Barishal housing runways, hangars, and air-defence units.',
          examples: ['BAF Base Khademul Bashar (Tejgaon)', 'BAF Base Bir Uttom A. K. Khandker (Kurmitola)', 'BAF Base Zahurul Haque (Chattogram)', 'BAF Base Birshreshtho Matiur Rahman (Jashore)', "BAF Base Cox's Bazar", 'BAF Base Bir Uttam Sultan Mahmud (Tangail)', 'BAF Base Shamshernagar (Maulvibazar)', 'BAF Station Bogura', 'BAF Station Barishal'],
          source: 'Wikipedia — Bangladesh Air Force',
        },
        {
          tier: 3,
          levelName: 'Squadrons & Wings',
          oneLineRole:
            'Specialist flying, air-defence, radar, maintenance, and training squadrons executing daily air patrols, transport sorties, and pilot instruction.',
          examples: ['Fighter & Transport Squadrons', 'Helicopter & SAR Squadrons', '105 Advanced Jet Training Unit & No. 41 Squadron Airborne'],
          source: 'Wikipedia — Bangladesh Air Force',
        },
      ],
    },
    whatWeGain: [
      {
        id: 'gain-baf-airspace',
        title: '24/7 Sovereign Airspace Defence',
        category: 'Air Defence',
        summary:
          'Integrated radar units and Quick Reaction Alert fighter squadrons monitor and protect Bangladeshi skies day and night.',
        highlightStat: 'Continuous 24/7 radar & QRA posture',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/36506_Bangladesh_Air_Force_MIG-29_and_The_Skull_Head_Pilot_%288107464130%29.jpg?width=1024',
        photoCredit: 'Wikimedia Commons Contributor',
        source: 'Bangladesh Air Force / Wikipedia',
      },
      {
        id: 'gain-baf-un',
        title: 'UN Peacekeeping Aviation Units',
        category: 'International Peace',
        summary:
          'BAF helicopter and air-transport contingents support UN peacekeeping missions in remote regions such as DR Congo and Central African Republic.',
        highlightStat: 'Multiple BAF Aviation Units deployed under UN flag',
        image:
          'https://commons.wikimedia.org/wiki/Special:FilePath/Bangladesh_Air_Force_Mi-17_black_216._%2822996586843%29.jpg?width=1024',
        photoCredit: 'Shadman Samee (CC BY-SA 2.0)',
        source: 'Wikipedia — Bangladesh in UN peacekeeping',
      },
      {
        id: 'gain-baf-relief',
        title: 'Aerial Flood Rescue & Medical Evacuation',
        category: 'Disaster Response',
        summary:
          'BAF C-130Js and helicopters airlift food, medicine, and rescue crews to cyclone- and flood-cut communities and fly emergency medical evacuations.',
        highlightStat: 'C-130J & helicopter rapid humanitarian airlift',
        image: '/equipment-no-photo.svg',
        photoCredit: 'No verified free-licence photo yet — photo not faked (Phase 8 QC removed uncredited scraped image)',
        source: 'ISPR / Bangladesh Air Force Public Releases',
      },
      {
        id: 'gain-baf-bafa',
        title: 'Training Aviators at BAFA Jashore',
        category: 'Leadership Academy',
        summary:
          'Bangladesh Air Force Academy (BAFA) in Jashore trains future pilots, engineers, and air-defence officers in flight science and leadership.',
        highlightStat: 'BAF Academy, Jashore',
        image: 'https://commons.wikimedia.org/wiki/Special:FilePath/MiG-29_Fulcrum_Bangladesh_Air_Force_%28264%29_VGHS.jpg?width=1024',
        photoCredit: 'Md Shaifuzzaman Ayon, CC BY-SA 4.0 — BAF MiG-29 shown; BAFA cadets are not pictured, via Wikimedia Commons',
        source: 'Wikipedia — Bangladesh Air Force Academy',
      },
    ],
    whatWeWillDo: {
      intro:
        'Under Forces Goal 2030, the Bangladesh Air Force plans to replace aging interceptors, modernise radar and air-defence coverage, and build domestic aircraft maintenance capability. Items below are publicly reported plans.',
      plans: [
        {
          title: 'Multi-Role 4.5-Generation Combat Aircraft Acquisition',
          category: 'Fighter Modernisation Plan',
          statusLabel: 'J-10CE ordered — not yet delivered',
          summary:
            'Bangladesh signed a government-to-government agreement with CATIC on 24 December 2026 to procure Chengdu J-10CE multirole combat aircraft. ISPR did not disclose the number, final value or delivery schedule, and the aircraft is not yet in BAF service. The separate Eurofighter Typhoon letter of intent is not a purchase contract.',
          source: 'ISPR signing report via Janes and FlightGlobal; checked 2026-12-30',
        },
        {
          title: 'Upgraded Long-Range Radars & Medium-Range Surface-to-Air Missiles',
          category: 'Air Defence Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Expanding national radar coverage and adding longer-range air-defence missile batteries to guard cities, coastlines, and key infrastructure.',
          source: 'Wikipedia — Forces Goal 2030',
        },
        {
          title: 'Aircraft Overhaul & Aerospace Self-Reliance (Bangladesh Aeronautical Centre)',
          category: 'Maintenance & Engineering Plan',
          statusLabel: 'Planned — Forces Goal 2030',
          summary:
            'Growing local overhaul, avionics upgrade, and trainer-aircraft assembly capacity through the Bangladesh Aeronautical Centre.',
          source: 'Wikipedia — Bangladesh Aeronautical Centre / Forces Goal 2030',
        },
      ],
    },
    sources: [
      { label: 'Official Bangladesh Air Force Portal (baf.mil.bd)', url: 'https://baf.mil.bd' },
      { label: 'Join Bangladesh Air Force (joinairforce.baf.mil.bd)', url: 'https://joinairforce.baf.mil.bd' },
      { label: 'Bangladesh Air Force Academy (bafa.baf.mil.bd)', url: 'https://bafa.baf.mil.bd' },
      { label: 'ISPR — Inter Services Public Relations (ispr.gov.bd)', url: 'https://ispr.gov.bd' },
      { label: 'Wikipedia — Bangladesh Air Force', url: 'https://en.wikipedia.org/wiki/Bangladesh_Air_Force' },
      { label: 'Wikipedia — List of active Bangladesh military aircraft', url: 'https://en.wikipedia.org/wiki/List_of_active_Bangladesh_military_aircraft' },
      { label: 'Wikipedia — Forces Goal 2030', url: 'https://en.wikipedia.org/wiki/Forces_Goal_2030' },
    ],
  },
};
