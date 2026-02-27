
import { GoogleGenAI, Type } from "@google/genai";
import { ForensicAnalysis } from "../types";

/**
 * Resizes an image to a smaller dimension to ensure stability.
 * 768px is the optimal balance for Gemini's vision capabilities and token efficiency.
 */
const resizeImage = (file: File, maxDimension: number = 768): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height *= maxDimension / width;
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width *= maxDimension / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject("Canvas context failed");
        ctx.drawImage(img, 0, 0, width, height);
        // Reduce quality slightly to keep the payload size optimal
        resolve(canvas.toDataURL('image/jpeg', 0.7).split(',')[1]);
      };
      img.onerror = () => reject("Image load error");
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject("File read error");
  });
};

export const runEnsembleForensics = async (file: File, retryCount = 0): Promise<ForensicAnalysis> => {
  const ai = new GoogleGenAI({ 
  apiKey: import.meta.env.VITE_GEMINI_API_KEY 
});
  
  // Resize image to ensure stability and reduce token overhead
  const base64Data = await resizeImage(file);

  const prompt = `
    ROLE: EXPERT FORENSIC FUSION ENGINE
    TASK: Analyze the provided image for digital manipulation (AI generation, cloning, splicing, or metadata tampering).
    
    SPECIALIZED SIGNALS TO EVALUATE:
    1. Pixel-Level CNN: Patching, cloning, and resampling artifacts.
    2. GAN/Diffusion: Frequency artifacts and "uncanny" textures.
    3. PRNU Noise: Sensor pattern noise inconsistencies.
    4. Geometric: Shadow/perspective alignment.
    
    STRICT CONSTRAINTS:
    - Your output MUST be a COMPLETE, valid JSON object matching the provided schema.
    - DO NOT include ANY base64 strings or raw image data in your response fields.
    - DO NOT truncate the JSON. Finish the object completely.
    - Be highly technical and concise in your reasoning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        // Setting a thinking budget helps the model pre-calculate values before writing JSON
        thinkingConfig: { thinkingBudget: 1024 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            probability: { type: Type.NUMBER, description: "Anomaly score (0-100)" },
            verdict: { type: Type.STRING, enum: ["AUTHENTIC", "SUSPICIOUS", "MANIPULATED"] },
            confidence: { type: Type.NUMBER },
            ensemble: {
              type: Type.OBJECT,
              properties: {
                pixelCnn: { type: Type.NUMBER },
                ganDiffusion: { type: Type.NUMBER },
                prnuNoise: { type: Type.NUMBER },
                geometricConsistency: { type: Type.NUMBER },
                metadataIntegrity: { type: Type.NUMBER },
                resamplingTraces: { type: Type.NUMBER }
              },
              required: ["pixelCnn", "ganDiffusion", "prnuNoise", "geometricConsistency", "metadataIntegrity", "resamplingTraces"]
            },
            reasoning: { type: Type.ARRAY, items: { type: Type.STRING } },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  location: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] }
                },
                required: ["type", "location", "severity"]
              }
            },
            technicalBrief: { type: Type.STRING }
          },
          required: ["probability", "verdict", "confidence", "ensemble", "reasoning", "findings", "technicalBrief"]
        }
      }
    });

    const text = response.text || "{}";
    
    // Clean up potential Markdown formatting or extra whitespace
    let cleanJson = text.trim();
    if (cleanJson.startsWith("```json")) {
      const start = cleanJson.indexOf("{");
      const end = cleanJson.lastIndexOf("}") + 1;
      cleanJson = cleanJson.substring(start, end);
    }
    
    try {
      return JSON.parse(cleanJson);
    } catch (parseError) {
      console.error("Malformed JSON detected. Raw output length:", text.length);
      if (retryCount < 1) {
        console.warn("Attempting forensic recovery (Retry 1)...");
        return runEnsembleForensics(file, retryCount + 1);
      }
      throw new Error("The intelligence mesh returned a truncated report. The data payload was likely too complex for a single pass.");
    }
  } catch (error: any) {
    if (retryCount < 1 && (error?.message?.includes('JSON') || error?.message?.includes('Unterminated'))) {
      return runEnsembleForensics(file, retryCount + 1);
    }
    console.error("Ensemble Fusion Critical Error:", error);
    throw error;
  }
};
