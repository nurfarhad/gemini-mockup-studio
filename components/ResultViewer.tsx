
import React, { useState } from 'react';
import { Button } from './Button';

interface ResultViewerProps {
  imageUrl: string | null;
  originalUrl?: string | null; // For comparison
  isGenerating: boolean;
  onRefine?: (instruction: string) => void;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ imageUrl, originalUrl, isGenerating, onRefine }) => {
  const [refineText, setRefineText] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);

  const handleRefineSubmit = async () => {
     if (onRefine && refineText.trim()) {
         setIsRefining(true);
         await onRefine(refineText);
         setIsRefining(false);
         setRefineText("");
     }
  };

  if (isGenerating || isRefining) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="relative">
           <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping"></div>
           <div className="relative w-24 h-24 rounded-full border border-indigo-500/30 flex items-center justify-center bg-[#05070a]/80 backdrop-blur-md shadow-[0_0_40px_rgba(99,102,241,0.3)]">
              <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
           </div>
        </div>
        <h3 className="mt-8 text-xl font-light text-white tracking-wide">{isRefining ? 'Refining Magic' : 'Rendering'}</h3>
        <p className="text-sm text-indigo-300/60 mt-2 animate-pulse">{isRefining ? 'Applying your specific edits...' : 'Calculating lighting and perspective...'}</p>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
        <div className="w-24 h-24 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center mb-6 rotate-12 transition-transform hover:rotate-0 duration-500">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={0.5} stroke="currentColor" className="w-12 h-12 text-slate-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-white mb-2 tracking-tight">Ready to Create</h3>
        <p className="text-slate-500 max-w-sm leading-relaxed">
          Upload your assets on the left panel. Use the canvas editor to position your design for better results.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
       <div className="flex-1 relative group overflow-hidden flex items-center justify-center bg-[#05070a]">
          
          {/* Main Image or Comparison */}
          {showCompare && originalUrl ? (
             <div className="relative w-full h-full max-w-full select-none cursor-ew-resize">
                 {/* Background: New Image */}
                 <img src={imageUrl} className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
                 
                 {/* Foreground: Old Image (Clipped) */}
                 <div 
                   className="absolute inset-0 overflow-hidden" 
                   style={{ width: `${sliderPos}%` }}
                 >
                    <img src={originalUrl} className="absolute inset-0 w-full h-full object-contain max-w-none" style={{ width: '100vw', height: '100%' }} /> 
                    {/* Note: In a real app, object-contain makes precise overlay hard without exact dimensions. Assuming same aspect ratio here. */}
                 </div>
                 
                 {/* Slider Handle */}
                 <div className="absolute top-0 bottom-0 w-0.5 bg-white cursor-ew-resize z-10 flex items-center justify-center" style={{ left: `${sliderPos}%` }}>
                    <div className="w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-black">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" /></svg>
                    </div>
                 </div>
                 
                 {/* Input for Slider */}
                 <input
                    type="range"
                    min="0" max="100"
                    value={sliderPos}
                    onChange={(e) => setSliderPos(parseInt(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-ew-resize z-20"
                 />
                 
                 <div className="absolute top-4 left-4 bg-black/50 px-2 py-1 rounded text-xs text-white">Before</div>
                 <div className="absolute top-4 right-4 bg-black/50 px-2 py-1 rounded text-xs text-white">After</div>
             </div>
          ) : (
             <img 
                src={imageUrl} 
                alt="Generated Mockup" 
                className="max-w-full max-h-full object-contain shadow-2xl"
             />
          )}

          {/* Cinematic Actions Overlay */}
          <div className="absolute top-4 right-4 flex gap-2">
             <a 
              href={imageUrl} 
              download="gemini-mockup.png"
              className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md border border-white/10 transition-colors"
              title="Download"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75l-3-3m0 0l-3 3m3-3v7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </a>
            {originalUrl && (
                 <button 
                 onClick={() => setShowCompare(!showCompare)}
                 className={`p-2 rounded-full backdrop-blur-md border transition-colors ${showCompare ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-black/40 text-white hover:bg-black/60 border-white/10'}`}
                 title="Compare with Original"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                   </svg>
                </button>
            )}
          </div>
       </div>

       {/* Magic Refine Bar */}
       <div className="h-16 border-t border-white/5 bg-[#101216] flex items-center px-4 gap-3">
          <div className="flex-1 relative">
             <input 
               type="text" 
               value={refineText}
               onChange={(e) => setRefineText(e.target.value)}
               placeholder="✨ Magic Refine: 'Fix the text', 'Make it brighter'..."
               className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
             />
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="absolute left-3 top-2.5 w-4 h-4 text-indigo-400">
               <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
             </svg>
          </div>
          <Button 
            size="sm" 
            variant="secondary"
            disabled={!refineText.trim()}
            onClick={handleRefineSubmit}
          >
            Refine
          </Button>
       </div>
    </div>
  );
};
