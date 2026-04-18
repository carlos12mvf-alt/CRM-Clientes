import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function chatWithAI(userMessage: string, chatHistory: any[], systemInstruction: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...chatHistory,
        { role: "user", parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: "The message to send back to the user" },
            extractedData: {
              type: Type.OBJECT,
              properties: {
                propertyType: { type: Type.STRING },
                serviceType: { type: Type.STRING },
                size: { type: Type.STRING },
                deadline: { type: Type.STRING },
                neighborhood: { type: Type.STRING },
                isFinished: { type: Type.BOOLEAN, description: "Set to true if all questions have been answered" }
              }
            }
          },
          required: ["reply", "extractedData"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result;
  } catch (error) {
    console.error("AI Error:", error);
    return { reply: "Desculpe, tive um problema técnico. Pode repetir?", extractedData: {} };
  }
}
