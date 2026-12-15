import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Network, Search } from 'lucide-react';
import { ORG_NODES, OrgNode, OrgService } from '../data/organizationData';
import { useShowcase } from '../context/ShowcaseContext';
import { useLang, t } from '../utils/i18n';

/**
 * Organization explorer — Phase 6, 15 Dec 2026.
 * Publicly documented hierarchy only (HQ -> commands -> formations/bases),
 * paraphrased from official service sites + Wikipedia (CC BY-SA), each node
 * sourced. No deployment detail, no invented relationships: a node sits
 * under a parent only where a public source documents that structure.
 */

const SERVICES: OrgService[] = ['Joint', 'Army', 'Navy', 'Air Force'];
const SERVICE_BN: Record<OrgService, string> = {
  Joint: 'যৌথ',
  Army: 'সেনাবাহিনী',
  Navy: 'নৌবাহিনী',
  'Air Force': 'বিমান বাহিনী',
};

export const OrganizationExplorer: React.FC = () => {
  const { setActiveView } = useShowcase();
  const lang = useLang();
  const [service, setService] = useState<OrgService>('Army');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const nodes = useMemo(() => ORG_NODES.filter((n) => n.service === service), [service]);
  const childrenOf = useMemo(() => {
    const map = new Map<string, OrgNode[]>();
    nodes.forEach((n) => {
      const key = n.parentId ?? 'root';
      map.set(key, [...(map.get(key) ?? []), n]);
    });
    return map;
  }, [nodes]);

  const query = q.trim().toLowerCase();
  const matches = (n: OrgNode) =>
    !query ||
    [n.name, n.nameBn, n.level, n.summary, n.summaryBn].join(' ').toLowerCase().includes(query);
  const subtreeMatches = (n: OrgNode): boolean =>
    matches(n) || (childrenOf.get(n.id) ?? []).some(subtreeMatches);

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !(o[id] ?? true) }));

  const renderNode = (node: OrgNode, depth: number): React.ReactNode => {
    if (!subtreeMatches(node)) return null;
    const kids = (childrenOf.get(node.id) ?? []).filter(subtreeMatches);
    const isOpen = query ? true : (open[node.id] ?? depth < 2);
    return (
      <li key={node.id} className="relative">
        <div
          className={`rounded-xl border p-3.5 ${depth === 0 ? 'bg-emerald-950/60 border-emerald-700/60' : 'bg-stone-900/60 border-stone-800'}`}
          style={{ marginLeft: depth ? Math.min(depth, 4) * 8 : 0 }}
        >
          <div className="flex items-start gap-2">
            {kids.length > 0 ? (
              <button
                onClick={() => toggle(node.id)}
                aria-expanded={isOpen}
                aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${node.name}`}
                className="min-h-11 min-w-11 mt-0.5 p-1 rounded-md bg-stone-800 text-stone-300 hover:text-white cursor-pointer shrink-0"
              >
                {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="mt-1.5 w-5 shrink-0 text-center text-emerald-500" aria-hidden>•</span>
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-emerald-400">
                {node.level} · {SERVICE_BN[node.service]}
              </div>
              <div className="text-sm font-bold text-stone-100">
                {lang === 'bn' && node.nameBn ? node.nameBn : node.name}
                {lang === 'bn' && node.nameBn && <span className="text-stone-400 font-normal"> · {node.name}</span>}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed mt-1">
                {lang === 'bn' && node.summaryBn ? node.summaryBn : node.summary}
              </p>
              <div className="text-[10px] text-stone-500 mt-1.5 flex flex-wrap items-center gap-x-2">
                <span>{node.source} · {t(lang, 'Verified', 'যাচাই')} {node.lastVerified}</span>
                {node.sourceUrl && (
                  <a href={node.sourceUrl} target="_blank" rel="noreferrer" className="text-[#c5a059] hover:underline inline-flex min-h-11 items-center gap-0.5 px-1 -mx-1">
                    {t(lang, 'Source', 'উৎস')} <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {kids.length > 0 && <span>{kids.length} {t(lang, 'under this', 'এর অধীনে')}</span>}
              </div>
            </div>
          </div>
        </div>
        {kids.length > 0 && isOpen && (
          <ul className="mt-2 space-y-2 border-l border-stone-800 ml-2 pl-1.5 sm:ml-4 sm:pl-2">
            {kids.map((k) => renderNode(k, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  const roots = (childrenOf.get('root') ?? []).filter(subtreeMatches);
  const counts = SERVICES.map((s) => `${s} ${ORG_NODES.filter((n) => n.service === s).length}`).join(' · ');

  return (
    <section aria-label="Organization explorer" className="rounded-2xl bg-[#090f0c] border border-emerald-800/60 p-4 sm:p-6 shadow-lg space-y-4">
      <div>
        <div className="text-xs font-mono uppercase text-[#c5a059] tracking-widest flex items-center gap-1.5">
          <Network className="w-3.5 h-3.5" /> {t(lang, 'Organization Explorer', 'সংগঠন এক্সপ্লোরার')}
        </div>
        <h2 className="text-2xl font-bold text-stone-100 font-display mt-1">
          {t(lang, 'How the Armed Forces are organized', 'সশস্ত্র বাহিনী কীভাবে সংগঠিত')}
        </h2>
        <p className="text-xs text-stone-400 mt-1 max-w-3xl leading-relaxed">
          {t(lang,
            `Headquarters → commands → formations, bases and branches, for Joint, Army, Navy and Air Force (${counts} documented nodes). Public structure only — no deployment detail. Tap a branch to expand or collapse it; every node carries its source.`,
            `সদর দপ্তর → কমান্ড → ফরমেশন, ঘাঁটি ও শাখা — যৌথ, সেনা, নৌ ও বিমান বাহিনী (${ORG_NODES.length}টি নথিভুক্ত অংশ)। শুধু সর্বজনীন কাঠামো — কোনো মোতায়েনের বিবরণ নয়। প্রতিটি অংশের উৎস দেওয়া আছে।`)}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs" role="tablist" aria-label="Service">
          {SERVICES.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={service === s}
              onClick={() => setService(s)}
              className={`min-h-11 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${service === s ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60' : 'text-stone-400 hover:text-stone-200 border border-stone-800'}`}
            >
              {lang === 'bn' ? SERVICE_BN[s] : s} ({ORG_NODES.filter((n) => n.service === s).length})
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t(lang, 'Search organization, e.g. ARTDOC, COMBAN, ঘাঁটি…', 'সংগঠন খুঁজুন, যেমন ARTDOC, COMBAN, ঘাঁটি…')}
            aria-label={t(lang, 'Search organization', 'সংগঠন খুঁজুন')}
            className="w-full min-h-11 pl-10 pr-4 py-2 bg-stone-900/80 border border-stone-700 rounded-xl text-base sm:text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-[#c5a059]"
          />
        </div>
      </div>

      {roots.length > 0 ? (
        <ul className="space-y-2">{roots.map((r) => renderNode(r, 0))}</ul>
      ) : (
        <p className="text-sm text-stone-400">{t(lang, 'No organization node matches — try a different search.', 'কোনো মিল পাওয়া যায়নি — অন্য শব্দে খুঁজুন।')}</p>
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-0 text-xs pt-1 border-t border-stone-800">
        <button onClick={() => setActiveView('explore')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">
          {t(lang, 'Training institutions directory →', 'প্রশিক্ষণ প্রতিষ্ঠানের তালিকা →')}
        </button>
        <button onClick={() => setActiveView('history')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">
          {t(lang, 'History timeline →', 'ইতিহাসের টাইমলাইন →')}
        </button>
        <button onClick={() => setActiveView('careers')} className="min-h-11 text-[#c5a059] font-semibold hover:underline cursor-pointer">
          {t(lang, 'Careers & joining →', 'ক্যারিয়ার ও যোগদান →')}
        </button>
        <a href="https://issbbro-three.vercel.app/" target="_blank" rel="noreferrer" className="text-emerald-400 font-semibold hover:underline inline-flex min-h-11 items-center">
          {t(lang, 'Prepare on ISSB Bro ↗', 'ISSB Bro-তে প্রস্তুতি ↗')}
        </a>
      </div>
    </section>
  );
};
