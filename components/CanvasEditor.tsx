
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Maximize2, 
  RotateCw, 
  Scaling, 
  Move, 
  Check, 
  X, 
  RefreshCcw,
  Layers,
  MousePointer2
} from 'lucide-react';
import { Button } from './Button';
import { FileWithPreview, SpatialTransform } from '../types';

interface CanvasEditorProps {
  designImage: FileWithPreview;
  referenceImage: FileWithPreview;
  onSave: (compositeBase64: string, transform: SpatialTransform) => void;
  onCancel: () => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ designImage, referenceImage, onSave, onCancel }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<SpatialTransform>({ x: 50, y: 50, scale: 0.5, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setTransform(prev => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Only zoom if control key is pressed to prevent accidental scrolling
    const scaleChange = -e.deltaY * 0.001;
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.1, Math.min(5, prev.scale + scaleChange))
    }));
  };

  const handleExport = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const refImg = new Image();
    const desImg = new Image();
    
    await Promise.all([
      new Promise(r => { refImg.onload = r; refImg.src = referenceImage.previewUrl; }),
      new Promise(r => { desImg.onload = r; desImg.src = designImage.previewUrl; })
    ]);

    canvas.width = refImg.width;
    canvas.height = refImg.height;
    ctx.drawImage(refImg, 0, 0);

    if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        ctx.save();
        const centerX = (transform.x / rect.width) * canvas.width;
        const centerY = (transform.y / rect.height) * canvas.height;
        ctx.translate(centerX, centerY);
        ctx.rotate((transform.rotation * Math.PI) / 180);
        ctx.scale(transform.scale, transform.scale);
        ctx.drawImage(desImg, -desImg.width / 2, -desImg.height / 2);
        ctx.restore();
    }

    const base64 = canvas.toDataURL('image/png').split(',')[1];
    onSave(base64, transform);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0b0c0d]/95 backdrop-blur-xl p-6"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-[#17181a] border border-white/5 rounded-[40px] w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)]"
      >
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5/50">
           <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <Layers size={24} />
               </div>
               <div>
                   <h3 className="text-lg font-bold text-white tracking-tight">spatial positioning</h3>
                   <p className="text-[10px] font-bold text-[#a0a0a5] tracking-[0.2em] mt-0.5">align artifacts with physical perspective</p>
               </div>
           </div>
           <div className="flex gap-3">
               <Button size="md" variant="secondary" onClick={onCancel} className="bg-white/5 border border-white/5 hover:bg-white/10 text-white rounded-2xl px-6">
                 <X size={16} className="mr-2" />
                 discard
               </Button>
               <Button size="md" variant="primary" onClick={handleExport} className="bg-violet-600 hover:bg-violet-500 text-white shadow-xl shadow-violet-500/20 rounded-2xl px-8">
                 <Check size={16} className="mr-2" />
                 apply context
               </Button>
           </div>
        </div>

        <div className="flex-1 relative bg-[#0b0c0d] overflow-hidden flex items-center justify-center group" 
             onMouseMove={handleMouseMove} 
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
             onWheel={handleWheel}
        >
             {/* Dynamic Grid Background */}
             <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(theme(colors.violet.500)_1px,transparent_1px)] [background-size:32px_32px]"></div>
             
             <div ref={containerRef} className="relative inline-block max-w-full max-h-full">
                <img 
                    src={referenceImage.previewUrl} 
                    className="max-w-full max-h-[60vh] object-contain block pointer-events-none select-none rounded-xl" 
                    alt="Reference" 
                />
                
                {/* Design Layer */}
                <motion.div 
                    onMouseDown={handleMouseDown}
                    className={`absolute cursor-move origin-center transition-shadow ${isDragging ? 'z-50' : ''}`}
                    style={{
                        top: 0,
                        left: 0,
                        transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(${transform.rotation}deg) scale(${transform.scale}) translate(-50%, -50%)`,
                        width: 'auto',
                        height: 'auto'
                    }}
                >
                    <div className="relative group/design hover:ring-2 hover:ring-violet-500 hover:shadow-[0_0_30px_rgba(124,58,237,0.4)] transition-all rounded-sm">
                        <img 
                            src={designImage.previewUrl} 
                            className="pointer-events-none select-none max-w-[400px]" 
                            alt="Design" 
                        />
                        <div className="absolute -inset-4 border border-[#1a73e8]/30 opacity-0 group-hover/design:opacity-100 transition-opacity pointer-events-none"></div>
                    </div>
                </motion.div>
             </div>

             {/* Usage Hint */}
             <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-xl border border-white/5 rounded-full text-[9px] font-bold text-violet-300 tracking-widest pointer-events-none transition-opacity group-hover:opacity-0">
                drag to move • scroll to scale • sliders to rotate
             </div>
        </div>

        {/* Controls Footer */}
        <div className="p-8 bg-[#1e1f20]/30 border-t border-white/5 grid grid-cols-3 gap-12">
            <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-[#a0a0a5] tracking-widest flex items-center gap-2">
                    <RotateCw size={12} />
                    angular offset
                  </label>
                  <span className="text-[10px] font-mono font-bold text-violet-400">{Math.round(transform.rotation)}°</span>
                </div>
                <input 
                    type="range" 
                    min="0" max="360" 
                    value={transform.rotation} 
                    onChange={(e) => setTransform({...transform, rotation: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-violet-500"
                />
            </div>
            <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-[#a0a0a5] tracking-widest flex items-center gap-2">
                    <Scaling size={12} />
                    spatial scale
                  </label>
                  <span className="text-[10px] font-mono font-bold text-[#1a73e8]">{Math.round(transform.scale * 100)}%</span>
                </div>
                <input 
                    type="range" 
                    min="0.1" max="3" step="0.01"
                    value={transform.scale} 
                    onChange={(e) => setTransform({...transform, scale: parseFloat(e.target.value)})}
                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-[#1a73e8]"
                />
            </div>
            <div className="flex items-center justify-end">
                <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => setTransform({ x: 50, y: 50, scale: 0.5, rotation: 0 })}
                    className="text-[10px] border-white/5 hover:bg-white/5 text-[#a8c7fa] font-bold tracking-widest rounded-xl"
                >
                    <RefreshCcw size={12} className="mr-2" />
                    reset vector
                </Button>
            </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
