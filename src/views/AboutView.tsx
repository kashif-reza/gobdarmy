import React from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import { Info, HelpCircle, ShieldCheck, BookOpen, Search, Bookmark, Timer, ExternalLink } from 'lucide-react';
import { PhotoSourcesGuide } from '../components/PhotoSourcesGuide';

const faqs: { q: string; a: string }[] = [
  {
    q: 'Is this an official Bangladesh Armed Forces website?',
    a: 'No. Go BD Army is an educational showcase, not an official government or military website. Verify any factual defence-related information against reliable official sources before relying on it.',
  },
  {
    q: 'Do I need an account to use it?',
    a: 'No. The site works without signing in. Favourites and anything you add in the Showcase Editor are saved only in your own browser.',
  },
  {
    q: 'What is the ISSB Aptitude Simulator?',
    a: 'A 5-challenge practice exam with a live timer, built to help you practise for ISSB-style aptitude and reaction tests. It is preparation practice, not the real ISSB test.',
  },
  {
    q: 'Can I add my own equipment, uniforms, posts or ranks?',
    a: 'Yes, in the Showcase Editor (Workbench in the sidebar). Entries are saved only in your browser using localStorage. They are not shared, uploaded or published anywhere.',
  },
  {
    q: 'Where do the official recruitment links go?',
    a: 'To the official joining portals of the Bangladesh Army, Navy and Air Force, listed in the Careers & ISSB view. Those sites are run by the services themselves, not by this showcase.',
  },
  {
    q: 'I want to become an officer — where can I prepare for the ISSB?',
    a: 'Try ISSB Bro (issbbro-three.vercel.app), the sister preparation site from the same maker: eligibility checker, preliminary written mocks, medical self-check, PAT fitness plan and the 4-day ISSB. It is an independent prep site, not an official ISSB or Armed Forces website.',
  },
  {
    q: 'Why do some items have no photo — and where can I find images I can use legally?',
    a: 'Where no verified free-licence photo exists, the item shows an honest placeholder instead of a wrong photo. Use the All / With photo (ছবিসহ) / Without photo (ছবি ছাড়া) filter in Equipment, Uniforms and Badges to separate them. Legal sources — Wikimedia Commons (per-file CC0/CC BY/CC BY-SA/Public Domain), DVIDS/U.S. government, Bangladesh PID and GODL-India — are explained with credit rules in “Where to find proper images you can use legally” below.',
  },
];

const steps: { icon: React.ReactNode; title: string; text: string }[] = [
  {
    icon: <Search className="w-5 h-5 text-emerald-400" />,
    title: '1. Search or browse',
    text: 'Use Search Catalog (Cmd+K) to find anything — a rank, a piece of equipment, a uniform — or browse the sidebar: Forces, Ranks, Posts, Uniforms, Badges, Equipment, Capabilities, Careers.',
  },
  {
    icon: <BookOpen className="w-5 h-5 text-[#c5a059]" />,
    title: '2. Open a detail card',
    text: 'Tap any card to open its full detail view: insignia, tier, command level, responsibilities, and the equivalent rank in the other two services.',
  },
  {
    icon: <Bookmark className="w-5 h-5 text-emerald-400" />,
    title: '3. Save and compare',
    text: 'Add items to Favorites or to the Comparison Matrix to look at them side by side. Everything is saved in your own browser.',
  },
  {
    icon: <Timer className="w-5 h-5 text-rose-400" />,
    title: '4. Try the simulator',
    text: 'Open the Exam Simulator from the sidebar and take the 5-challenge ISSB-style aptitude test against the clock.',
  },
];

export const AboutView: React.FC = () => {
  const { setActiveView } = useShowcase();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-stone-800 pb-5">
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest">
          About This Showcase
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
          About, FAQ & Privacy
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
          <h2 className="text-xl font-bold text-stone-100 font-display">What this site is</h2>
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
        <h2 className="text-xl font-bold text-stone-100 font-display">Prepare with ISSB Bro</h2>
        <p className="text-sm text-stone-300 leading-relaxed">
          Want to become a commissioned officer? ISSB Bro — the sister site to this guide — is a complete, free preparation companion: eligibility checker, preliminary written mocks for Army, Navy and Air Force, medical self-check, PAT fitness plan, and the 4-day ISSB, in English and Bangla.
        </p>
        <p className="text-sm text-stone-400 leading-relaxed">
          Like this site, ISSB Bro is an independent project, not an official ISSB or Armed Forces website.
        </p>
        <a href="https://issbbro-three.vercel.app" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-colors cursor-pointer">
          Open ISSB Bro <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* How to use */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100 font-display">How to use it</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((step) => (
            <div key={step.title} className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-2">
              <div className="flex items-center gap-2">
                {step.icon}
                <h3 className="text-sm font-bold text-stone-100">{step.title}</h3>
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
          <h2 className="text-xl font-bold text-stone-100 font-display">Frequently asked questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 space-y-1">
              <h3 className="text-sm font-bold text-stone-100">{faq.q}</h3>
              <p className="text-xs text-stone-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Official sources & contacts */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <h2 className="text-xl font-bold text-stone-100 font-display">Official sources & contacts</h2>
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
            {' '}(also{' '}
            <a href="https://joinbangladeshnavy.navy.mil.bd" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">joinbangladeshnavy.navy.mil.bd</a>)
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
        <h2 className="text-xl font-bold text-stone-100 font-display">Photo & source credits</h2>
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
        </ul>
      </section>

      {/* Privacy */}
      <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-stone-100 font-display">Privacy — how your data is handled</h2>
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
          className="mt-2 px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-colors cursor-pointer"
        >
          Explore Careers & ISSB
        </button>
      </section>
    </div>
  );
};
