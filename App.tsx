import React, { useState, useCallback } from "react";
import { flushSync } from "react-dom";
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

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [scriptOutput, setScriptOutput] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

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

  const handleAddDialogue = () => {
    const defaultChar =
      context.characters.length > 0 ? context.characters[0].name : "";
    addDialogueLine(defaultChar);
  };

  // Handler với flushSync để force render ngay lập tức
  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setScriptOutput("");

    try {
      const result = await generateShakespeareanPlayWithStreaming(
        dialogues,
        context,
        (word) => {
          // CRITICAL: Dùng flushSync để force React render ngay lập tức
          flushSync(() => {
            setScriptOutput(prev => prev + word);
          });
        }
      );

      // Lưu history
      const preview = context.overview.substring(0, 50) + "...";
      addToHistory(context.title || "Untitled Scene", result, preview);
    } catch (e) {
      console.error("Generation error:", e);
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
      <HistoryDrawer
        isOpen={isHistoryOpen}
        history={history}
        onClose={() => setIsHistoryOpen(!isHistoryOpen)}
        onLoadFromHistory={loadFromHistory}
      />

      <div className="flex w-full h-full relative z-0 min-w-0">
        <DialogueInputPanel
          dialogues={dialogues}
          characters={context.characters}
          onDialogueChange={handleDialogueChange}
          onAddDialogue={handleAddDialogue}
          onRemoveDialogue={removeDialogueLine}
        />

        <ScriptOutput
          scriptOutput={scriptOutput}
          isLoading={isLoading}
          onGenerate={handleGenerate}
        />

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