import React from 'react';
import { useShowcase } from '../../context/ShowcaseContext';
import { X, Bookmark, ExternalLink, GraduationCap, Activity, Award, CheckCircle2, AlertCircle, SlidersHorizontal } from 'lucide-react';
import { ItemImage } from '../ItemImage';
import { useLang, t } from '../../utils/i18n';
import { ModalShell } from '../ModalShell';

export const CareerDetailModal: React.FC = () => {
  const {
    selectedCareer,
    setSelectedCareer,
    toggleFavorite,
    isFavorite,
    addToCompare,
    isComparing,
  } = useShowcase();

  const lang = useLang();
  if (!selectedCareer) return null;

  const favorited = isFavorite(selectedCareer.id);
  const comparing = isComparing(selectedCareer.id);

  return (
    <ModalShell onClose={() => setSelectedCareer(null)} label={selectedCareer.title}
      className="relative w-full max-w-2xl bg-[#0a120e] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 p-4 sm:p-5 border-b border-stone-800 bg-[#0d1712]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
              <span>{selectedCareer.force}</span>
              <span className="text-stone-500">·</span>
              <span className="text-stone-300">{selectedCareer.category}</span>
            </div>
            <h3 className="text-2xl font-bold text-stone-100 font-display mt-0.5">{selectedCareer.title}</h3>
            <div className="text-xs text-[#c5a059] font-mono mt-1">{selectedCareer.entryRoute}</div>
          </div>

          <button
            onClick={() => setSelectedCareer(null)}
            className="p-1.5 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors" data-modal-close aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Realistic Training Facility Image */}
          {selectedCareer.image && (
            <div className="rounded-xl overflow-hidden bg-black/60 border border-stone-800 aspect-video flex items-center justify-center">
              <ItemImage
                variant="banner"
                src={selectedCareer.image}
                alt={selectedCareer.title}
                className="w-full h-full"
              />
            </div>
          )}

          {/* Application status */}
          {selectedCareer.status && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                selectedCareer.status === 'open'
                  ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
                  : selectedCareer.status === 'closed'
                    ? 'bg-stone-900/80 border-stone-700 text-stone-300'
                    : 'bg-amber-950/30 border-amber-800/50 text-amber-200/90'
              }`}
            >
              <span className="font-semibold">
                {selectedCareer.status === 'open'
                  ? 'Applications open'
                  : selectedCareer.status === 'closed'
                    ? 'Applications closed'
                    : 'Check the official portal'}
              </span>
              {selectedCareer.circularDate ? ` — circular dated ${selectedCareer.circularDate}.` : '.'}{' '}
              {selectedCareer.status === 'closed'
                ? 'Check the official portal for the next intake.'
                : 'Eligibility changes with each circular — always read the official circular linked below.'}
            </div>
          )}

          {/* Overview */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-emerald-400 mb-1.5">Pathway Overview</h4>
            <p className="text-xs text-stone-300 leading-relaxed bg-stone-900/40 p-3.5 rounded-xl border border-stone-800">
              {lang === 'bn' && selectedCareer.overviewBn ? selectedCareer.overviewBn : selectedCareer.overview}
            </p>
            {lang !== 'bn' && selectedCareer.overviewBn && (
              <p className="text-xs text-emerald-300/85 leading-relaxed mt-2">{selectedCareer.overviewBn}</p>
            )}
          </div>

          {/* Age / Application / Medical (Phase 7 explicit fields) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {([
              [t(lang, 'Age requirement', 'বয়সের শর্ত'), selectedCareer.ageRequirement],
              [t(lang, 'How to apply', 'আবেদন পদ্ধতি'), selectedCareer.applicationProcess],
              [t(lang, 'Medical standard', 'মেডিকেল মান'), selectedCareer.medicalStandard],
            ] as [string, string | undefined][]).map(([label, value]) => (
              <div key={label} className="p-3 rounded-xl bg-stone-900/40 border border-stone-800">
                <div className="text-[10px] font-mono uppercase text-stone-500">{label}</div>
                <div className="text-stone-300 leading-relaxed mt-1">{value ?? t(lang, 'See the official circular linked below.', 'নিচের অফিসিয়াল বিজ্ঞপ্তি দেখুন।')}</div>
              </div>
            ))}
          </div>
          {selectedCareer.category === 'Commissioned Officer' && (
            <p className="text-xs text-stone-400">
              {t(lang, 'Preparing for ISSB?', 'ISSB প্রস্তুতি নিচ্ছেন?')}{' '}
              <a href="https://issbbro-three.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline font-semibold">
                {t(lang, 'Practise on ISSB Bro ↗', 'ISSB Bro-তে অনুশীলন করুন ↗')}
              </a>
            </p>
          )}

          {/* Educational Requirements */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-emerald-400 mb-2 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Publicly Documented Educational Criteria</span>
            </h4>
            <div className="space-y-1.5">
              {selectedCareer.eligibilityEducation.map((edu, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-stone-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{edu}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Physical Standards */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-[#c5a059] mb-2 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>General Physical Fitness & Medical Standards</span>
            </h4>
            <div className="space-y-1.5">
              {selectedCareer.physicalStandards.map((std, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-stone-300">
                  <CheckCircle2 className="w-4 h-4 text-[#c5a059] shrink-0 mt-0.5" />
                  <span>{std}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Selection Milestones */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-stone-400 mb-2 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Multi-Stage Selection Milestones (ISSB & Medical)</span>
            </h4>
            <div className="space-y-2">
              {selectedCareer.selectionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-2.5 rounded-lg bg-stone-900/60 border border-stone-800 text-xs text-stone-300"
                >
                  <span className="font-mono text-[11px] font-bold text-emerald-400 w-5">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Training Academy & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-stone-900/40 border border-stone-800 text-xs">
            <div>
              <div className="text-[10px] font-mono uppercase text-stone-500">Training Academy</div>
              <div className="font-medium text-stone-200 mt-0.5">{selectedCareer.trainingAcademy}</div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-stone-500">Duration</div>
              <div className="font-medium text-[#c5a059] mt-0.5">{selectedCareer.trainingDuration}</div>
            </div>
          </div>

          {/* Public Source Citation */}
          <div className="text-[11px] text-stone-500 font-mono border-t border-stone-800/80 pt-3 space-y-1">
            <div>Source: {selectedCareer.source}</div>
            {selectedCareer.lastVerified && <div>Verified: {selectedCareer.lastVerified}</div>}
            {selectedCareer.sourceUrl && (
              <div>
                <a href={selectedCareer.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">
                  Open source ↗
                </a>
              </div>
            )}
          </div>

          {/* Official Recruitment Disclaimer */}
          <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs text-amber-200/90 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold text-amber-300">Official Disclaimer: </span>
              Requirements and application dates are subject to periodic defense gazette updates. Always verify live recruitment circulars through official recruitment portals. Go BD Army does not collect applications or personal data.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-t border-stone-800 bg-[#0d1712]">
          <button
            onClick={() => toggleFavorite(selectedCareer.id, 'career', selectedCareer)}
            className={`min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              favorited
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-emerald-400' : ''}`} />
            <span>{favorited ? 'Saved in Favorites' : 'Save Pathway'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => addToCompare(selectedCareer, 'career')}
              disabled={comparing}
              className={`min-h-11 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                comparing
                  ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                  : 'bg-stone-900 text-stone-200 border-stone-700 hover:bg-stone-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{comparing ? 'In Comparison' : 'Compare'}</span>
            </button>

            {selectedCareer.additionalPortalUrl && (
              <a
                href={selectedCareer.additionalPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs bg-stone-900 text-stone-200 font-semibold border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                <span>{selectedCareer.additionalPortalLabel || 'Join Portal'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {selectedCareer.circularUrl && (
              <a
                href={selectedCareer.circularUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs bg-emerald-950 text-emerald-300 font-semibold border border-emerald-700 hover:bg-emerald-900 transition-colors"
              >
                <span>{selectedCareer.circularLabel || 'Official Circular'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <a
              href={selectedCareer.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs bg-[#c5a059] text-stone-950 font-semibold hover:bg-[#d4af37] transition-colors"
            >
              <span>Official Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
    </ModalShell>
  );
};
