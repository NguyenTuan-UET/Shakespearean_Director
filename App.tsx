import React, { useState } from "react";
import { generateShakespeareanPlayWithStreaming } from "./services/geminiService";
import { DialogueInputPanel } from "./components/DialogueInputPanel";
import { ContextPanel } from "./components/ContextPanel";
import { ScriptOutput } from "./components/ScriptOutput";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { useDialogues } from "./hooks/useDialogues";
import { useDirectorContext } from "./hooks/useDirectorContext";
import { useHistory } from "./hooks/useHistory";
import { INITIAL_CONTEXT, INITIAL_DIALOGUES } from "./constants";
import { GeneratedScript } from "./types";

export default function App() {
  // Custom hooks for state management
  const {
    dialogues,
    handleDialogueChange,
    addDialogueLine,
    removeDialogueLine,
  } = useDialogues(INITIAL_DIALOGUES);

  const {
    context,
    handleContextChange,
    handleCharacterChange,
    addCharacter,
    removeCharacter,
  } = useDirectorContext(INITIAL_CONTEXT);

  const { history, addToHistory } = useHistory();

  // Local state
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [scriptOutput, setScriptOutput] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // Handle character name changes affecting dialogues
  const handleCharacterChangeWithDialogueUpdate = (
    id: string,
    field: keyof import("./types").CharacterProfile,
    value: string
  ) => {
    handleCharacterChange(
      id,
      field,
      value,
      (oldName: string, newName: string) => {
        dialogues.forEach((dialogue) => {
          if (dialogue.character === oldName) {
            handleDialogueChange(dialogue.id, "character", newName);
          }
        });
      }
    );
  };

  // Add dialogue with default character
  const handleAddDialogue = () => {
    const defaultChar =
      context.characters.length > 0 ? context.characters[0].name : "";
    addDialogueLine(defaultChar);
  };

  // Generation Handler with word-by-word streaming
  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setScriptOutput("");

    try {
      const result = await generateShakespeareanPlayWithStreaming(
        dialogues,
        context,
        (word) => {
          // Append each word as it comes
          setScriptOutput(prev => prev + word);
        }
      );

      // Add to history
      const preview = context.overview.substring(0, 50) + "...";
      addToHistory(context.title || "Untitled Scene", result, preview);
    } catch (e) {
      setScriptOutput("An error occurred whilst summoning the muse.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (entry: GeneratedScript) => {
    setScriptOutput(entry.content);
    setIsHistoryOpen(false);
  };

  return (
    <div className="relative flex h-screen w-full bg-parchment overflow-hidden font-serif text-ink selection:bg-burgundy selection:text-white">
      {/* --- HISTORY DRAWER --- */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        history={history}
        onClose={() => setIsHistoryOpen(!isHistoryOpen)}
        onLoadFromHistory={loadFromHistory}
      />

      {/* --- MAIN LAYOUT --- */}
      <div className="flex w-full h-full relative z-0 min-w-0">
        {/* --- LEFT COLUMN: Dialogue Input --- */}
        <DialogueInputPanel
          dialogues={dialogues}
          characters={context.characters}
          onDialogueChange={handleDialogueChange}
          onAddDialogue={handleAddDialogue}
          onRemoveDialogue={removeDialogueLine}
        />

        {/* --- CENTER COLUMN: Output/Stage --- */}
        <ScriptOutput
          scriptOutput={scriptOutput}
          isLoading={isLoading}
          onGenerate={handleGenerate}
        />

        {/* --- RIGHT COLUMN: Context Inputs --- */}
        <ContextPanel
          context={context}
          onContextChange={handleContextChange}
          onCharacterChange={handleCharacterChangeWithDialogueUpdate}
          onAddCharacter={addCharacter}
          onRemoveCharacter={removeCharacter}
        />
      </div>
    </div>
  );
}