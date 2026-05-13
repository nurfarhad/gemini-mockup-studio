
import React from 'react';
import { motion } from 'motion/react';
import { Boxes, Smartphone, Coffee, ShoppingBag, Shirt, Newspaper } from 'lucide-react';
import { MockupPreset, AspectRatio, MaterialType, LightingType } from '../types';

interface PresetSelectorProps {
  onSelect: (preset: MockupPreset) => void;
}

const PRESETS: (MockupPreset & { icon: React.ReactNode })[] = [
  { id: 'tshirt', name: 'apparel', prompt: 'Streetwear fashion photography, cotton texture, detailed fabric weave.', aspectRatio: AspectRatio.PORTRAIT, material: MaterialType.FABRIC, lighting: LightingType.STUDIO, thumbnail: '👕', icon: <Shirt size={20} /> },
  { id: 'mug', name: 'ceramics', prompt: 'Minimalist cafe setting, ceramic glaze reflection, soft window light.', aspectRatio: AspectRatio.SQUARE, material: MaterialType.GLOSSY, lighting: LightingType.NATURAL, thumbnail: '☕', icon: <Coffee size={20} /> },
  { id: 'tote', name: 'ecobag', prompt: 'Canvas texture bag, high-denier weave, outdoor urban lifestyle.', aspectRatio: AspectRatio.PORTRAIT, material: MaterialType.FABRIC, lighting: LightingType.NATURAL, thumbnail: '👜', icon: <ShoppingBag size={20} /> },
  { id: 'box', name: 'package', prompt: 'Sustainable cardboard box, matte finish, professional product studio.', aspectRatio: AspectRatio.SQUARE, material: MaterialType.MATTE, lighting: LightingType.STUDIO, thumbnail: '📦', icon: <Boxes size={20} /> },
  { id: 'sign', name: 'poster', prompt: 'Underground subway poster, slightly weathered paper, neon contrast.', aspectRatio: AspectRatio.WIDESCREEN, material: MaterialType.MATTE, lighting: LightingType.NEON, thumbnail: '🏙️', icon: <Newspaper size={20} /> },
  { id: 'phone', name: 'device', prompt: 'Modern tech setup, poly-carbonate finish, dramatic rim lighting.', aspectRatio: AspectRatio.MOBILE, material: MaterialType.MATTE, lighting: LightingType.STUDIO, thumbnail: '📱', icon: <Smartphone size={20} /> }
];

export const PresetSelector: React.FC<PresetSelectorProps> = ({ onSelect }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
         <span className="text-[10px] font-bold text-[#a0a0a5] tracking-[0.2em] uppercase">Logic Blueprints</span>
         <span className="text-[9px] text-violet-300/30 font-bold tracking-widest uppercase">Rapid Init</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelect(preset)}
            className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/10 active:bg-white/20 transition-fast group relative overflow-hidden shadow-inner"
          >
            {/* Top Light Catch Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="text-violet-400 group-hover:text-white transition-fast">
                {preset.icon}
            </div>
            <span className="text-[9px] font-bold text-[#a0a0a5] tracking-widest group-hover:text-white transition-colors">{preset.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
