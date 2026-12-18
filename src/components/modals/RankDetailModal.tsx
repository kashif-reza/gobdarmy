import React, { useState } from 'react';
import { ModalShell } from '../ModalShell';
import { rankInsignia } from '../../data/rankInsigniaData';
import { useLang, t } from '../../utils/i18n';
import { useShowcase } from '../../context/ShowcaseContext';
import { InsigniaView } from '../InsigniaView';
import { X, Bookmark, SlidersHorizontal, Shield, Award, CheckCircle, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';

export const RankDetailModal: React.FC = () => {
  const {
    selectedRank,
    setSelectedRank,
    toggleFavorite,
    isFavorite,
    addToCompare,
    isComparing,
    ranks,
  } = useShowcase();

  const lang = useLang();
  const [enlarged, setEnlarged] = useState(false);
  if (!selectedRank) return null;
  const insignia = rankInsignia(selectedRank.force, selectedRank.name);
  const sameForce = ranks.filter((r) => r.force === selectedRank.force).sort((a, b) => a.hierarchyLevel - b.hierarchyLevel);
  const idx = sameForce.findIndex((r) => r.id === selectedRank.id);
  const prevRank = idx > 0 ? sameForce[idx - 1] : undefined;
  const nextRank = idx >= 0 && idx < sameForce.length - 1 ? sameForce[idx + 1] : undefined;
  const classification = selectedRank.category === 'Commissioned Officer'
    ? t(lang, 'Commissioned officer', 'কমিশন্ড অফিসার')
    : selectedRank.category === 'Junior Commissioned Officer'
      ? t(lang, 'Junior commissioned / warrant officer', 'জুনিয়র কমিশন্ড / ওয়ারেন্ট অফিসার')
      : selectedRank.category === 'Non-Commissioned Officer'
        ? t(lang, 'Non-commissioned officer', 'নন-কমিশন্ড অফিসার')
        : t(lang, 'Other rank', 'অন্যান্য পদমর্যাদা');

  const favorited = isFavorite(selectedRank.id);
  const comparing = isComparing(selectedRank.id);

  // Find equivalent rank items for 1-click navigation
  const equivalentArmyItem = ranks.find((r) => r.force === 'Bangladesh Army' && r.name === selectedRank.equivalentArmy);
  const equivalentNavyItem = ranks.find((r) => r.force === 'Bangladesh Navy' && r.name === selectedRank.equivalentNavy);
  const equivalentAirForceItem = ranks.find((r) => r.force === 'Bangladesh Air Force' && r.name === selectedRank.equivalentAirForce);

  return (
    <ModalShell onClose={() => setSelectedRank(null)} label={`${selectedRank.name} — ${selectedRank.nativeName}`}
      className="relative w-full max-w-2xl bg-[#0a120e] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-2 p-4 sm:p-5 border-b border-stone-800 bg-[#0d1712]">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center gap-1">
              <InsigniaView rank={selectedRank} size={enlarged ? 'xl' : 'lg'} />
              {(insignia.status === 'available' || insignia.status === 'schematic') && (
                <button onClick={() => setEnlarged(!enlarged)} aria-pressed={enlarged}
                  className="min-h-11 flex items-center gap-1 text-[10px] text-stone-400 hover:text-[#c5a059] cursor-pointer">
                  {enlarged ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                  {enlarged ? t(lang, 'Smaller', 'ছোট করুন') : t(lang, 'Enlarge insignia', 'পদচিহ্ন বড় করুন')}
                </button>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-stone-400 font-mono">
                <span className="text-emerald-400 font-semibold">{selectedRank.force}</span>
                <span>·</span>
                <span>{t(lang, 'Level', 'স্তর')} {selectedRank.hierarchyLevel} · {classification}</span>
              </div>
              <h3 className="text-2xl font-bold text-stone-100 font-display">{selectedRank.name}</h3>
              <div className="text-sm text-[#c5a059] font-medium font-display">{selectedRank.nativeName}</div>
            </div>
          </div>

          <button
            onClick={() => setSelectedRank(null)}
            className="p-1.5 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors" data-modal-close
            aria-label={t(lang, 'Close', 'বন্ধ করুন')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Key Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="text-[11px] font-mono text-stone-400 uppercase">{t(lang, 'Category', 'শ্রেণি')}</div>
              <div className="text-sm font-semibold text-stone-200 mt-0.5">{selectedRank.category}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="text-[11px] font-mono text-stone-400 uppercase">{t(lang, 'Command Level', 'কমান্ড স্তর')}</div>
              <div className="text-sm font-semibold text-[#c5a059] mt-0.5">{selectedRank.careerLevel}</div>
            </div>
          </div>

          {/* Insignia Details */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-emerald-400 mb-2 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>{t(lang, 'Official Insignia Description', 'পদচিহ্নের বর্ণনা')}</span>
            </h4>
            <p className="text-sm text-stone-300 bg-stone-900/40 p-3 rounded-xl border border-stone-800/80 leading-relaxed">
              {selectedRank.insigniaDescription}
            </p>
            <p className="text-[11px] text-stone-500 mt-2">
              {insignia.status === 'available' ? (
                <>
                  {t(lang, 'Insignia illustration', 'পদচিহ্নের ছবি')}: {insignia.author}, {insignia.licence}, via Wikimedia Commons
                  {insignia.filePage && <> · <a href={insignia.filePage} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">{t(lang, 'File page ↗', 'ফাইল পৃষ্ঠা ↗')}</a></>}
                  {insignia.caution && <span className="block text-amber-400/90">{t(lang, 'Caution: file description uses a neighbouring rank name; mapped by the Wikipedia rank template.', 'সতর্কতা: ফাইলের বর্ণনায় পাশের পদের নাম আছে; উইকিপিডিয়া টেমপ্লেট অনুযায়ী মিলানো।')}</span>}
                </>
              ) : insignia.status === 'schematic'
                ? <>{t(lang, 'Schematic — documented light-blue-on-black sleeve/shoulder band pattern, drawn in-house; not official insignia and not a British RAF file. Ceremonial star/device shoulder boards are a different dress item and are not shown.', 'নকশা — নথিভুক্ত হালকা-নীল/কালো ব্যান্ডের ধরন; অফিসিয়াল পদচিহ্ন নয়, ব্রিটিশ RAF ফাইলও নয়।')}{insignia.pattern && <span className="block">{insignia.pattern}</span>}</>
              : insignia.status === 'none'
                ? t(lang, 'This rank authentically wears no insignia.', 'এই পদে সত্যিই কোনো পদচিহ্ন নেই।')
                : t(lang, 'No verified Bangladesh insignia file is available for this rank, so none is shown — a foreign or invented badge would mislead.', 'এই পদের যাচাই করা বাংলাদেশি পদচিহ্নের ফাইল নেই, তাই দেখানো হয়নি — বিদেশি বা বানানো ব্যাজ বিভ্রান্ত করত।')}
            </p>
          </div>

          {/* Responsibilities */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-emerald-400 mb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>{t(lang, 'General Publicly Documented Responsibilities', 'সর্বজনীনভাবে নথিভুক্ত দায়িত্ব')}</span>
            </h4>
            <ul className="space-y-2">
              {selectedRank.generalResponsibilities.map((resp, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-stone-300 leading-relaxed">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Three-Service Rank Equivalencies */}
          <div className="p-4 rounded-xl bg-[#08100c] border border-stone-800 space-y-3">
            <div className="text-xs font-mono uppercase text-[#c5a059] tracking-wider">
              Three-Service Rank Equivalencies
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <button
                disabled={!equivalentArmyItem}
                onClick={() => equivalentArmyItem && setSelectedRank(equivalentArmyItem)}
                className={`min-h-11 p-2.5 rounded-lg border transition-all ${
                  selectedRank.force === 'Bangladesh Army'
                    ? 'bg-emerald-950/60 border-emerald-600 font-bold text-emerald-300'
                    : 'bg-stone-900/40 border-stone-800 text-stone-300 hover:border-stone-700 cursor-pointer'
                }`}
              >
                <div className="text-[10px] text-stone-400 uppercase font-mono">{t(lang, 'Army', 'সেনাবাহিনী')}</div>
                <div className="mt-1 truncate">{selectedRank.equivalentArmy}</div>
              </button>
              <button
                disabled={!equivalentNavyItem}
                onClick={() => equivalentNavyItem && setSelectedRank(equivalentNavyItem)}
                className={`min-h-11 p-2.5 rounded-lg border transition-all ${
                  selectedRank.force === 'Bangladesh Navy'
                    ? 'bg-sky-950/60 border-sky-600 font-bold text-sky-300'
                    : 'bg-stone-900/40 border-stone-800 text-stone-300 hover:border-stone-700 cursor-pointer'
                }`}
              >
                <div className="text-[10px] text-stone-400 uppercase font-mono">{t(lang, 'Navy', 'নৌবাহিনী')}</div>
                <div className="mt-1 truncate">{selectedRank.equivalentNavy}</div>
              </button>
              <button
                disabled={!equivalentAirForceItem}
                onClick={() => equivalentAirForceItem && setSelectedRank(equivalentAirForceItem)}
                className={`min-h-11 p-2.5 rounded-lg border transition-all ${
                  selectedRank.force === 'Bangladesh Air Force'
                    ? 'bg-indigo-950/60 border-indigo-600 font-bold text-indigo-300'
                    : 'bg-stone-900/40 border-stone-800 text-stone-300 hover:border-stone-700 cursor-pointer'
                }`}
              >
                <div className="text-[10px] text-stone-400 uppercase font-mono">{t(lang, 'Air Force', 'বিমান বাহিনী')}</div>
                <div className="mt-1 truncate">{selectedRank.equivalentAirForce}</div>
              </button>
            </div>
          </div>

          {/* Public Source Citation */}
          <div className="text-[11px] text-stone-500 font-mono border-t border-stone-800/80 pt-3 space-y-1">
            <div>{t(lang, 'Source', 'উৎস')}: {selectedRank.source}</div>
            {selectedRank.lastVerified && <div>{t(lang, 'Verified', 'যাচাই')}: {selectedRank.lastVerified}</div>}
            {selectedRank.sourceUrl && (
              <div>
                <a href={selectedRank.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">
                  {t(lang, 'Open source ↗', 'উৎস খুলুন ↗')}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Previous / next rank in the same service */}
        <div className="flex items-center justify-between gap-2 px-4 py-2 border-t border-stone-800/80 bg-[#0a120e] text-xs">
          <button disabled={!prevRank} onClick={() => prevRank && setSelectedRank(prevRank)}
            className={`min-h-11 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border ${prevRank ? 'border-stone-700 text-stone-300 hover:text-[#c5a059] cursor-pointer' : 'border-stone-800 text-stone-600 cursor-not-allowed'}`}>
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'Senior', 'জ্যেষ্ঠ')}{prevRank ? `: ${prevRank.name}` : ''}</span>
          </button>
          <span className="text-stone-500 font-mono text-[11px]">{idx + 1} / {sameForce.length}</span>
          <button disabled={!nextRank} onClick={() => nextRank && setSelectedRank(nextRank)}
            className={`min-h-11 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border ${nextRank ? 'border-stone-700 text-stone-300 hover:text-[#c5a059] cursor-pointer' : 'border-stone-800 text-stone-600 cursor-not-allowed'}`}>
            <span>{t(lang, 'Junior', 'কনিষ্ঠ')}{nextRank ? `: ${nextRank.name}` : ''}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 border-t border-stone-800 bg-[#0d1712]">
          <button
            onClick={() => toggleFavorite(selectedRank.id, 'rank', selectedRank)}
            className={`min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              favorited
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-emerald-400' : ''}`} />
            <span>{favorited ? t(lang, 'Saved in Favorites', 'পছন্দে সংরক্ষিত') : t(lang, 'Add to Favorites', 'পছন্দে যোগ করুন')}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => addToCompare(selectedRank, 'rank')}
              disabled={comparing}
              className={`min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                comparing
                  ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                  : 'bg-[#c5a059] text-stone-950 font-semibold border-[#c5a059] hover:bg-[#d4af37]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{comparing ? t(lang, 'In Comparison', 'তুলনায় আছে') : t(lang, 'Compare Rank', 'পদ তুলনা করুন')}</span>
            </button>
          </div>
        </div>
    </ModalShell>
  );
};
