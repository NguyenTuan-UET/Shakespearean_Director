import React from 'react';
import { GeneratedScript } from '../types';
import { HistoryIcon } from './HistoryIcon';

interface HistoryDrawerProps {
  isOpen: boolean;
  history: GeneratedScript[];
  onClose: () => void;
  onLoadFromHistory: (entry: GeneratedScript) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  history,
  onClose,
  onLoadFromHistory
}) => {
  return (
    <>
      {/* Toggle History Button (Absolute Top Left) */}
      <button 
        onClick={() => !isOpen && onClose()}
        className="absolute top-6 left-6 z-40 w-10 h-10 bg-burgundy hover:bg-burgundy-light text-parchment rounded-full flex items-center justify-center shadow-lg border-2 border-gold transition-all hover:scale-110"
        title="Toggle Archives"
      >
        <HistoryIcon className="w-5 h-5" />
      </button>

      {/* Drawer */}
      <div 
        className={`fixed inset-y-0 left-0 z-[60] w-72 bg-[#2b1d0e] text-parchment transform transition-transform duration-300 ease-in-out border-r-4 border-burgundy shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-burgundy bg-[#1a1108] flex justify-between items-center">
          <h2 className="font-display text-[22px] text-gold">The Archives</h2>
          <button onClick={onClose} className="text-parchment hover:text-red-400 text-[20px]">&times;</button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto h-full pb-20">
          {history.length === 0 && <p className="italic text-gray-500 text-[14px]">No scripts penned yet.</p>}
          {history.map(entry => (
            <div 
              key={entry.id} 
              onClick={() => onLoadFromHistory(entry)}
              className="cursor-pointer p-4 bg-[#3d2b1f] hover:bg-burgundy border border-[#5c4033] rounded hover:border-gold transition-colors"
            >
              <h3 className="font-bold text-gold text-[16px] mb-1">{entry.title}</h3>
              <p className="text-[12px] text-gray-400 mb-2">{new Date(entry.timestamp).toLocaleTimeString()}</p>
              <p className="text-[14px] line-clamp-2 text-parchment opacity-80 italic">"{entry.preview}"</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
