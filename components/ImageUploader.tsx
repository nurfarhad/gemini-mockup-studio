
import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Sparkles, 
  X, 
  Maximize2, 
  Plus, 
  Image as ImageIcon,
  CloudUpload,
  Search,
  Move
} from 'lucide-react';
import { FileWithPreview, DesignStyle } from '../types';
import { processFile, base64ToFile } from '../utils/fileUtils';
import { generateReferenceImage, generateDesignImage } from '../services/geminiService';
import { Button } from './Button';

interface ImageUploaderProps {
  label: string;
  description: string;
  filesData?: FileWithPreview[];
  fileData?: FileWithPreview | null;
  onFileSelect: (data: FileWithPreview | FileWithPreview[]) => void;
  onClear: () => void;
  allowMultiple?: boolean;
  allowGeneration?: boolean;
  onOpenCanvas?: () => void;
  isDesignLayer?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  label, 
  description, 
  fileData,
  filesData,
  onFileSelect,
  onClear,
  allowMultiple = false,
  allowGeneration = false,
  onOpenCanvas,
  isDesignLayer = false
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'generate'>('upload');
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<DesignStyle>(DesignStyle.VECTOR);
  const [isGenerating, setIsGenerating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayFiles = filesData || (fileData ? [fileData] : []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      try {
        const processedFiles = await Promise.all(
          Array.from(files).map((file) => processFile(file as File))
        );
        if (allowMultiple) {
          onFileSelect([...displayFiles, ...processedFiles]);
        } else {
          onFileSelect(processedFiles[0]);
        }
      } catch (e) {
        console.error("File processing failed", e);
      }
    }
  };

  const handleRemove = (index: number) => {
    if (allowMultiple && filesData) {
      const newFiles = [...filesData];
      newFiles.splice(index, 1);
      onFileSelect(newFiles);
    } else {
      onClear();
    }
  };

  const handleAIAction = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      let base64;
      if (isDesignLayer) {
        base64 = await generateDesignImage(prompt, selectedStyle);
      } else {
        base64 = await generateReferenceImage(prompt);
      }
      
      const file = base64ToFile(base64, isDesignLayer ? "generated-design.png" : "generated-scene.png", "image/png");
      const processed = await processFile(file);
      
