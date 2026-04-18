import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY não configurada nas variáveis de ambiente.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function chatWithAI(userMessage: string, chatHistory: any[], systemInstruction: string) {
  try {
    const ai = getAI();
    const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" }); // Using a more stable alias
    
    const response = await model.generateContent({
      contents: [
        ...chatHistory,
        { role: "user", parts: [{ text: userMessage }] }
      ],
      generationConfig: {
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

    const result = JSON.parse(response.response.text() || "{}");
    return result;
  } catch (error) {
    console.error("AI Error:", error);
    return { 
      reply: "Desculpe, tive um problema técnico ao acessar a IA. Verifique se a chave de API está configurada corretamente.", 
      extractedData: { isFinished: false } 
    };
  }
}
