
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import { MockupSettings, FileWithPreview, ModelTier, DesignStyle } from '../types';

const getClient = () => {
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) throw new Error("API Key is missing.");
    return new GoogleGenAI({ apiKey });
}

export const enhancePrompt = async (originalPrompt: string): Promise<string> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `you are an expert prompt engineer for ai image generators.
            rewrite the following prompt to be more descriptive, focusing on lighting, texture, camera angle, and realism for a product photography shot. 
            keep it concise but impactful. do not use markdown.
            
            original prompt: "${originalPrompt}"
            
            return only the enhanced prompt text.`
        });
        return response.text?.trim() || originalPrompt;
    } catch (e) {
        console.error("Enhance prompt failed", e);
        return originalPrompt;
    }
};

export const generateMockup = async (
  designImage: FileWithPreview,
  referenceImages: FileWithPreview[], 
  settings: MockupSettings
): Promise<string[]> => {
  const ai = getClient();

  // Use the selected model tier or default to Fast
  const selectedModel = settings.modelTier || ModelTier.FAST;
  const isPro = selectedModel === ModelTier.PRO;

  const promises = referenceImages.map(async (refImg) => {
      // Determine if we have a composite image (from canvas editor)
      const hasComposite = !!settings.compositeImage;
      
      const basePrompt = `
        you are an expert product photographer using a ${settings.cameraAngle?.toLowerCase() || 'standard'} lens.
        
        task:
        create a photorealistic product mockup.
        
        inputs:
        ${hasComposite 
          ? '1. composite guide (first image): a rough collage showing the exact position of the design on the object. follow this layout precisely.' 
          : '1. design/artwork (first image) \n 2. reference object (second image)'
        }
        
        requirements:
        - warping: the design must wrap perfectly around the object's curves and perspective.
        - lighting: match ${settings.lighting?.toLowerCase() || 'natural'} lighting. ${settings.lighting === 'Directional' ? `primary light source azimuth: ${settings.lightAngle || 0} degrees, shadow softness: ${settings.shadowSoftness || 50}%.` : ''} shadows must fall naturally on the design.
        - material: ${settings.material?.toLowerCase() || 'standard'} finish. ${settings.material === 'Metallic Foil' ? 'use high-contrast reflective highlights.' : ''} ${settings.material === 'Embossed' ? 'apply a physical 3d elevation effect to the design edges.' : ''} ${settings.material === 'Debossed' ? 'apply a physical 3d recession effect into the material.' : ''}
        - brand identity: ${settings.brandColor ? `synthesize the primary object color using hex: ${settings.brandColor}.` : ''}
        - blend: ${settings.blendStrength || 85}% opacity.
        - depth of field: ${settings.depthOfField?.toLowerCase() || 'auto'}.
        ${settings.maskImage ? '- masked inpainting: an inpainting mask is provided. only modify the content within the masked area.' : ''}
        ${settings.removeBackground ? '- important: the design image has a background that should be treated as transparent. extract the logo/subject only.' : ''}
        
        user instructions: ${settings.prompt || 'none'}
        
        ${settings.negativePrompt ? `negative prompt (avoid): ${settings.negativePrompt}` : ''}
        
        output high-fidelity photography.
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
  const ai = getClient();

  const prompt = `
    edit this image based on the user instruction.
    instruction: "${instruction}"
    maintain the photorealism and style of the original.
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
  const ai = getClient();
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', 
    contents: {
      parts: [{ text: `generate a high-quality, professional product photography background/object. ${prompt}. ensure it is clean, well-lit, and suitable for placing a logo or design on.` }]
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

export const generateDesignImage = async (prompt: string, style?: DesignStyle): Promise<string> => {
    const ai = getClient();
    
    const stylePrompt = style ? `Style: ${style}` : 'Style: Flat design, vector style';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [{ text: `generate a high-quality graphic design, logo, or pattern. ${stylePrompt}. context: ${prompt}. white background.` }]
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
  const ai = getClient();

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
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `you are an expert ai assistant for a mockup generator app.`,
      tools: [{ functionDeclarations: [updatePromptTool] }],
    },
  });
};
