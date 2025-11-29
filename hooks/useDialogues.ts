import { useState } from 'react';
import { DialogueLine, CharacterProfile } from '../types';

export const useDialogues = (initialDialogues: DialogueLine[]) => {
  const [dialogues, setDialogues] = useState<DialogueLine[]>(initialDialogues);

  const handleDialogueChange = (id: string, field: 'character' | 'text', value: string) => {
    setDialogues(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const addDialogueLine = (defaultCharacter: string = '') => {
    setDialogues(prev => [...prev, { 
      id: Date.now().toString(), 
      character: defaultCharacter, 
      text: '' 
    }]);
  };

  const removeDialogueLine = (id: string) => {
    setDialogues(prev => prev.filter(d => d.id !== id));
  };

  return {
    dialogues,
    handleDialogueChange,
    addDialogueLine,
    removeDialogueLine
  };
};
