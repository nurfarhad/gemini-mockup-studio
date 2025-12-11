
import React, { useRef, useState } from 'react';
import { FileWithPreview } from '../types';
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
  onOpenCanvas?: () => void; // Callback for spatial editor
  isDesignLayer?: boolean; // Flag to enable design specific features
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
        base64 = await generateDesignImage(prompt);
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
      alert("Failed to generate image.");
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
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">{label}</span>
        {allowGeneration && (
          <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md transition-all ${
                activeTab === 'upload' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Upload
            </button>
            <button
              onClick={() => setActiveTab('generate')}
              className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md transition-all ${
                activeTab === 'generate' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              AI Gen
            </button>
          </div>
        )}
      </div>

      {activeTab === 'generate' ? (
        <div className="w-full h-48 rounded-xl border border-white/10 bg-[#0b0f19]/50 p-3 flex flex-col gap-3 backdrop-blur-sm transition-all focus-within:border-indigo-500/50 focus-within:bg-[#0b0f19]">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={isDesignLayer ? "Describe the design, logo, or pattern..." : "Describe the product scene..."}
            className="w-full flex-1 bg-transparent border-none text-sm text-slate-200 placeholder-slate-600 focus:ring-0 resize-none"
          />
          <Button 
            onClick={handleAIAction} 
            disabled={!prompt.trim() || isGenerating}
            isLoading={isGenerating}
            size="sm"
            variant="glow"
            className="w-full"
          >
            Generate {isDesignLayer ? "Design" : "Scene"}
          </Button>
        </div>
      ) : (
        <div 
          onClick={displayFiles.length === 0 || allowMultiple ? handleDivClick : undefined}
          className={`
            relative w-full h-48 rounded-xl border transition-all duration-300 ease-in-out
            flex flex-col overflow-hidden
            ${displayFiles.length > 0
              ? 'border-white/10 bg-black/20 cursor-default' 
              : 'border-white/10 border-dashed bg-white/[0.02] hover:bg-white/[0.05] hover:border-indigo-500/50 cursor-pointer items-center justify-center'
            }
          `}
        >
          <input 
            type="file" 
            ref={inputRef} 
            className="hidden" 
            accept="image/*" 
            multiple={allowMultiple}
            onChange={handleFileChange}
          />

          {displayFiles.length > 0 ? (
            <div className={`w-full h-full p-2 overflow-y-auto custom-scrollbar ${allowMultiple ? 'grid grid-cols-2 gap-2' : 'flex items-center justify-center relative'}`}>
              {displayFiles.map((fileItem, idx) => (
                <div key={idx} className="relative group/item w-full h-full rounded-lg overflow-hidden border border-white/10 bg-black/50">
                  <img 
                    src={fileItem.previewUrl} 
                    alt={`Selected ${idx}`} 
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover/item:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover/item:opacity-100 gap-2">
                     <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(idx);
                      }}
                      className="bg-red-500/80 hover:bg-red-600 text-white p-2 rounded-full backdrop-blur-md shadow-lg"
                      title="Remove Image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    {onOpenCanvas && !allowMultiple && (
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenCanvas();
                            }}
                            className="bg-indigo-500/80 hover:bg-indigo-600 text-white p-2 rounded-full backdrop-blur-md shadow-lg"
                            title="Position / Edit Canvas"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                           </svg>
                        </button>
                    )}
                  </div>
                </div>
              ))}
              {allowMultiple && (
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    inputRef.current?.click();
                  }}
                  className="aspect-square rounded-lg border border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-4">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform text-indigo-400 shadow-lg shadow-indigo-900/20">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-300">Drop {label} here</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[90%]">{description}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
