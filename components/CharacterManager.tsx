import React from 'react';
import { CharacterProfile } from '../types';

interface CharacterCardProps {
  character: CharacterProfile;
  onNameChange: (name: string) => void;
  onPersonalityChange: (personality: string) => void;
  onEmotionChange: (emotion: string) => void;
  onDelete: () => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  onNameChange,
  onPersonalityChange,
  onEmotionChange,
  onDelete
}) => {
  return (
    <div className="relative group shadow-md rounded-xl">
      {/* Character Card Header (Name) */}
      <div className="w-full flex items-center justify-between bg-[#dccbb1] border-t border-l border-r border-[#c4a484] rounded-t-xl hover:bg-[#cfbc9e] transition-colors">
        <input 
          type="text" 
          value={character.name}
          onChange={(e) => onNameChange(e.target.value)}
          className="flex-1 bg-transparent px-4 py-3 text-ink font-bold uppercase tracking-wide text-[14px] focus:outline-none placeholder-ink/40"
          placeholder="Character Name"
        />
        
        {/* Delete Button (Inline in header) */}
        <div className="pr-3 pl-2 border-l border-[#c4a484]/50 py-2">
          <button 
            onClick={onDelete}
            className="w-6 h-6 rounded-full bg-burgundy text-parchment flex items-center justify-center hover:bg-[#4a0606] shadow-sm transition-transform hover:scale-110"
            title="Remove Character"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Character Card Body (Details) */}
      <div className="bg-[#fcf5e5] border border-[#c4a484] p-3 rounded-b-xl space-y-3">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#a08060] mb-1">Personality</label>
          <input 
            type="text" 
            value={character.personality}
            onChange={(e) => onPersonalityChange(e.target.value)}
            className="w-full bg-transparent border-b border-[#d3bca0] focus:border-burgundy focus:outline-none text-[16px] italic text-ink placeholder-[#a08b70]"
            placeholder="Noble, ambitious..."
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#a08060] mb-1">Emotion</label>
          <input 
            type="text" 
            value={character.emotion}
            onChange={(e) => onEmotionChange(e.target.value)}
            className="w-full bg-transparent border-b border-[#d3bca0] focus:border-burgundy focus:outline-none text-[16px] italic text-ink placeholder-[#a08b70]"
            placeholder="Guilt-ridden..."
          />
        </div>
      </div>
    </div>
  );
};

interface CharacterManagerProps {
  characters: CharacterProfile[];
  onCharacterChange: (id: string, field: keyof CharacterProfile, value: string) => void;
  onAddCharacter: () => void;
  onRemoveCharacter: (id: string) => void;
}

export const CharacterManager: React.FC<CharacterManagerProps> = ({
  characters,
  onCharacterChange,
  onAddCharacter,
  onRemoveCharacter
}) => {
  return (
    <div className="space-y-4">
      <h3 className="font-display text-[16px] font-bold uppercase tracking-wider text-burgundy flex justify-between items-center border-b border-burgundy/30 pb-1">
        <span>Dramatis Personae</span>
        <div className="w-6 h-6 flex items-center justify-center text-[12px] font-bold bg-burgundy text-parchment rounded-full border border-gold shadow-sm">
          {characters.length}
        </div>
      </h3>
      
      <div className="space-y-4">
        {characters.map((char) => (
          <CharacterCard
            key={char.id}
            character={char}
            onNameChange={(name) => onCharacterChange(char.id, 'name', name)}
            onPersonalityChange={(personality) => onCharacterChange(char.id, 'personality', personality)}
            onEmotionChange={(emotion) => onCharacterChange(char.id, 'emotion', emotion)}
            onDelete={() => onRemoveCharacter(char.id)}
          />
        ))}
      </div>

      <button 
        onClick={onAddCharacter}
        className="w-full py-3 bg-[#dccbb1] hover:bg-[#c5a059] text-ink font-bold uppercase text-[12px] tracking-wider border border-[#a08060] shadow-sm transition-colors flex items-center justify-center gap-2 rounded-xl"
      >
        <span>+ Add Actor</span>
      </button>
    </div>
  );
};
