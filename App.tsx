
import React, { useState, useRef, useEffect } from 'react';
import { DialogueLine, DirectorContext, GeneratedScript, CharacterProfile } from './types';
import { generateShakespeareanPlay } from './services/geminiService';
import { QuillIcon } from './components/QuillIcon';
import { HistoryIcon } from './components/HistoryIcon';

// Initial state for context
const initialContext: DirectorContext = {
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

// --- Custom Components ---

// Custom Dropdown for Character Selection
const CharacterSelect = ({ 
  value, 
  onChange, 
  options,
  onDelete
}: { 
  value: string; 
  onChange: (val: string) => void; 
  options: CharacterProfile[];
  onDelete?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedChar = options.find(c => c.name === value);
  const displayValue = selectedChar ? selectedChar.name : (value || "Select Actor...");
  const isDeleted = value && !selectedChar;

  return (
    <div className="relative" ref={containerRef}>
      {/* Header Bar Container */}
      <div className={`
        w-full flex items-center justify-between
        bg-[#dccbb1] 
        border-t border-l border-r border-[#c4a484] 
        rounded-t-xl
        transition-colors duration-200
        hover:bg-[#cfbc9e]
      `}>
        {/* Dropdown Trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex-1 flex items-center justify-between
            px-4 py-3
            text-ink font-bold uppercase tracking-wide text-[14px]
            focus:outline-none 
            group
          `}
        >
          <span className={!value ? "opacity-50 italic normal-case" : ""}>
            {displayValue} {isDeleted && "(Deleted)"}
          </span>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-4 w-4 text-burgundy transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Delete Action (Inline) */}
        {onDelete && (
          <div className="pr-3 pl-2 border-l border-[#c4a484]/50 py-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="w-6 h-6 rounded-full bg-burgundy text-parchment flex items-center justify-center hover:bg-[#4a0606] shadow-sm transition-transform hover:scale-110"
              title="Remove Line"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full z-50 bg-[#fcf5e5] border-2 border-[#c4a484] rounded-b-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {options.length === 0 && (
              <div className="px-4 py-3 text-sm italic text-gray-500">No actors defined.</div>
            )}
            
            {options.map((char) => (
              <div
                key={char.id}
                onClick={() => {
                  onChange(char.name);
                  setIsOpen(false);
                }}
                className={`
                  px-4 py-3 cursor-pointer text-[14px] font-bold uppercase tracking-wide
                  transition-colors duration-150
                  flex flex-col
                  ${char.name === value 
                    ? 'bg-burgundy/10 text-burgundy' 
                    : 'text-ink hover:bg-burgundy hover:text-gold'}
                `}
              >
                <span>{char.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  // State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [dialogues, setDialogues] = useState<DialogueLine[]>([
    { id: '1', character: 'Hamlet', text: 'Who goes there?' },
    { id: '2', character: 'Ghost', text: 'I am thy father\'s spirit.' }
  ]);
  const [context, setContext] = useState<DirectorContext>(initialContext);
  const [scriptOutput, setScriptOutput] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<GeneratedScript[]>([]);

  const outputRef = useRef<HTMLDivElement>(null);

  // Handlers for Dialogue Input (Left Column)
  const handleDialogueChange = (id: string, field: 'character' | 'text', value: string) => {
    setDialogues(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const addDialogueLine = () => {
    // Default to the first character available if exists
    const defaultChar = context.characters.length > 0 ? context.characters[0].name : '';
    setDialogues(prev => [...prev, { id: Date.now().toString(), character: defaultChar, text: '' }]);
  };

  const removeDialogueLine = (id: string) => {
    setDialogues(prev => prev.filter(d => d.id !== id));
  };

  // Handlers for Context Input (Right Column)
  const handleContextChange = (field: keyof DirectorContext, value: string) => {
    setContext(prev => ({ ...prev, [field]: value }));
  };

  // Handlers for Character Management (Right Column)
  const handleCharacterChange = (id: string, field: keyof CharacterProfile, value: string) => {
    // If we are changing the name, we need to update any dialogue lines that use this character
    if (field === 'name') {
      const character = context.characters.find(c => c.id === id);
      if (character) {
        const oldName = character.name;
        // Update dialogues to reflect new name
        setDialogues(prev => prev.map(d => d.character === oldName ? { ...d, character: value } : d));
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

  // Generation Handler
  const handleGenerate = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setScriptOutput("Summoning the Muses...");
    
    try {
      const result = await generateShakespeareanPlay(dialogues, context);
      
      setScriptOutput(result);

      // Add to history
      const newEntry: GeneratedScript = {
        id: Date.now().toString(),
        title: context.title || 'Untitled Scene',
        timestamp: Date.now(),
        content: result,
        preview: context.overview.substring(0, 50) + "..."
      };
      setHistory(prev => [newEntry, ...prev]);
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
      
      {/* --- HISTORY DRAWER (Left Overlay) --- */}
      <div 
        className={`fixed inset-y-0 left-0 z-[60] w-72 bg-[#2b1d0e] text-parchment transform transition-transform duration-300 ease-in-out border-r-4 border-burgundy shadow-2xl ${
          isHistoryOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-burgundy bg-[#1a1108] flex justify-between items-center">
          <h2 className="font-display text-[22px] text-gold">The Archives</h2>
          <button onClick={() => setIsHistoryOpen(false)} className="text-parchment hover:text-red-400 text-[20px]">&times;</button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto h-full pb-20">
          {history.length === 0 && <p className="italic text-gray-500 text-[14px]">No scripts penned yet.</p>}
          {history.map(entry => (
            <div 
              key={entry.id} 
              onClick={() => loadFromHistory(entry)}
              className="cursor-pointer p-4 bg-[#3d2b1f] hover:bg-burgundy border border-[#5c4033] rounded hover:border-gold transition-colors"
            >
              <h3 className="font-bold text-gold text-[16px] mb-1">{entry.title}</h3>
              <p className="text-[12px] text-gray-400 mb-2">{new Date(entry.timestamp).toLocaleTimeString()}</p>
              <p className="text-[14px] line-clamp-2 text-parchment opacity-80 italic">"{entry.preview}"</p>
            </div>
          ))}
        </div>
      </div>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex w-full h-full relative z-0 overflow-x-auto">
        
        {/* Toggle History Button (Absolute Top Left) */}
        <button 
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          className="absolute top-6 left-6 z-40 w-10 h-10 bg-burgundy hover:bg-burgundy-light text-parchment rounded-full flex items-center justify-center shadow-lg border-2 border-gold transition-all hover:scale-110"
          title="Toggle Archives"
        >
          <HistoryIcon className="w-5 h-5" />
        </button>

        {/* --- LEFT COLUMN: Dialogue Input --- */}
        <div className="w-1/4 min-w-[300px] h-full bg-[#eaddcf] border-r-2 border-[#d3bca0] flex flex-col pt-20 pb-6 shadow-inner z-10 shrink-0">
          <div className="mb-6 text-center px-4">
            <h2 className="font-display text-[28px] text-burgundy font-bold border-b-2 border-burgundy inline-block pb-1">The Script</h2>
            <p className="text-[14px] italic mt-1 opacity-70">Assign lines to thy cast</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6 px-4 pt-5 pb-4 custom-scrollbar">
            {dialogues.map((line) => (
              <div key={line.id} className="relative group shadow-md rounded-xl">
                
                {/* Character Select with integrated Delete Button */}
                <CharacterSelect 
                  value={line.character} 
                  options={context.characters}
                  onChange={(val) => handleDialogueChange(line.id, 'character', val)}
                  onDelete={() => removeDialogueLine(line.id)}
                />

                {/* Text Area */}
                <div className="bg-[#fcf5e5] border border-[#c4a484] p-3 rounded-b-xl focus-within:border-burgundy/50 focus-within:ring-1 focus-within:ring-burgundy/20 transition-all">
                    <textarea
                    placeholder="Spoken line..."
                    value={line.text}
                    onChange={(e) => handleDialogueChange(line.id, 'text', e.target.value)}
                    className="w-full bg-transparent resize-none focus:outline-none text-[16px] leading-relaxed italic placeholder-[#a08b70]"
                    />
                </div>
              </div>
            ))}
            
            <button 
              onClick={addDialogueLine}
              className="w-full py-3 border-2 border-dashed border-[#a08060] text-[#a08060] hover:bg-[#dccbb1] hover:text-burgundy hover:border-burgundy transition-all duration-300 text-[14px] font-bold uppercase tracking-widest mt-4 rounded-xl flex items-center justify-center gap-2 group"
            >
              <span className="group-hover:scale-125 transition-transform duration-200 text-lg">+</span> Add Cue
            </button>
          </div>
        </div>

        {/* --- CENTER COLUMN: Output/Stage --- */}
        <div 
          className="flex-1 h-full bg-parchment relative flex flex-col items-center overflow-y-auto custom-scrollbar shrink-0 min-w-[400px]" 
          ref={outputRef}
        >
          
          <div className="w-full max-w-4xl px-6 md:px-10 pb-40 flex flex-col items-center min-h-full">
            {/* Header */}
            <div className="mt-8 mb-4 text-center shrink-0 z-10 w-full">
               <h1 className="font-display text-[40px] text-ink tracking-widest uppercase" style={{ textShadow: '1px 1px 0px rgba(0,0,0,0.1)' }}>The Stage</h1>
               <div className="w-32 h-1 bg-burgundy mx-auto mt-2"></div>
            </div>

            {/* Paper Content */}
            <div className="w-full flex-1">
              <div className="bg-opacity-50 p-4 md:p-8 text-[18px] leading-loose whitespace-pre-wrap">
                {scriptOutput ? (
                  scriptOutput
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center opacity-30 select-none pointer-events-none mt-20">
                    <QuillIcon className="w-32 h-32 mb-4" />
                    <p className="font-display text-2xl">Awaiting thy direction...</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* --- GENERATE BUTTON (Floating Circle) --- */}
          <div className="sticky bottom-10 z-50 mt-auto mb-10">
            <div className="relative group">
              <div className={`absolute -inset-2 rounded-full border-2 border-gold opacity-60 pointer-events-none ${isLoading ? 'animate-ping' : ''}`}></div>
              
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className={`
                  w-14 h-14 rounded-full 
                  bg-burgundy text-parchment 
                  border-4 border-gold shadow-2xl
                  flex items-center justify-center 
                  transition-all duration-300
                  hover:scale-105 hover:bg-[#4a0606]
                  active:scale-95
                  disabled:opacity-80 disabled:cursor-not-allowed
                  cursor-pointer
                  z-50
                `}
                aria-label="Generate Script"
              >
                {isLoading ? (
                  <svg className="animate-spin h-6 w-6 text-gold" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <div className="pointer-events-none">
                    <QuillIcon className="w-6 h-6" />
                  </div>
                )}
              </button>
            </div>
          </div>
          
          <div className="sticky bottom-0 left-0 w-full h-1 bg-transparent pointer-events-none"></div>

        </div>

        {/* --- RIGHT COLUMN: Context Inputs --- */}
        <div className="w-1/4 min-w-[300px] h-full bg-[#f4e4bc] border-l-2 border-[#d3bca0] flex flex-col pt-20 px-4 pb-6 shadow-inner z-10 overflow-y-auto custom-scrollbar shrink-0">
          
          <div className="mb-6">
            <h2 className="font-display text-[24px] text-ink font-bold border-b-2 border-ink inline-block pb-1">Setting & Cast</h2>
            <p className="text-[14px] italic mt-1 opacity-70">Assemble thy company and scene</p>
          </div>

          <div className="space-y-8 pb-20">
            
            {/* Title Block */}
            <div>
               <label className="block text-[14px] font-bold uppercase text-ink mb-1">Scene Title</label>
               <input 
                  type="text" 
                  value={context.title}
                  onChange={(e) => handleContextChange('title', e.target.value)}
                  className="w-full bg-white bg-opacity-60 border border-[#c4a484] p-3 text-[18px] font-display font-bold text-burgundy rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none placeholder-burgundy/30"
                  placeholder="e.g. Act I, Scene I"
                />
            </div>

            {/* Cast List Block */}
            <div className="space-y-4">
              <h3 className="font-display text-[16px] font-bold uppercase tracking-wider text-burgundy flex justify-between items-center border-b border-burgundy/30 pb-1">
                <span>Dramatis Personae</span>
                <div className="w-6 h-6 flex items-center justify-center text-[12px] font-bold bg-burgundy text-parchment rounded-full border border-gold shadow-sm">
                  {context.characters.length}
                </div>
              </h3>
              
              <div className="space-y-4">
                {context.characters.map((char) => (
                  <div key={char.id} className="relative group shadow-md rounded-xl">
                    
                    {/* Character Card Header (Name) */}
                    <div className="w-full flex items-center justify-between bg-[#dccbb1] border-t border-l border-r border-[#c4a484] rounded-t-xl hover:bg-[#cfbc9e] transition-colors">
                      <input 
                        type="text" 
                        value={char.name}
                        onChange={(e) => handleCharacterChange(char.id, 'name', e.target.value)}
                        className="flex-1 bg-transparent px-4 py-3 text-ink font-bold uppercase tracking-wide text-[14px] focus:outline-none placeholder-ink/40"
                        placeholder="Character Name"
                      />
                      
                      {/* Delete Button (Inline in header) */}
                      <div className="pr-3 pl-2 border-l border-[#c4a484]/50 py-2">
                        <button 
                          onClick={() => removeCharacter(char.id)}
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
                          value={char.personality}
                          onChange={(e) => handleCharacterChange(char.id, 'personality', e.target.value)}
                          className="w-full bg-transparent border-b border-[#d3bca0] focus:border-burgundy focus:outline-none text-[16px] italic text-ink placeholder-[#a08b70]"
                          placeholder="Noble, ambitious..."
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#a08060] mb-1">Emotion</label>
                        <input 
                          type="text" 
                          value={char.emotion}
                          onChange={(e) => handleCharacterChange(char.id, 'emotion', e.target.value)}
                          className="w-full bg-transparent border-b border-[#d3bca0] focus:border-burgundy focus:outline-none text-[16px] italic text-ink placeholder-[#a08b70]"
                          placeholder="Guilt-ridden..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={addCharacter}
                className="w-full py-3 bg-[#dccbb1] hover:bg-[#c5a059] text-ink font-bold uppercase text-[12px] tracking-wider border border-[#a08060] shadow-sm transition-colors flex items-center justify-center gap-2 rounded-xl"
              >
                <span>+ Add Actor</span>
              </button>
            </div>

            {/* Plot Block */}
            <div className="space-y-5 pt-6 border-t border-[#d3bca0]">
               <h3 className="font-display text-[16px] font-bold uppercase tracking-wider text-burgundy border-b border-burgundy/30 pb-1">Scene Direction</h3>

              <div>
                <label className="block text-[14px] font-bold uppercase text-ink mb-1">Overview</label>
                <textarea 
                  rows={4}
                  value={context.overview}
                  onChange={(e) => handleContextChange('overview', e.target.value)}
                  className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
                  placeholder="Describe the setting and basic premise..."
                />
              </div>

              <div>
                <label className="block text-[14px] font-bold uppercase text-ink mb-1">Current Plot State</label>
                <textarea 
                  rows={4}
                  value={context.plotState}
                  onChange={(e) => handleContextChange('plotState', e.target.value)}
                  className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
                  placeholder="What has just happened?"
                />
              </div>

              <div>
                <label className="block text-[14px] font-bold uppercase text-ink mb-1">Likely Next Direction</label>
                <textarea 
                  rows={3}
                  value={context.nextDirection}
                  onChange={(e) => handleContextChange('nextDirection', e.target.value)}
                  className="w-full bg-white bg-opacity-40 border border-[#c4a484] p-3 text-[16px] rounded-xl focus:ring-1 focus:ring-burgundy focus:outline-none resize-none leading-relaxed"
                  placeholder="Where is the scene heading?"
                />
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
