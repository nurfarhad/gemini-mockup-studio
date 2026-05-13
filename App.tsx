
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Settings2, 
  History as HistoryIcon, 
  MessageSquare, 
  Zap, 
  Crown,
  Layers,
  ChevronRight,
  Monitor,
  LayoutDashboard,
  Box,
  Palette,
  X
} from 'lucide-react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { ResultViewer } from './components/ResultViewer';
import { HistoryList } from './components/HistoryList';
import { ChatBot } from './components/ChatBot';
import { PresetSelector } from './components/PresetSelector';
import { AdvancedControls } from './components/AdvancedControls';
import { CanvasEditor } from './components/CanvasEditor';
import { generateMockup, refineMockup } from './services/geminiService';
import { AspectRatio, MockupSettings, FileWithPreview, MockupHistoryItem, MockupPreset, MaterialType, LightingType, ModelTier, CameraAngle, DepthOfField, SpatialTransform } from './types';

const App: React.FC = () => {
  const [designImage, setDesignImage] = useState<FileWithPreview | null>(null);
  const [referenceImages, setReferenceImages] = useState<FileWithPreview[]>([]);
  
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<MockupHistoryItem[]>([]);
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  
  const [settings, setSettings] = useState<MockupSettings>({
    aspectRatio: AspectRatio.SQUARE,
    prompt: "",
    material: MaterialType.STANDARD,
    lighting: LightingType.NATURAL,
    blendStrength: 85,
    modelTier: ModelTier.FAST,
    resolution: "1K",
    seed: undefined,
    negativePrompt: "",
    cameraAngle: CameraAngle.AUTO,
    depthOfField: DepthOfField.AUTO,
    brandColor: "",
    removeBackground: false
  });

  const handleApplyPreset = (preset: MockupPreset) => {
    setSettings(prev => ({
      ...prev,
      prompt: preset.prompt,
      aspectRatio: preset.aspectRatio,
      material: preset.material || prev.material,
      lighting: preset.lighting || prev.lighting
    }));
  };

  const handleUpdatePromptFromChat = (newPrompt: string) => {
    setSettings(prev => ({ ...prev, prompt: newPrompt }));
  };

  const handleGenerate = async () => {
    if (!designImage) {
      setError("Design image (identity layer) is required.");
      return;
    }
    if (referenceImages.length === 0) {
      setError("Please provide at least one reference context image.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const results = await generateMockup(designImage, referenceImages, settings);
      setGeneratedImages(results);

      const newHistoryItems = results.map(url => ({
        id: Date.now().toString() + Math.random().toString(),
        imageUrl: url,
        timestamp: Date.now(),
        originalUrl: referenceImages[0].previewUrl // Store original for comparison
      }));
      
      setHistory(prev => [...newHistoryItems, ...prev]);

    } catch (err: any) {
      console.error(err);
      setError("Generation failed: " + (err.message || "unknown error"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!generatedImages[0]) return;
    
    try {
        const refined = await refineMockup(generatedImages[0], instruction, settings);
        const original = generatedImages[0];
        setGeneratedImages([refined]);
        
        // Add to history
        setHistory(prev => [{
            id: Date.now().toString(),
            imageUrl: refined,
            timestamp: Date.now(),
            originalUrl: original
        }, ...prev]);

    } catch (err: any) {
        console.error(err);
        setError("Refinement failed: " + err.message);
    }
  };

  const handleExportAlpha = async (imageUrl: string) => {
    setIsGenerating(true);
    try {
        const refined = await refineMockup(imageUrl, "remove background and extract the product with its shadow on a transparent background.", settings);
        setGeneratedImages([refined]);
        setHistory(prev => [{
            id: Date.now().toString(),
            imageUrl: refined,
            timestamp: Date.now(),
            originalUrl: imageUrl
        }, ...prev]);
    } catch (err: any) {
        setError("Alpha extraction failed: " + err.message);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSelectHistory = (item: MockupHistoryItem) => {
    setGeneratedImages([item.imageUrl]);
    setError(null);
  };

  const handleCanvasSave = (compositeBase64: string, transform: SpatialTransform) => {
      setSettings(prev => ({
          ...prev,
          compositeImage: compositeBase64,
          transform: transform
      }));
      setIsCanvasOpen(false);
  };

  const isFormValid = !!designImage && referenceImages.length > 0;

  return (
    <div className="h-screen bg-[#0b0c0d] text-white flex flex-col font-sans selection:bg-violet-500/30 overflow-hidden">
      
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-600/5 blur-[120px] rounded-full"></div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* LEFT SIDEBAR: CONFIG */}
        <aside className="hidden lg:flex w-[520px] h-full flex-shrink-0 border-r border-white/10 bg-[#08090a] flex flex-col z-20">
          <div className="flex-1 overflow-y-auto no-scrollbar px-8 py-10 space-y-10">
             
             {/* Branding moved to Sidebar */}
             <div className="flex items-center gap-5 px-2 mb-4">
                <div 
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-800 flex items-center justify-center text-white font-bold text-3xl shadow-[0_8px_24px_rgba(124,58,237,0.4)] border border-white/20"
                >
                  g
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold text-white tracking-tight font-display">
                      studio gemini
                    </h1>
                    <div className="px-1.5 py-0.5 rounded-md bg-violet-500 text-[8px] font-black text-white tracking-widest shadow-lg shadow-violet-500/20 uppercase">alpha</div>
                  </div>
                  <span className="text-[10px] font-medium tracking-[0.2em] text-white/40 block uppercase">Product Visualization Engine</span>
                </div>
             </div>

             <div className="bg-[#121315] p-8 rounded-[32px] border border-white/10 shadow-2xl space-y-8 relative overflow-hidden group/sidebar hover-glow transition-all duration-300">
                {/* Subtle top light catch */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent pointer-events-none" />
                
                <div className="flex items-center justify-between relative z-10">
                  <h2 className="text-[10px] font-bold text-white/70 flex items-center gap-3 tracking-[0.2em] uppercase">
                     <div className="w-1 h-3 bg-violet-500 rounded-full shadow-[0_0_12px_rgba(139,92,246,0.6)]"></div>
                     Input Pipeline
                  </h2>
                  <Layers size={14} className="text-white/40" />
                </div>
                
                <ImageUploader 
                  label="Identity Layer"
description="Upload assets or generate with AI."
                  fileData={designImage}
                  onFileSelect={(data) => setDesignImage(data as FileWithPreview)}
                  onClear={() => setDesignImage(null)}
                  allowGeneration={true}
                  isDesignLayer={true}
                />
                <ImageUploader 
                  label="Physical Context"
description="Reference photo for lighting/perspective."
                  filesData={referenceImages}
                  onFileSelect={(data) => {
                       setReferenceImages(Array.isArray(data) ? data : [data]);
                       if (settings.compositeImage) {
                           setSettings(prev => ({...prev, compositeImage: undefined}));
                       }
                  }}
                  onClear={() => setReferenceImages([])}
                  allowMultiple={true}
                  allowGeneration={true}
                  onOpenCanvas={designImage && referenceImages.length > 0 ? () => setIsCanvasOpen(true) : undefined}
                />
                
                <AnimatePresence>
                  {settings.compositeImage && (
                      <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-2xl flex items-center gap-3 text-[10px] font-bold text-emerald-400 tracking-widest shadow-inner"
                      >
                          <Zap size={14} />
                          spatial anchors synchronized
                      </motion.div>
                  )}
                </AnimatePresence>
             </div>

             <div className="bg-[#121315] p-8 rounded-[32px] border border-white/10 shadow-2xl space-y-8 relative overflow-hidden group/controls transition-all duration-300 hover-glow">
                {/* Subtle top light catch */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent pointer-events-none" />
                
                <div className="flex items-center justify-between relative z-10">
                  <h2 className="text-[10px] font-bold text-white/70 flex items-center gap-3 tracking-[0.2em] uppercase">
                     <div className="w-1 h-3 bg-violet-500 rounded-full shadow-[0_0_12px_rgba(139,92,246,0.6)]"></div>
                     Hyper-Parameters
                  </h2>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 shadow-inner">
                       <div className={`w-1 h-1 rounded-full ${settings.modelTier === ModelTier.PRO ? 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.6)]' : 'bg-emerald-400 animate-pulse'}`}></div>
                       <span className="text-[8px] font-bold text-white/50 tracking-widest leading-none uppercase">
                         {settings.modelTier === ModelTier.PRO ? 'Research V3' : 'Turbo Active'}
                       </span>
                    </div>
                    <Settings2 size={14} className="text-white/40" />
                  </div>
                </div>

                <div className="relative z-10 space-y-8">
                  <PresetSelector onSelect={handleApplyPreset} />
                  <div className="h-px bg-white/5 mx-2" />
                  <AdvancedControls settings={settings} onChange={setSettings} />
                </div>
             </div>

             <div className="pb-10">
                {/* Footer copy moved here or stay in root footer */}
             </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: Scrollable */}
        <section className="flex-1 h-full overflow-y-auto no-scrollbar selection:bg-violet-500/30">
          
          {/* Main Workspace Column */}
          <div className="flex flex-col min-h-full">
            
            {/* HERO CANVAS AREA: Full height layout */}
            <div className="flex-none min-h-screen flex flex-col gap-8 p-8">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 px-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-3xl font-bold text-white tracking-tight font-display">Render Queue</h2>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-violet-500/10 text-[9px] font-bold text-violet-400 tracking-widest border border-violet-500/20 uppercase">Synchronized</div>
                  </div>
                  <p className="text-[10px] font-medium text-white/30 tracking-[0.2em] uppercase">Engine State: Operational</p>
               </div>
               
               <div className="flex items-center gap-4">
                 <div className="flex items-center gap-3 bg-white/5 p-1 rounded-2xl border border-white/5 shadow-inner">
                    {Object.values(AspectRatio).map(r => (
                      <button 
                        key={r}
                        onClick={() => setSettings({...settings, aspectRatio: r})}
                        className={`px-4 py-2 text-[10px] font-bold tracking-widest rounded-xl transition-fast ${settings.aspectRatio === r ? 'bg-white/10 text-white shadow-inner border border-white/10' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                      >
                        {r.split(':')[0]}
                      </button>
                    ))}
                 </div>

                   <Button 
                      onClick={handleGenerate} 
                      variant="glow"
                      size="lg"
                      disabled={!isFormValid}
                      isLoading={isGenerating}
                      className="min-w-[220px] rounded-2xl h-14"
                   >
                      {isGenerating ? 'synthesizing...' : referenceImages.length > 1 ? `batch render (${referenceImages.length})` : 'ignite engine'}
                   </Button>
                 </div>
              </div>

              {/* Viewport Container */}
              <div className="flex-1 bg-[#0b0c0d] rounded-[48px] border border-white/5 shadow-[0_0_100px_rgba(0,0,0,0.6)] relative overflow-hidden flex flex-col group/viewport">
                 <div className="flex-1 relative z-10 flex flex-col">
                     <AnimatePresence>
                       {error && (
                        <motion.div 
                          initial={{ opacity: 0, y: -20, x: '-50%' }}
                          animate={{ opacity: 1, y: 0, x: '-50%' }}
                          exit={{ opacity: 0, scale: 0.95, x: '-50%' }}
                          className="absolute top-10 left-1/2 bg-red-500 text-white px-6 py-4 rounded-2xl flex items-center gap-4 backdrop-blur-2xl z-[70] shadow-3xl border border-white/20"
                        >
                          <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></div>
                          <span className="text-[11px] font-bold tracking-widest">{error}</span>
                          <div className="w-px h-4 bg-white/20 mx-2" />
                          <button onClick={() => setError(null)} className="hover:bg-white/10 p-1 rounded-full transition-colors"><X size={16} /></button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <ResultViewer 
                      imageUrl={generatedImages[0] || null} 
                      originalUrl={history.length > 0 && generatedImages[0] === history[0].imageUrl ? history[0].originalUrl : null}
                      isGenerating={isGenerating} 
                      onRefine={(instruction, mask) => {
                        if (mask) {
                          setSettings(prev => ({ ...prev, maskImage: mask }));
                        }
                        handleRefine(instruction);
                      }}
                      onExportAlpha={handleExportAlpha}
                    />
                 </div>
              </div>
            </div>

            {/* MEMORY BANK: Appears below the fold */}
            <div className="flex-none p-8 pt-0">
              <motion.div 
                layout
                className="bg-[#121315] p-8 rounded-[48px] border border-white/10 shadow-2xl hover-glow transition-all duration-300"
              >
                  <HistoryList 
                    items={history}
                    currentImage={generatedImages[0] || null}
                    onSelect={handleSelectHistory}
                  />
              </motion.div>
            </div>

            <footer className="mt-auto border-t border-white/5 py-8 px-8">
               <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="text-[9px] font-bold text-[#A0A0A5]/40 tracking-[0.3em]">
                     gemini mockup lab &copy; {new Date().getFullYear()} / precision synthesis
                  </div>
                  <div className="flex items-center gap-8">
                     <button className="text-[9px] font-bold text-[#a8c7fa]/20 tracking-widest hover:text-white transition-colors">node status: secure</button>
                     <button className="text-[9px] font-bold text-[#a8c7fa]/20 tracking-widest hover:text-white transition-colors">api docs</button>
                  </div>
               </div>
            </footer>
          </div>
        </section>
      </div>
      
      <ChatBot 
        generatedImage={generatedImages[0] || null}
        onUpdateSettings={handleUpdatePromptFromChat}
      />

      {/* Canvas Modal */}
      <AnimatePresence>
        {isCanvasOpen && designImage && referenceImages[0] && (
            <CanvasEditor 
                designImage={designImage} 
                referenceImage={referenceImages[0]} 
                onSave={handleCanvasSave}
                onCancel={() => setIsCanvasOpen(false)}
            />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
