import React, { useState, useRef, useEffect } from 'react';
import { CharacterProfile } from '../types';

interface CharacterSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: CharacterProfile[];
  onDelete?: () => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({ 
  value, 
  onChange, 
  options,
  onDelete
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedChar = options.find(c => c.name === value);
  const displayValue = selectedChar ? selectedChar.name : (value || "Select Actor...");
  const isDeleted = value && !selectedChar;

  return (
    <div className="relative" ref={containerRef}>
      {/* Header Bar Container */}
      <div className={`
        w-full flex items-center justify-between
        bg-[#dccbb1] 
        border-t border-l border-r border-[#c4a484] 
        rounded-t-xl
        transition-colors duration-200
        hover:bg-[#cfbc9e]
      `}>
        {/* Dropdown Trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex-1 flex items-center justify-between
            px-4 py-3
            text-ink font-bold uppercase tracking-wide text-[14px]
            focus:outline-none 
            group
          `}
        >
          <span className={!value ? "opacity-50 italic normal-case" : ""}>
            {displayValue} {isDeleted && "(Deleted)"}
          </span>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-4 w-4 text-burgundy transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Delete Action (Inline) */}
        {onDelete && (
          <div className="pr-3 pl-2 border-l border-[#c4a484]/50 py-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="w-6 h-6 rounded-full bg-burgundy text-parchment flex items-center justify-center hover:bg-[#4a0606] shadow-sm transition-transform hover:scale-110"
              title="Remove Line"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full z-50 bg-[#fcf5e5] border-2 border-[#c4a484] rounded-b-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {options.length === 0 && (
              <div className="px-4 py-3 text-sm italic text-gray-500">No actors defined.</div>
            )}
            
            {options.map((char) => (
              <div
                key={char.id}
                onClick={() => {
                  onChange(char.name);
                  setIsOpen(false);
                }}
                className={`
                  px-4 py-3 cursor-pointer text-[14px] font-bold uppercase tracking-wide
                  transition-colors duration-150
                  flex flex-col
                  ${char.name === value 
                    ? 'bg-burgundy/10 text-burgundy' 
                    : 'text-ink hover:bg-burgundy hover:text-gold'}
                `}
              >
                <span>{char.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
