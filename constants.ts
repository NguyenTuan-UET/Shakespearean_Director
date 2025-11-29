import { DirectorContext } from './types';

// Initial state for context
export const INITIAL_CONTEXT: DirectorContext = {
  title: 'Act I, Scene I',
  characters: [
    {
      id: 'c1',
      name: 'Hamlet',
      personality: 'Melancholic, philosophical, hesitant',
      emotion: 'Deep despair mixed with manic energy'
    },
    {
      id: 'c2',
      name: 'Ghost',
      personality: 'Ominous, commanding, ethereal',
      emotion: 'Vengeful sorrow'
    }
  ],
  overview: 'A prince confronts the ghost of his father on the castle battlements.',
  plotState: 'The King has been murdered. Hamlet suspects his uncle.',
  nextDirection: 'The ghost reveals the method of murder.',
};

export const INITIAL_DIALOGUES = [
  { id: '1', character: 'Hamlet', text: 'Who goes there?' },
  { id: '2', character: 'Ghost', text: 'I am thy father\'s spirit.' }
];
