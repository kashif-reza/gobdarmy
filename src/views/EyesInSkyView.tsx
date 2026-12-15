import React, { useMemo, useState } from 'react';
import { Radar, Eye, Satellite, Ship, Plane, Radio, BookOpen, Trophy, ExternalLink, ChevronRight, ShieldCheck } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';
import { RADAR_MODULES, SKY_TECH, SKY_EQUIPMENT, SKY_GLOSSARY, SKY_COMPARISON, SKY_QUIZ } from '../data/eyesInSkyData';
import { RadarScope, SIM_TARGETS, SimTarget } from '../components/RadarScope';

const TECH_ICONS: Record<string, React.ReactNode> = {
  adsb: <Plane className="w-5 h-5" />, eoir: <Eye className="w-5 h-5" />,
  satellite: <Satellite className="w-5 h-5" />, ident: <ShieldCheck className="w-5 h-5" />,
  ais: <Ship className="w-5 h-5" />, monitoring: <Radio className="w-5 h-5" />,
};

const card = 'rounded-2xl border border-teal-500/20 bg-[#08110d]/90 p-4 sm:p-5';
const h2 = 'text-xl sm:text-2xl font-black tracking-wide text-teal-100 flex items-center gap-2';

export const EyesInSkyView: React.FC = () => {
  const lang = useLang();
  const { equipment, setSelectedEquipment, setActiveView } = useShowcase();
  const [moduleId, setModuleId] = useState('psr');
  const [techId, setTechId] = useState('adsb');
  const [target, setTarget] = useState<SimTarget | null>(SIM_TARGETS[0]);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const mod = RADAR_MODULES.find((m) => m.id === moduleId) ?? RADAR_MODULES[0];
  const tech = SKY_TECH.find((x) => x.id === techId) ?? SKY_TECH[0];
  const skyEquipment = useMemo(
    () => SKY_EQUIPMENT.map((s) => ({ ...s, item: equipment.find((e) => e.id === s.equipmentId) })).filter((s) => s.item),
    [equipment],
  );
  const score = SKY_QUIZ.filter((q, i) => answers[i] === q.answer).length;
  const answered = Object.keys(answers).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8"
      style={{ background: 'radial-gradient(900px 420px at 50% -60px, rgba(13,84,68,.45), transparent 65%)' }}>

      {/* Hero + simulated scope */}
      <section className="grid lg:grid-cols-2 gap-6 items-center">
        <div>
          <p className="text-[11px] font-mono tracking-[0.3em] text-teal-300/90">EYES IN THE SKY 2.0 · RADAR · AVIATION · SURVEILLANCE</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-black leading-tight text-stone-50">
            {t(lang, 'How the sky is watched', 'আকাশ কীভাবে নজরে রাখা হয়')}
          </h1>
          <p className="mt-3 text-stone-300 leading-relaxed">
            {t(lang,
              'An educational aerospace museum: how primary and secondary radar, ADS-B, cameras, satellites and ship broadcasts each see a different part of the truth — and how publicly documented Bangladesh systems fit in. Every target on the scope is simulated.',
              'একটি শিক্ষামূলক মহাকাশ জাদুঘর: প্রাইমারি ও সেকেন্ডারি রাডার, এডিএস-বি, ক্যামেরা, স্যাটেলাইট ও জাহাজের সম্প্রচার প্রত্যেকে সত্যের আলাদা অংশ কীভাবে দেখে — এবং প্রকাশ্যে নথিভুক্ত বাংলাদেশের সিস্টেমগুলো কোথায় বসে। স্কোপের প্রতিটি টার্গেট সিমুলেটেড।')}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {SIM_TARGETS.map((tg) => (
              <button key={tg.id} onClick={() => setTarget(tg)}
                className="px-3 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer border"
                style={target?.id === tg.id
                  ? { background: '#c5a059', color: '#1a1206', borderColor: '#c5a059' }
                  : { background: 'rgba(8,20,16,.9)', color: '#99f6e4', borderColor: 'rgba(45,212,191,.45)' }}>
                {tg.label}
              </button>
            ))}
          </div>
          {target && (
            <div className={`${card} mt-4`} aria-live="polite">
              <p className="font-mono font-black text-teal-200">{target.label} <span className="text-stone-400 font-normal">· {target.kind}</span></p>
              <p className="mt-1 text-sm text-stone-300">{target.note}</p>
              <p className="mt-2 text-xs font-mono text-teal-300/90">
                {t(lang, 'Range (sim)', 'রেঞ্জ (সিম)')}: {Math.round(target.range * 200)} NM · {t(lang, 'Bearing', 'বিয়ারিং')}: {String(target.bearing).padStart(3, '0')}° · {target.speed}
              </p>
            </div>
          )}
        </div>
        <RadarScope selected={target} onSelect={setTarget} />
      </section>

      {/* Radar explorer */}
      <section>
        <h2 className={h2}><Radar className="w-6 h-6 text-teal-300" /> {t(lang, 'Radar Explorer', 'রাডার এক্সপ্লোরার')}</h2>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={t(lang, 'Radar types', 'রাডারের ধরন')}>
          {RADAR_MODULES.map((m) => (
            <button key={m.id} role="tab" aria-selected={moduleId === m.id} onClick={() => setModuleId(m.id)}
              className="shrink-0 px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer border"
              style={moduleId === m.id
                ? { background: '#0d9488', color: '#fff', borderColor: '#0d9488' }
                : { background: 'rgba(8,20,16,.9)', color: '#ccfbf1', borderColor: 'rgba(45,212,191,.35)' }}>
              {lang === 'bn' ? m.nameBn : m.name}
            </button>
          ))}
        </div>
        <div className={`${card} mt-3`}>
          <h3 className="text-lg font-black text-stone-50">{lang === 'bn' ? mod.nameBn : mod.name}</h3>
          <p className="text-teal-300 font-semibold">{lang === 'bn' ? mod.taglineBn : mod.tagline}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm leading-relaxed text-stone-300">
            <div><p className="font-black text-teal-200">{t(lang, 'What it is', 'এটি কী')}</p><p className="mt-1">{mod.what}</p></div>
            <div><p className="font-black text-teal-200">{t(lang, 'How it works', 'কীভাবে কাজ করে')}</p><p className="mt-1">{mod.how}</p></div>
            <div><p className="font-black text-teal-200">{t(lang, 'Purpose', 'উদ্দেশ্য')}</p><p className="mt-1">{mod.purpose}</p></div>
            <div><p className="font-black text-teal-200">{t(lang, 'Major components', 'প্রধান অংশ')}</p>
              <ul className="mt-1 list-disc pl-5">{mod.components.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><p className="font-black text-teal-200">{t(lang, 'Applications', 'ব্যবহার')}</p><p className="mt-1">{mod.applications}</p></div>
            <div><p className="font-black text-teal-200">{t(lang, 'History', 'ইতিহাস')}</p><p className="mt-1">{mod.history}</p></div>
          </div>
          <a href={mod.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-300 hover:text-teal-100">
            {t(lang, 'Source', 'সূত্র')}: {mod.sourceLabel} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Eyes technologies */}
      <section>
        <h2 className={h2}><Eye className="w-6 h-6 text-teal-300" /> {t(lang, 'More eyes: ADS-B, cameras, satellites, ships', 'আরও চোখ: এডিএস-বি, ক্যামেরা, স্যাটেলাইট, জাহাজ')}</h2>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {SKY_TECH.map((x) => (
            <button key={x.id} onClick={() => setTechId(x.id)} aria-pressed={techId === x.id}
              className="rounded-2xl border p-3.5 text-left cursor-pointer"
              style={techId === x.id
                ? { background: '#0f2e25', borderColor: '#2dd4bf', color: '#f0fdfa' }
                : { background: 'rgba(8,17,13,.9)', borderColor: 'rgba(45,212,191,.22)', color: '#d6d3d1' }}>
              <span className="text-teal-300">{TECH_ICONS[x.id]}</span>
              <span className="block mt-2 font-black text-sm">{lang === 'bn' ? x.nameBn : x.name}</span>
              <span className="block text-[11px] font-mono text-teal-300/80">{x.kind}</span>
            </button>
          ))}
        </div>
        <div className={`${card} mt-3`} aria-live="polite">
          <h3 className="font-black text-stone-50">{lang === 'bn' ? tech.nameBn : tech.name} <span className="text-teal-300 text-sm font-mono">· {tech.kind}</span></h3>
          <p className="mt-2 text-sm leading-relaxed text-stone-300">{tech.what}</p>
          <p className="mt-2 text-sm leading-relaxed"><span className="font-black text-teal-200">{t(lang, 'How it differs: ', 'পার্থক্য: ')}</span>
            <span className="text-stone-300">{tech.difference}</span></p>
          <a href={tech.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-teal-300 hover:text-teal-100">
            {t(lang, 'Source', 'সূত্র')}: {tech.sourceLabel} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Comparison diagram */}
        <div className={`${card} mt-4 overflow-x-auto`}>
          <h3 className="font-black text-stone-50">{t(lang, 'Technology comparison', 'প্রযুক্তির তুলনা')}</h3>
          <table className="mt-3 w-full text-sm min-w-[640px]">
            <thead><tr className="text-left text-teal-200">
              <th className="py-2 pr-3">{t(lang, 'Aspect', 'বিষয়')}</th><th className="py-2 pr-3">PSR</th>
              <th className="py-2 pr-3">SSR / ADS-B</th><th className="py-2 pr-3">EO/IR</th><th className="py-2">Satellite</th>
            </tr></thead>
            <tbody className="text-stone-300">
              {SKY_COMPARISON.map((r) => (
                <tr key={r.aspect} className="border-t border-teal-500/10">
                  <td className="py-2 pr-3 font-semibold text-stone-100">{r.aspect}</td>
                  <td className="py-2 pr-3">{r.psr}</td><td className="py-2 pr-3">{r.ssrAdsb}</td>
                  <td className="py-2 pr-3">{r.eoir}</td><td className="py-2">{r.satellite}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Equipment encyclopedia */}
      <section>
        <h2 className={h2}><BookOpen className="w-6 h-6 text-teal-300" /> {t(lang, 'Equipment encyclopedia — publicly documented', 'সরঞ্জাম বিশ্বকোষ — প্রকাশ্যে নথিভুক্ত')}</h2>
        <p className="mt-2 text-sm text-stone-400 leading-relaxed">
          {t(lang,
            'Only systems already verified in this site’s equipment catalogue, with their honest photo labels. Historical, proposed or unconfirmed systems are never presented as Bangladesh equipment — if it is not verified, it is not listed here as fact.',
            'শুধু এই সাইটের সরঞ্জাম তালিকায় ইতিমধ্যে যাচাই করা সিস্টেম, সৎ ছবির লেবেলসহ। ঐতিহাসিক, প্রস্তাবিত বা অনিশ্চিত সিস্টেম কখনো বাংলাদেশের সরঞ্জাম হিসেবে দেখানো হয় না — যাচাই না হলে এখানে তথ্য হিসেবে তালিকাভুক্ত নয়।')}
        </p>
        <div className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {skyEquipment.map(({ item, status, statusBn, note }) => (
            <article key={item!.id} className={`${card} flex flex-col`}>
              {item!.image && <img src={item!.image} alt={item!.name} loading="lazy" className="w-full h-40 object-cover rounded-xl" />}
              <span className="mt-3 self-start px-2 py-1 rounded-lg text-[10px] font-mono font-bold"
                style={{ background: 'rgba(13,84,68,.85)', color: '#99f6e4', border: '1px solid rgba(45,212,191,.5)' }}>
                {lang === 'bn' ? statusBn : status}
              </span>
              <h3 className="mt-2 font-black text-stone-50 leading-snug">{item!.name}</h3>
              <p className="text-xs font-mono text-teal-300/90">{item!.manufacturerOrigin} · {item!.force}</p>
              <p className="mt-2 text-sm text-stone-300 leading-relaxed">{item!.generalPurpose || item!.description}</p>
              <p className="mt-2 text-xs text-stone-400 leading-relaxed">{note}</p>
              {item!.photoCredit && <p className="mt-2 text-[11px] text-stone-500">{item!.photoCredit}</p>}
              <button onClick={() => setSelectedEquipment(item!)}
                className="mt-auto pt-3 inline-flex items-center gap-1 text-sm font-bold text-teal-300 hover:text-teal-100 cursor-pointer">
                {t(lang, 'Full catalogue entry', 'সম্পূর্ণ তালিকা এন্ট্রি')} <ChevronRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
        <button onClick={() => setActiveView('equipment')}
          className="mt-4 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer border"
          style={{ background: 'rgba(8,20,16,.9)', color: '#99f6e4', borderColor: 'rgba(45,212,191,.45)' }}>
          {t(lang, 'Browse all equipment →', 'সব সরঞ্জাম দেখুন →')}
        </button>
      </section>

      {/* Glossary + quiz */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className={h2}><BookOpen className="w-6 h-6 text-teal-300" /> {t(lang, 'Radar glossary', 'রাডার শব্দকোষ')}</h2>
          <dl className="mt-4 grid sm:grid-cols-2 gap-2.5">
            {SKY_GLOSSARY.map((g) => (
              <div key={g.term} className={card}>
                <dt className="font-black text-teal-100 text-sm">{g.term} <span className="text-stone-400 font-semibold">· {g.termBn}</span></dt>
                <dd className="mt-1 text-sm text-stone-300 leading-relaxed">{g.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className={h2}><Trophy className="w-6 h-6 text-teal-300" /> {t(lang, 'Check yourself', 'নিজেকে যাচাই করুন')}
            <span className="text-sm font-mono text-teal-300">{score}/{SKY_QUIZ.length}</span></h2>
          <div className="mt-4 space-y-3">
            {SKY_QUIZ.map((q, i) => (
              <div key={q.q} className={card}>
                <p className="font-bold text-stone-100 text-sm">{i + 1}. {lang === 'bn' ? q.qBn : q.q}</p>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  {q.options.map((opt, oi) => {
                    const picked = answers[i] === oi;
                    const revealed = answers[i] !== undefined;
                    const correct = oi === q.answer;
                    return (
                      <button key={opt} onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                        className="text-left px-3 py-2 rounded-xl text-sm font-semibold cursor-pointer border"
                        style={revealed && correct
                          ? { background: '#14532d', color: '#dcfce7', borderColor: '#22c55e' }
                          : picked
                            ? { background: '#7f1d1d', color: '#fee2e2', borderColor: '#ef4444' }
                            : { background: 'rgba(8,20,16,.9)', color: '#e7e5e4', borderColor: 'rgba(45,212,191,.3)' }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answers[i] !== undefined && <p className="mt-2 text-xs text-stone-400 leading-relaxed">{q.why}</p>}
              </div>
            ))}
          </div>
          {answered === SKY_QUIZ.length && (
            <p className="mt-3 text-sm font-bold text-teal-200" aria-live="polite">
              {score === SKY_QUIZ.length
                ? t(lang, 'Perfect scope picture — every layer understood. 🎯', 'নিখুঁত স্কোপ ছবি — প্রতিটি স্তর বোঝা হয়েছে। 🎯')
                : t(lang, `Finished: ${score}/${SKY_QUIZ.length}. Re-read the modules above and try the missed ones again.`, `শেষ: ${score}/${SKY_QUIZ.length}। উপরের মডিউল আবার পড়ে ভুলগুলো আবার চেষ্টা করুন।`)}
            </p>
          )}
        </div>
      </section>

      <p className="text-xs text-stone-500 leading-relaxed border-t border-teal-500/15 pt-4">
        {t(lang,
          'Educational and unofficial. No real military or civil surveillance feed is connected or displayed; all scope targets, ranges and bearings are simulated. Bangladesh equipment entries come from the verified catalogue with sources and photo credits.',
          'শিক্ষামূলক ও অনানুষ্ঠানিক। কোনো আসল সামরিক বা বেসামরিক নজরদারি ফিড সংযুক্ত বা প্রদর্শিত নয়; স্কোপের সব টার্গেট, রেঞ্জ ও বিয়ারিং সিমুলেটেড। বাংলাদেশের সরঞ্জাম এন্ট্রি যাচাই করা তালিকা থেকে সূত্র ও ছবির কৃতিত্বসহ।')}
      </p>
    </div>
  );
};
