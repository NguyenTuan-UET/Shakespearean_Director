import React from 'react';
import { DirectorContext, CharacterProfile } from '../types';
import { CharacterManager } from './CharacterManager';

interface ContextPanelProps {
  context: DirectorContext;
  onContextChange: (field: keyof DirectorContext, value: string) => void;
  onCharacterChange: (id: string, field: keyof CharacterProfile, value: string) => void;
  onAddCharacter: () => void;
  onRemoveCharacter: (id: string) => void;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  context,
  onContextChange,
  onCharacterChange,
  onAddCharacter,
  onRemoveCharacter
}) => {
  return (
    <div className="w-1/4 min-w-[300px] h-full bg-[#f4e4bc] border-l-2 border-[#d3bca0] flex flex-col pt-20 px-4 pb-6 shadow-inner z-10 overflow-y-auto custom-scrollbar shrink-0">
      
      <div className="mb-6">
        <h2 className="font-display text-[24px] text-ink font-bold border-b-2 border-ink inline-block pb-1">Setting & Cast</h2>
        <p className="text-[14px] italic mt-1 opacity-70">Assemble thy company and scene</p>
      </div>

      <div className="space-y-8 pb-20">
        
        {/* Title Block */}
        <div>
          <label className="block text-[14px] font-bold uppercase text-ink mb-1">Scene Title</label>
          <input 
            type="text" 
            value={context.title}
            onChange={(e) => onContextChange('title', e.target.value)}
            className="w-full bg-white bg-opacity-60 border border-[#c4a484] p-3 text-[18px] font-display font-bold text-burgundy rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none placeholder-burgundy/30"
            placeholder="e.g. Act I, Scene I"
          />
        </div>

        {/* Cast List Block */}
        <CharacterManager
          characters={context.characters}
          onCharacterChange={onCharacterChange}
          onAddCharacter={onAddCharacter}
          onRemoveCharacter={onRemoveCharacter}
        />

        {/* Plot Block */}
        <div className="space-y-5 pt-6 border-t border-[#d3bca0]">
          <h3 className="font-display text-[16px] font-bold uppercase tracking-wider text-burgundy border-b border-burgundy/30 pb-1">Scene Direction</h3>

          <div>
            <label className="block text-[14px] font-bold uppercase text-ink mb-1">Overview</label>
            <textarea 
              rows={4}
              value={context.overview}
              onChange={(e) => onContextChange('overview', e.target.value)}
              className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
              placeholder="Describe the setting and basic premise..."
            />
          </div>

          <div>
            <label className="block text-[14px] font-bold uppercase text-ink mb-1">Current Plot State</label>
            <textarea 
              rows={4}
              value={context.plotState}
              onChange={(e) => onContextChange('plotState', e.target.value)}
              className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
              placeholder="What has just happened?"
            />
          </div>

          <div>
            <label className="block text-[14px] font-bold uppercase text-ink mb-1">Likely Next Direction</label>
            <textarea 
              rows={3}
              value={context.nextDirection}
              onChange={(e) => onContextChange('nextDirection', e.target.value)}
              className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
              placeholder="Where is the scene heading?"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
