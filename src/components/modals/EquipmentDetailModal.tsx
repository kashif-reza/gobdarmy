import React from 'react';
import { useShowcase } from '../../context/ShowcaseContext';
import { X, Bookmark, SlidersHorizontal, Shield, Wrench, CheckCircle2, Factory } from 'lucide-react';
import { ItemImage, ImageCredit } from '../ItemImage';
import { equipmentFields, EQUIPMENT_STATUS_LABELS, NOT_DOCUMENTED_BN } from '../../utils/equipmentFields';
import { useLang, t } from '../../utils/i18n';
import { ModalShell } from '../ModalShell';

export const EquipmentDetailModal: React.FC = () => {
  const {
    selectedEquipment,
    setSelectedEquipment,
    toggleFavorite,
    isFavorite,
    addToCompare,
    isComparing,
  } = useShowcase();

  const lang = useLang();
  if (!selectedEquipment) return null;
  const fields = equipmentFields(selectedEquipment);

  const favorited = isFavorite(selectedEquipment.id);
  const comparing = isComparing(selectedEquipment.id);

  return (
    <ModalShell onClose={() => setSelectedEquipment(null)} label={selectedEquipment.name}
      className="relative w-full max-w-3xl bg-[#0a120e] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 p-4 sm:p-5 border-b border-stone-800 bg-[#0d1712]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
              <span>{selectedEquipment.force}</span>
              <span className="text-stone-500">·</span>
              <span className="text-stone-300">{selectedEquipment.category}</span>
            </div>
            <h3 className="text-2xl font-bold text-stone-100 font-display mt-0.5">{selectedEquipment.name}</h3>
            {selectedEquipment.nativeName && <div className="text-sm text-[#c5a059] font-medium font-display">{selectedEquipment.nativeName}</div>}
          </div>

          <button
            onClick={() => setSelectedEquipment(null)}
            className="p-1.5 min-h-11 min-w-11 flex items-center justify-center shrink-0 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors" data-modal-close aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Image & Quick Overview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5 rounded-xl overflow-hidden border border-stone-800 bg-black/50 aspect-video md:aspect-square flex items-center justify-center">
              <ItemImage
                variant="detail"
                src={selectedEquipment.image}
                alt={selectedEquipment.name}
                className="w-full h-full"
              />
            </div>
            <div className="md:col-span-7 space-y-3">
              <div>
                <div className="text-xs font-mono uppercase text-stone-400 mb-1">General Role & Mission</div>
                <p className="text-xs text-stone-200 leading-relaxed bg-stone-900/40 p-3 rounded-xl border border-stone-800">
                  {selectedEquipment.generalPurpose}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-stone-900/60 border border-stone-800">
                  <Factory className="w-4 h-4 text-[#c5a059] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-stone-400">{t(lang, 'Manufacturer', 'প্রস্তুতকারক')}</div>
                    <div className="text-stone-200 font-medium">{fields.manufacturer === 'Not documented in current record' && lang === 'bn' ? NOT_DOCUMENTED_BN : fields.manufacturer}</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-stone-900/60 border border-stone-800">
                  <div className="text-stone-400">{t(lang, 'Country of origin', 'উৎপত্তির দেশ')}</div>
                  <div className="text-stone-200 font-medium">{fields.countryOfOrigin === 'Not documented in current record' && lang === 'bn' ? NOT_DOCUMENTED_BN : fields.countryOfOrigin}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-stone-900/60 border border-stone-800">
                  <div className="text-stone-400">{t(lang, 'Introduced / acquired (Bangladesh)', 'বাংলাদেশে অন্তর্ভুক্তি')}</div>
                  <div className="text-stone-200 font-medium">{fields.introducedPeriod === 'Not documented in current record' && lang === 'bn' ? NOT_DOCUMENTED_BN : fields.introducedPeriod}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-stone-900/60 border border-stone-800">
                  <div className="text-stone-400">{t(lang, 'Service status', 'সার্ভিস অবস্থা')}</div>
                  <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-md border text-[11px] font-medium ${EQUIPMENT_STATUS_LABELS[fields.status].className}`}>
                    {lang === 'bn' ? EQUIPMENT_STATUS_LABELS[fields.status].bn : EQUIPMENT_STATUS_LABELS[fields.status].en}
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-stone-500">{t(lang, 'Origin / facility as sourced', 'উৎস অনুযায়ী উৎপত্তি')}: {selectedEquipment.manufacturerOrigin}</div>

              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="text-emerald-200">
                  <span className="font-semibold">{t(lang, 'Verification', 'যাচাই')}: </span>
                  <span>{selectedEquipment.publicVerificationStatus}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-emerald-400 mb-1.5 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Technical Profile</span>
            </h4>
            <p className="text-xs text-stone-300 leading-relaxed bg-stone-900/30 p-3.5 rounded-xl border border-stone-800">
              {lang === 'bn' && selectedEquipment.descriptionBn ? selectedEquipment.descriptionBn : selectedEquipment.description}
            </p>
          </div>

          {/* Specifications Table */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-mono text-[#c5a059] mb-2 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" />
              <span>Publicly Documented Specifications</span>
            </h4>
            <div className="rounded-xl border border-stone-800 overflow-hidden divide-y divide-stone-800/80 bg-stone-900/40">
              {Object.entries(selectedEquipment.specifications).map(([key, val], idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 text-xs gap-1">
                  <span className="font-mono text-stone-400">{key}</span>
                  <span className="font-medium text-stone-200 text-left sm:text-right">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Public Source Citation */}
          <div className="text-[11px] text-stone-500 font-mono border-t border-stone-800 pt-3 space-y-1">
            <div>Source: {selectedEquipment.source}</div>
            {selectedEquipment.photoDifference && <div className="text-amber-300/90">Difference / পার্থক্য: {selectedEquipment.photoDifference}{selectedEquipment.photoDifferenceBn ? ` · ${selectedEquipment.photoDifferenceBn}` : ''}</div>}
            <ImageCredit credit={selectedEquipment.photoCredit} kind={selectedEquipment.photoKind} src={selectedEquipment.image} />
            {selectedEquipment.lastVerified && <div>Verified: {selectedEquipment.lastVerified}</div>}
            {selectedEquipment.sourceUrls?.length ? (
              <div className="space-y-1">
                {selectedEquipment.sourceUrls.map((source) => (
                  <div key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">
                      {source.label} ↗
                    </a>
                  </div>
                ))}
              </div>
            ) : selectedEquipment.sourceUrl && (
              <div>
                <a href={selectedEquipment.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline">
                  Open source ↗
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 border-t border-stone-800 bg-[#0d1712]">
          <button
            onClick={() => toggleFavorite(selectedEquipment.id, 'equipment', selectedEquipment)}
            className={`min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              favorited
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-emerald-400' : ''}`} />
            <span>{favorited ? 'Saved in Favorites' : 'Save Equipment'}</span>
          </button>

          <button
            onClick={() => addToCompare(selectedEquipment, 'equipment')}
            disabled={comparing}
            className={`min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              comparing
                ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                : 'bg-[#c5a059] text-stone-950 font-semibold border-[#c5a059] hover:bg-[#d4af37]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{comparing ? 'In Comparison' : 'Compare Equipment'}</span>
          </button>
        </div>
    </ModalShell>
  );
};
