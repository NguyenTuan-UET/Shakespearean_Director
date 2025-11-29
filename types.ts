
export interface DialogueLine {
  id: string;
  character: string;
  text: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  personality: string;
  emotion: string;
}

export interface DirectorContext {
  title: string;
  characters: CharacterProfile[];
  overview: string;
  plotState: string;
  nextDirection: string;
}

export interface GeneratedScript {
  id: string;
  title: string;
  timestamp: number;
  content: string;
  preview: string;
}
