/**
 * Weapons / systems / equipment completion — final audit 15 Dec 2026.
 * Learned/collected from open lists (Wikipedia CC BY-SA, paraphrased) and
 * cross-checked against official/DGDP references cited in those lists.
 * Quantities are reported figures; sources vary. Planned types
 * (Eurofighter LOI, JF-17, T-129, UH-60, RQ-21/RQ-12B) are NOT listed
 * as in service; the signed J-10CE order is catalogued separately as
 * ordered — not yet delivered. Photos added 2026-12-15 only where a free-licence file
 * was verified on Wikimedia Commons (per-file licence + author checked);
 * Bangladesh-service photos are credited as such, other-service photos of
 * the same type are labelled "representative example". Remaining entries
 * keep an honest placeholder rather than a wrong-item photo.
 */
import { EquipmentItem, EquipmentCategory, ForceType, PhotoKind } from '../types/tactical';

const ARMY = 'https://en.wikipedia.org/wiki/List_of_equipment_of_the_Bangladesh_Army';
const NAVY = 'https://en.wikipedia.org/wiki/List_of_equipment_of_the_Bangladesh_Navy';
const SHIPS = 'https://en.wikipedia.org/wiki/List_of_active_ships_of_the_Bangladesh_Navy';
const AIR = 'https://en.wikipedia.org/wiki/List_of_active_Bangladesh_military_aircraft';
const NO_PHOTO = '/equipment-no-photo.svg';

// [id, name, bangla, category, force, origin, type/spec, role, sourceUrl]
type Row = [string, string, string, EquipmentCategory, ForceType, string, string, string, string];
const A = 'Bangladesh Army' as ForceType;
const N = 'Bangladesh Navy' as ForceType;
const F = 'Bangladesh Air Force' as ForceType;
const SA = 'Infantry & Small Arms' as EquipmentCategory;
const AR = 'Artillery & Rocket Systems' as EquipmentCategory;
const AD = 'Air Defense & Missiles' as EquipmentCategory;
const AV = 'Armored Vehicles & Tanks' as EquipmentCategory;
const EN = 'Engineering, Logistics & Support' as EquipmentCategory;
const NW = 'Naval Weapons & Systems' as EquipmentCategory;
const NV = 'Naval Fleet & Surface Vessels' as EquipmentCategory;
const AC = 'Aviation & Combat Aircraft' as EquipmentCategory;
const SR = 'Sensors, Radar & Comms' as EquipmentCategory;

