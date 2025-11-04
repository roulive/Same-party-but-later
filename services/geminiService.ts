import { GoogleGenAI, Modality } from "@google/genai";

// Assume process.env.API_KEY is available in the environment
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // This is a fallback for development and should be handled by the execution environment.
  console.warn("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });
const model = 'gemini-2.5-flash-image';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove the data url prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};


export const generateAgedImage = async (
  base64ImageDataUrl: string,
  mimeType: string,
  agePrompt: string
): Promise<string> => {
  try {
    const base64Data = base64ImageDataUrl.split(',')[1];
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Make the person in this photo look like they are ${agePrompt}. Keep the background, style, and clothing as similar as possible to the original image.`,
          },
        ]
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const finishReason = response?.candidates?.[0]?.finishReason;
    if (finishReason === 'PROHIBITED_CONTENT') {
        console.error("Image generation blocked due to safety settings:", JSON.stringify(response, null, 2));
        throw new Error("Image generation was blocked due to safety settings. This can happen with photos of people. Please try a different photo.");
    }

    const imagePart = response?.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      const generatedBase64 = imagePart.inlineData.data;
      const generatedMimeType = imagePart.inlineData.mimeType;
      return `data:${generatedMimeType};base64,${generatedBase64}`;
    } else {
      console.error("Invalid response structure from Gemini API:", JSON.stringify(response, null, 2));
      throw new Error("The API did not return a valid image. Please try a different photo.");
    }
  } catch (error) {
    console.error("Error generating aged image:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("Failed to generate image. The model may not be able to process this photo.");
  }
};