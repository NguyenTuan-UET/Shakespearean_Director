import { useState } from 'react';
import { DirectorContext, CharacterProfile } from '../types';

export const useDirectorContext = (initialContext: DirectorContext) => {
  const [context, setContext] = useState<DirectorContext>(initialContext);

  const handleContextChange = (field: keyof DirectorContext, value: string) => {
    setContext(prev => ({ ...prev, [field]: value }));
  };

  const handleCharacterChange = (
    id: string, 
    field: keyof CharacterProfile, 
    value: string,
    onNameChange?: (oldName: string, newName: string) => void
  ) => {
    // If we are changing the name, notify parent to update dialogues
    if (field === 'name' && onNameChange) {
      const character = context.characters.find(c => c.id === id);
      if (character) {
        onNameChange(character.name, value);
      }
    }

    setContext(prev => ({
      ...prev,
      characters: prev.characters.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  const addCharacter = () => {
    const newChar: CharacterProfile = {
      id: Date.now().toString(),
      name: 'New Role',
      personality: '',
      emotion: ''
    };
    setContext(prev => ({ ...prev, characters: [...prev.characters, newChar] }));
  };

  const removeCharacter = (id: string) => {
    setContext(prev => ({ ...prev, characters: prev.characters.filter(c => c.id !== id) }));
  };

  return {
    context,
    handleContextChange,
    handleCharacterChange,
    addCharacter,
    removeCharacter
  };
};
