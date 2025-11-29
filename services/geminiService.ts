
import { GoogleGenAI } from "@google/genai";
import { DialogueLine, DirectorContext } from "../types";
import { formatGenerateRequest, GenerateScriptRequest } from "../utils/formatRequest";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Get formatted JSON request object
 * This can be used to send to external API or log the request
 */
export const getFormattedRequest = (
  dialogues: DialogueLine[],
  context: DirectorContext
): GenerateScriptRequest => {
  return formatGenerateRequest(dialogues, context);
};

/**
 * Generate Shakespearean play script using formatted JSON data
 */
export const generateShakespeareanPlay = async (
  dialogues: DialogueLine[],
  context: DirectorContext
): Promise<string> => {
  
  // Format data into JSON structure
  const requestData = formatGenerateRequest(dialogues, context);
  
  // Log the JSON request (optional - for debugging)
  console.log("Generated Request JSON:", JSON.stringify(requestData, null, 2));
  
  // Build prompt from JSON data
  const characterDetails = requestData.scene_context.characters.map(c => 
    `   - Name: ${c.name}\n     Personality: ${c.personality}\n     Emotion: ${c.emotion_in_scene}`
  ).join("\n\n");

  const dialogueText = requestData.previous_dialogue
    .map((d) => `${d.character.toUpperCase()}: ${d.line}`)
    .join("\n");

  const prompt = `
    You are William Shakespeare. I act as the director. I will provide you with the current state of the play, a cast of characters (Dramatis Personae), and some rough dialogue lines.
    
    Your task is to rewrite and expand this into a full theatrical scene script in Early Modern English (Elizabethan era style).
    
    Here are the details provided by the director:
    
    --- THE CONTEXT ---
    Scene Title: ${context.title}
    Overview of the Scene: ${requestData.scene_context.scene_summary}
    Current Plot State: ${requestData.scene_context.plot_state}
    Likely Next Direction: ${requestData.scene_context.likely_next_direction}
    
    --- DRAMATIS PERSONAE (CAST) ---
    Character Count: ${requestData.scene_context.character_count}
    ${characterDetails}
    
    --- DRAFT DIALOGUE & ACTIONS ---
    ${dialogueText}
    
    --- INSTRUCTIONS ---
    1. Output ONLY the script. Do not add conversational filler before or after.
    2. Use standard play script format (Character names centered or capitalized, stage directions in italics/brackets).
    3. Ensure the language is rich, poetic, and period-accurate (Thee, Thou, etc.).
    4. Ensure the characters act according to their defined personalities and emotions.
  `;

  console.log("Generated Prompt:", prompt);
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the Bard of Avon, William Shakespeare. You write exclusively in the style of Early Modern English plays.",
        temperature: 0.8, // High creativity
      },
    });
    console.log("Gemini Response:", response);
    return response.text || "Alas, the muses are silent. (Error generating text)";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "A tragedy has occurred! The spirits refuse to speak. (API Error)";
  }
};
