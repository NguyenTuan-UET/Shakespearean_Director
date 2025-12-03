import { DialogueLine, DirectorContext } from "../types";
import { formatGenerateRequest, GenerateScriptRequest } from "../utils/formatRequest";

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
    return `[${item.line}]\n\n`;
  } else {
    return `${item.character.toUpperCase()}\n${item.line}\n\n`;
  }
};

/**
 * Stream words with proper timing - returns a promise that resolves when done
 */
const streamWords = async (
  text: string, 
  onWord: (word: string) => void,
  delayMs: number = 20
): Promise<void> => {
  const words = text.split(/(\s+)/);
  
  for (const word of words) {
    if (word) {
      onWord(word);
      // Yield to browser to allow render
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
};

/**
 * Generate Shakespearean play with REAL streaming - hiển thị ngay khi nhận event
 */
export const generateShakespeareanPlayWithStreaming = async (
  dialogues: DialogueLine[],
  context: DirectorContext,
  onWord: (word: string) => void,
  onDialogueReceived?: (dialogue: ContinueDialogueItem) => void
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

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullScript = "";

    // Queue để xử lý dialogues tuần tự
    const dialogueQueue: ContinueDialogueItem[] = [];
    let isProcessingQueue = false;
    let streamingDone = false;

    // Function xử lý queue - stream từng dialogue một
    const processQueue = async () => {
      if (isProcessingQueue) return;
      isProcessingQueue = true;

      while (dialogueQueue.length > 0) {
        const item = dialogueQueue.shift()!;
        const formattedText = formatDialogueItem(item);
        fullScript += formattedText;
        
        console.log(">>> Streaming dialogue:", item.character);
        
        // Stream từng từ với delay
        await streamWords(formattedText, onWord, 25);
        
        onDialogueReceived?.(item);
      }

      isProcessingQueue = false;
    };

    // Đọc stream
    let rawJsonBuffer = ""; // Buffer cho raw JSON chunks
    const processedDialogues = new Set<string>(); // Track processed để tránh duplicate
    
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        streamingDone = true;
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      // Parse SSE events - split by double newline
      const events = buffer.split('\n\n');
      buffer = events.pop() || ""; // Giữ lại event chưa hoàn chỉnh

      for (const eventBlock of events) {
        const lines = eventBlock.split('\n');
        
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine.startsWith('data:')) continue;

          const jsonStr = trimmedLine.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr);
            const timestamp = new Date().toISOString();
            console.log(`🔔 [${timestamp}] Event: ${event.type}`);

            // ⚡ XỬ LÝ TYPE "DIALOGUE" VÀ "COMPLETE_DIALOGUE" - BỎ QUA "CHUNK"
            
            if (event.type === "metadata") {
              console.log("ℹ️  Metadata:", event.data);
            }
            else if (event.type === "chunk") {
              // BỎ QUA - không xử lý chunk
              // Đợi type "dialogue" hoặc "complete_dialogue" thay thế
            }
            else if (event.type === "dialogue") {
              // Direct dialogue event - XỬ LÝ NGAY
              const dialogue = event.data as ContinueDialogueItem;
              const key = `${dialogue.character}:${dialogue.line}`;
              
              if (!processedDialogues.has(key)) {
                processedDialogues.add(key);
                dialogueQueue.push(dialogue);
                console.log(`✅ [${timestamp}] NEW dialogue: ${dialogue.character}`);
                processQueue(); // Fire and forget
              }
            } 
            else if (event.type === "complete_dialogue") {
              // Complete array
              let addedCount = 0;
              for (const item of event.data) {
                const key = `${item.character}:${item.line}`;
                if (!processedDialogues.has(key)) {
                  processedDialogues.add(key);
                  dialogueQueue.push(item);
                  addedCount++;
                }
              }
              
              if (addedCount > 0) {
                console.log(`✅ [${timestamp}] NEW from complete_dialogue: ${addedCount} items`);
                processQueue();
              }
            }
            else if (event.type === "done") {
              console.log("🏁 Stream done");
            }
          } catch (parseError) {
            console.warn("⚠️  Failed to parse SSE:", jsonStr.substring(0, 50), parseError);
          }
        }
      }
    }

    // Đợi queue xử lý xong
    while (dialogueQueue.length > 0 || isProcessingQueue) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    return fullScript.trim() || "Alas, the muses are silent.";

  } catch (error) {
    console.error("API Error:", error);
    
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return "Cannot connect to API server at " + API_BASE_URL;
    }
    
    return `Error: ${error instanceof Error ? error.message : "Unknown error"}`;
  }
};

/**
 * Non-streaming version
 */
export const generateShakespeareanPlay = async (
  dialogues: DialogueLine[],
  context: DirectorContext
): Promise<string> => {
  const requestData = formatGenerateRequest(dialogues, context);
  console.log("Generated Request JSON:", JSON.stringify(requestData, null, 2));

  try {
    const response = await fetch(CONTINUE_SCENE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error Response:", errorText);
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: ApiResponse = await response.json();
    console.log("API Response:", data);

    if (!data.success) {
      throw new Error("API returned unsuccessful response");
    }

    let formattedScript = "";
    data.continue_dialogue.forEach((item) => {
      formattedScript += formatDialogueItem(item);
    });

    return formattedScript.trim() || "Alas, the muses are silent.";

  } catch (error) {
    console.error("API Error:", error);
    
    if (error instanceof TypeError && error.message.includes("fetch")) {
      return "Cannot connect to API server at " + API_BASE_URL;
    }
    
    return `Error: ${error instanceof Error ? error.message : "Unknown error"}`;
  }
};