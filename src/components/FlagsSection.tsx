import React from 'react';
import { Flag, ExternalLink } from 'lucide-react';
import { FLAGS } from '../data/flagsFaqData';
import { useLang, t } from '../utils/i18n';
import { ItemImage, ImageCredit } from './ItemImage';

/**
 * Phase 8 — Flags & ensigns, inside Explore (no duplicate section).
 * Every flag credited author + licence + Commons file page; civil and
 * Coast Guard ensigns labelled so they are never mistaken for Navy.
 */
export const FlagsSection: React.FC = () => {
  const lang = useLang();
  return (
    <section aria-label={t(lang, 'Flags and ensigns', 'পতাকা ও এনসাইন')} className="rounded-2xl bg-[#090f0c] border border-stone-800 p-5 sm:p-6 shadow-lg space-y-4">
      <h2 className="text-xl font-bold text-stone-100 font-display flex items-center gap-2">
        <Flag className="w-5 h-5 text-emerald-400" />
        {t(lang, 'Flags & Ensigns', 'পতাকা ও এনসাইন')}
      </h2>
      <p className="text-xs text-stone-400 leading-relaxed max-w-3xl">
        {t(lang,
          'National, Armed Forces, Army, naval and Air Force flags — plus the red civil ensign and Coast Guard ensign, labelled so they are never confused with the white naval ensign. Images via Wikimedia Commons, credited per file; descriptions paraphrased from Wikipedia (CC BY-SA), verified 2026-12-18. Official-insignia use remains subject to applicable restrictions.',
          'জাতীয়, সশস্ত্র বাহিনী, সেনা, নৌ ও বিমান বাহিনীর পতাকা — সঙ্গে লাল বেসামরিক ও কোস্ট গার্ড এনসাইন, যাতে সাদা নৌ এনসাইনের সঙ্গে গুলিয়ে না যায়। ছবি উইকিমিডিয়া কমন্স থেকে, প্রতিটি ফাইলে কৃতিত্বসহ; বিবরণ উইকিপিডিয়া (CC BY-SA) থেকে নিজের ভাষায়, যাচাই ২০২৬-১২-১৮।')}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FLAGS.map((f) => (
          <article key={f.id} className="rounded-xl bg-stone-900/60 border border-stone-800 overflow-hidden flex flex-col">
            <div className="aspect-[3/2] w-full">
              <ItemImage src={f.image} alt={`${f.name} · ${f.nameBn}`} variant="badge" kind="illustration" className="w-full h-full" />
            </div>
            <div className="p-4 space-y-2 flex flex-col flex-1">
              <div className="text-[10px] font-mono uppercase text-emerald-400">{f.service}</div>
              <h3 className="text-sm font-bold text-stone-100">{lang === 'bn' ? f.nameBn : f.name}</h3>
              <div className="text-[11px] text-[#c5a059]">{lang === 'bn' ? f.periodBn : f.period}</div>
              <p className="text-xs text-stone-300 leading-relaxed">{lang === 'bn' ? f.descriptionBn : f.description}</p>
              <div className="mt-auto pt-2 border-t border-stone-800 space-y-1">
                <ImageCredit credit={`${f.credit} · ${f.licence}`} kind="illustration" />
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                  <a href={f.filePage} target="_blank" rel="noreferrer" className="text-stone-400 hover:text-emerald-400 inline-flex items-center gap-1">
                    {t(lang, 'Commons file page', 'কমন্স ফাইল পৃষ্ঠা')} <ExternalLink className="w-3 h-3" />
                  </a>
                  <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="text-stone-400 hover:text-emerald-400 inline-flex items-center gap-1">
                    {t(lang, 'Source', 'সূত্র')} <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-stone-500">{t(lang, 'Verified', 'যাচাই')} {f.lastVerified}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
