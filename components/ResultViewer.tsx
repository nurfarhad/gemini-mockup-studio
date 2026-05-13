
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Maximize2, 
  Download, 
  ArrowLeftRight, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Wand2, 
  Sparkles,
  Image as ImageIcon,
  Loader2,
  X,
  Brush,
  Scissors,
  Check,
  Undo2
} from 'lucide-react';
import { Button } from './Button';

interface ResultViewerProps {
  imageUrl: string | null;
  originalUrl?: string | null; // For comparison
  isGenerating: boolean;
  onRefine?: (instruction: string, maskImage?: string) => void;
  onExportAlpha?: (imageUrl: string) => void;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ imageUrl, originalUrl, isGenerating, onRefine, onExportAlpha }) => {
  const [refineText, setRefineText] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  
  // Pan/Zoom State
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Masking State
  const [isMasking, setIsMasking] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasMask, setHasMask] = useState(false);

  useEffect(() => {
     // Reset zoom on new image
     if (imageUrl) {
         setScale(1);
         setPosition({ x: 0, y: 0 });
         setHasMask(false);
         if (canvasRef.current && isMasking) {
            const ctx = canvasRef.current.getContext('2d');
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
         }
     }
  }, [imageUrl]);

  const handleRefineSubmit = async () => {
     if (onRefine && refineText.trim()) {
         setIsRefining(true);
         let maskBase64 = undefined;
         if (isMasking && canvasRef.current && hasMask) {
            maskBase64 = canvasRef.current.toDataURL('image/png').split(',')[1];
         }
         await onRefine(refineText, maskBase64);
         setIsRefining(false);
         setRefineText("");
         setIsMasking(false);
         setHasMask(false);
     }
  };

  const startDrawing = (e: React.MouseEvent) => {
    if (!isMasking || !canvasRef.current) return;
    setIsDrawing(true);
    draw(e);
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);

    ctx.lineWidth = 40;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.6)';
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasMask(true);
  };

  const stopDrawing = () => {
    if (!isMasking || !canvasRef.current) return;
    setIsDrawing(false);
    canvasRef.current.getContext('2d')?.beginPath();
  };

  const clearMask = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasMask(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
     if (showCompare) return;
     const zoomIntensity = 0.1;
     const newScale = Math.min(Math.max(0.5, scale + (e.deltaY < 0 ? zoomIntensity : -zoomIntensity)), 5);
     setScale(newScale);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
      if (showCompare) return;
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging) return;
      setPosition({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y
      });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="w-full flex-1 flex flex-col bg-[#0b0c0d] overflow-hidden">
        <div className="flex-1 relative group flex items-center justify-center p-8" ref={containerRef}>
          
          {/* Main Image Layer */}
          {imageUrl && (
            <motion.div 
              className={`w-full h-full flex items-center justify-center overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${(isGenerating || isRefining) ? 'blur-md grayscale opacity-40 scale-[0.98]' : ''}`}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
                {showCompare && originalUrl ? (
                   <div className="relative w-full h-full select-none cursor-ew-resize">
                       <img src={imageUrl} className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
                       <div 
                         className="absolute inset-0 overflow-hidden" 
                         style={{ width: `${sliderPos}%` }}
                       >
                          <img src={originalUrl} className="absolute inset-0 w-full h-full object-contain max-w-none" style={{ width: '100%', height: '100%' }} /> 
                       </div>
                       
                       <div className="absolute top-0 bottom-0 w-px bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)] cursor-ew-resize z-10 flex items-center justify-center" style={{ left: `${sliderPos}%` }}>
                          <div className="w-10 h-10 rounded-full bg-white shadow-2xl flex items-center justify-center text-black">
                              <ArrowLeftRight size={18} />
                          </div>
                       </div>
                       
                       <input
                          type="range"
                          min="0" max="100"
                          value={sliderPos}
                          onChange={(e) => setSliderPos(parseInt(e.target.value))}
                          className="absolute inset-0 opacity-0 cursor-ew-resize z-20"
                       />
                   </div>
                ) : (
                  <motion.img 
                    layoutId="renderedImage"
                    src={imageUrl} 
                    alt="Generated Mockup" 
                    className={`max-w-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                    style={{ 
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        maxHeight: '95%',
                        maxWidth: '95%'
                    }}
                    draggable={false}
                  />
                )}
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {(isGenerating || isRefining) ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center"
              >
                {/* Scan line effect */}
                <div className="absolute inset-8 overflow-hidden pointer-events-none rounded-[32px]">
                   <div className="w-full h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent shadow-[0_0_20px_#7c3aed] mix-blend-screen opacity-50 scan-line" />
                </div>

                <div className="relative">
                   <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 rounded-full bg-violet-600/30 blur-2xl" 
                   />
                   <div className="relative w-32 h-32 rounded-[40px] border border-white/5 flex items-center justify-center bg-black/40 backdrop-blur-3xl shadow-2xl">
                      <Loader2 className="w-12 h-12 text-violet-400 animate-spin" strokeWidth={1.5} />
                   </div>
                </div>
                <motion.h3 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-10 text-lg font-semibold text-white tracking-tight"
                >
                  {isRefining ? 'synthesizing textures' : 'orchestrating light'}
                </motion.h3>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  transition={{ delay: 0.4 }}
                  className="text-xs text-violet-300 mt-2 font-medium tracking-[0.3em] animate-pulse"
                >
                  {isRefining ? 'applying neural masks...' : 'synthesizing pbr materials...'}
                </motion.p>
              </motion.div>
            ) : !imageUrl ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-24 h-24 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-center mb-8 rotate-12 hover:rotate-0 transition-all duration-700 shadow-2xl group/empty">
                  <ImageIcon size={48} strokeWidth={1} className="text-[#a8c7fa]/30 group-hover:text-[#a8c7fa] transition-colors" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight font-display">Canvas Ready</h3>
                <p className="text-[#A0A0A5] max-w-sm leading-relaxed text-sm font-medium">
                  Configure your project parameters. High-fidelity renders will appear here for synthesis and review.
                </p>
                <div className="mt-8 flex items-center gap-6 opacity-30 uppercase">
                   <div className="flex flex-col items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                      <span className="text-[10px] font-bold tracking-widest">Raytracing</span>
                   </div>
                   <div className="flex flex-col items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                      <span className="text-[10px] font-bold tracking-widest">PBR Materials</span>
                   </div>
                   <div className="flex flex-col items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                      <span className="text-[10px] font-bold tracking-widest">Smart Refine</span>
                   </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full relative"
              >
                {showCompare && originalUrl ? (
                   <div className="relative w-full h-full select-none cursor-ew-resize">
                       <img src={imageUrl} className="absolute inset-0 w-full h-full object-contain pointer-events-none p-8" />
                       <div 
                         className="absolute inset-0 overflow-hidden" 
                         style={{ width: `${sliderPos}%` }}
                       >
                          <img src={originalUrl} className="absolute inset-0 w-full h-full object-contain max-w-none p-8" style={{ width: '100%', height: '100%' }} /> 
                       </div>
                       
                       <div className="absolute top-0 bottom-0 w-px bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)] cursor-ew-resize z-10 flex items-center justify-center" style={{ left: `${sliderPos}%` }}>
                          <div className="w-10 h-10 rounded-full bg-white shadow-2xl flex items-center justify-center text-black">
                              <ArrowLeftRight size={18} />
                          </div>
                       </div>
                       
                       <input
                          type="range"
                          min="0" max="100"
                          value={sliderPos}
                          onChange={(e) => setSliderPos(parseInt(e.target.value))}
                          className="absolute inset-0 opacity-0 cursor-ew-resize z-20"
                       />
                       
                       <div className="absolute top-8 left-12 bg-black/60 px-3 py-1.5 rounded-full text-[10px] font-bold text-white backdrop-blur-xl border border-white/10 tracking-widest uppercase">Source</div>
                       <div className="absolute top-8 right-12 bg-violet-600/80 px-3 py-1.5 rounded-full text-[10px] font-bold text-white backdrop-blur-xl border border-white/20 tracking-widest uppercase">Enhanced</div>
                   </div>
                ) : (
                   <div 
                      className="w-full h-full flex items-center justify-center overflow-hidden"
                      onWheel={handleWheel}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={handleMouseUp}
                   >
                       <motion.img 
                          layoutId="renderedImage"
                          src={imageUrl} 
                          alt="Generated Mockup" 
                          className={`max-w-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                          style={{ 
                              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                              maxHeight: '85%',
                              maxWidth: '85%'
                          }}
                          draggable={false}
                       />
                       
                       {/* Zoom Controls Overlay */}
                       <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/60 backdrop-blur-xl rounded-2xl p-1.5 border border-white/10 z-20 shadow-2xl transition-opacity opacity-0 group-hover:opacity-100">
                           <button onClick={() => setScale(Math.max(0.1, scale - 0.2))} className="p-2 hover:bg-white/10 rounded-xl text-[#c4c7c5] hover:text-white transition-colors">
                              <ZoomOut size={16} />
                           </button>
                           <div className="px-2 min-w-[50px] text-center">
                            <span className="text-[10px] font-bold font-mono text-white">{Math.round(scale * 100)}%</span>
                           </div>
                           <button onClick={() => setScale(Math.min(5, scale + 0.2))} className="p-2 hover:bg-white/10 rounded-xl text-[#c4c7c5] hover:text-white transition-colors">
                              <ZoomIn size={16} />
                           </button>
                           <div className="w-px h-4 bg-white/10 mx-1"></div>
                           <button onClick={() => { setScale(1); setPosition({x:0,y:0}); }} className="p-2 hover:bg-white/10 rounded-xl text-[#c4c7c5] hover:text-white transition-colors">
                              <RotateCcw size={16} />
                           </button>
                       </div>
                   </div>
                )}

                {/* Performance Overlay */}
                <div className="absolute bottom-6 left-8 flex items-center gap-4 text-[9px] font-bold text-white/30 tracking-[0.2em] pointer-events-none">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                    engine online
                  </div>
                  <div className="hidden sm:block uppercase">Fidelity: Physical Lab</div>
                </div>

                {/* Cinematic Actions Overlay */}
                <div className="absolute top-8 right-8 flex gap-3 z-30 opacity-0 group-hover:opacity-100 transition-fast transform translate-x-2 group-hover:translate-x-0">
                   <button 
                    onClick={() => setIsMasking(!isMasking)}
                    className={`w-11 h-11 flex items-center justify-center rounded-full backdrop-blur-xl border shadow-2xl transition-fast ${isMasking ? 'bg-white/20 text-white border-white/30 shadow-inner' : 'bg-black/40 text-white hover:bg-black/60 active:bg-black/80 active:shadow-inner border-white/10'}`}
                    title="Selective Inpainting Brush"
                   >
                    <Brush size={20} />
                  </button>

                  <button 
                    onClick={() => onExportAlpha?.(imageUrl!)}
                    className="w-11 h-11 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 active:bg-black/80 active:shadow-inner text-white backdrop-blur-xl border border-white/10 shadow-2xl transition-fast"
                    title="Extract Alpha / Remove BG"
                   >
                    <Scissors size={20} />
                  </button>

                   <a 
                    href={imageUrl} 
                    download="gemini-mockup.png"
                    className="w-11 h-11 flex items-center justify-center rounded-full bg-black/40 hover:bg-white hover:text-black active:bg-gray-200 text-white backdrop-blur-xl border border-white/10 shadow-2xl transition-fast"
                    title="Export High-Res"
                   >
                    <Download size={20} />
                  </a>
                  {originalUrl && (
                       <button 
                        onClick={() => setShowCompare(!showCompare)}
                        className={`w-11 h-11 flex items-center justify-center rounded-full backdrop-blur-xl border shadow-2xl transition-fast ${showCompare ? 'bg-white/20 text-white border-white/30 shadow-inner' : 'bg-black/40 text-white hover:bg-black/60 active:bg-black/80 active:shadow-inner border-white/10'}`}
                        title="Compare Variants"
                      >
                        <ArrowLeftRight size={20} />
                      </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
       </div>

       {/* Magic Refine Bar */}
       <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-2xl border border-white/10 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)] bg-[#121315]/95 backdrop-blur-3xl flex items-center p-3 gap-3 rounded-[32px] z-50">
          <AnimatePresence>
            {isMasking && (
              <motion.div 
                initial={{ opacity: 0, x: -20, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 'auto' }}
                exit={{ opacity: 0, x: -20, width: 0 }}
                className="flex items-center gap-2 pr-3 border-r border-white/10 overflow-hidden"
              >
                 <div className="flex flex-col pr-2 min-w-max">
                   <span className="text-[10px] font-bold text-white tracking-widest leading-none mb-1 uppercase">Selective Mask</span>
                   <span className="text-[9px] text-white/30 tracking-[0.2em] font-bold uppercase">Brush Active</span>
                 </div>
                 <button 
                   onClick={clearMask}
                   className="p-3 bg-white/5 hover:bg-white/10 active:bg-violet-500/20 active:shadow-inner rounded-2xl text-white transition-all border border-white/10"
                   title="Clear Mask"
                 >
                   <Undo2 size={16} />
                 </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 relative group/refine">
             <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A5] group-focus-within/refine:text-white transition-colors">
               <Sparkles size={18} className="group-focus-within/refine:animate-pulse" />
             </div>
             <input 
               type="text" 
               value={refineText}
               onChange={(e) => setRefineText(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleRefineSubmit()}
               placeholder="Smart Directive: 'Adjust lighting', 'Enhance textures'..."
               className="w-full bg-[#08090a] border border-white/10 rounded-[22px] py-4 pl-14 pr-6 text-sm text-white placeholder-white/15 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500/40 outline-none transition-all shadow-inner"
             />
          </div>
          <Button 
            size="md" 
            variant="glow"
            disabled={!refineText.trim()}
            onClick={handleRefineSubmit}
            className="min-w-[120px] h-[56px] rounded-[22px] font-black tracking-widest"
          >
            refine
          </Button>
       </div>
    </div>
  );
};
