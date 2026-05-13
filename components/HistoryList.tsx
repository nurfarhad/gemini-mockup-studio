import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History as HistoryIcon, Clock, Layers } from 'lucide-react';
import { MockupHistoryItem } from '../types';

interface HistoryListProps {
  items: MockupHistoryItem[];
  onSelect: (item: MockupHistoryItem) => void;
  currentImage: string | null;
}

export const HistoryList: React.FC<HistoryListProps> = ({ items, onSelect, currentImage }) => {
  if (items.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-8 px-1">
        <h3 className="text-sm font-bold text-white flex items-center gap-3 tracking-[0.2em] uppercase font-display">
          <HistoryIcon size={18} className="text-violet-500" />
          Memory Bank
        </h3>
        <div className="flex items-center gap-2.5 bg-violet-600/10 px-3 py-1 rounded-full border border-violet-500/20">
            <Layers size={10} className="text-violet-400" />
            <span className="text-[10px] text-violet-400 font-bold tracking-widest uppercase">{items.length} units</span>
        </div>
      </div>
      
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-10 gap-6">
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.03, type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => onSelect(item)}
              layoutId={item.id}
              className={`
                relative group aspect-square rounded-[24px] overflow-hidden border transition-all duration-300
                ${currentImage === item.imageUrl 
                  ? 'border-violet-500 ring-4 ring-violet-500/20 bg-violet-500/10 shadow-[0_0_32px_rgba(124,58,237,0.3)]' 
                  : 'border-white/10 bg-[#08090a] hover:border-white/20 hover:bg-white/[0.08] shadow-inner'
                }
              `}
              title={`Generated at ${new Date(item.timestamp).toLocaleTimeString()}`}
            >
              {/* Top Light Catch Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              
              <img 
                src={item.imageUrl} 
                alt={`History item ${item.id}`}
                className="w-full h-full object-cover transition-all duration-500 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110"
              />
              <div className={`absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
              
              {/* Active Indicator */}
              {currentImage === item.imageUrl ? (
                <div className="absolute inset-0 flex items-center justify-center bg-violet-500/10 active-glow">
                   <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,1)]"></div>
                </div>
              ) : (
                <div className="absolute bottom-3 right-3 text-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Clock size={12} />
                </div>
              )}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
