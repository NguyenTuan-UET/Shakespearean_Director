import React from 'react';
import { DialogueLine, CharacterProfile } from '../types';
import { CharacterSelect } from './CharacterSelect';

interface DialogueLineItemProps {
  line: DialogueLine;
  characters: CharacterProfile[];
  onCharacterChange: (character: string) => void;
  onTextChange: (text: string) => void;
  onDelete: () => void;
}

export const DialogueLineItem: React.FC<DialogueLineItemProps> = ({
  line,
  characters,
  onCharacterChange,
  onTextChange,
  onDelete
}) => {
  return (
    <div className="relative group shadow-md rounded-xl">
      {/* Character Select with integrated Delete Button */}
      <CharacterSelect 
        value={line.character} 
        options={characters}
        onChange={onCharacterChange}
        onDelete={onDelete}
      />

      {/* Text Area */}
      <div className="bg-[#fcf5e5] border border-[#c4a484] p-3 rounded-b-xl focus-within:border-burgundy/50 focus-within:ring-1 focus-within:ring-burgundy/20 transition-all">
        <textarea
          placeholder="Spoken line..."
          value={line.text}
          onChange={(e) => onTextChange(e.target.value)}
          className="w-full bg-transparent resize-none focus:outline-none text-[16px] leading-relaxed italic placeholder-[#a08b70]"
        />
      </div>
    </div>
  );
};

interface DialogueInputPanelProps {
  dialogues: DialogueLine[];
  characters: CharacterProfile[];
  onDialogueChange: (id: string, field: 'character' | 'text', value: string) => void;
  onAddDialogue: () => void;
  onRemoveDialogue: (id: string) => void;
}

export const DialogueInputPanel: React.FC<DialogueInputPanelProps> = ({
  dialogues,
  characters,
  onDialogueChange,
  onAddDialogue,
  onRemoveDialogue
}) => {
  return (
    <div className="w-1/4 min-w-[300px] h-full bg-[#eaddcf] border-r-2 border-[#d3bca0] flex flex-col pt-20 pb-6 shadow-inner z-10 shrink-0">
      <div className="mb-6 text-center px-4">
        <h2 className="font-display text-[28px] text-burgundy font-bold border-b-2 border-burgundy inline-block pb-1">The Script</h2>
        <p className="text-[14px] italic mt-1 opacity-70">Assign lines to thy cast</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 px-4 pt-5 pb-4 custom-scrollbar">
        {dialogues.map((line) => (
          <DialogueLineItem
            key={line.id}
            line={line}
            characters={characters}
            onCharacterChange={(character) => onDialogueChange(line.id, 'character', character)}
            onTextChange={(text) => onDialogueChange(line.id, 'text', text)}
            onDelete={() => onRemoveDialogue(line.id)}
          />
        ))}
        
        <button 
          onClick={onAddDialogue}
          className="w-full py-3 border-2 border-dashed border-[#a08060] text-[#a08060] hover:bg-[#dccbb1] hover:text-burgundy hover:border-burgundy transition-all duration-300 text-[14px] font-bold uppercase tracking-widest mt-4 rounded-xl flex items-center justify-center gap-2 group"
        >
          <span className="group-hover:scale-125 transition-transform duration-200 text-lg">+</span> Add Cue
        </button>
      </div>
    </div>
  );
};
