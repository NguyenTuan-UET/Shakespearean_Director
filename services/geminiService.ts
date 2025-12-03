
// import { GoogleGenAI } from "@google/genai";
import { DialogueLine, DirectorContext } from "../types";
import { formatGenerateRequest, GenerateScriptRequest } from "../utils/formatRequest";

// const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// API endpoint configuration
const API_BASE_URL = "http://localhost:8000";
const CONTINUE_SCENE_ENDPOINT = `${API_BASE_URL}/api/continue-scene`;
const CONTINUE_SCENE_STREAM_ENDPOINT = `${API_BASE_URL}/api/continue-scene/stream`;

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
 * Format a single dialogue item to display format
 */
export const formatDialogueItem = (item: ContinueDialogueItem): string => {
  if (item.character === "STAGE_DIRECTION") {
    return `\n[${item.line}]\n\n`;
  } else {
    return `${item.character.toUpperCase()}\n${item.line}\n\n`;
  }
};

/**
 * Generate Shakespearean play with word-by-word streaming effect from streaming API
 */
export const generateShakespeareanPlayWithStreaming = async (
  dialogues: DialogueLine[],
  context: DirectorContext,
  onWord: (word: string) => void
): Promise<string> => {
  const requestData = formatGenerateRequest(dialogues, context);
  console.log("Generated Request JSON:", JSON.stringify(requestData, null, 2));

  try {
    const response = await fetch(CONTINUE_SCENE_STREAM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "text/event-stream",
      },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error Response:", errorText);
      throw new Error(`API request failed with status ${response.status}`);
    }

    if (!response.body) {
      throw new Error("No response body received");
    }

    // Read streaming response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullScript = "";
    let processedAsArray = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // Try to parse as complete JSON array ONLY once at the end
      if (!processedAsArray) {
        try {
          const jsonArray = JSON.parse(buffer);
          if (Array.isArray(jsonArray) && jsonArray.length > 0 && jsonArray[0].character) {
            console.log("Detected JSON array response");
            processedAsArray = true;
            
            // Stream immediately as we receive the complete array
            for (const item of jsonArray) {
              const formattedText = formatDialogueItem(item as ContinueDialogueItem);
              fullScript += formattedText;
              
              // Split by words and stream immediately (faster)
              const words = formattedText.split(/(\s+)/);
              
              for (const word of words) {
                if (word) {
                  onWord(word);
                  await new Promise(resolve => setTimeout(resolve, 15)); // Faster: 15ms instead of 50ms
                }
              }
            }
            
            break;
          }
        } catch (e) {
          // Not a complete JSON array yet, continue
        }
      }

      // Process SSE format in real-time: "data: {...}\n\n"
      const lines = buffer.split('\n\n');
      
      if (!buffer.endsWith('\n\n')) {
        buffer = lines.pop() || "";
      } else {
        buffer = "";
      }

      for (const line of lines) {
        if (!line.trim() || !line.startsWith('data: ')) continue;

        try {
          const jsonStr = line.substring(6);
          const event = JSON.parse(jsonStr);

          if (event.type === "dialogue") {
            const formattedText = formatDialogueItem(event.data);
            fullScript += formattedText;
            
            // Stream word by word IMMEDIATELY as we receive each dialogue
            const words = formattedText.split(/(\s+)/);
            for (const word of words) {
              if (word) {
                onWord(word);
                await new Promise(resolve => setTimeout(resolve, 15)); // Faster
              }
            }
          } else if (event.type === "complete_dialogue") {
            for (const item of event.data) {
              const formattedText = formatDialogueItem(item);
              fullScript += formattedText;
              
              const words = formattedText.split(/(\s+)/);
              for (const word of words) {
                if (word) {
                  onWord(word);
                  await new Promise(resolve => setTimeout(resolve, 15)); // Faster
                }
              }
            }
          }
        } catch (parseError) {
          console.warn("Failed to parse SSE event:", line.substring(0, 50));
        }
      }
    }

    return fullScript.trim() || "Alas, the muses are silent. (No dialogue generated)";

  } catch (error) {
    console.error("API Error:", error);
    
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return "A tragedy has occurred! Cannot connect to the API server. Please ensure the server is running at " + API_BASE_URL;
    }
    
    return `A tragedy has occurred! ${error instanceof Error ? error.message : "Unknown error"}`;
  }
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

    // Format script
    let formattedScript = "";
    data.continue_dialogue.forEach((item) => {
      formattedScript += formatDialogueItem(item);
    });

    return formattedScript.trim() || "Alas, the muses are silent. (No dialogue generated)";

  } catch (error) {
    console.error("API Error:", error);
    
    // More detailed error message
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return "A tragedy has occurred! Cannot connect to the API server. Please ensure the server is running at " + API_BASE_URL;
    }
    
    return `A tragedy has occurred! ${error instanceof Error ? error.message : "Unknown error"}`;
  }
};

export const generateShakespeareanPlayStream = async (
  dialogues: DialogueLine[],
  context: DirectorContext,
  onChunk: (event: any) => void,
  onDone?: () => void
) => {
  const requestData = formatGenerateRequest(dialogues, context);

  console.log(">>> Starting stream request..."); // DEBUG

  const response = await fetch("http://localhost:8000/api/continue-scene/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(requestData),
  });

  if (!response.body) {
    throw new Error("No response body (stream not supported)");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");

  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    
    console.log(">>> Read chunk, done:", done, "value length:", value?.length); // DEBUG
    
    if (done) {
      onDone?.();
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    
    console.log(">>> Buffer now:", buffer.substring(0, 100) + "..."); // DEBUG

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine.startsWith("data:")) continue;
      
      const raw = trimmedLine.slice(5).trim();
      if (!raw) continue;

      try {
        const parsed = JSON.parse(raw);
        console.log(">>> Parsed event:", parsed.type); // DEBUG
        onChunk(parsed);
      } catch (e) {
        console.warn(">>> Failed to parse:", raw.substring(0, 50));
      }
    }
  }
};