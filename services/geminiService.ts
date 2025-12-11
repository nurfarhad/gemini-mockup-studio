
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import { MockupSettings, FileWithPreview, ModelTier } from '../types';

export const generateMockup = async (
  designImage: FileWithPreview,
  referenceImages: FileWithPreview[], 
  settings: MockupSettings
): Promise<string[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });

  // Use the selected model tier or default to Fast
  const selectedModel = settings.modelTier || ModelTier.FAST;
  const isPro = selectedModel === ModelTier.PRO;

  const promises = referenceImages.map(async (refImg) => {
      // Determine if we have a composite image (from canvas editor)
      const hasComposite = !!settings.compositeImage;
      
      const basePrompt = `
        You are an expert product photographer using a ${settings.cameraAngle || 'Standard'} lens.
        
        TASK:
        Create a photorealistic product mockup.
        
        INPUTS:
        ${hasComposite 
          ? '1. COMPOSITE GUIDE (First image): A rough collage showing the exact position of the design on the object. FOLLOW THIS LAYOUT PRECISELY.' 
          : '1. Design/Artwork (First image) \n 2. Reference Object (Second image)'
        }
        
        REQUIREMENTS:
        - Warping: The design must wrap perfectly around the object's curves and perspective.
        - Lighting: Match ${settings.lighting || 'Natural'} lighting. Shadows must fall naturally on the design.
        - Material: ${settings.material || 'Standard'} finish. ${settings.brandColor ? `Exact Color Hex: ${settings.brandColor}` : ''}.
        - Blend: ${settings.blendStrength || 85}% opacity.
        - Depth of Field: ${settings.depthOfField || 'Auto'}.
        ${settings.removeBackground ? '- IMPORTANT: The design image has a background that should be treated as TRANSPARENT. Extract the logo/subject only.' : ''}
        
        USER INSTRUCTIONS: ${settings.prompt || 'None'}
        
        ${settings.negativePrompt ? `NEGATIVE PROMPT (AVOID): ${settings.negativePrompt}` : ''}
        
        Output high-fidelity photography.
      `;

      try {
        const config: any = {
           imageConfig: {
             aspectRatio: settings.aspectRatio,
           }
        };

        if (isPro) {
            config.imageConfig.imageSize = settings.resolution || '1K';
        }
        
        if (settings.seed) {
           config.seed = settings.seed;
        }

        const parts: any[] = [{ text: basePrompt }];

        // If composite exists, we prioritize it as the main visual guide
        if (hasComposite && settings.compositeImage) {
            parts.push({ inlineData: { mimeType: 'image/png', data: settings.compositeImage } });
            // We also send the raw design so it knows the high-res details
            parts.push({ inlineData: { mimeType: designImage.mimeType, data: designImage.base64 } });
        } else {
             parts.push({ inlineData: { mimeType: designImage.mimeType, data: designImage.base64 } });
             parts.push({ inlineData: { mimeType: refImg.mimeType, data: refImg.base64 } });
        }

        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: { parts },
          config: config
        });

        if (response.candidates && response.candidates.length > 0) {
          const parts = response.candidates[0].content?.parts;
          if (parts) {
            for (const part of parts) {
              if (part.inlineData && part.inlineData.data) {
                return `data:image/png;base64,${part.inlineData.data}`;
              }
            }
          }
        }
        throw new Error("No image generated.");
      } catch (error) {
        console.error("Error generating individual mockup", error);
        throw error;
      }
  });

  return Promise.all(promises);
};

export const refineMockup = async (
    currentImageBase64: string, 
    instruction: string,
    settings: MockupSettings
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Edit this image based on the user instruction.
    Instruction: "${instruction}"
    Maintain the photorealism and style of the original.
  `;
  
  // Use the same model setting as the main generation
  const selectedModel = settings.modelTier || ModelTier.FAST;
  const isPro = selectedModel === ModelTier.PRO;
  
  const config: any = {
     imageConfig: { aspectRatio: settings.aspectRatio } // Keep same aspect
  };
   if (isPro) config.imageConfig.imageSize = settings.resolution || '1K';

  // Strip prefix if exists
  const base64Data = currentImageBase64.replace(/^data:image\/\w+;base64,/, "");

  const response = await ai.models.generateContent({
      model: selectedModel,
      contents: {
          parts: [
              { text: prompt },
              { inlineData: { mimeType: 'image/png', data: base64Data } }
          ]
      },
      config: config
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("Failed to refine image.");
};

export const generateReferenceImage = async (prompt: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");
  const ai = new GoogleGenAI({ apiKey });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', 
    contents: {
      parts: [{ text: `Generate a high-quality, professional product photography background/object. ${prompt}. Ensure it is clean, well-lit, and suitable for placing a logo or design on.` }]
    },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
      for (const part of parts) {
          if (part.inlineData && part.inlineData.data) return part.inlineData.data;
      }
  }
  throw new Error("Failed to generate scene image.");
};

export const generateDesignImage = async (prompt: string): Promise<string> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key is missing.");
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [{ text: `Generate a high-quality graphic design, logo, or pattern. Style: ${prompt}. Flat design, vector style, white background.` }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
  
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData && part.inlineData.data) return part.inlineData.data;
        }
    }
    throw new Error("Failed to generate design image.");
  };

export const createChatSession = (): Chat => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");
  const ai = new GoogleGenAI({ apiKey });

  const updatePromptTool: FunctionDeclaration = {
    name: "updatePromptInstructions",
    description: "Updates the 'Additional Instructions' field in the mockup configuration with a refined prompt.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        instructions: {
          type: Type.STRING,
          description: "The refined text instructions for the mockup generator.",
        },
      },
      required: ["instructions"],
    },
  };

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are an expert AI assistant for a Mockup Generator app.`,
      tools: [{ functionDeclarations: [updatePromptTool] }],
    },
  });
};
