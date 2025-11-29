import React from 'react';
import { QuillIcon } from './QuillIcon';

interface ScriptOutputProps {
  scriptOutput: string;
  isLoading: boolean;
  onGenerate: () => void;
}

export const ScriptOutput: React.FC<ScriptOutputProps> = ({
  scriptOutput,
  isLoading,
  onGenerate
}) => {
  return (
    <div className="flex-1 h-full bg-parchment relative flex flex-col items-center shrink-0 min-w-[400px]">
      
      {/* Scrollable Content */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar">
        <div className="w-full max-w-4xl px-6 md:px-10 pb-40 mx-auto flex flex-col items-center min-h-full">
          {/* Header */}
          <div className="mt-8 mb-4 text-center shrink-0 z-10 w-full">
            <h1 className="font-display text-[40px] text-ink tracking-widest uppercase" style={{ textShadow: '1px 1px 0px rgba(0,0,0,0.1)' }}>The Stage</h1>
            <div className="w-32 h-1 bg-burgundy mx-auto mt-2"></div>
          </div>

          {/* Paper Content */}
          <div className="w-full flex-1">
            <div className="bg-opacity-50 p-4 md:p-8 text-[18px] leading-loose whitespace-pre-wrap">
              {scriptOutput ? (
                scriptOutput
              ) : (
                <div className="h-64 flex flex-col items-center justify-center opacity-30 select-none pointer-events-none mt-20">
                  <QuillIcon className="w-32 h-32 mb-4" />
                  <p className="font-display text-2xl">Awaiting thy direction...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* --- GENERATE BUTTON (Fixed at Bottom) --- */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50">
        <div className="relative group">
          <div className={`absolute -inset-2 rounded-full border-2 border-gold opacity-60 pointer-events-none ${isLoading ? 'animate-ping' : ''}`}></div>
          
          <button
            onClick={onGenerate}
            disabled={isLoading}
            className={`
              w-14 h-14 rounded-full 
              bg-burgundy text-parchment 
              border-4 border-gold shadow-2xl
              flex items-center justify-center 
              transition-all duration-300
              hover:scale-105 hover:bg-[#4a0606]
              active:scale-95
              disabled:opacity-80 disabled:cursor-not-allowed
              cursor-pointer
            `}
            aria-label="Generate Script"
          >
            {isLoading ? (
              <svg className="animate-spin h-6 w-6 text-gold" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <div className="pointer-events-none">
                <QuillIcon className="w-6 h-6" />
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
