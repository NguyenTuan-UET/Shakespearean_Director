import { useState } from 'react';
import { GeneratedScript } from '../types';

export const useHistory = () => {
  const [history, setHistory] = useState<GeneratedScript[]>([]);

  const addToHistory = (title: string, content: string, preview: string) => {
    const newEntry: GeneratedScript = {
      id: Date.now().toString(),
      title: title || 'Untitled Scene',
      timestamp: Date.now(),
      content,
      preview
    };
    setHistory(prev => [newEntry, ...prev]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return {
    history,
    addToHistory,
    clearHistory
  };
};