const ROWS: Row[] = [
  // Army pistols / SMG / carbines
  ['equip-browning-hi-power','Browning Hi-Power Pistol','ব্রাউনিং হাই-পাওয়ার পিস্তল',SA,A,'Belgium / United States','9×19mm semi-automatic pistol','Officer and specialist sidearm.',ARMY],
  ['equip-cf98','CF98 Pistol','সিএফ-৯৮ পিস্তল',SA,A,'China','9×19mm semi-automatic pistol (Type 92 family)','Service sidearm listed in open Army equipment list.',ARMY],
  ['equip-type-54-pistol','Type 54 Pistol','টাইপ-৫৪ পিস্তল',SA,A,'China','7.62×25mm Tokarev semi-automatic pistol','Older service/reserve sidearm.',ARMY],
  ['equip-bersa-thunder-9','Bersa Thunder 9 Pistol','বার্সা থান্ডার-৯ পিস্তল',SA,A,'Argentina','9×19mm semi-automatic pistol','Service sidearm; reported large procurement.',ARMY],
  ['equip-kriss-vector','KRISS Vector Gen II','ক্রিস ভেক্টর সাবমেশিনগান',SA,A,'United States','9×19mm submachine gun','Special Forces close-quarter weapon.',ARMY],
  ['equip-m4-carbine','M4 Carbine','এম-৪ কারবাইন',SA,A,'United States','5.56×45mm NATO selective-fire carbine','Special Forces carbine.',ARMY],
  ['equip-zastava-m5966','Zastava M59/66 Carbine','জাস্তাভা এম৫৯/৬৬ কারবাইন',SA,A,'Yugoslavia','7.62×39mm semi-automatic carbine','Mainly used to fire M60 rifle grenade.',ARMY],
  // Army machine guns / sniper / grenade
  ['equip-rpd','RPD Light Machine Gun','আরপিডি হালকা মেশিনগান',SA,A,'Soviet Union','7.62×39mm light machine gun','Squad automatic fire support.',ARMY],
  ['equip-type-80-gpmg','Type 80 General-Purpose Machine Gun','টাইপ-৮০ মেশিনগান',SA,A,'China','7.62×54mmR GPMG (PKM family)','Platoon/company sustained fire.',ARMY],
  ['equip-zastava-m87','Zastava M87 Heavy Machine Gun','জাস্তাভা এম৮৭ ভারী মেশিনগান',SA,A,'Yugoslavia / Serbia','12.7×108mm heavy machine gun (NSV family)','Vehicle and position heavy fire support.',ARMY],
  ['equip-dshk','DShK Heavy Machine Gun','ডিএসএইচকে ভারী মেশিনগান',SA,A,'Soviet Union','12.7×108mm heavy machine gun','Heavy fire support / anti-aircraft role.',ARMY],
  ['equip-cyclone-hsr','Cyclone HSR Anti-Materiel Rifle','সাইক্লোন এইচএসআর রাইফেল',SA,A,'United Kingdom','12.7×99mm NATO anti-materiel rifle','Long-range anti-materiel sniping.',ARMY],
  ['equip-ax308','Accuracy International AX308','এএক্স-৩০৮ স্নাইপার রাইফেল',SA,A,'United Kingdom','7.62×51mm NATO sniper rifle','Precision sniping.',ARMY],
  ['equip-sc76-thunderbolt','SC-76 Thunderbolt Sniper Rifle','এসসি-৭৬ থান্ডারবোল্ট রাইফেল',SA,A,'United Kingdom','7.62×51mm NATO sniper rifle','Precision sniping.',ARMY],
  ['equip-rpa-rangemaster','RPA Rangemaster Sniper Rifle','আরপিএ রেঞ্জমাস্টার রাইফেল',SA,A,'United Kingdom','7.62×51mm NATO sniper rifle','Precision sniping.',ARMY],
  ['equip-arges-84-bd','Arges 84 BD Hand Grenade','আর্জেস-৮৪ বিডি হ্যান্ড গ্রেনেড',SA,A,'Bangladesh / Austria','Fragmentation hand grenade, BOF licence production','Infantry close combat.',ARMY],
  ['equip-milkor-mgl','Milkor MGL Grenade Launcher','মিলকর এমজিএল গ্রেনেড লঞ্চার',SA,A,'South Africa','40×46mm revolver grenade launcher (Mk1)','Infantry indirect/area fire.',ARMY],
  ['equip-m60-rifle-grenade','M60 Rifle Grenade','এম-৬০ রাইফেল গ্রেনেড',SA,A,'Yugoslavia','22mm rifle grenade (M60P1)','Fired from Zastava M59/66 carbine.',ARMY],
  // Artillery / mortars / anti-tank / air defence guns
  ['equip-m56-howitzer','M-56 (M56A1) 105mm Howitzer','এম-৫৬ ১০৫ মিমি হাউইটজার',AR,A,'Yugoslavia','105mm towed howitzer · reported 56','Divisional artillery fire support.',ARMY],
  ['equip-type-54-howitzer','Type 54 122mm Howitzer','টাইপ-৫৪ ১২২ মিমি হাউইটজার',AR,A,'China','122mm towed howitzer · reported 57','Artillery fire support.',ARMY],
  ['equip-type-83-howitzer','Type 83 122mm Howitzer','টাইপ-৮৩ ১২২ মিমি হাউইটজার',AR,A,'China','122mm towed howitzer · reported 20','Artillery fire support.',ARMY],
  ['equip-m101-howitzer','M101A1 105mm Howitzer (status uncertain)','এম-১০১ ১০৫ মিমি হাউইটজার',AR,A,'United States','105mm towed howitzer · 50 delivered 1982, status uncertain in open lists','Legacy artillery; do not read as confirmed frontline strength.',ARMY],
  ['equip-m50-ubm52-mortar','M50 / UBM-52 120mm Mortar','১২০ মিমি মর্টার',AR,A,'France / Yugoslavia','120mm heavy mortar · reported 95 (sources vary)','Battalion heavy mortar fire.',ARMY],
  ['equip-type-53-mortar','Type 53 120mm Mortar','টাইপ-৫৩ ১২০ মিমি মর্টার',AR,A,'China','120mm heavy mortar · reported 50','Battalion heavy mortar fire.',ARMY],
  ['equip-ofb-e1-mortar','OFB E1 120mm Mortar','ওএফবি ই-১ ১২০ মিমি মর্টার',AR,A,'India','120mm heavy mortar · reported 18','Battalion heavy mortar fire.',ARMY],
  ['equip-m29a1-mortar','M29A1 81mm Mortar','এম-২৯এ১ ৮১ মিমি মর্টার',AR,A,'United States','81mm mortar · reported 11','Company mortar fire.',ARMY],
  ['equip-type-93-mortar','Type 93 60mm Mortar','টাইপ-৯৩ ৬০ মিমি মর্টার',AR,A,'China','60mm light mortar · reported 26','Platoon light mortar fire.',ARMY],
  ['equip-type-63-mortar','Type 63 60mm Mortar','টাইপ-৬৩ ৬০ মিমি মর্টার',AR,A,'China','60mm light mortar','Platoon light mortar fire.',ARMY],
  ['equip-hj8-baktar-shikan','HJ-8 / Baktar-Shikan ATGM','এইচজে-৮ অ্যান্টি-ট্যাংক ক্ষেপণাস্ত্র',SA,A,'China / Pakistan','Anti-tank guided missile · reported 283 delivered','Long-range anti-armour defence.',ARMY],
  ['equip-alcotan-100','Alcotán-100 Anti-Tank Rocket','আলকোতান-১০০ অ্যান্টি-ট্যাংক রকেট',SA,A,'Spain','PLOS-assisted anti-tank rocket launcher','Infantry anti-armour weapon.',ARMY],
  ['equip-type-69-rpg','Type 69 RPG','টাইপ-৬৯ আরপিজি',SA,A,'China','Rocket-propelled grenade launcher · reported 200','Infantry anti-armour / bunker weapon.',ARMY],
  ['equip-qw-18a','QW-18A MANPADS','কিউডব্লিউ-১৮এ ম্যানপ্যাডস',AD,A,'China','Man-portable air-defence missile system','Short-range air defence for ground formations.',ARMY],
  ['equip-type-74-aa','Type 74 37mm Anti-Aircraft Gun','টাইপ-৭৪ বিমান-বিধ্বংসী কামান',AD,A,'China','37mm twin anti-aircraft autocannon','Low-level air defence.',ARMY],
  ['equip-type-59-aa','Type 59 57mm Anti-Aircraft Gun','টাইপ-৫৯ ৫৭ মিমি বিমান-বিধ্বংসী কামান',AD,A,'China','57mm anti-aircraft autocannon · reported 34','Low/medium-level air defence.',ARMY],
  ['equip-type-56-aa','Type 56 14.5mm Anti-Aircraft Gun','টাইপ-৫৬ ১৪.৫ মিমি বিমান-বিধ্বংসী কামান',AD,A,'China','14.5mm anti-aircraft machine gun','Low-level air defence.',ARMY],
  // Armoured / engineering / logistics / comms / riverine (grouped where a list of trucks would repeat)
  ['equip-tata-mrap','TATA MRAP','টাটা এমর্যাপ সাঁজোয়া যান',AV,A,'India','Mine-resistant ambush-protected vehicle · reported 11','Protected troop movement.',ARMY],
  ['equip-type-85-afv','Type 85 AFV','টাইপ-৮৫ সাঁজোয়া যান',AV,A,'China','Armoured personnel carrier / command vehicle · reported 50','Mechanised infantry and command roles.',ARMY],
  ['equip-bozena-5','Bozena-5 Mine-Clearing Vehicle','বোজেনা-৫ মাইন অপসারণ যান',EN,A,'Slovakia','Remote-controlled mine-clearing vehicle · reported 1','Combat engineering / explosive hazard clearance.',ARMY],
  ['equip-engineering-plant','Engineering Plant (bulldozers, excavators, cranes, loaders)','প্রকৌশল যন্ত্রপাতি',EN,A,'United States / South Korea / Japan / Netherlands','Caterpillar D4/D6/D7/D8, Doosan excavators, Tadano-type cranes, wheel loaders, rollers, dumpers, forklifts (grouped — one entry, not repeated per model)','Roads, bridging support, disaster relief and military works.',ARMY],
  ['equip-logistics-vehicles','Logistics & Utility Vehicles (trucks, pickups, staff cars)','পরিবহন ও লজিস্টিক যান',EN,A,'Bangladesh / Japan / Turkey / Europe','Land Rover Defender and Land Cruiser 70 assembled by BMTF, Hilux/Ranger/L200 pickups, Isuzu/Renault/BMC/Volvo/Iveco/KamAZ trucks, staff cars (grouped — one entry, not repeated per model)','Supply, movement and command transport.',ARMY],
  ['equip-army-comms','Army Signal Communications (radios & relay)','সেনা যোগাযোগ ব্যবস্থা',SR,A,'Australia / Russia / Italy / United States','Codan VHF-90M, PRC-2080/2090 manpacks, R-173 vehicle radio, Leonardo MH-313X relay, Motorola repeater, R-149MA3 command vehicle (grouped with Codan 2110M entry)','Secure battlefield voice/data communications.',ARMY],
  ['equip-riverine-craft','Riverine Brigade Craft (LCT, LCVP, high-speed boats)','রিভারাইন ব্রিগেডের নৌযান',NV,A,'Bangladesh / Canada / United States','Shakti Sanchar and BS Jahangir LCTs, Type C LCVPs, Kingfisher-29, Metal Shark and Sea Horse-13 boats (grouped)','River crossing, amphibious lift and patrol in the delta.',ARMY],
  // Army aviation + BAF missing types
  ['equip-cessna-152','Cessna 152 Aerobat (Army Aviation)','সেসনা-১৫২ প্রশিক্ষণ বিমান',AC,A,'United States','Light training aircraft · reported 5','Army aviation basic training.',ARMY],
  ['equip-da40ng','Diamond DA40NG (Army Aviation)','ডায়মন্ড ডিএ-৪০ প্রশিক্ষণ বিমান',AC,A,'Austria','Basic trainer · reported 4, more reported on order','Army aviation training.',ARMY],
  ['equip-cessna-208','Cessna 208B Grand Caravan (Army Aviation)','সেসনা-২০৮ ইউটিলিটি বিমান',AC,A,'United States','Utility/transport aircraft · reported 1','Liaison and light transport.',ARMY],
  ['equip-c130b','Lockheed C-130B Hercules','সি-১৩০বি হারকিউলিস পরিবহন বিমান',AC,F,'United States','Tactical transport · reported 3, alongside 5 C-130J','Airlift, paratroop and disaster relief.',AIR],
  ['equip-grob-g115','Grob G 115EG Trainer','গ্রোব জি-১১৫ প্রশিক্ষণ বিমান',AC,F,'Germany','Basic trainer · reported 2','Flight grading / elementary training.',AIR],
  ['equip-bell-206-baf','Bell 206L Helicopter Trainer','বেল-২০৬ হেলিকপ্টার',AC,F,'United States','Helicopter trainer · reported 6 (BAF); Army also operates Bell 206','Rotary-wing training.',AIR],
  ['equip-aw119','AgustaWestland AW119Kx Trainer','এডব্লিউ-১১৯ প্রশিক্ষণ হেলিকপ্টার',AC,F,'Italy','Helicopter trainer · reported 2','Rotary-wing training.',AIR],
  ['equip-falco-uav','Selex ES Falco UAV (status unconfirmed)','ফ্যালকো ড্রোন',AC,F,'Italy','Tactical reconnaissance UAV · reported, readiness unconfirmed in open lists','Reconnaissance; historically used on UN missions. Read status note before quoting numbers.',AIR],
  // Naval weapons & systems
  ['equip-otomat','Otomat Mk 2 Block IV Anti-Ship Missile','ওটোমাট জাহাজ-বিধ্বংসী ক্ষেপণাস্ত্র',NW,N,'Italy / France','Anti-ship missile · reported range 180 km, BNS Khalid Bin Walid','Long-range anti-surface strike.',NAVY],
  ['equip-c802','C-802 Anti-Ship Missile','সি-৮০২ জাহাজ-বিধ্বংসী ক্ষেপণাস্ত্র',NW,N,'China','Anti-ship missile · reported range 120 km, Type 056 corvettes','Anti-surface strike (shorter-range sibling of C-802A).',NAVY],
  ['equip-c704','C-704 Anti-Ship Missile','সি-৭০৪ জাহাজ-বিধ্বংসী ক্ষেপণাস্ত্র',NW,N,'China','Anti-ship missile · reported range 35 km','Castle class, Type 021 missile boats, Durjoy class.',NAVY],
  ['equip-fm90n','FM-90N Naval Surface-to-Air Missile','এফএম-৯০এন নৌ বিমান-বিধ্বংসী ক্ষেপণাস্ত্র',NW,N,'China','Naval SAM · reported range 15 km, Type 053H3 frigates','Ship point air defence.',NAVY],
  ['equip-fl3000n','FL-3000N Naval Surface-to-Air Missile','এফএল-৩০০০এন নৌ ক্ষেপণাস্ত্র',NW,N,'China','Naval SAM · reported range 9 km, Type 056 corvettes','Ship close-in air defence.',NAVY],
  ['equip-yu4-torpedo','Yu-4 Torpedo','ইউ-৪ টর্পেডো',NW,N,'China','Submarine torpedo · reported 60 delivered 2016','Armament of Type 035G submarines Nabajatra/Joyjatra.',NAVY],
  ['equip-a244s-torpedo','A244-S Torpedo','এ-২৪৪এস টর্পেডো',NW,N,'Italy','Lightweight torpedo · reported 10 delivered','Anti-submarine weapon, BNS Khalid Bin Walid.',NAVY],
  ['equip-m240b','M240B Machine Gun (Naval)','এম-২৪০বি মেশিনগান',NW,N,'United States','7.62×51mm general-purpose machine gun','Defender-class boats and naval small arms.',NAVY],
  ['equip-fn-mag-l44a1','L44A1 (FN MAG) Machine Gun','এফএন ম্যাগ মেশিনগান',NW,N,'Belgium / United Kingdom','7.62×51mm general-purpose machine gun','Island/Meghna OPVs and River-class minesweepers.',NAVY],
  ['equip-cis-50mg','CIS 50MG Heavy Machine Gun','সিআইএস-৫০ ভারী মেশিনগান',NW,N,'Singapore','12.7×99mm heavy machine gun','Padma-class patrol vessels.',NAVY],
  ['equip-type-92-pistol','Type 92 Pistol (Navy)','টাইপ-৯২ পিস্তল',SA,N,'China','9×19mm semi-automatic pistol','Reported standard-issue Navy sidearm.',NAVY],
  ['equip-daewoo-k7','Daewoo K7 Submachine Gun','ডেউ কে-৭ সাবমেশিনগান',SA,N,'South Korea','9×19mm submachine gun','Naval / SWADS close-quarter weapon.',NAVY],
  ['equip-sig-p226','SIG Sauer P226 (SWADS)','সিগ সয়ার পি-২২৬ পিস্তল',SA,N,'Germany / Switzerland','9×19mm semi-automatic pistol','SWADS special-operations sidearm.',NAVY],
  // Naval vessels missing as classes (grouped, no per-ship repetition)
  ['equip-chamsuri-gunboats','Chamsuri-Class Gunboats','চামসুরি শ্রেণির গানবোট',NV,N,'South Korea','Gunboats Titash, Kusiyara, Chitra, Dhansiri · 143 tons','Coastal patrol and training.',SHIPS],
  ['equip-amphibious-lct','Amphibious Landing Craft (LCT/LCU fleet)','উভচর অবতরণ নৌযান',NV,N,'Bangladesh / China','Landing craft tank/utility fleet, grouped as one entry','Amphibious lift of troops, vehicles and relief stores.',SHIPS],
  ['equip-survey-vessels','Hydrographic Survey Vessels','জরিপ জাহাজ',NV,N,'United Kingdom / Bangladesh','Survey ships incl. ex-Roebuck class lineage, grouped','Charting and hydrographic survey of coastal waters.',SHIPS],
  ['equip-halda-tugs','BNT Halda & BNT Poshur Submarine Tugs','সাবমেরিন টাগ নৌযান',NV,N,'Bangladesh','Submarine support tugs, commissioned 2017','Submarine harbour support — tugs, not submarines.',SHIPS],
  ['equip-defender-x12','Defender / X12 High-Speed Patrol Boats','দ্রুতগতির টহল নৌযান',NV,N,'United States','High-speed patrol/interceptor boats, grouped','Harbour, riverine and coastal rapid response.',SHIPS],
];


