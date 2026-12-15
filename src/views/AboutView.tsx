import React from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { Info, HelpCircle, ShieldCheck, BookOpen, Search, Bookmark, Timer, ExternalLink } from 'lucide-react';
import { PhotoSourcesGuide } from '../components/PhotoSourcesGuide';
import { FAQS } from '../data/flagsFaqData';
import { useLang, t } from '../utils/i18n';


const steps: { icon: React.ReactNode; title: string; titleBn: string; text: string }[] = [
  {
    icon: <Search className="w-5 h-5 text-emerald-400" />,
    title: '1. Search or browse', titleBn: '১. খুঁজুন বা ঘুরে দেখুন',
    text: 'Use Search Catalog (Cmd+K) to find anything — a rank, a piece of equipment, a uniform — or browse the sidebar: Forces, Ranks, Posts, Uniforms, Badges, Equipment, Capabilities, Careers.',
  },
  {
    icon: <BookOpen className="w-5 h-5 text-[#c5a059]" />,
    title: '2. Open a detail card', titleBn: '২. বিস্তারিত কার্ড খুলুন',
    text: 'Tap any card to open its full detail view: insignia, tier, command level, responsibilities, and the equivalent rank in the other two services.',
  },
  {
    icon: <Bookmark className="w-5 h-5 text-emerald-400" />,
    title: '3. Save and compare', titleBn: '৩. সংরক্ষণ ও তুলনা করুন',
    text: 'Add items to Favorites or to the Comparison Matrix to look at them side by side. Everything is saved in your own browser.',
  },
  {
    icon: <Timer className="w-5 h-5 text-rose-400" />,
    title: '4. Try the simulator', titleBn: '৪. সিমুলেটর চেষ্টা করুন',
    text: 'Open the Exam Simulator from the sidebar and take the 5-challenge ISSB-style aptitude test against the clock.',
  },
];

