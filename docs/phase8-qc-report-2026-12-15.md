# Go BD Army — Phase 8 QC Report (15 Dec 2026)

Final phase of the complete-development brief: Flags, FAQ, Bangla,
Performance, QC. Theme/infrastructure preserved; Personnel V1 + 2.0
preserved. **No false 100%** — incomplete items are named below with why.

## What Phase 8 added

- **Flags & Ensigns** (Explore, no duplicate section): 7 flags — National
  (adopted 17 Jan 1972), Armed Forces, Army, Naval ensign, Air Force ensign,
  plus red Civil ensign and Coast Guard ensign explicitly labelled
  not-military / not-Navy. Every file verified per-file on Wikimedia
  Commons 2026-12-15 with author + licence + file-page credit on the card
  (PD, CC BY 3.0, CC BY-SA 2.5). No official symbolism invented for service
  flags. Display uses Commons 500px thumbnails (Armed Forces SVG original
  is ~394 KB); all 7 originals verified HTTP 200 `image/svg+xml`.
- **FAQ** (About): 12 bilingual questions — official status, officer and
  soldier/sailor/airman joining, ISSB + ISSB Bro, rank-insignia honesty,
  uniforms, equipment status, photo kinds, museum visit, Bangla/Day-Dark,
  legal images, account/privacy. Each links to its section or ISSB Bro.
- **Search**: Flags and FAQ indexed in global search (English + বাংলা,
  tokenised), with Flag/FAQ category chips and suggested searches পতাকা/flag.
- **Bangla**: About chrome/headings/steps/FAQ bilingual; Explore header,
  search, filters, glossary/official/coverage headings bilingual; Dashboard
  hero/Start-here, Forces, Uniforms, Capabilities, Compare, Favorites and
  Museum headings bilingual. Hind Siliguri/Noto Sans Bengali, persisted
  `gobdarmy_lang`. **Honest limit:** many long catalogue descriptions
  (equipment 79/147 without Bangla name, most long bodies; Explore topic
  cards; service-guide bodies; simulator) remain English. Bangla names:
  ranks 53/53, uniforms 23/23 + summaries 23/23, badges 31/41,
  equipment 68/147, careers summaries 9/9 (careerDepth), flags/FAQ 7/7, 12/12.
  The site does not claim full Bangla translation.
- **Performance**: route/modal code-split in `App.tsx` — Dashboard + shell
  initial; every other view, Personnel, Museum, Explore, modals and search
  lazy (modals/search mount only when opened; Ctrl/Cmd+K moved to shell).
  Three.js was already lazy and stays lazy. Images already lazy/async via
  ItemImage. **Bundle before:** main `index` 1,166.51 kB (gzip 299.85 kB).
  **After:** main 711.12 kB (gzip 195.62 kB), −39% / −35% gzip; Personnel
  view 39.78 kB, Explore 46.48 kB, flags/FAQ data 23.31 kB as separate
  chunks. Remaining main-chunk weight is catalogue data in context
  (defenseData etc.) — splitting that is a larger refactor, not done.
- **QC fix**: 6 uncredited scraped local images in service guides
  (`/assets/aistudio/*.jpg`, "Archive Exhibit" pseudo-credit) replaced with
  the honest no-photo placeholder and "photo not faked" credit.

## Section-by-section QC (brief Phase 15)

Data check (tsx import of source data, 2026-12-15): forces 3, ranks 53,
posts 33, badges 41, equipment 147, capabilities 5, careers 9, history 47,
uniforms 23, museum archive 28, organization 56, training 39, flags 7,
FAQ 12, personnel characters 3 — **all IDs unique, zero duplicates** in
every collection.

