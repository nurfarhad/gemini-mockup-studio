
import React from 'react';
import { MockupPreset, AspectRatio, MaterialType, LightingType } from '../types';

interface PresetSelectorProps {
  onSelect: (preset: MockupPreset) => void;
}

const PRESETS: MockupPreset[] = [
  { id: 'tshirt', name: 'T-Shirt', prompt: 'Apply this design onto a cotton t-shirt.', aspectRatio: AspectRatio.PORTRAIT, material: MaterialType.FABRIC, lighting: LightingType.STUDIO, thumbnail: '👕' },
  { id: 'mug', name: 'Mug', prompt: 'Apply to a ceramic mug.', aspectRatio: AspectRatio.SQUARE, material: MaterialType.GLOSSY, lighting: LightingType.NATURAL, thumbnail: '☕' },
  { id: 'tote', name: 'Tote', prompt: 'Canvas tote bag print.', aspectRatio: AspectRatio.PORTRAIT, material: MaterialType.FABRIC, lighting: LightingType.NATURAL, thumbnail: '👜' },
  { id: 'box', name: 'Box', prompt: 'Product packaging box.', aspectRatio: AspectRatio.SQUARE, material: MaterialType.MATTE, lighting: LightingType.STUDIO, thumbnail: '📦' },
  { id: 'sign', name: 'Sign', prompt: 'Neon street sign.', aspectRatio: AspectRatio.WIDESCREEN, material: MaterialType.MATTE, lighting: LightingType.NEON, thumbnail: '🏙️' },
  { id: 'phone', name: 'Case', prompt: 'Phone case back.', aspectRatio: AspectRatio.MOBILE, material: MaterialType.MATTE, lighting: LightingType.STUDIO, thumbnail: '📱' }
];

export const PresetSelector: React.FC<PresetSelectorProps> = ({ onSelect }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
         <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Presets</span>
         <span className="text-[10px] text-slate-600">Quick Start</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelect(preset)}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] hover:border-indigo-500/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.15)] transition-all group active:scale-95"
          >
            <span className="text-xl group-hover:scale-110 transition-transform filter drop-shadow-lg">{preset.thumbnail}</span>
            <span className="text-[10px] font-medium text-slate-400 group-hover:text-white">{preset.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
