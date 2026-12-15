import React, { useState } from 'react';
import { FORCE_THEMES, ColorSwatch, ForceTheme } from '../utils/forceThemes';
import { Palette, Copy, Check, Info } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface ForceVectorPaletteViewerProps {
  forceId: string;
  compact?: boolean;
}

export const ForceVectorPaletteViewer: React.FC<ForceVectorPaletteViewerProps> = ({
  forceId,
  compact = false,
}) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Normalize forceId
  const normalizedId: 'army' | 'navy' | 'air-force' =
    forceId === 'navy' || forceId === 'Bangladesh Navy'
      ? 'navy'
      : forceId === 'air-force' || forceId === 'Bangladesh Air Force'
      ? 'air-force'
      : 'army';

  const theme: ForceTheme = FORCE_THEMES[normalizedId];

  const handleCopy = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    soundEngine.playClick();
    setTimeout(() => {
      setCopiedHex(null);
    }, 1800);
  };

  if (compact) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
          <span className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>{theme.vectorTitle}</span>
          </span>
          <span className="text-[10px] text-stone-500">{theme.swatches.length} Swatches</span>
        </div>
        <div className="flex items-center gap-1.5">
          {theme.swatches.map((swatch, idx) => (
            <button
              key={idx}
              onClick={() => handleCopy(swatch.hex)}
              className="min-h-11 group relative flex-1 h-7 rounded-lg border border-stone-700/80 transition-transform hover:scale-105 cursor-pointer shadow-sm overflow-hidden"
              style={{ backgroundColor: swatch.hex }}
              title={`Click to copy: ${swatch.name} (${swatch.hex})`}
            >
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                {copiedHex === swatch.hex ? (
                  <Check className="w-3 h-3 text-white" />
                ) : (
                  <Copy className="w-2.5 h-2.5 text-white" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl bg-[#090f0c] border border-stone-800 space-y-4 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center border border-stone-700"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <Palette className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase text-[#c5a059] tracking-wider">
              {theme.vectorTitle}
            </div>
            <h3 className="text-base font-bold text-stone-100 font-display">
              Official Service Color Palette
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-stone-400">
          <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-800">
            {theme.swatches.length} Verified Tones
          </span>
          <span className="text-stone-500">· Click swatch to copy HEX</span>
        </div>
      </div>

      {/* Full Gradient Ribbon */}
      <div
        className="w-full h-3 rounded-full border border-stone-700/60 shadow-inner"
        style={{
          background: `linear-gradient(to right, ${theme.swatches.map((s) => s.hex).join(', ')})`,
        }}
      />

      {/* Swatch Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {theme.swatches.map((swatch, idx) => {
          const isCopied = copiedHex === swatch.hex;
          // Determine if hex is light or dark for text contrast
          const isLight = swatch.hex === '#F5FEFF' || swatch.hex === '#E5E4E2' || swatch.hex === '#C2D3DE' || swatch.hex === '#AAC0E1';

          return (
            <div
              key={idx}
              className="rounded-xl bg-[#0d1611] border border-stone-800/90 p-3 flex flex-col justify-between space-y-2.5 hover:border-stone-700 transition-colors"
            >
              <button
                onClick={() => handleCopy(swatch.hex)}
                className="min-h-11 min-w-11 group relative w-full h-16 rounded-lg border border-stone-700/60 transition-transform hover:scale-[1.02] cursor-pointer shadow-md overflow-hidden flex items-end p-2 text-left"
                style={{ backgroundColor: swatch.hex }}
                title={`Copy ${swatch.hex}`}
              >
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <div className="px-2 py-1 rounded bg-black/80 backdrop-blur-sm text-[10px] font-mono text-white flex items-center gap-1">
                    {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                  </div>
                </div>

                <div
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded backdrop-blur-sm ${
                    isLight ? 'bg-black/40 text-stone-900' : 'bg-white/20 text-white'
                  }`}
                >
                  {swatch.hex}
                </div>
              </button>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-stone-200 truncate">
                    {swatch.name}
                  </span>
                  {swatch.tcxCode && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-stone-900 text-sky-300 border border-stone-800">
                      {swatch.tcxCode}
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-stone-400 leading-snug line-clamp-2">
                  {swatch.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