| Section | Verdict |
|---|---|
| Navigation / hash routes | 19 views incl. Personnel; hash deep-links; scroll reset; mobile drawer reaches all; Admin hidden from public nav |
| Dashboard / Start here | Journey strip to Explore→Forces→Ranks→Equipment→Careers→ISSB Bro; Bangla hero Phase 8 |
| Forces + service guides | 3 guides; 6 uncredited images quarantined Phase 8; remaining Commons images credited; some local generated illustration images remain in capabilities/careers/simulator (see gaps) |
| Personnel V1 + 2.0 | Preserved; lazy view + lazy 3D; not overwritten by Phase 8 |
| Ranks | 53 once, hierarchy grouped by level; insignia authentic 38/53 credited, 3 no-insignia, 12 unavailable labelled (BAF officers — RAF stand-ins never shown) |
| Posts & Organization | 33 posts + 56 org nodes sourced; BAF functional commands labelled unconfirmed |
| Uniforms | 23 (20 uniforms + 3 guides), fields 23/23, photo-context notes; mess/PT schematics labelled; footwear mostly honestly not documented |
| Badges | 41, illustration/schematic/no-photo honestly labelled; 10 without Bangla name |
| Equipment | 147 each once; photo kinds BD 49 / Representative 43 / Similar 16 / Schematic 2 / Illustration 2 / Placeholder 35; status Current 144 / Proposed 1 / Unconfirmed 2; manufacturer 51, country 145, introduced 20 documented, rest "not documented"; 10 core items have named source but no sourceUrl |
| Capabilities | 5; Bangla heading Phase 8; body English |
| History | 47 milestones era/service filters, Bangla titles |
| Museum & Archive | 28 credited Commons exhibits + visitor guide; per-photo provenance audit still later |
| Careers | 9 pathways, Open 3 / Closed 4 / Check-portal 2 verified 2026-12-15; Bangla summaries 9/9; official links only |
| Simulator | 5 challenges; English; local illustration images |
| Explore | Journey, Bangla section, training 39, glossary, flags 7, coverage map; topic-card bodies English |
| Compare / Favorites | Working, localStorage only; Bangla headings Phase 8 |
| About / FAQ / Privacy | 12 bilingual FAQ; legal image guide; flag credits added |
| Search / filters | Tokenised EN+বাংলা, keyboard, categories incl. Flag/FAQ; photo/status/service/category filters combine |
| Light / Dark | Dark default unchanged; light same design; placeholder/credit legible; phone check is the real test |
| Responsive | Mobile drawer, table scroll hints, wrapping filters; no headless screenshot QA in VM — user phone check decides |
| External links | 339 unique URLs in data checked: 319 HTTP 200; 20 non-200 were VM network timeouts/disconnects on official .mil.bd/AFD/Daily Star archive and 3 bot-403s (GlobalSecurity, JagoNews, Observer) — no 404s, no broken image URLs found |
| Copyright | Per-file Commons/DVIDS/PID/GODL credits; representative/similar/schematic labelled; insignia notice applies to flags |

## Incomplete — what is missing and why

1. **Full Bangla long descriptions** — large translation volume; names,
   summaries, chrome, FAQ and flags done; long bodies remain English and
   are labelled as such. Next Bangla phase if wanted.
2. **35 equipment + 2 badges without verified free photo** — no free-licence
   photo found; honest placeholder, never faked.
3. **12 rank insignia unavailable** — no authentic free file (BAF officers
   only RAF stand-ins exist openly); labelled, never invented.
4. **Local generated illustration images** remain in capabilities, careers,
   simulator and force heroes (`/src/assets/images/*.jpg`) — they are
   illustrations, not credited photographs; replacing each with verified
   Commons photos is a follow-up, not silently claimed done.
5. **10 core equipment sourceUrls, 10 badge Bangla names, 79 equipment
   Bangla names** — named-source/Bangla-name completion follow-up.
6. **Squadron-by-squadron list, sports, welfare/veterans, defence
   industry, women-in-service page, historical chiefs, museum per-photo
   provenance** — later content phases, recorded in Explore coverage map.
7. **Main bundle still 711 kB** — catalogue data in context; data-layer
   code-split is a bigger refactor.
8. **Dead duplicate uniforms catalogue** in defenseData (shadowed, import trap) — removed in Phase 8 QC corrections; stale Explore insignia math and Bangla schematic sentence corrected; Personnel hotspots indexed in search with 60-result cap and Bangla category chips; Personnel light-mode tab contrast fixed.
9. **Unused scraped files still ship** in `public/assets/aistudio/` (28 files, no live references after quarantine) — deletion follow-up; hash-SPA SEO limits (fragment sitemap, one indexable page, no per-view titles/prerender) recorded.
10. **Screenshot QA** — headless Chrome blocked in VM throughout; build,
   data, link, preview/production and live-bundle checks done each phase;
   user's phone check is the deciding test.

## Verification this phase

`tsc --noEmit` clean; `vite build` pass; data counts/unique IDs above;
flag originals HTTP 200; link check 319/339 HTTP 200, remainder
timeout/disconnect/bot-403, zero 404; preview → merge → production →
live fetch (deployment IDs in the phase report to the user).