export const AboutView: React.FC = () => {
  const { setActiveView } = useShowcase();
  const lang = useLang();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          {t(lang, 'About This Showcase', 'এই শোকেস সম্পর্কে')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          {t(lang, 'About, FAQ & Privacy', 'সম্পর্কে, প্রশ্নোত্তর ও গোপনীয়তা')}
        </h1>
        <p className="text-sm text-stone-400 mt-2 max-w-2xl leading-relaxed">
          gobdarmy — Go BD Army — is your guide to the Bangladesh Armed Forces — the Army,
          Navy and Air Force, their ranks, uniforms, badges, equipment, careers and ISSB preparation —
          in one place, with no sign-up and nothing to install.
        </p>
      </div>

      {/* About + disclaimer */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-[#c5a059]" />
          <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'What this site is', 'এই সাইট কী')}</h2>
        </div>
        <p className="text-sm text-stone-300 leading-relaxed">
          An educational reference and showcase project. It organises publicly known information about
          the three services into browsable views: force overviews, rank hierarchies, posts and roles,
          uniforms, badges and insignia, equipment and capabilities, career pathways with links to the
          official joining portals, and a practice aptitude simulator.
        </p>
        <p className="text-sm text-stone-400 leading-relaxed">
          <span className="text-stone-200 font-semibold">Important:</span> this is not an official
          source. The project is under development and its data may change. Always verify facts against
          official sources before relying on them, especially for anything related to recruitment,
          eligibility or service conditions.
        </p>
      </section>

      {/* Sister project: ISSB Bro */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Prepare with ISSB Bro', 'ISSB Bro-তে প্রস্তুতি নিন')}</h2>
        <p className="text-sm text-stone-300 leading-relaxed">
          Want to become a commissioned officer? ISSB Bro — the sister site to this guide — is a complete, free preparation companion: eligibility checker, preliminary written mocks for Army, Navy and Air Force, medical self-check, PAT fitness plan, and the 4-day ISSB, in English and Bangla.
        </p>
        <p className="text-sm text-stone-400 leading-relaxed">
          Like this site, ISSB Bro is an independent project, not an official ISSB or Armed Forces website.
        </p>
        <a href="https://issbbro-three.vercel.app" target="_blank" rel="noopener noreferrer" className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-colors cursor-pointer">
          {t(lang, 'Open ISSB Bro', 'ISSB Bro খুলুন')} <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* How to use */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'How to use it', 'কীভাবে ব্যবহার করবেন')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((step) => (
            <div key={step.title} className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-2">
              <div className="flex items-center gap-2">
                {step.icon}
                <h3 className="text-sm font-bold text-stone-100">{lang === 'bn' ? step.titleBn : step.title}</h3>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#c5a059]" />
          <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Frequently asked questions', 'সাধারণ প্রশ্নোত্তর')}</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <div key={faq.id} className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-1">
              <h3 className="text-sm font-bold text-stone-100">{lang === 'bn' ? faq.qBn : faq.q}</h3>
              <p className="text-xs text-stone-400 leading-relaxed">{lang === 'bn' ? faq.aBn : faq.a}</p>
              {faq.view && (
                <button onClick={() => setActiveView(faq.view!)} className="min-h-11 text-xs text-[#c5a059] font-semibold hover:underline cursor-pointer">
                  {t(lang, 'Open related section →', 'সংশ্লিষ্ট বিভাগ খুলুন →')}
                </button>
              )}
              {faq.href && (
                <a href={faq.href} target="_blank" rel="noreferrer" className="block text-xs text-[#c5a059] font-semibold hover:underline">{faq.hrefLabel}</a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Official sources & contacts */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Official sources & contacts', 'অফিসিয়াল সূত্র ও যোগাযোগ')}</h2>
        <p className="text-sm text-stone-400 leading-relaxed">
          This showcase is not an official site. For recruitment, circulars and current facts, use the services&apos; own portals below — they run the selection process, not this site.
        </p>
        <ul className="text-sm text-stone-400 leading-relaxed space-y-2 list-disc list-inside">
          <li>
            <span className="text-stone-200 font-semibold">Bangladesh Army</span> —{' '}
            <a href="https://army.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">army.mil.bd</a>
            {' '}· Join Army —{' '}
            <a href="https://join.army.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">join.army.mil.bd</a>
            {' '}(also{' '}
            <a href="https://joinbangladesharmy.army.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">joinbangladesharmy.army.mil.bd</a>)
          </li>
          <li>
            <span className="text-stone-200 font-semibold">Bangladesh Navy</span> —{' '}
            <a href="https://navy.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">navy.mil.bd</a>
            {' '}· Join Navy —{' '}
            <a href="https://joinnavy.navy.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">joinnavy.navy.mil.bd</a>
            <br />
            <span className="text-stone-400">Naval Headquarters, Banani, Dhaka 1213 · +88 02 983 6141-9 · info@navy.mil.bd</span>
          </li>
          <li>
            <span className="text-stone-200 font-semibold">Bangladesh Air Force</span> —{' '}
            <a href="https://baf.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">baf.mil.bd</a>
            {' '}· Join Air Force —{' '}
            <a href="https://joinairforce.baf.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">joinairforce.baf.mil.bd</a>
            {' '}· BAFA —{' '}
            <a href="https://bafa.baf.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">bafa.baf.mil.bd</a>
            <br />
            <span className="text-stone-400">Directorate of Recruitment, Air HQ, Dhaka Cantonment 1206 · BAF I&amp;SC, Old Airport, Tejgaon · helpdesk@baf.mil.bd · 01769 990 880 (8am–2:30pm except holidays)</span>
          </li>
          <li>
            <span className="text-stone-200 font-semibold">ISPR — Inter Services Public Relations</span> —{' '}
            <a href="https://ispr.gov.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">ispr.gov.bd</a>
          </li>
        </ul>
      </section>

      <PhotoSourcesGuide />

      {/* Photo & source credits */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Photo & source credits', 'ছবি ও সূত্রের কৃতিত্ব')}</h2>
        <p className="text-sm text-stone-400 leading-relaxed">
          Photographs on this site come from Wikimedia Commons, the free media library, and verified archival collections. Public-domain photos need no credit; Creative Commons photos are credited here as their licences require. Factual references come from Wikipedia, IISS The Military Balance, UN Peacekeeping records, and official service portals (army.mil.bd, navy.mil.bd, baf.mil.bd).
        </p>
        <ul className="text-sm text-stone-400 leading-relaxed space-y-1.5 list-disc list-inside">
          <li>Shadman Samee, CC BY-SA 2.0 — Type 59G Durjoy tank, BTR-80 APC, Nora B-52 howitzer, WS-22 MLRS, BD-08 rifle, FM-90 missile system, Bell 206L-4, UN mission vehicles, Bangladesh Navy ships, Type 035G submarine exhibition model, AW109 Power, BAF Mi-17, Yak-130.</li>
          <li>Md Shaifuzzaman Ayon, CC BY-SA 4.0 / CC BY 4.0 — MiG-29B, F-7BGI, C-130J Hercules, Hongdu K-8, Nanchang PT-6, Grob G120TP, Bell 212, Dornier Do-228NG.</li>
          <li>UNMISS Multimedia, CC BY-SA 4.0 — Bangladesh Army engineer company in South Sudan.</li>
          <li>Dutch Ministry of Defence (Defensie), CC BY-SA 4.0 — Otokar Cobra II (illustrative display vehicle).</li>
          <li>U.S. Navy / U.S. Air Force, public domain — BNS Somudra Joy at Pearl Harbor; BNS Sangu (P-713); Rear Admiral M. Farid Habib; BAF Antonov An-32B.</li>
          <li>Indian Navy, CC BY 2.5 India / GODL-India — BNS Dhaleshwari at Port Blair; BNS Abu Bakr during Bongosagar exercise.</li>
          <li>Commander, U.S. 7th Fleet, CC BY-SA 2.0 — BNS Bangabandhu.</li>
          <li>Press Information Department, Government of Bangladesh, public domain — Army service dress; BMA commissioning parade.</li>
          <li>U.S. Army (Spc. Arianna Cox), public domain — Bangladesh Army soldiers on exercise.</li>
          <li>Sqr.Ld Zaman, CC BY-SA 4.0 — Bangladesh UN peacekeeper in DR Congo.</li>
          <li>Flags (Phase 8): National/Naval/Air Force/Civil/Coast Guard ensigns via Wikimedia Commons, public domain (Denelson83, Amit6, Fry1989); Bangladesh Armed Forces Flag — Bangladesh Armed Forces / Xi Knight, CC BY 3.0; Flag of the Bangladesh Army — Bangladesh Army / Armanaziz, CC BY-SA 2.5. Per-file credits on each flag card in Explore.</li>
        </ul>
      </section>

      {/* Privacy */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-stone-100 font-display">{t(lang, 'Privacy — how your data is handled', 'গোপনীয়তা — আপনার তথ্য কীভাবে থাকে')}</h2>
        </div>
        <ul className="text-sm text-stone-300 leading-relaxed space-y-1 list-disc list-inside">
          <li>No account, no sign-in, no personal information is collected by this site.</li>
          <li>No files are uploaded anywhere — there is no upload feature and no server to send them to.</li>
          <li>Your favourites and any entries you add in the Showcase Editor are stored only in your own browser (localStorage). They never leave your device, and clearing your browser data removes them.</li>
          <li>There is no advertising and no analytics tracking installed on this site.</li>
          <li>Links to the official Army, Navy and Air Force joining portals take you to those services&apos; own websites, which have their own privacy policies.</li>
        </ul>
        <button
          onClick={() => setActiveView('careers')}
          className="min-h-11 mt-2 px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-colors cursor-pointer"
        >
          {t(lang, 'Explore Careers & ISSB', 'ক্যারিয়ার ও ISSB দেখুন')}
        </button>
      </section>
    </div>
  );
};