      if (allowMultiple) {
        onFileSelect([...displayFiles, processed]);
      } else {
        onFileSelect(processed);
      }
      setActiveTab('upload');
      setPrompt("");
    } catch (e) {
      console.error(e);
      alert("failed to generate image.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDivClick = () => {
    if (activeTab === 'upload') {
      inputRef.current?.click();
    }
  };

  return (
    <div className="flex flex-col gap-3 group">
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] font-bold text-white/50 tracking-[0.2em] uppercase">{label}</span>
        {allowGeneration && (
          <div className="flex bg-[#08090a] rounded-full p-1 border border-white/10 shadow-inner">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-1.5 text-[10px] font-black tracking-widest rounded-full transition-all flex items-center gap-2 ${
                activeTab === 'upload' ? 'bg-white/10 text-white shadow-xl border border-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              <CloudUpload size={12} />
              upload
            </button>
            <button
              onClick={() => setActiveTab('generate')}
              className={`px-4 py-1.5 text-[10px] font-black tracking-widest rounded-full transition-all flex items-center gap-2 ${
                activeTab === 'generate' ? 'bg-violet-600 text-white shadow-xl border border-white/20' : 'text-white/40 hover:text-white'
              }`}
            >
              <Sparkles size={12} />
              ai studio
            </button>
          </div>
        )}
      </div>

      <div className="relative overflow-hidden min-h-[160px]">
        <AnimatePresence mode="wait">
          {activeTab === 'generate' ? (
            <motion.div 
              key="generate"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-auto rounded-[28px] border border-white/10 bg-[#121315] p-5 flex flex-col gap-4 shadow-xl transition-all focus-within:border-violet-500/40"
            >
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={isDesignLayer ? "describe the pattern (e.g. 'geometric minimalist logo, blue and white')" : "describe the scene (e.g. 'coffee cup on a marble table with morning sun')"}
                className="w-full min-h-[90px] bg-transparent border-none text-sm text-white placeholder-white/15 focus:ring-0 resize-none leading-relaxed"
              />
              
              <div className="flex items-center gap-3">
                {isDesignLayer && (
                  <select 
                      value={selectedStyle}
                      onChange={(e) => setSelectedStyle(e.target.value as DesignStyle)}
                      className="flex-1 bg-[#131314] border border-white/5 rounded-xl px-3 py-2 text-xs text-[#e3e3e3] outline-none focus:border-violet-500/50"
                  >
                      {Object.values(DesignStyle).map(style => (
                          <option key={style} value={style}>{style}</option>
                      ))}
                  </select>
                )}

                <Button 
                  onClick={handleAIAction} 
                  disabled={!prompt.trim() || isGenerating}
                  isLoading={isGenerating}
                  size="sm"
                  className="flex-1"
                >
                  generate
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onClick={displayFiles.length === 0 || allowMultiple ? handleDivClick : undefined}
              className={`
                relative w-full h-[200px] rounded-[32px] border transition-all duration-500 ease-out 
                flex flex-col group/uploader hover-glow overflow-hidden
                ${displayFiles.length > 0
                  ? 'border-white/10 bg-[#08090a] cursor-default' 
                  : 'border-white/10 border-dashed bg-white/[0.04] hover:bg-white/[0.06] hover:border-violet-500/40 cursor-pointer items-center justify-center shadow-2xl'
                }
              `}
            >
              {/* Subtle top light catch for empty state */}
              {displayFiles.length === 0 && (
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent opacity-0 group-hover/uploader:opacity-100 transition-opacity pointer-events-none" />
              )}

              <input 
                type="file" 
                ref={inputRef} 
                className="hidden" 
                accept="image/*" 
                multiple={allowMultiple}
                onChange={handleFileChange}
              />

              {displayFiles.length > 0 ? (
                <div className={`w-full h-full p-2.5 overflow-hidden ${allowMultiple ? 'grid grid-cols-2 gap-2 content-start overflow-y-auto no-scrollbar' : 'flex items-center justify-center relative'}`}>
                  {displayFiles.map((fileItem, idx) => (
                    <motion.div 
                      key={idx} 
                      layout
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative group/item w-full h-full rounded-2xl overflow-hidden border border-white/5 bg-black/40 shadow-inner"
                    >
                      <img 
                        src={fileItem.previewUrl} 
                        alt={`Selected ${idx}`} 
                        className="w-full h-full object-contain p-2"
                      />
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[4px] transition-opacity flex items-center justify-center opacity-0 group-hover/item:opacity-100 gap-2.5">
                         <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(idx);
                          }}
                          className="bg-red-500/90 hover:bg-red-600 active:bg-red-700 text-white p-2.5 rounded-full shadow-2xl transition-fast active:shadow-inner"
                          title="remove image"
                        >
                          <X size={16} />
                        </button>
                        {onOpenCanvas && !allowMultiple && (
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenCanvas();
                                }}
                                className="bg-violet-600/90 hover:bg-violet-500 active:bg-violet-700 text-white p-2.5 rounded-full shadow-2xl transition-fast active:shadow-inner"
                                title="spatial transformation"
                            >
                               <Move size={16} />
                            </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {allowMultiple && (
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        inputRef.current?.click();
                      }}
                      className="aspect-square rounded-2xl border border-dashed border-white/10 hover:border-white/20 hover:bg-white/5 active:bg-white/10 flex flex-col items-center justify-center cursor-pointer transition-fast"
                    >
                      <Plus size={20} className="text-violet-300" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-6 transition-fast">
                  <div className="w-14 h-14 rounded-[20px] bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center mb-4 text-white shadow-inner transition-fast">
                     <ImageIcon size={28} strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-semibold text-white tracking-tight">select {label}</p>
                  <p className="text-[10px] text-[#a0a0a5] mt-1.5 leading-relaxed max-w-[200px] font-medium tracking-widest">
                    ai surface synergy
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
