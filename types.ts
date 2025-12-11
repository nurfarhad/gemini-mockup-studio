
export interface FileWithPreview {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export enum AspectRatio {
  SQUARE = "1:1",
  PORTRAIT = "3:4",
  LANDSCAPE = "4:3",
  WIDESCREEN = "16:9",
  MOBILE = "9:16"
}

export enum MaterialType {
  STANDARD = "Standard",
  MATTE = "Matte",
  GLOSSY = "Glossy",
  METALLIC = "Metallic",
  FABRIC = "Fabric"
}

export enum LightingType {
  NATURAL = "Natural",
  STUDIO = "Studio",
  WARM = "Warm",
  COOL = "Cool",
  NEON = "Neon"
}

export enum ModelTier {
  FAST = "gemini-2.5-flash-image", // Nano Banana
  PRO = "gemini-3-pro-image-preview" // Nano Banana Pro
}

export enum CameraAngle {
  AUTO = "Auto",
  EYE_LEVEL = "Eye Level",
  TOP_DOWN = "Top Down",
  ISOMETRIC = "Isometric",
  LOW_ANGLE = "Low Angle"
}

export enum DepthOfField {
  AUTO = "Auto",
  SHARP = "Deep (Everything in Focus)",
  BOKEH = "Shallow (Blurred Background)",
  MACRO = "Macro (Close-up Detail)"
}

export type ResolutionType = "1K" | "2K" | "4K";

export interface SpatialTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface MockupSettings {
  aspectRatio: AspectRatio;
  prompt: string;
  material?: MaterialType;
  lighting?: LightingType;
  blendStrength?: number;
  modelTier: ModelTier;
  resolution: ResolutionType;
  negativePrompt?: string;
  seed?: number;
  cameraAngle?: CameraAngle;
  depthOfField?: DepthOfField;
  
  // New Features
  brandColor?: string; // Hex code
  removeBackground?: boolean;
  transform?: SpatialTransform;
  compositeImage?: string; // The pre-composed base64 image
}

export interface MockupPreset {
  id: string;
  name: string;
  prompt: string;
  aspectRatio: AspectRatio;
  material?: MaterialType;
  lighting?: LightingType;
  thumbnail?: string;
}

export interface GenerateMockupResponse {
  imageUrl: string;
}

export interface MockupHistoryItem {
  id: string;
  imageUrl: string;
  timestamp: number;
  originalUrl?: string; // For comparison
}
