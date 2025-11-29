
import { GoogleGenAI } from "@google/genai";
import { DialogueLine, DirectorContext } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateShakespeareanPlay = async (
  dialogues: DialogueLine[],
  context: DirectorContext
): Promise<string> => {
  
  const dialogueText = dialogues
    .map((d) => `${d.character.toUpperCase()}: ${d.text}`)
    .join("\n");

  const characterDetails = context.characters.map(c => 
    `   - Name: ${c.name}\n     Personality: ${c.personality}\n     Emotion: ${c.emotion}`
  ).join("\n\n");

  const prompt = `
    You are William Shakespeare. I act as the director. I will provide you with the current state of the play, a cast of characters (Dramatis Personae), and some rough dialogue lines.
    
    Your task is to rewrite and expand this into a full theatrical scene script in Early Modern English (Elizabethan era style).
    
    Here are the details provided by the director:
    
    --- THE CONTEXT ---
    Scene Title: ${context.title}
    Overview of the Scene: ${context.overview}
    Current Plot State: ${context.plotState}
    Likely Next Direction: ${context.nextDirection}
    
    --- DRAMATIS PERSONAE (CAST) ---
    ${characterDetails}
    
    --- DRAFT DIALOGUE & ACTIONS ---
    ${dialogueText}
    
    --- INSTRUCTIONS ---
    1. Output ONLY the script. Do not add conversational filler before or after.
    2. Use standard play script format (Character names centered or capitalized, stage directions in italics/brackets).
    3. Ensure the language is rich, poetic, and period-accurate (Thee, Thou, etc.).
    4. Ensure the characters act according to their defined personalities and emotions.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the Bard of Avon, William Shakespeare. You write exclusively in the style of Early Modern English plays.",
        temperature: 0.8, // High creativity
      },
    });

    return response.text || "Alas, the muses are silent. (Error generating text)";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "A tragedy has occurred! The spirits refuse to speak. (API Error)";
  }
};
