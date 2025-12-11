
import React, { useState } from 'react';
import { MockupSettings, MaterialType, LightingType, ModelTier, CameraAngle, DepthOfField, ResolutionType } from '../types';

interface AdvancedControlsProps {
  settings: MockupSettings;
  onChange: (settings: MockupSettings) => void;
}

export const AdvancedControls: React.FC<AdvancedControlsProps> = ({ settings, onChange }) => {
  const [showPro, setShowPro] = useState(false);

  const updateMaterial = (material: MaterialType) => onChange({ ...settings, material });
  const updateLighting = (lighting: LightingType) => onChange({ ...settings, lighting });
  const updateBlend = (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...settings, blendStrength: parseInt(e.target.value) });
  const randomizeSeed = () => onChange({ ...settings, seed: Math.floor(Math.random() * 1000000) });

  return (
    <div className="space-y-6">
      {/* Model Selection */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Generation Model</span>
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/10 relative">
          <div 
             className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-indigo-600 rounded-lg shadow-lg transition-all duration-300 ease-out ${settings.modelTier === ModelTier.PRO ? 'left-[50%]' : 'left-1'}`}
          />
          <button
            onClick={() => onChange({ ...settings, modelTier: ModelTier.FAST })}
            className="relative flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center z-10 transition-colors text-white"
          >
            ⚡ Flash
          </button>
          <button
            onClick={() => onChange({ ...settings, modelTier: ModelTier.PRO })}
            className="relative flex-1 py-2 text-xs font-bold uppercase tracking-wider text-center z-10 transition-colors text-white"
          >
            ✨ Pro
          </button>
        </div>
      </div>

      {/* Resolution (Pro Only) */}
      {settings.modelTier === ModelTier.PRO && (
        <div className="animate-fade-in space-y-2">
           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Output Size</span>
           <div className="flex gap-2">
             {(['1K', '2K', '4K'] as ResolutionType[]).map((res) => (
                <button
                  key={res}
                  onClick={() => onChange({ ...settings, resolution: res })}
                  className={`flex-1 py-1.5 text-xs font-bold border rounded-lg transition-all ${
                     settings.resolution === res
                     ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                     : 'bg-white/5 border-transparent text-slate-500 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {res}
                </button>
             ))}
           </div>
        </div>
      )}

      {/* Basic Controls Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Material</label>
          <select 
             value={settings.material}
             onChange={(e) => updateMaterial(e.target.value as MaterialType)}
             className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors cursor-pointer appearance-none hover:bg-white/10"
          >
             {Object.values(MaterialType).map(m => <option key={m} value={m} className="bg-slate-900">{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Lighting</label>
          <select 
             value={settings.lighting}
             onChange={(e) => updateLighting(e.target.value as LightingType)}
             className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors cursor-pointer appearance-none hover:bg-white/10"
          >
             {Object.values(LightingType).map(l => <option key={l} value={l} className="bg-slate-900">{l}</option>)}
          </select>
        </div>
      </div>

      {/* Brand Color & BG Removal */}
      <div className="flex items-center gap-4">
         <div className="flex-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Brand Color (Hex)</label>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg p-1.5">
               <input 
                  type="color" 
                  value={settings.brandColor || "#ffffff"}
                  onChange={(e) => onChange({...settings, brandColor: e.target.value})}
                  className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
               />
               <input 
                  type="text"
                  value={settings.brandColor || ""}
                  onChange={(e) => onChange({...settings, brandColor: e.target.value})}
                  placeholder="#FFFFFF"
                  className="w-full bg-transparent text-xs text-slate-300 outline-none font-mono uppercase"
               />
            </div>
         </div>
         <div className="flex-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Remove BG</label>
             <button
                onClick={() => onChange({...settings, removeBackground: !settings.removeBackground})}
                className={`w-full py-2.5 rounded-lg border text-xs font-medium transition-all ${settings.removeBackground ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'}`}
             >
                {settings.removeBackground ? 'Background Removed' : 'Keep Background'}
             </button>
         </div>
      </div>

      {/* Blend Slider */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-[10px] font-bold text-slate-400 uppercase">Blend Opacity</label>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">{settings.blendStrength}%</span>
        </div>
        <input 
          type="range" 
          min="10" 
          max="100" 
          value={settings.blendStrength || 85} 
          onChange={updateBlend}
          className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
        />
      </div>

      {/* Expandable Pro Controls */}
      <div className="pt-2">
        <button 
            onClick={() => setShowPro(!showPro)}
            className="w-full flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-white transition-colors py-2 border-t border-white/10"
        >
            <span>Advanced Controls</span>
            <svg 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={2} 
            stroke="currentColor" 
            className={`w-3 h-3 transition-transform ${showPro ? 'rotate-180' : ''}`}
            >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
        </button>

        {showPro && (
            <div className="space-y-4 pt-4 animate-fade-in bg-black/20 p-3 rounded-xl border border-white/5">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Camera Angle</label>
                    <div className="flex flex-wrap gap-1">
                        {Object.values(CameraAngle).map(angle => (
                            <button
                                key={angle}
                                onClick={() => onChange({...settings, cameraAngle: angle})}
                                className={`px-2 py-1 text-[10px] rounded border ${settings.cameraAngle === angle ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-transparent border-white/10 text-slate-500 hover:border-white/30'}`}
                            >
                                {angle}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Depth of Field</label>
                    <select
                        value={settings.depthOfField || DepthOfField.AUTO}
                        onChange={(e) => onChange({...settings, depthOfField: e.target.value as DepthOfField})}
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-indigo-500"
                    >
                        {Object.values(DepthOfField).map(dof => <option key={dof} value={dof} className="bg-slate-900">{dof}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Negative Prompt</label>
                    <input
                        type="text"
                        value={settings.negativePrompt || ''}
                        onChange={(e) => onChange({...settings, negativePrompt: e.target.value})}
                        placeholder="blurry, distorted, watermark..."
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-indigo-500 placeholder-slate-700"
                    />
                </div>

                <div className="flex items-center gap-3">
                     <label className="text-[10px] font-bold text-slate-400 uppercase">Seed</label>
                     <input
                        type="number"
                        value={settings.seed || 0}
                        onChange={(e) => onChange({...settings, seed: parseInt(e.target.value)})}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg p-1.5 text-xs text-mono text-slate-300 outline-none focus:border-indigo-500"
                     />
                     <button onClick={randomizeSeed} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-slate-400">
                             <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                     </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
