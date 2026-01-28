import { GoogleGenAI, Type } from "@google/genai";

export const analyzeImageForCaption = async (
  base64Data: string, 
  mimeType: string
): Promise<{ caption: string; hashtags: string[] }> => {
  // Access API key safely inside the function
  const apiKey = (typeof process !== 'undefined' && process.env && process.env.API_KEY) || '';

  // Check for key before initializing or calling API
  if (!apiKey) {
    console.warn("API Key is missing. Returning mock response.");
    return {
      caption: "Sharing this cool capture! 📸",
      hashtags: ["#instadrop", "#sharing", "#moments"]
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: "Analyze this image and generate a witty, cool, short social media caption (max 15 words) and 3 relevant hashtags. The user is sharing this via a digital drop tool."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: { type: Type.STRING },
            hashtags: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      caption: "Sharing this cool file!",
      hashtags: ["#sharing", "#airdrop", "#instadrop"]
    };
  }
};