// Verified free-licence photos (Commons file page checked 2026-12-15).
// [Commons file name, credit]. "Representative" = same type, other service.
const REP = ' — representative example of the type, not a Bangladesh unit, via Wikimedia Commons';
const BD = ' — via Wikimedia Commons';
const PHOTOS: Record<string, [string, string, PhotoKind]> = {
  'equip-browning-hi-power': ['FN Hi Power.jpg', 'U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives, Public Domain' + REP, 'representative'],
  'equip-type-54-pistol': ['China 7.62mm Type 54 Pistol at Small Arms Museum.jpg', 'Zheng Zhou, CC BY-SA 4.0' + REP, 'representative'],
  'equip-kriss-vector': ['Kriss Vector Right.JPG', 'Michael E. Cumpston, CC BY-SA 4.0' + REP, 'representative'],
  'equip-zastava-m5966': ['Yugoslavian SKS M59 66.JPG', 'Datepalm, Public Domain' + REP, 'representative'],
  'equip-rpd': ['LMG-RPD-44.jpg', 'Atirador, CC BY-SA 3.0' + REP, 'representative'],
  'equip-zastava-m87': ['Bangladesh Army Zastava M87.jpg', 'Nafis Fuad Ayon, CC BY-SA 2.0' + BD, 'bangladesh'],
  'equip-dshk': ['12,7-мм станковый пулемёт ДШК образца 1938 года (3-1).jpg', 'George Shuklin, CC BY-SA 1.0' + REP, 'representative'],
  'equip-milkor-mgl': ['40 mm granatrevolver Armscor MGL (4).jpg', 'Armémuseum, CC BY 4.0' + REP, 'representative'],
  'equip-hj8-baktar-shikan': ['BaktarShikan3.JPG', 'KIZILSUNGUR, Public Domain' + REP, 'representative'],
  'equip-type-69-rpg': ['Type 69 RPG @ PA 122nd Anniversary Caravan.jpg', 'Rhk111, CC BY-SA 4.0' + REP, 'representative'],
  'equip-type-59-aa': ['Type 59 anti air.jpg', 'Thehistorianisaac, CC0' + REP, 'representative'],
  'equip-tata-mrap': ['MPV Tata.jpg', 'SashankInAnitquity, CC BY-SA 4.0' + REP, 'representative'],
  'equip-bozena-5': ['Bozena 5.jpg', 'MartinPlodek, CC BY-SA 4.0' + REP, 'representative'],
  'equip-cessna-152': ['Bangladesh Army Aviation Cessna 152s. (38191299135).jpg', 'Shadman Samee, CC BY-SA 2.0' + BD, 'bangladesh'],
  'equip-cessna-208': ['Cessna Grand Caravan, EBACE 2018, Le Grand-Saconnex (BL7C0521).jpg', 'Matti Blume, CC BY-SA 4.0' + REP, 'representative'],
  'equip-c130b': ['S3-AGD Lockheed C-130B Hercules Bangladesh Air Force.jpg', 'Md Shaifuzzaman Ayon, CC BY-SA 4.0' + BD, 'bangladesh'],
  'equip-grob-g115': ['G-GPSR Grob G115 (23705735433).jpg', 'James from Cheltenham, CC BY-SA 2.0' + REP, 'representative'],
  'equip-aw119': ['AgustaWestland AW119 - Victory Day Formation Flying 2021 - Bangladesh Air Force - VGHS.jpg', 'Md Shaifuzzaman Ayon, CC BY-SA 4.0' + BD, 'bangladesh'],
  'equip-otomat': ['Otomat Mk 2 MGP 2007.jpg', 'Cloudaoc, CC BY 3.0' + REP, 'representative'],
  'equip-c802': ['C-802 anti ship missile.JPG', 'Mak Hon Keong, CC BY-SA 4.0' + REP, 'representative'],
  'equip-m240b': ['PEO M240B Profile.jpg', 'PEO Soldier, U.S. Army, Public Domain' + REP, 'representative'],
  'equip-fn-mag-l44a1': ['FN MAG Machine Gun Left.jpg', 'FN Herstal, CC BY-SA 2.0 — FN MAG family; naval L44A1 variant' + REP, 'similar'],
  'equip-cis-50mg': ['CIS 50 HMG.jpg', 'Dave1185, CC BY-SA 3.0' + REP, 'representative'],
  'equip-daewoo-k7': ['K7 submachine gun.jpg', 'War Memorial of Korea Open Archives, KOGL Type 1' + REP, 'representative'],
  'equip-sig-p226': ['Sig Sauer P226 Legion 1.jpg', 'IrrationalBeing, CC BY-SA 4.0 — P226 Legion variant' + REP, 'similar'],
  'equip-bersa-thunder-9': ['SIG Sauer P226, TZ-99 (CZ-99), Walther P88, Bersa Thunder 9.jpg', 'TheLokov, CC BY-SA 3.0 — Bersa Thunder 9 at far right in a four-pistol group photo (with SIG Sauer P226, TZ-99 and Walther P88); representative example of the type, not a Bangladesh unit, via Wikimedia Commons', 'representative'],
  'equip-m4-carbine': ['PEO M4 Carbine RAS M68 CCO.jpg', 'PEO Soldier, Public domain — U.S. example, not a Bangladesh SF weapon' + REP, 'representative'],
  'equip-ax308': ['Indonesian Marine soldier with AX308 sniper rifle.jpg', 'Indonesian Navy, Marine Corps Information Service, Public domain (as credited on Commons) — Indonesian Marine with AX308, not a Bangladesh unit, via Wikimedia Commons', 'representative'],
  'equip-sc76-thunderbolt': ['SC-76 Thunderbolt of Bangladesh Army.jpg', 'Nafis Fuad Ayon, CC BY-SA 4.0 — SC-76 Thunderbolt of the Bangladesh Army' + BD, 'bangladesh'],
  'equip-arges-84-bd': ['BOF BD-20 hand grenade.jpg', 'Nafis Fuad Ayon, CC BY-SA 2.0 — BOF BD-20 hand grenade, the Bangladesh version of the Arges Type HG 84' + BD, 'bangladesh'],
  'equip-m60-rifle-grenade': ['Yugoslav M60 AT rifle grenade.jpg', 'Keith H99, CC BY-SA 4.0 — Yugoslav M60 AT rifle grenade, not Bangladesh stock' + REP, 'representative'],
  'equip-m56-howitzer': ['M-56 Howitzer on display.jpg', 'Chitrapa (photo by Peter Rimar), Public domain — M-56 on display at Fort Sam Houston, Texas' + REP, 'representative'],
  'equip-m101-howitzer': ['M101A1 105mm Howitzer Display at Hualien & Taitung Defence Command Front 20150704a.jpg', '玄史生, CC0 — Taiwan display example; photo does not confirm Bangladesh status (status uncertain)' + REP, 'representative'],
  'equip-alcotan-100': ['Alcotán 100.JPG', 'Marcomogollon, CC BY-SA 4.0 — Spanish example' + REP, 'representative'],
  'equip-type-74-aa': ['Bangladesh Army Air Defence Artillery 37mm T-74 (23848577803).jpg', 'Shadman Samee, CC BY-SA 2.0 — Bangladesh Army 37mm T-74, Jessore 2015' + BD, 'bangladesh'],
  'equip-da40ng': ['Diamond DA40 NG Diamond Star (N479WP, cn 40.NC175) (9-10-2022).jpg', 'ZLEA, CC BY-SA 4.0 — civil DA40NG, not an Army Aviation aircraft' + REP, 'representative'],
  'equip-falco-uav': ['Falco UAV.jpg', 'Saggittarius A, CC BY-SA 4.0 — Leonardo Falco line drawing (schematic, not a photo); not a Bangladesh aircraft and status unconfirmed, via Wikimedia Commons', 'schematic'],
  'equip-fl3000n': ['FL-3000N missile.jpg', '乘号同学, CC0 — FL-3000N exhibition missile in China, not on a Bangladesh ship' + REP, 'representative'],
  'equip-chamsuri-gunboats': ['ROKS PKM-279 in Seogwipo Harbor 20140606.JPG', 'Hunini, CC BY-SA 3.0 — South Korean ROKS PKM-279 (Chamsuri class), not a Bangladesh Titash-class boat, via Wikimedia Commons', 'representative'],
  'equip-type-80-gpmg': ['Chinese pkms.png', 'National Ground Intelligence Center, Public domain — Chinese Type 80 (PKMS) illustration, not a photograph and not a Bangladesh weapon, via Wikimedia Commons', 'illustration'],
  'equip-type-83-howitzer': ['122mm howitzer D-30 - Armory masters4.jpg', 'Ministry of Defence of the Russian Federation, CC BY 4.0 — Soviet D-30A howitzer, via Wikimedia Commons', 'similar'],
  'equip-m29a1-mortar': ['Mortar M29.jpg', 'US Air Force, Public domain — base M29 81mm mortar, via Wikimedia Commons', 'similar'],
  'equip-type-56-aa': ['Soviet 14.5mm Anti-Aircraft Gun ZPU-4, Used by Iraq (10470662496).jpg', 'Gary Todd, CC0 — Soviet ZPU-4 at Fort Campbell, via Wikimedia Commons', 'similar'],
  'equip-bell-206-baf': ['Bell 206L-4 LongRanger IV over Botafogo Bay, Rio de Janeiro.jpg', 'Wilfredo Rodríguez (Wilfredor), CC0 — civil Bell 206L-4 over Rio de Janeiro, via Wikimedia Commons', 'similar'],
  'equip-defender-x12': ['Coast Guard boat crew on patrol during the Fourth of July - 180704-G-NO310-836.jpg', 'Petty Officer 3rd Class Matthew West, US Coast Guard, Public domain — 25-foot Response Boat-Small (Defender class) at Honolulu, via Wikimedia Commons', 'similar'],
  'equip-amphibious-lct': ['Bangladesh Navy Landing Craft Tankers LCT-103 and LCT-105 commissioned in Mongla 2015-09-06 (PID-0058180).jpg', 'Press Information Department, Public domain — LCT-103 and LCT-105 shown at their Mongla commissioning; this entry covers the wider LCT/LCU fleet' + BD, 'bangladesh'],
};
// Phase 2: exact difference between pictured similar item and Bangladesh item.
const DIFF: Record<string, [string, string]> = {
  'equip-type-80-gpmg': ['Illustration of the Chinese Type 80 (PKMS); not a photograph of a Bangladesh Army gun.', 'চীনা টাইপ-৮০-এর অঙ্কিত চিত্র; বাংলাদেশ সেনাবাহিনীর বন্দুকের ছবি নয়।'],
  'equip-type-83-howitzer': ['Photo shows the Soviet D-30; the Bangladesh Type 83 is the Chinese derivative.', 'ছবিতে সোভিয়েত ডি-৩০; বাংলাদেশের টাইপ-৮৩ এর চীনা সংস্করণ।'],
  'equip-m29a1-mortar': ['Photo shows the base M29; Bangladesh lists the M29A1 variant.', 'ছবিতে মূল এম-২৯; বাংলাদেশের তালিকায় এম-২৯এ১ সংস্করণ।'],
  'equip-type-56-aa': ['Photo shows the Soviet ZPU-4; the Bangladesh Type 56 is the Chinese quad copy.', 'ছবিতে সোভিয়েত জেডপিইউ-৪; বাংলাদেশের টাইপ-৫৬ এর চীনা চার-নল সংস্করণ।'],
  'equip-bell-206-baf': ['Photo shows a civil Bell 206L-4 sub-variant; it is not a BAF trainer.', 'ছবিতে বেসামরিক বেল ২০৬এল-৪ উপ-সংস্করণ; এটি বিমানবাহিনীর প্রশিক্ষণ হেলিকপ্টার নয়।'],
  'equip-fn-mag-l44a1': ['Photo shows the FN MAG family; the naval L44A1 variant is not pictured.', 'ছবিতে এফএন ম্যাগ পরিবার; নৌ এল৪৪এ১ সংস্করণ ছবিতে নেই।'],
  'equip-sig-p226': ['Photo shows the P226 Legion variant; the standard SWADS P226 is not pictured.', 'ছবিতে পি-২২৬ লেজিয়ন সংস্করণ; সোয়াডসের সাধারণ পি-২২৬ ছবিতে নেই।'],
  'equip-defender-x12': ['Photo shows a US Coast Guard Defender-class boat; Bangladesh Defender/X12 boats are not pictured.', 'ছবিতে মার্কিন কোস্ট গার্ডের ডিফেন্ডার শ্রেণির নৌযান; বাংলাদেশের ডিফেন্ডার/এক্স১২ ছবিতে নেই।'],
};
const commonsImg = (f: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1024`;

export const WEAPONS_EXPANSION: EquipmentItem[] = ROWS.map(
  ([id, name, nativeName, category, force, manufacturerOrigin, spec, role, sourceUrl]) => ({
    id,
    name,
    nativeName,
    category,
    force,
    image: PHOTOS[id] ? commonsImg(PHOTOS[id][0]) : NO_PHOTO,
    photoKind: PHOTOS[id] ? PHOTOS[id][2] : 'placeholder',
    photoCredit: PHOTOS[id] ? PHOTOS[id][1] : 'Placeholder — no free-licence photo verified yet; photo not faked',
    ...(DIFF[id] ? { photoDifference: DIFF[id][0], photoDifferenceBn: DIFF[id][1] } : {}),
    description: `${role} Listed in open equipment lists checked 2026-12-15; quantities, where shown, are reported figures and sources vary.`,
    generalPurpose: role,
    manufacturerOrigin,
    specifications: { 'Type / Reported Detail': spec, 'Service': force },
    relatedRole: '',
    publicVerificationStatus:
      spec.includes('uncertain') || spec.includes('unconfirmed')
        ? 'Listed in open sources with status uncertain/unconfirmed — read the note, do not quote as confirmed strength.'
        : 'Confirmed in service in open lists checked 2026-12-15; quantities are reported and may vary by source.',
    source: 'Open equipment lists checked 2026-12-15 (Wikipedia CC BY-SA, paraphrased; see source link)',
    sourceUrl,
    lastVerified: '2026-12-15',
  }),
);
