import React, { useState } from 'react';
import { useShowcase } from '../context/ShowcaseContext';
import {
  Settings,
  Trash2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const {
    equipment,
    uniforms,
    posts,
    ranks,
    deleteItem,
    resetAllData,
  } = useShowcase();

  const [activeCollection, setActiveCollection] = useState<'equipment' | 'uniforms' | 'posts' | 'ranks'>('equipment');


  const currentList =
    activeCollection === 'equipment'
      ? equipment
      : activeCollection === 'uniforms'
      ? uniforms
      : activeCollection === 'posts'
      ? posts
      : ranks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with Demo Disclaimer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#c5a059] tracking-wider">
            <Settings className="w-3.5 h-3.5" />
            <span>Showcase Content Management</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-100 font-display mt-1">
            Local Showcase Registry Editor
          </h1>
          <p className="text-sm text-stone-400 mt-1 max-w-2xl leading-relaxed">
            Manage, curate, add, and test defense catalog records stored in your browser's local sandbox.
          </p>
        </div>

        <button
          onClick={() => {
            if (window.confirm('Restore the default catalog? Your locally added or deleted records in this browser will be lost.')) {
              resetAllData();
            }
          }}
          className="min-h-11 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer w-fit"
          title="Restore factory default defense catalog"
        >
          <RotateCcw className="w-4 h-4 text-emerald-400" />
          <span>Restore Default Catalog</span>
        </button>
      </div>

      {/* Demo Notice Banner */}
      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs text-amber-200/90 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-semibold text-amber-300">Local Sandbox Mode: </span>
          This editor is not linked from public navigation (direct #/admin link only) and operates within client localStorage for demonstration and review. It is decoupled from any production database. Additions and deletions persist on this browser — deletions stay deleted after reload — until you restore the published catalogue.
        </div>
      </div>

      {/* Collection Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-stone-900/60 p-1 rounded-xl border border-stone-800 text-xs">
          {(['equipment', 'uniforms', 'posts', 'ranks'] as const).map((col) => (
            <button
              key={col}
              onClick={() => {
                setActiveCollection(col);
              }}
              className={`min-h-11 px-3 py-1.5 rounded-lg capitalize whitespace-nowrap cursor-pointer transition-colors ${
                activeCollection === col
                  ? 'bg-emerald-950 text-[#c5a059] font-semibold border border-emerald-700/60'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {col}
            </button>
          ))}
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-stone-900 border border-stone-700 text-[11px] text-stone-400 max-w-md leading-relaxed">
          Adding new records is disabled in this version: the old form saved the
          same dummy fields into every collection, so new ranks and posts came out
          malformed. You can still review and delete local records below, or restore
          the default catalog.
        </div>
      </div>

      {/* Existing Items Registry Table */}
      <div className="rounded-2xl bg-[#090f0c] border border-stone-800 overflow-hidden shadow-xl">
        <div className="p-4 bg-[#0d1611] border-b border-stone-800 flex items-center justify-between text-xs">
          <span className="font-mono text-stone-300 font-semibold uppercase">
            {activeCollection} Registry ({currentList.length} Items)
          </span>
          <span className="text-stone-500 font-mono">Local Storage Backed</span>
        </div>

        <div className="divide-y divide-stone-800/80 text-xs">
          {currentList.map((item: any) => (
            <div
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-900/40 transition-colors"
            >
              <div>
                <div className="text-[10px] font-mono text-emerald-400 uppercase">
                  {item.force || 'Armed Forces'} · {item.category || item.department}
                </div>
                <h4 className="text-sm font-bold text-stone-100 mt-0.5">{item.name || item.title}</h4>
                <p className="text-stone-400 line-clamp-1 mt-0.5">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${item.name || item.title}" from the local registry? This cannot be undone.`)) {
                      deleteItem(activeCollection, item.id);
                    }
                  }}
                  className="min-h-11 min-w-11 p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Delete from showcase"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
