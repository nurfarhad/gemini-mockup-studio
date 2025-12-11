
import React, { useState } from 'react';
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
    if (!designImage || referenceImages.length === 0) return;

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
      setError("Generation failed. " + (err.message || "Please try again."));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!generatedImages[0]) return;
    
    // Optimistic UI handled in component, but we can wrap error handling here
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
    <div className="min-h-screen bg-[#05070a] text-slate-200 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[128px]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[128px]"></div>
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-[#05070a]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-900/50 ring-1 ring-white/10">M</div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
                Gemini Mockup
              </h1>
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold block -mt-1">Studio Edition</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                <div className={`w-1.5 h-1.5 rounded-full ${settings.modelTier === ModelTier.PRO ? 'bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.8)]' : 'bg-green-400'}`}></div>
                <span className="text-xs font-medium text-slate-400">
                  {settings.modelTier === ModelTier.PRO ? 'Nano Banana Pro' : 'Flash Active'}
                </span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-6 py-8 relative z-10 grid grid-cols-12 gap-8">
        
        {/* LEFT PANEL */}
        <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col gap-5">
           
           <div className="bg-[#101216]/60 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-2xl space-y-5">
              <h2 className="text-sm font-bold text-white uppercase tracking-widest opacity-80 flex items-center gap-2">
                 <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
                 Assets
              </h2>
              <ImageUploader 
                label="Design File"
                description="Upload logo, pattern, or generate one."
                fileData={designImage}
                onFileSelect={(data) => setDesignImage(data as FileWithPreview)}
                onClear={() => setDesignImage(null)}
                allowGeneration={true}
                isDesignLayer={true}
              />
              <ImageUploader 
                label="Target Surface"
                description="Upload product photo or generate."
                filesData={referenceImages}
                onFileSelect={(data) => {
                     setReferenceImages(Array.isArray(data) ? data : [data]);
                     // Reset composite if reference changes
                     if (settings.compositeImage) {
                         setSettings(prev => ({...prev, compositeImage: undefined}));
                     }
                }}
                onClear={() => setReferenceImages([])}
                allowMultiple={true}
                allowGeneration={true}
                onOpenCanvas={designImage && referenceImages.length > 0 ? () => setIsCanvasOpen(true) : undefined}
              />
              {settings.compositeImage && (
                  <div className="bg-green-500/10 border border-green-500/20 p-2 rounded-lg flex items-center gap-2 text-xs text-green-300">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      Spatial Position Set
                  </div>
              )}
           </div>

           <div className="bg-[#101216]/60 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-2xl space-y-6">
              <h2 className="text-sm font-bold text-white uppercase tracking-widest opacity-80 flex items-center gap-2">
                 <span className="w-1 h-4 bg-violet-500 rounded-full"></span>
                 Studio Controls
              </h2>

              <PresetSelector onSelect={handleApplyPreset} />
              <hr className="border-white/5" />
              <AdvancedControls settings={settings} onChange={setSettings} />
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Refinement Instructions</label>
                <textarea
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-slate-300 placeholder-slate-700 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500/50 outline-none transition-all resize-none h-20"
                  placeholder="e.g. adjust lighting to be warmer..."
                  value={settings.prompt}
                  onChange={(e) => setSettings({ ...settings, prompt: e.target.value })}
                />
              </div>
           </div>
        </div>

        {/* MIDDLE/RIGHT PANEL */}
        <div className="col-span-12 lg:col-span-8 xl:col-span-9 flex flex-col gap-6">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-2">
                  <span className="text-xl font-light text-slate-400">Project /</span>
                  <span className="text-xl font-medium text-white">Untitled Mockup</span>
               </div>
               
               <div className="flex items-center gap-3">
                 <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-xs text-slate-400">
                    <span>Ratio:</span>
                    <select 
                      value={settings.aspectRatio}
                      onChange={(e) => setSettings({...settings, aspectRatio: e.target.value as AspectRatio})}
                      className="bg-transparent text-white outline-none cursor-pointer hover:text-indigo-400 transition-colors"
                    >
                      {Object.values(AspectRatio).map(r => <option key={r} value={r} className="bg-slate-900">{r}</option>)}
                    </select>
                 </div>

                 <Button 
                    onClick={handleGenerate} 
                    variant="glow"
                    size="lg"
                    disabled={!isFormValid}
                    isLoading={isGenerating}
                    className="min-w-[200px]"
                 >
                    {isGenerating ? 'Rendering...' : referenceImages.length > 1 ? `Batch Render (${referenceImages.length})` : 'Generate'}
                 </Button>
               </div>
            </div>

            <div className="flex-1 bg-[#0a0c10] rounded-3xl border border-white/10 p-1 shadow-2xl relative overflow-hidden flex flex-col min-h-[600px]">
               <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
               <div className="flex-1 rounded-[20px] overflow-hidden relative z-10 bg-[#05070a]/50 backdrop-blur-sm">
                   {error && (
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-red-500/10 border border-red-500/20 text-red-200 px-4 py-3 rounded-xl flex items-center gap-3 backdrop-blur-md z-50 shadow-xl">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                      <span className="text-sm font-medium">{error}</span>
                      <button onClick={() => setError(null)} className="hover:text-white"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                    </div>
                  )}
                  
                  <ResultViewer 
                    imageUrl={generatedImages[0] || null} 
                    originalUrl={history.length > 0 && generatedImages[0] === history[0].imageUrl ? history[0].originalUrl : null}
                    isGenerating={isGenerating} 
                    onRefine={handleRefine}
                  />
               </div>
            </div>

            <div className="bg-[#101216]/40 backdrop-blur-md p-4 rounded-2xl border border-white/5">
                <HistoryList 
                  items={history}
                  currentImage={generatedImages[0] || null}
                  onSelect={handleSelectHistory}
                />
            </div>
        </div>
      </main>
      
      <footer className="border-t border-white/5 py-6">
         <div className="max-w-7xl mx-auto px-6 text-center text-slate-600 text-xs tracking-wider">
            GEMINI MOCKUP STUDIO &copy; {new Date().getFullYear()}
         </div>
      </footer>
      
      <ChatBot 
        generatedImage={generatedImages[0] || null}
        onUpdateSettings={handleUpdatePromptFromChat}
      />

      {/* Canvas Modal */}
      {isCanvasOpen && designImage && referenceImages[0] && (
          <CanvasEditor 
              designImage={designImage} 
              referenceImage={referenceImages[0]} 
              onSave={handleCanvasSave}
              onCancel={() => setIsCanvasOpen(false)}
          />
      )}
    </div>
  );
};

export default App;
