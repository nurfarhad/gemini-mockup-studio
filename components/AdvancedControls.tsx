
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ChevronDown, 
  Zap, 
  Crown, 
  Palette, 
  Layers, 
  Camera, 
  Maximize2,
  RotateCcw,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { MockupSettings, MaterialType, LightingType, ModelTier, CameraAngle, DepthOfField, ResolutionType } from '../types';
import { enhancePrompt } from '../services/geminiService';

interface AdvancedControlsProps {
  settings: MockupSettings;
  onChange: (settings: MockupSettings) => void;
}

export const AdvancedControls: React.FC<AdvancedControlsProps> = ({ settings, onChange }) => {
  const [showPro, setShowPro] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const updateMaterial = (material: MaterialType) => onChange({ ...settings, material });
  const updateLighting = (lighting: LightingType) => onChange({ ...settings, lighting });
  const updateBlend = (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...settings, blendStrength: parseInt(e.target.value) });
  const randomizeSeed = () => onChange({ ...settings, seed: Math.floor(Math.random() * 1000000) });

  const handleMagicEnhance = async () => {
    if (!settings.prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePrompt(settings.prompt);
      onChange({ ...settings, prompt: enhanced });
    } catch (e) {
      console.error(e);
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Prompt Section */}
      <div className="space-y-2">
         <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-white/50 tracking-[0.2em] uppercase">Contextual Guidance</span>
            <button 
                onClick={handleMagicEnhance}
                disabled={isEnhancing || !settings.prompt.trim()}
                className="text-[10px] flex items-center gap-2 text-violet-400 hover:text-white transition-all disabled:opacity-50 font-black tracking-widest bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 rounded-xl hover:bg-violet-500/20 shadow-lg shadow-violet-500/5"
            >
                {isEnhancing ? (
                    <RefreshCw size={12} className="animate-spin" />
                ) : (
                    <Sparkles size={12} />
                )}
                auto-optimize
            </button>
         </div>
         <textarea
            className="w-full bg-[#121315] border border-white/10 rounded-[24px] p-5 text-sm text-white placeholder-white/20 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500/40 outline-none transition-all resize-none h-32 leading-relaxed shadow-inner"
            placeholder="describe lighting, mood, or specific scene details..."
            value={settings.prompt}
            onChange={(e) => onChange({ ...settings, prompt: e.target.value })}
        />
      </div>

      {/* Model Selection */}
      <div className="space-y-3">
        <span className="text-[10px] font-bold text-white/50 tracking-[0.2em] uppercase px-1">Inference Backend</span>
        <div className="flex bg-[#08090a] p-1.5 rounded-[20px] border border-white/10 relative shadow-inner">
          <motion.div 
             layoutId="modelTierBg"
             className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-violet-600 rounded-xl shadow-[0_4px_12px_rgba(124,58,237,0.4)] z-0 border border-white/20"
             animate={{ x: settings.modelTier === ModelTier.PRO ? '100%' : '0%' }}
             transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
          <button
            onClick={() => onChange({ ...settings, modelTier: ModelTier.FAST })}
            className={`relative flex-1 py-3 text-[10px] font-black tracking-[0.2em] text-center z-10 transition-colors flex items-center justify-center gap-2 ${settings.modelTier === ModelTier.FAST ? 'text-white' : 'text-white/40 hover:text-white'}`}
          >
            <Zap size={14} className={settings.modelTier === ModelTier.FAST ? "text-white" : "text-violet-400/60"} />
            turbo
          </button>
          <button
            onClick={() => onChange({ ...settings, modelTier: ModelTier.PRO })}
            className={`relative flex-1 py-3 text-[10px] font-black tracking-[0.2em] text-center z-10 transition-colors flex items-center justify-center gap-2 ${settings.modelTier === ModelTier.PRO ? 'text-white' : 'text-white/40 hover:text-white'}`}
          >
            <Crown size={14} className={settings.modelTier === ModelTier.PRO ? "text-white" : "text-amber-400/60"} />
            research
          </button>
        </div>
      </div>

      {/* Resolution */}
      <AnimatePresence>
        {settings.modelTier === ModelTier.PRO && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
             <span className="text-[10px] font-bold text-violet-300/60 tracking-[0.2em] px-1 uppercase">Scale Fidelity</span>
             <div className="flex gap-2">
               {(['1K', '2K', '4K'] as ResolutionType[]).map((res) => (
                  <button
                    key={res}
                    onClick={() => onChange({ ...settings, resolution: res })}
                    className={`flex-1 py-2 text-[10px] font-bold border rounded-xl transition-all ${
                       settings.resolution === res
                       ? 'bg-violet-500/20 border-violet-500/30 text-white'
                       : 'bg-white/5 border-transparent text-[#a0a0a5] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {res.toLowerCase()}
                  </button>
               ))}
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Basic Controls Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <label className="block text-[10px] font-bold text-white/50 tracking-[0.2em] pl-1 uppercase">Texture</label>
          <div className="relative group">
            <select 
               value={settings.material}
               onChange={(e) => updateMaterial(e.target.value as MaterialType)}
               className="w-full bg-[#08090a] border border-white/10 rounded-2xl p-4 text-xs text-white outline-none focus:border-violet-500/50 transition-all cursor-pointer appearance-none hover:bg-white/5 shadow-inner"
            >
               {Object.values(MaterialType).map(m => <option key={m} value={m} className="bg-[#0b0c0d]">{m.toLowerCase()}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-4 text-white/20 pointer-events-none group-hover:text-white transition-colors" />
          </div>
        </div>
        <div className="space-y-3">
          <label className="block text-[10px] font-bold text-white/50 tracking-[0.2em] pl-1 uppercase">Ambience</label>
          <div className="relative group">
            <select 
               value={settings.lighting}
               onChange={(e) => updateLighting(e.target.value as LightingType)}
               className="w-full bg-[#08090a] border border-white/10 rounded-2xl p-4 text-xs text-white outline-none focus:border-violet-500/50 transition-all cursor-pointer appearance-none hover:bg-white/5 shadow-inner"
            >
               {Object.values(LightingType).map(l => <option key={l} value={l} className="bg-[#0b0c0d]">{l.toLowerCase()}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-4 text-white/20 pointer-events-none group-hover:text-white transition-colors" />
          </div>
        </div>
      </div>

      {/* Lighting Advanced */}
      <AnimatePresence>
        {settings.lighting === LightingType.DIRECTIONAL && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 pt-1 overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-[#a0a0a5] tracking-widest">azimuth</label>
                  <span className="text-[10px] font-mono font-bold text-violet-400">{settings.lightAngle || 0}°</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="360" 
                  value={settings.lightAngle || 0} 
                  onChange={(e) => onChange({...settings, lightAngle: parseInt(e.target.value)})}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-violet-500 transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-[#a0a0a5] tracking-widest">softness</label>
                  <span className="text-[10px] font-mono font-bold text-violet-400">{settings.shadowSoftness || 50}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={settings.shadowSoftness || 50} 
                  onChange={(e) => onChange({...settings, shadowSoftness: parseInt(e.target.value)})}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-violet-500 transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brand Color & BG Removal */}
      <div className="flex gap-5">
         <div className="flex-1 space-y-3">
            <label className="block text-[10px] font-bold text-white/50 tracking-[0.2em] pl-1 uppercase">Primary Tint</label>
            <div className="flex items-center gap-3 bg-[#08090a] border border-white/10 rounded-2xl p-2.5 shadow-inner hover:border-white/20 transition-all">
               <div className="relative">
                 <input 
                    type="color" 
                    value={settings.brandColor || "#ffffff"}
                    onChange={(e) => onChange({...settings, brandColor: e.target.value})}
                    className="w-9 h-9 rounded-xl cursor-pointer border-none bg-transparent overflow-hidden transition-transform hover:scale-105 active:scale-95"
                 />
                 <div className="absolute inset-0 rounded-xl border border-white/20 pointer-events-none" />
               </div>
               <input 
                  type="text"
                  value={settings.brandColor || ""}
                  onChange={(e) => onChange({...settings, brandColor: e.target.value})}
                  placeholder="#hex"
                  className="w-full bg-transparent text-xs text-white outline-none font-mono tracking-[0.2em] placeholder-white/20"
               />
            </div>
         </div>
         <div className="flex-1 space-y-3">
             <label className="block text-[10px] font-bold text-white/50 tracking-[0.2em] pl-1 uppercase">Extraction</label>
             <button
                onClick={() => onChange({...settings, removeBackground: !settings.removeBackground})}
                className={`w-full py-3 h-[50px] rounded-2xl border text-[10px] font-black tracking-[0.2em] transition-all ${settings.removeBackground ? 'bg-violet-600 border-white/20 text-white shadow-[0_4px_12px_rgba(124,58,237,0.3)]' : 'bg-[#08090a] border-white/10 text-white/40 hover:text-white hover:bg-white/5 shadow-inner'}`}
             >
                {settings.removeBackground ? 'isolated' : 'standard'}
             </button>
         </div>
      </div>

      {/* Blend Slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] font-bold text-[#a0a0a5] tracking-[0.2em] uppercase">Opacity Blend</label>
          <span className="text-[10px] font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded-lg border border-white/20 shadow-inner">{settings.blendStrength}%</span>
        </div>
        <input 
          type="range" 
          min="10" 
          max="100" 
          value={settings.blendStrength || 85} 
          onChange={updateBlend}
          className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-violet-500 transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] shadow-inner"
        />
      </div>

      {/* Expandable Pro Controls */}
      <div className="pt-2">
        <button 
            onClick={() => setShowPro(!showPro)}
            className="w-full flex items-center justify-between text-[10px] font-bold text-[#a0a0a5] tracking-[0.2em] hover:text-white transition-colors py-4 border-t border-white/5"
        >
            <div className="flex items-center gap-2">
              <ChevronDown size={14} className={`transition-transform duration-300 ${showPro ? 'rotate-180' : ''}`} />
              <span className="uppercase tracking-widest">Advanced Directives</span>
            </div>
            {showPro && <AlertCircle size={12} className="text-violet-400 animate-pulse" />}
        </button>

        <AnimatePresence>
          {showPro && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-5 pt-2 pb-4 overflow-hidden"
              >
                  <div className="space-y-4">
                      <label className="block text-[10px] font-black text-white/50 tracking-[0.25em] pl-1">perspective angle</label>
                      <div className="flex flex-wrap gap-2">
                          {Object.values(CameraAngle).map(angle => (
                              <button
                                  key={angle}
                                  onClick={() => onChange({...settings, cameraAngle: angle})}
                                  className={`px-4 py-2 text-[10px] font-black tracking-widest rounded-xl border transition-all ${settings.cameraAngle === angle ? 'bg-violet-600 border-white/20 text-white shadow-lg shadow-violet-600/20' : 'bg-[#08090a] border-white/10 text-white/40 hover:border-white/20 hover:text-white'}`}
                              >
                                  {angle.toLowerCase()}
                              </button>
                          ))}
                      </div>
                  </div>

                  <div className="space-y-4">
                      <label className="block text-[10px] font-black text-white/50 tracking-[0.25em] pl-1">optical focus</label>
                      <div className="relative group">
                          <select
                              value={settings.depthOfField || DepthOfField.AUTO}
                              onChange={(e) => onChange({...settings, depthOfField: e.target.value as DepthOfField})}
                              className="w-full bg-[#08090a] border border-white/10 rounded-2xl p-4 text-xs text-white outline-none focus:border-violet-500/50 appearance-none shadow-inner"
                          >
                              {Object.values(DepthOfField).map(dof => <option key={dof} value={dof} className="bg-[#0b0c0d]">{dof.toLowerCase()}</option>)}
                          </select>
                          <ChevronDown size={14} className="absolute right-4 top-4.5 text-white/20 pointer-events-none group-hover:text-white transition-colors" />
                      </div>
                  </div>

                  <div className="space-y-4">
                      <label className="block text-[10px] font-black text-white/50 tracking-[0.25em] pl-1">exclusion mask</label>
                      <input
                          type="text"
                          value={settings.negativePrompt || ''}
                          onChange={(e) => onChange({...settings, negativePrompt: e.target.value})}
                          placeholder="e.g. artifacts, blur, logo duplicates..."
                          className="w-full bg-[#08090a] border border-white/10 rounded-2xl p-4 text-xs text-white outline-none focus:border-violet-500/50 placeholder-white/10 shadow-inner"
                      />
                  </div>

                  <div className="space-y-3">
                       <label className="block text-[10px] font-bold text-[#a8c7fa]/60 tracking-widest pl-1">system entropy (seed)</label>
                       <div className="flex items-center gap-2">
                        <input
                            type="number"
                            value={settings.seed || 0}
                            onChange={(e) => onChange({...settings, seed: parseInt(e.target.value)})}
                            className="flex-1 bg-[#17181a] border border-white/5 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-[#1a73e8]/30 shadow-inner"
                        />
                        <button 
                          onClick={randomizeSeed} 
                          className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-[#a8c7fa] transition-colors"
                          title="randomize entropy"
                        >
                            <RotateCcw size={16} />
                        </button>
                       </div>
                  </div>
              </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
