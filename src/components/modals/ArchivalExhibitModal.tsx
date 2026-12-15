import React, { useState } from 'react';
import { useShowcase } from '../../context/ShowcaseContext';
import { soundEngine } from '../../utils/audio';
import {
  X,
  RotateCw,
  Bookmark,
  Share2,
  Calendar,
  MapPin,
  Shield,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Info
} from 'lucide-react';
import { ItemImage } from '../ItemImage';
import { ModalShell } from '../ModalShell';

export const ArchivalExhibitModal: React.FC = () => {
  const {
    selectedExhibit,
    setSelectedExhibit,
    toggleFavorite,
    isFavorite,
    showToast,
  } = useShowcase();

  const [isFlipped, setIsFlipped] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  if (!selectedExhibit) return null;

  const handleClose = () => {
    soundEngine.playClick();
    setSelectedExhibit(null);
    setIsFlipped(false);
    setZoomLevel(1);
  };

  const handleFlip = () => {
    soundEngine.playCardFlip();
    setIsFlipped(!isFlipped);
  };

  const handleShare = () => {
    soundEngine.playClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `${selectedExhibit.title} (${selectedExhibit.accessionNumber}) - Go BD Army Military Museum`
      );
      showToast('Archival accession dossier copied to clipboard', 'success');
    }
  };

  const forceColor =
    selectedExhibit.force === 'Bangladesh Army'
      ? 'border-emerald-600/70 text-emerald-400 bg-emerald-950/40'
      : selectedExhibit.force === 'Bangladesh Navy'
      ? 'border-sky-600/70 text-sky-400 bg-sky-950/40'
      : selectedExhibit.force === 'Bangladesh Air Force'
      ? 'border-indigo-600/70 text-indigo-400 bg-indigo-950/40'
      : 'border-amber-600/70 text-amber-400 bg-amber-950/40';

  return (
    <ModalShell onClose={handleClose} label={selectedExhibit.title}
      className="relative w-full max-w-5xl rounded-2xl bg-[#080d0a] border border-[#c5a059]/40 shadow-2xl overflow-hidden flex flex-col max-h-[94dvh]">
        {/* Top Archival Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 sm:py-3.5 bg-[#050806] border-b border-stone-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-1 rounded bg-[#c5a059]/15 border border-[#c5a059]/40 font-mono text-[11px] font-bold text-[#c5a059] tracking-wider uppercase">
              {selectedExhibit.accessionNumber}
            </span>
            <span className={`hidden min-[420px]:inline px-2 py-0.5 rounded text-[11px] font-medium border ${forceColor}`}>
              {selectedExhibit.force}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-stone-400">
              {selectedExhibit.era}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleFlip}
              className="min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-xs text-[#c5a059] border border-[#c5a059]/30 hover:border-[#c5a059] transition-all cursor-pointer font-medium"
              title="Flip between Photograph and Curatorial Dossier"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFlipped ? 'View Photograph' : 'View Content Behind Image'}</span><span className="sm:hidden">{isFlipped ? 'Photo' : 'Story'}</span>
            </button>

            <button
              onClick={() => toggleFavorite(selectedExhibit.id, 'exhibit', selectedExhibit)}
              className={`p-2 min-h-11 min-w-11 flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isFavorite(selectedExhibit.id)
                  ? 'bg-[#c5a059]/20 border-[#c5a059] text-[#c5a059]'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
              }`}
              title="Save to Favorites" aria-label="Save to favorites"
            >
              <Bookmark className="w-4 h-4" />
            </button>

            <button
              onClick={handleShare}
              className="p-2 min-h-11 min-w-11 flex items-center justify-center rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
              title="Copy Citation" aria-label="Copy citation"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleClose}
              className="p-2 min-h-11 min-w-11 flex items-center justify-center rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-400 hover:text-white transition-colors cursor-pointer"
              title="Close Exhibition" data-modal-close aria-label="Close exhibition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Main Content: Dual-Pane or Flipped View */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {!isFlipped ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Pane: High-Resolution Photo Frame with Museum Matting */}
              <div className="lg:col-span-7 space-y-3">
                <div className="relative rounded-xl overflow-hidden bg-black/90 border border-stone-800 shadow-inner p-2 sm:p-3 group">
                  <div className="relative overflow-hidden rounded-lg flex items-center justify-center bg-stone-950 min-h-[240px] sm:min-h-[320px] max-h-[500px]">
                    <ItemImage
                      variant="detail"
                      src={selectedExhibit.image}
                      alt={selectedExhibit.title}
                      className="w-full max-h-[480px]"
                      imgClassName="transition-transform duration-300"
                      imgStyle={{ transform: `scale(${zoomLevel})` }}
                    />

                    {/* Subtle aesthetic museum lighting vignette */}
                    <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-lg" />
                  </div>

                  {/* Zoom controls bar */}
                  <div className="flex items-center justify-between pt-2 px-1 text-xs text-stone-400">
                    <span className="font-mono text-[11px] text-stone-500">
                      Archival Capture · Verified Public Domain
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                        disabled={zoomLevel <= 1}
                        className="min-h-11 min-w-11 p-1 rounded bg-stone-900 hover:bg-stone-800 disabled:opacity-30 cursor-pointer"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-[10px] w-10 text-center">
                        {Math.round(zoomLevel * 100)}%
                      </span>
                      <button
                        onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                        disabled={zoomLevel >= 2.5}
                        className="min-h-11 min-w-11 p-1 rounded bg-stone-900 hover:bg-stone-800 disabled:opacity-30 cursor-pointer"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Interactive Flip Button */}
                <button
                  onClick={handleFlip}
                  className="min-h-11 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-stone-900 via-[#0e1711] to-stone-900 hover:border-[#c5a059] border border-stone-800 text-xs font-semibold text-[#c5a059] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Flip Card: Read Historical Narrative & Curatorial Story</span>
                </button>
              </div>

              {/* Right Pane: Archival Overview & Curatorial Metadata */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  {selectedExhibit.nativeTitle && (
                    <div className="text-xs font-display text-stone-400">
                      {selectedExhibit.nativeTitle}
                    </div>
                  )}
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-stone-100 mt-1 leading-snug">
                    {selectedExhibit.title}
                  </h2>
                </div>

                {/* Key Curatorial Details */}
                <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-stone-950/60 border border-stone-800/80 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 text-stone-500 font-mono text-[10px] uppercase">
                      <Calendar className="w-3 h-3 text-[#c5a059]" />
                      <span>Date / Era</span>
                    </div>
                    <div className="text-stone-200 font-medium mt-0.5">
                      {selectedExhibit.dateOrPeriod || selectedExhibit.era}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-stone-500 font-mono text-[10px] uppercase">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>Location / Unit</span>
                    </div>
                    <div className="text-stone-200 font-medium mt-0.5 line-clamp-1">
                      {selectedExhibit.locationOrUnit || 'Armed Forces Command'}
                    </div>
                  </div>
                </div>

                {/* Curatorial Summary */}
                <div className="space-y-1.5">
                  <div className="text-xs font-mono uppercase text-[#c5a059] tracking-wider flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>Curatorial Note</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed bg-[#0b100d] p-3 rounded-xl border border-stone-800/60">
                    {selectedExhibit.curatorialSummary}
                  </p>
                </div>

                {/* Technical Context snippet */}
                {selectedExhibit.technicalContext && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono text-stone-400 uppercase tracking-wider flex items-center gap-1">
                      <Layers className="w-3 h-3 text-sky-400" />
                      <span>Hardware / Regalia Specifications</span>
                    </div>
                    <div className="text-xs text-stone-300 font-mono bg-stone-950 p-2.5 rounded-lg border border-stone-800/70">
                      {selectedExhibit.technicalContext}
                    </div>
                  </div>
                )}

                {/* Historical Significance Callout */}
                <div className="p-3 rounded-xl bg-emerald-950/25 border border-emerald-800/40 text-xs text-emerald-300/90 space-y-1">
                  <div className="font-semibold text-emerald-200 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Strategic & National Significance</span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    {selectedExhibit.significance}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedExhibit.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-stone-900 border border-stone-800 text-[10px] font-mono text-stone-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Flipped View: "The Story Behind The Photograph" Dossier */
            <div className="max-w-3xl mx-auto space-y-6 py-2 animate-fade-in">
              <div className="text-center space-y-2 border-b border-stone-800/80 pb-5">
                <span className="px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 font-mono text-xs font-bold text-[#c5a059] uppercase tracking-wider">
                  ARCHIVAL DOSSIER · {selectedExhibit.accessionNumber}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-stone-100">
                  {selectedExhibit.title}
                </h2>
                {selectedExhibit.nativeTitle && (
                  <div className="text-sm font-display text-stone-400">
                    {selectedExhibit.nativeTitle}
                  </div>
                )}
                <div className="text-xs font-mono text-stone-400 flex items-center justify-center gap-3 pt-1">
                  <span>{selectedExhibit.force}</span>
                  <span>·</span>
                  <span>{selectedExhibit.era}</span>
                  <span>·</span>
                  <span>{selectedExhibit.locationOrUnit}</span>
                </div>
              </div>

              {/* The Narrative */}
              <div className="space-y-4 text-stone-200 leading-relaxed text-sm sm:text-base font-serif">
                <div className="flex items-center gap-2 text-xs font-mono font-sans uppercase tracking-wider text-[#c5a059]">
                  <FileText className="w-4 h-4" />
                  <span>The Story Behind The Photograph</span>
                </div>

                {selectedExhibit.storyBehindTheImage.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="first-letter:text-2xl first-letter:font-bold first-letter:text-[#c5a059] first-letter:mr-1">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Specs & Curator Notes Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-stone-950 border border-stone-800 text-xs font-sans">
                {selectedExhibit.technicalContext && (
                  <div className="space-y-1">
                    <div className="font-mono text-[#c5a059] uppercase text-[10px] tracking-wider">
                      Technical & Equipment Context
                    </div>
                    <div className="text-stone-300 leading-relaxed">
                      {selectedExhibit.technicalContext}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="font-mono text-emerald-400 uppercase text-[10px] tracking-wider">
                    Defense & Heritage Significance
                  </div>
                  <div className="text-stone-300 leading-relaxed">
                    {selectedExhibit.significance}
                  </div>
                </div>
              </div>

              {/* Return to Photograph */}
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleFlip}
                  className="min-h-11 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 font-bold text-xs transition-all shadow-lg hover:shadow-[#c5a059]/20 cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Flip Back to Photograph</span>
                </button>
              </div>
            </div>
          )}
        </div>
    </ModalShell>
  );
};
