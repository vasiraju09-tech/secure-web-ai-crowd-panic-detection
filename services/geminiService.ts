
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeScene(imageDataBase64: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: imageDataBase64.split(',')[1],
              },
            },
            {
              text: "Analyze this crowd scene. Identify major objects/people. Describe the situation. Provide a short advisory protocol based on what you see. Focus on safety and security. Return JSON."
            }
          ],
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objects: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of objects or categories of people detected"
            },
            situation: {
              type: Type.STRING,
              description: "A summary of the current situation"
            },
            recommendation: {
              type: Type.STRING,
              description: "Safety protocol or advice"
            }
          },
          required: ["objects", "situation", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text) as { objects: string[], situation: string, recommendation: string };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
}
