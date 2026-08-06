<div align="center">

# 👕 Gemini Mockup Studio

**AI Product Mockup Generator & Spatial Canvas Editor**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Canvas API](https://img.shields.io/badge/HTML5_Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

An AI-powered product mockup studio using **Google Gemini Multimodal APIs**. Design realistic product scenes for apparel (t-shirts, hoodies), digital devices (smartphones, laptops), packaging, and brand merchandise by compositing uploaded design graphics with AI-generated scenes.

</div>

---

## 🌟 Key Features

- 🖼️ **Spatial Canvas Editor**: Drag, rotate, scale, and place logo art onto product surfaces interactively.
- 🎨 **Brand Color Picker & Palette Match**: Syncs product color variants with your brand's palette.
- ⚡ **Batch Scene Generation**: Generate multiple studio scenes simultaneously (Urban Streetwear, Minimalist Studio, Desk Setup, Outdoor Nature).
- 🪄 **AI Scene Builder**: Type natural language scene descriptions to place products in realistic environments.
- 🎯 **Lighting & Shadow Fusion**: Merges original graphic artwork with generated surface shadows and reflections.

---

## 🏗️ Architecture & File Structure

```
gemini-mockup-studio/
├── src/
│   ├── components/
│   │   ├── SpatialCanvas.tsx        # Interactive product placement viewport & handles
│   │   ├── ProductCatalog.tsx       # Apparel, device, & packaging asset selector
│   │   ├── BrandColorPicker.tsx     # Custom color swatch & palette generator
│   │   ├── ScenePromptBuilder.tsx   # AI environment prompt builder widget
│   │   └── BatchGallery.tsx         # Multi-variant mockup download grid
│   ├── services/
│   │   ├── mockupGenerator.ts       # Gemini API image synthesis request handler
│   │   └── canvasCompositor.ts      # HTML5 Canvas texture blend mode engine
│   ├── types/
│   │   └── mockup.ts                # Product template & scene layout interfaces
│   ├── App.tsx                      # Primary application workspace
│   └── index.css                    # UI styles & dark theme tokens
├── package.json
└── vite.config.ts
```

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide React
- **Compositing**: HTML5 Canvas API & WebGL shaders
- **AI Core**: Google Gemini Multimodal APIs (`@google/genai`)
- **Build System**: Vite

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Google Gemini API Key ([Get API Key](https://aistudio.google.com/))

### Installation

1. **Clone Repository**
   ```bash
   git clone https://github.com/nurfarhad/gemini-mockup-studio.git
   cd gemini-mockup-studio
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create `.env.local`:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Launch Application**
   ```bash
   npm run dev
   ```

---

## 📜 License

MIT License © [Nur Farhad](https://github.com/nurfarhad)
