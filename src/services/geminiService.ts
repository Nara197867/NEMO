import { GoogleGenAI } from "@google/genai";

export async function describeMarineImage(base64Image: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = "gemini-3-flash-preview";

  const prompt = "You are an expert marine biologist. Describe what is in this photo taken from a submarine. Identify any sea creatures, plants, or interesting geological features. Keep it concise but educational.";

  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image.split(',')[1] || base64Image,
    },
  };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [imagePart, { text: prompt }] },
    });
    return response.text || "No description available.";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "Failed to analyze image.";
  }
}

export async function detectObjects(base64Image: string): Promise<"OBJECT_DETECTED" | "CLEAR_PATH"> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = "gemini-3-flash-preview";

  const prompt = "You are a submarine navigation AI. Analyze this camera feed. YOUR PRIMARY TASK is to distinguish between 'Camera Movement' and 'Real Objects'. If the submarine is moving, you will see the sea floor or water move - this is NOT an object. Ignore motion blur or background scrolling. ANSWER 'OBJECT_DETECTED' ONLY IF you see a distinct fish, shark, rocks, or debris that is a physical obstacle. IF you only see water, sand, seabed, or movement blur, answer 'CLEAR_PATH'. Output ONLY one of these two strings.";

  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image.split(',')[1] || base64Image,
    },
  };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [imagePart, { text: prompt }] },
    });
    const text = response.text?.trim().toUpperCase();
    return text?.includes("OBJECT_DETECTED") ? "OBJECT_DETECTED" : "CLEAR_PATH";
  } catch (error) {
    console.error("Detection Error:", error);
    return "CLEAR_PATH";
  }
}
