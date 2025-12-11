import React from 'react';
import { MockupHistoryItem } from '../types';

interface HistoryListProps {
  items: MockupHistoryItem[];
  onSelect: (item: MockupHistoryItem) => void;
  currentImage: string | null;
}

export const HistoryList: React.FC<HistoryListProps> = ({ items, onSelect, currentImage }) => {
  if (items.length === 0) return null;

  return (
    <div className="w-full animate-fade-in">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-lg font-semibold text-[#e3e3e3] flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#1a73e8]">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          History
        </h3>
        <span className="text-xs text-[#c4c7c5] font-medium">{items.length} items</span>
      </div>
      
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className={`
              relative group aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200
              ${currentImage === item.imageUrl 
                ? 'border-[#1a73e8] ring-2 ring-[#1a73e8]/30 ring-offset-1 ring-offset-[#0b0f19]' 
                : 'border-[#444746] hover:border-[#1a73e8] bg-[#1e1f20]'
              }
            `}
            title={`Generated at ${new Date(item.timestamp).toLocaleTimeString()}`}
          >
            <img 
              src={item.imageUrl} 
              alt={`History item ${item.id}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className={`absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors ${currentImage === item.imageUrl ? 'bg-[#1a73e8]/10' : ''}`} />
            
            {/* Active Indicator */}
            {currentImage === item.imageUrl && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#1a73e8] shadow-lg shadow-[#1a73e8]/50"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};