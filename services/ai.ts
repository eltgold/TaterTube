import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini with the user provided key
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'AIzaSyDVcFhERQvxsfbVsjYZSFqW--Kwj2-PMK8' });

export interface SafeSearchAnalysis {
  isCensored: boolean;
  reason?: string;
}

// === Rate Limiting Queue & Circuit Breaker ===
// The API has strict quotas (15 RPM for free tier). 
// We must space requests out significantly to avoid "Resource Exhausted" errors.
const queue: (() => Promise<void>)[] = [];
let activeRequests = 0;
// 4000ms = 1 request every 4 seconds = 15 requests per minute. 
// This is the safe limit for the free tier.
const MIN_REQUEST_DELAY = 4000; 

let isCircuitOpen = false; // If true, stop hitting the API completely
let circuitResetTimer: ReturnType<typeof setTimeout> | null = null;

const processQueue = async () => {
  // If circuit is broken (quota exceeded), drain the queue immediately
  // effectively skipping AI checks for pending items so they render normally.
  if (isCircuitOpen) {
    while(queue.length > 0) {
        const task = queue.shift();
        if(task) task(); 
    }
    return;
  }

  if (activeRequests > 0 || queue.length === 0) return;
  
  activeRequests++;
  const task = queue.shift();
  
  if (task) {
    try {
        await task();
    } catch (e) {
        // Task errors are handled inside the task wrapper usually
        console.warn("Queue processing warning", e);
    }
  }

  // Cooldown
  setTimeout(() => {
    activeRequests--;
    processQueue();
  }, MIN_REQUEST_DELAY);
};

const triggerCircuitBreaker = () => {
    if (isCircuitOpen) return;
    console.warn("⚠️ API Quota Exceeded (429). Pausing AI checks for 60 seconds to relieve stress.");
    isCircuitOpen = true;
    
    // Drain pending tasks immediately so user sees content
    processQueue();
    
    // Try to reset after 1 minute
    if (circuitResetTimer) clearTimeout(circuitResetTimer);
    circuitResetTimer = setTimeout(() => {
        isCircuitOpen = false;
        // We don't auto-resume processing here because the queue is empty, 
        // but new items will be allowed.
    }, 60000);
};

const getBase64FromUrl = async (url: string): Promise<string> => {
  try {
      // Proxying via a CORS-friendly method might be needed in production, 
      // but standard fetch often works with Invidious images as they are permissive.
      const response = await fetch(url, { mode: 'cors', credentials: 'omit' }); 
      if (!response.ok) return "";
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            resolve(base64String.split(',')[1]); 
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
  } catch (e) {
      return "";
  }
};

export const analyzeThumbnailSafeSearch = async (imageUrl: string): Promise<SafeSearchAnalysis> => {
  return new Promise((resolve) => {
    const task = async () => {
        // 1. Circuit Breaker Check
        if (isCircuitOpen) {
            resolve({ isCensored: false }); // Fail safe (allow content)
            return;
        }

        try {
            const base64Data = await getBase64FromUrl(imageUrl);
            
            if (!base64Data) {
                resolve({ isCensored: false });
                return;
            }

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        {
                            inlineData: {
                                mimeType: 'image/jpeg',
                                data: base64Data
                            }
                        },
                        {
                            text: 'Does this image contain the word "censored" written on it in any language, or is the content heavily blurred/pixelated specifically to hide sensitive content? Return JSON.'
                        }
                    ]
                },
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            isCensored: { type: Type.BOOLEAN },
                            reason: { type: Type.STRING }
                        }
                    }
                }
            });
            
            const result = JSON.parse(response.text || '{}');
            resolve({
                isCensored: result.isCensored || false,
                reason: result.reason
            });

        } catch (error: any) {
            const msg = error.message || '';
            const status = error.status || 0;
            
            // Check for 429 Resource Exhausted
            if (status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
                triggerCircuitBreaker();
            } else {
                // Quietly log other errors
                // console.warn("AI Analysis skipped:", msg);
            }
            
            // Always resolve default safe so UI doesn't hang
            resolve({ isCensored: false });
        }
    };

    queue.push(task);
    processQueue();
  });
};