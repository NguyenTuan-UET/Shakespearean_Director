
// import { GoogleGenAI } from "@google/genai";
import { DialogueLine, DirectorContext } from "../types";
import { formatGenerateRequest, GenerateScriptRequest } from "../utils/formatRequest";

// const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// API endpoint configuration
const API_BASE_URL = "http://localhost:8000";
const CONTINUE_SCENE_ENDPOINT = `${API_BASE_URL}/api/continue-scene`;

// API Response interface
interface ContinueDialogueItem {
  character: string;
  line: string;
}

interface ApiResponse {
  success: boolean;
  continue_dialogue: ContinueDialogueItem[];
  character_count: number;
  metadata: {
    style: string;
    max_lines: number;
    temperature: number;
    characters_in_continuation: string[];
  };
}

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
 * Format API response to display as script
 */
const formatScriptFromResponse = (response: ApiResponse): string => {
  if (!response.success || !response.continue_dialogue) {
    return "Error: Invalid response from API";
  }

  let script = "";
  
  response.continue_dialogue.forEach((item) => {
    if (item.character === "STAGE_DIRECTION") {
      // Format stage directions with brackets and italics indicator
      script += `\n[${item.line}]\n\n`;
    } else {
      // Format character dialogue
      script += `${item.character.toUpperCase()}\n${item.line}\n\n`;
    }
  });

  return script.trim();
};

/**
 * Generate Shakespearean play script by calling external API
 */
export const generateShakespeareanPlay = async (
  dialogues: DialogueLine[],
  context: DirectorContext
): Promise<string> => {
  
  // Format data into JSON structure
  const requestData = formatGenerateRequest(dialogues, context);
  
  // Log the JSON request (for debugging)
  console.log("Generated Request JSON:", JSON.stringify(requestData, null, 2));

  try {
    // Call the API
    const response = await fetch(CONTINUE_SCENE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    // Check if response is ok
    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error Response:", errorText);
      throw new Error(`API request failed with status ${response.status}`);
    }

    // Parse JSON response
    const data: ApiResponse = await response.json();
    console.log("API Response:", data);

    // Check if response is successful
    if (!data.success) {
      throw new Error("API returned unsuccessful response");
    }

    // Format and return the script
    const formattedScript = formatScriptFromResponse(data);
    return formattedScript || "Alas, the muses are silent. (No dialogue generated)";

  } catch (error) {
    console.error("API Error:", error);
    
    // More detailed error message
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return "A tragedy has occurred! Cannot connect to the API server. Please ensure the server is running at " + API_BASE_URL;
    }
    
    return `A tragedy has occurred! ${error instanceof Error ? error.message : "Unknown error"}`;
  }
};
