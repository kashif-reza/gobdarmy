import React from 'react';
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Factory, Shield, SlidersHorizontal, Wrench, X } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext';
import { EquipmentItem, RankItem } from '../types/tactical';
import { ItemImage, ImageCredit } from './ItemImage';
import { InsigniaView } from './InsigniaView';
import { ModalShell } from './ModalShell';
import { PhotoKindBadge, photoKindOf } from './PhotoFilter';
import { equipmentFields, EQUIPMENT_STATUS_LABELS, NOT_DOCUMENTED_BN } from '../utils/equipmentFields';
import { rankInsignia } from '../data/rankInsigniaData';
import { useLang, t } from '../utils/i18n';

/** Layer 2 detail, shared by laptop master–detail pane and phone bottom sheet. */
export const EquipmentLayer2: React.FC<{ item: EquipmentItem; onClose?: () => void }> = ({ item, onClose }) => {
  const { toggleFavorite, isFavorite, addToCompare, isComparing } = useShowcase();
  const lang = useLang();
  const fields = equipmentFields(item);
  const nd = (v: string) => (v === 'Not documented in current record' && lang === 'bn' ? NOT_DOCUMENTED_BN : v);
  return (
    <article className="rounded-2xl bg-[#0a120e] border border-stone-700 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] lg:max-h-[calc(100dvh-7rem)]">
      <header className="flex items-start justify-between gap-2 p-4 border-b border-stone-800 bg-[#0d1712]">
        <div className="min-w-0">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">{t(lang, 'Layer 2 · Full details', 'স্তর ২ · পূর্ণ বিবরণ')}</p>
          <h2 className="text-xl font-bold text-stone-100 font-display break-words">{item.name}</h2>
          {item.nativeName && <p className="text-sm text-[#c5a059]">{item.nativeName}</p>}
          <p className="text-xs text-stone-400 mt-1">{item.force} · {item.category}</p>
        </div>
        {onClose && <button onClick={onClose} data-modal-close aria-label={t(lang, 'Close details', 'বিবরণ বন্ধ করুন')} className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-stone-300 hover:bg-stone-800 cursor-pointer"><X className="w-5 h-5" /></button>}
      </header>
      <div className="overflow-y-auto p-4 space-y-5 text-sm leading-relaxed">
        <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-stone-800">
          <ItemImage variant="detail" src={item.image} kind={photoKindOf(item)} credit={item.photoCredit} alt={item.nativeName ? `${item.name} · ${item.nativeName}` : item.name} className="absolute inset-0" />
          <div className="absolute top-3 left-3"><PhotoKindBadge item={item} /></div>
        </div>
        <ImageCredit credit={item.photoCredit} kind={photoKindOf(item)} src={item.image} />
        {item.photoDifference && <p className="text-xs text-amber-300 bg-amber-950/30 border border-amber-800/50 rounded-xl p-3">Difference / পার্থক্য: {lang === 'bn' && item.photoDifferenceBn ? item.photoDifferenceBn : item.photoDifference}</p>}
        <section><h3 className="text-xs font-mono uppercase text-emerald-400 mb-1">{t(lang, 'Role & mission', 'ভূমিকা ও কাজ')}</h3><p className="text-stone-300">{item.generalPurpose}</p></section>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[[t(lang,'Manufacturer','প্রস্তুতকারক'), nd(fields.manufacturer)],[t(lang,'Country of origin','উৎপত্তির দেশ'), nd(fields.countryOfOrigin)],[t(lang,'Introduced / acquired','বাংলাদেশে অন্তর্ভুক্তি'), nd(fields.introducedPeriod)],[t(lang,'Related role','সম্পর্কিত ভূমিকা'), item.relatedRole]].map(([k,v]) => (
            <div key={k} className="p-3 rounded-lg bg-stone-900/60 border border-stone-800"><dt className="text-stone-400 flex gap-1 items-center"><Factory className="w-3.5 h-3.5 text-[#c5a059]" />{k}</dt><dd className="text-stone-100 font-medium mt-1 break-words">{v}</dd></div>
          ))}
        </dl>
        <p className="text-xs text-stone-400">{t(lang,'Status','অবস্থা')}: <span className={`px-2 py-0.5 rounded-md border ${EQUIPMENT_STATUS_LABELS[fields.status].className}`}>{lang==='bn'?EQUIPMENT_STATUS_LABELS[fields.status].bn:EQUIPMENT_STATUS_LABELS[fields.status].en}</span></p>
        <p className="flex gap-2 text-xs text-emerald-200 bg-emerald-950/40 border border-emerald-800/50 rounded-xl p-3"><CheckCircle2 className="w-4 h-4 shrink-0" /><span><strong>{t(lang,'Verification','যাচাই')}:</strong> {item.publicVerificationStatus}</span></p>
        <section><h3 className="text-xs font-mono uppercase text-emerald-400 mb-1 flex gap-1 items-center"><Shield className="w-3.5 h-3.5" />{t(lang,'Technical profile','কারিগরি পরিচিতি')}</h3><p className="text-stone-300">{item.description}</p></section>
        <section><h3 className="text-xs font-mono uppercase text-[#c5a059] mb-2 flex gap-1 items-center"><Wrench className="w-3.5 h-3.5" />{t(lang,'Publicly documented specifications','সর্বজনীন বৈশিষ্ট্য')}</h3>
          <dl className="rounded-xl border border-stone-800 divide-y divide-stone-800 overflow-hidden">{Object.entries(item.specifications).map(([k,v]) => <div key={k} className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs"><dt className="font-mono text-stone-400">{k}</dt><dd className="text-stone-100 font-medium sm:text-right break-words">{v}</dd></div>)}</dl>
        </section>
        <footer className="text-[11px] text-stone-500 border-t border-stone-800 pt-3 space-y-1 break-words">
          <p>{t(lang,'Source','উৎস')}: {item.source}</p><p>{t(lang,'Origin as sourced','উৎস অনুযায়ী উৎপত্তি')}: {item.manufacturerOrigin}</p>
          {item.lastVerified && <p>{t(lang,'Verified','যাচাই')}: {item.lastVerified}</p>}
          {item.sourceUrl && <a className="text-[#c5a059] hover:underline" href={item.sourceUrl} target="_blank" rel="noreferrer">{t(lang,'Open source ↗','উৎস খুলুন ↗')}</a>}
        </footer>
      </div>
      <div className="flex flex-wrap gap-2 justify-between p-3 border-t border-stone-800 bg-[#0d1712]">
        <button onClick={() => toggleFavorite(item.id,'equipment',item)} className="min-h-11 px-3 rounded-xl border border-stone-700 text-xs text-stone-200 cursor-pointer flex items-center gap-1"><Bookmark className={`w-4 h-4 ${isFavorite(item.id)?'fill-emerald-400 text-emerald-300':''}`} />{isFavorite(item.id)?t(lang,'Saved','সংরক্ষিত'):t(lang,'Save','সংরক্ষণ')}</button>
        <button disabled={isComparing(item.id)} onClick={() => addToCompare(item,'equipment')} className="min-h-11 px-3 rounded-xl bg-[#c5a059] text-stone-950 text-xs font-bold disabled:opacity-50 cursor-pointer flex items-center gap-1"><SlidersHorizontal className="w-4 h-4" />{isComparing(item.id)?t(lang,'In comparison','তুলনায় আছে'):t(lang,'Compare','তুলনা')}</button>
      </div>
    </article>
  );
};

export const RankLayer2: React.FC<{ item: RankItem; onSelect: (r: RankItem) => void; onClose?: () => void }> = ({ item, onSelect, onClose }) => {
  const { ranks, toggleFavorite, isFavorite, addToCompare, isComparing } = useShowcase();
  const lang = useLang();
  const insignia = rankInsignia(item.force, item.name);
  const same = ranks.filter(r => r.force === item.force).sort((a,b)=>a.hierarchyLevel-b.hierarchyLevel);
  const idx = same.findIndex(r => r.id === item.id);
  const equivalents = [
    [t(lang,'Army','সেনাবাহিনী'), item.equivalentArmy, 'Bangladesh Army'],
    [t(lang,'Navy','নৌবাহিনী'), item.equivalentNavy, 'Bangladesh Navy'],
    [t(lang,'Air Force','বিমান বাহিনী'), item.equivalentAirForce, 'Bangladesh Air Force'],
  ] as const;
  return (
    <article className="rounded-2xl bg-[#0a120e] border border-stone-700 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] lg:max-h-[calc(100dvh-7rem)]">
      <header className="flex items-start justify-between gap-3 p-4 border-b border-stone-800 bg-[#0d1712]">
        <div className="flex gap-3 min-w-0"><InsigniaView rank={item} size="lg" /><div className="min-w-0">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">{t(lang,'Layer 2 · Full details','স্তর ২ · পূর্ণ বিবরণ')}</p>
          <h2 className="text-xl font-bold text-stone-100 font-display break-words">{item.name}</h2><p className="text-[#c5a059]">{item.nativeName}</p>
          <p className="text-xs text-stone-400">{item.force} · {t(lang,'Level','স্তর')} {item.hierarchyLevel}</p></div></div>
        {onClose && <button onClick={onClose} data-modal-close aria-label={t(lang,'Close details','বিবরণ বন্ধ করুন')} className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-stone-300 hover:bg-stone-800 cursor-pointer"><X className="w-5 h-5" /></button>}
      </header>
      <div className="overflow-y-auto p-4 space-y-5 text-sm leading-relaxed">
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-lg bg-stone-900/60 border border-stone-800"><dt className="text-stone-400">{t(lang,'Category','শ্রেণি')}</dt><dd className="font-semibold text-stone-100 mt-1">{item.category}</dd></div>
          <div className="p-3 rounded-lg bg-stone-900/60 border border-stone-800"><dt className="text-stone-400">{t(lang,'Command level','কমান্ড স্তর')}</dt><dd className="font-semibold text-[#c5a059] mt-1">{item.careerLevel}</dd></div>
        </dl>
        <section><h3 className="text-xs font-mono uppercase text-emerald-400 mb-1">{t(lang,'Insignia description','পদচিহ্নের বর্ণনা')}</h3><p className="text-stone-300">{item.insigniaDescription}</p>
          <p className="text-[11px] text-stone-500 mt-2">{insignia.status==='available' ? <>{insignia.author}, {insignia.licence}, via Wikimedia Commons {insignia.filePage && <a className="text-[#c5a059] hover:underline" target="_blank" rel="noreferrer" href={insignia.filePage}>· {t(lang,'File page ↗','ফাইল পৃষ্ঠা ↗')}</a>}{insignia.caution && <span className="block text-amber-300">{t(lang,'Caution: file description uses a neighbouring rank name.','সতর্কতা: ফাইলে পাশের পদের নাম আছে।')}</span>}</> : insignia.status==='none' ? t(lang,'This rank authentically wears no insignia.','এই পদে সত্যিই কোনো পদচিহ্ন নেই।') : t(lang,'No verified Bangladesh insignia file — none shown, never invented.','যাচাই করা বাংলাদেশি পদচিহ্ন নেই — বানানো নয়।')}</p>
        </section>
        <section><h3 className="text-xs font-mono uppercase text-emerald-400 mb-2">{t(lang,'Responsibilities','দায়িত্ব')}</h3><ul className="space-y-2">{item.generalResponsibilities.map(r=><li key={r} className="flex gap-2 text-stone-300"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />{r}</li>)}</ul></section>
        <section><h3 className="text-xs font-mono uppercase text-[#c5a059] mb-2">{t(lang,'Equivalent ranks','সমমর্যাদার পদ')}</h3><div className="grid grid-cols-1 sm:grid-cols-3 gap-2">{equivalents.map(([label,name,force])=>{const target=ranks.find(r=>r.force===force&&r.name===name);return <button key={label} disabled={!target} onClick={()=>target&&onSelect(target)} className="min-h-11 p-2 rounded-lg border border-stone-700 text-xs text-stone-200 disabled:opacity-50 cursor-pointer"><span className="block text-[10px] uppercase text-stone-400">{label}</span>{name}</button>})}</div></section>
        <p className="text-xs text-stone-400">{t(lang,'Associated uniform','সম্পর্কিত ইউনিফর্ম')}: {item.associatedUniform}</p>
        <footer className="text-[11px] text-stone-500 border-t border-stone-800 pt-3 space-y-1"><p>{t(lang,'Source','উৎস')}: {item.source}</p>{item.lastVerified&&<p>{t(lang,'Verified','যাচাই')}: {item.lastVerified}</p>}{item.sourceUrl&&<a className="text-[#c5a059] hover:underline" target="_blank" rel="noreferrer" href={item.sourceUrl}>{t(lang,'Open source ↗','উৎস খুলুন ↗')}</a>}</footer>
      </div>
      <div className="p-3 border-t border-stone-800 bg-[#0d1712] space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <button disabled={idx<=0} onClick={()=>idx>0&&onSelect(same[idx-1])} className="min-h-11 px-2 rounded-lg border border-stone-700 text-stone-200 disabled:opacity-40 cursor-pointer flex items-center"><ChevronLeft className="w-4 h-4" />{t(lang,'Senior','জ্যেষ্ঠ')}</button>
          <span className="text-stone-500">{idx+1} / {same.length}</span>
          <button disabled={idx>=same.length-1} onClick={()=>idx<same.length-1&&onSelect(same[idx+1])} className="min-h-11 px-2 rounded-lg border border-stone-700 text-stone-200 disabled:opacity-40 cursor-pointer flex items-center">{t(lang,'Junior','কনিষ্ঠ')}<ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="flex justify-between gap-2">
          <button onClick={()=>toggleFavorite(item.id,'rank',item)} className="min-h-11 px-3 rounded-xl border border-stone-700 text-xs text-stone-200 cursor-pointer flex items-center gap-1"><Bookmark className={`w-4 h-4 ${isFavorite(item.id)?'fill-emerald-400 text-emerald-300':''}`} />{t(lang,'Save','সংরক্ষণ')}</button>
          <button disabled={isComparing(item.id)} onClick={()=>addToCompare(item,'rank')} className="min-h-11 px-3 rounded-xl bg-[#c5a059] text-stone-950 text-xs font-bold disabled:opacity-50 cursor-pointer flex items-center gap-1"><SlidersHorizontal className="w-4 h-4" />{t(lang,'Compare','তুলনা')}</button>
        </div>
      </div>
    </article>
  );
};

export const Layer2Sheet: React.FC<{ label: string; onClose: () => void; children: React.ReactNode }> = ({ label, onClose, children }) => (
  <ModalShell onClose={onClose} label={label} align="end" className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl overflow-hidden">
    {children}
  </ModalShell>
);
