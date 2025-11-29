import { DialogueLine, DirectorContext } from '../types';

export interface SceneContextRequest {
  character_count: number;
  characters: Array<{
    name: string;
    personality: string;
    emotion_in_scene: string;
  }>;
  scene_summary: string;
  plot_state: string;
  likely_next_direction: string;
}

export interface PreviousDialogueRequest {
  character: string;
  line: string;
}

export interface GenerateScriptRequest {
  scene_context: SceneContextRequest;
  previous_dialogue: PreviousDialogueRequest[];
}

/**
 * Format dialogues and context into API request format
 */
export const formatGenerateRequest = (
  dialogues: DialogueLine[],
  context: DirectorContext
): GenerateScriptRequest => {
  return {
    scene_context: {
      character_count: context.characters.length,
      characters: context.characters.map(char => ({
        name: char.name,
        personality: char.personality,
        emotion_in_scene: char.emotion
      })),
      scene_summary: context.overview,
      plot_state: context.plotState,
      likely_next_direction: context.nextDirection
    },
    previous_dialogue: dialogues.map(dialogue => ({
      character: dialogue.character,
      line: dialogue.text
    }))
  };
};
