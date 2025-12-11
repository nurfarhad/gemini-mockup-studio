
import React, { useRef, useState, useEffect } from 'react';
import { Button } from './Button';
import { FileWithPreview, SpatialTransform } from '../types';

interface CanvasEditorProps {
  designImage: FileWithPreview;
  referenceImage: FileWithPreview;
  onSave: (compositeBase64: string, transform: SpatialTransform) => void;
  onCancel: () => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ designImage, referenceImage, onSave, onCancel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<SpatialTransform>({ x: 50, y: 50, scale: 0.5, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Draw the composition whenever images or transform changes
  useEffect(() => {
    // This effect is mainly for the final export, the visual editor uses DOM elements for performance
  }, []);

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
    e.preventDefault();
    const scaleChange = -e.deltaY * 0.001;
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.1, Math.min(3, prev.scale + scaleChange))
    }));
  };

  const handleExport = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load images
    const refImg = new Image();
    const desImg = new Image();
    
    await Promise.all([
      new Promise(r => { refImg.onload = r; refImg.src = referenceImage.previewUrl; }),
      new Promise(r => { desImg.onload = r; desImg.src = designImage.previewUrl; })
    ]);

    // Set canvas to reference size
    canvas.width = refImg.width;
    canvas.height = refImg.height;

    // Draw reference
    ctx.drawImage(refImg, 0, 0);

    // Calculate relative transform based on the container size vs actual image size
    // We assume the container displays the reference image "contain"ed.
    // For simplicity in this mock, we'll try to map the visual percentage to actual pixels
    if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        
        // Save context
        ctx.save();
        
        // The center of the design in DOM pixels relative to container
        const centerX = (transform.x / rect.width) * canvas.width;
        const centerY = (transform.y / rect.height) * canvas.height;
        
        ctx.translate(centerX, centerY);
        ctx.rotate((transform.rotation * Math.PI) / 180);
        ctx.scale(transform.scale, transform.scale);
        
        // Draw centered
        ctx.drawImage(desImg, -desImg.width / 2, -desImg.height / 2);
        
        ctx.restore();
    }

    const base64 = canvas.toDataURL('image/png').split(',')[1];
    onSave(base64, transform);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-[#101216] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#1e1f20]">
           <div>
               <h3 className="text-white font-bold">Position Design</h3>
               <p className="text-xs text-slate-400">Drag to move • Scroll to scale • Use sliders to rotate</p>
           </div>
           <div className="flex gap-2">
               <Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button>
               <Button size="sm" variant="primary" onClick={handleExport}>Done</Button>
           </div>
        </div>

        <div className="flex-1 relative bg-black overflow-hidden flex items-center justify-center" 
             onMouseMove={handleMouseMove} 
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
        >
             {/* Container serves as the coordinate system */}
             <div ref={containerRef} className="relative inline-block max-w-full max-h-full shadow-2xl">
                <img 
                    src={referenceImage.previewUrl} 
                    className="max-w-full max-h-[70vh] object-contain block pointer-events-none select-none" 
                    alt="Reference" 
                />
                
                {/* Design Layer */}
                <div 
                    onMouseDown={handleMouseDown}
                    onWheel={handleWheel}
                    className="absolute cursor-move origin-center hover:ring-2 hover:ring-indigo-500/50"
                    style={{
                        top: 0,
                        left: 0,
                        transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(${transform.rotation}deg) scale(${transform.scale}) translate(-50%, -50%)`,
                        width: 'auto',
                        height: 'auto'
                    }}
                >
                    <img 
                        src={designImage.previewUrl} 
                        className="pointer-events-none select-none max-w-[300px]" 
                        alt="Design" 
                    />
                </div>
             </div>
        </div>

        {/* Controls Footer */}
        <div className="p-4 bg-[#1e1f20] border-t border-white/5 grid grid-cols-3 gap-4">
            <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Rotation ({Math.round(transform.rotation)}°)</label>
                <input 
                    type="range" 
                    min="0" max="360" 
                    value={transform.rotation} 
                    onChange={(e) => setTransform({...transform, rotation: parseInt(e.target.value)})}
                    className="w-full accent-indigo-500 h-1.5 bg-black/40 rounded-full"
                />
            </div>
            <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Scale ({Math.round(transform.scale * 100)}%)</label>
                <input 
                    type="range" 
                    min="0.1" max="3" step="0.1"
                    value={transform.scale} 
                    onChange={(e) => setTransform({...transform, scale: parseFloat(e.target.value)})}
                    className="w-full accent-indigo-500 h-1.5 bg-black/40 rounded-full"
                />
            </div>
            <div className="flex items-end justify-end">
                <button 
                    onClick={() => setTransform({ x: 100, y: 100, scale: 0.5, rotation: 0 })}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                    Reset Transform
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
