import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for GoogleGenAI SDK
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// Global exception formatter to translate raw Gemini API quota exhaustion errors into informative user-friendly JSON
function formatAIError(err: any): { status: number; message: string } {
  const errMsg = err?.message || String(err);
  console.log('Error encountered while querying Gemini API models:', errMsg);

  const isQuota = errMsg.includes("RESOURCE_EXHAUSTED") ||
                  errMsg.includes("429") ||
                  errMsg.toLowerCase().includes("quota") ||
                  errMsg.toLowerCase().includes("limit") ||
                  errMsg.toLowerCase().includes("exhausted");

  if (isQuota) {
    return {
      status: 429,
      message: "The Gemini AI resource quota for this model has been temporarily exhausted. Please wait 45-60 seconds for the rate-limit bucket to empty, then try again. You can also configure your custom Gemini API key in Settings."
    };
  }

  // Parse embedded ApiError response objects if available
  try {
    const jsonMatch = errMsg.match(/ApiError:\s*(\{.*\})/s) || errMsg.match(/(\{.*\})/s);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[1]);
      const innerMessage = parsed?.error?.message;
      if (innerMessage) {
        const isInnerQuota = innerMessage.includes("RESOURCE_EXHAUSTED") || 
                            innerMessage.toLowerCase().includes("quota") || 
                            innerMessage.toLowerCase().includes("limit") ||
                            innerMessage.toLowerCase().includes("exhausted");
        if (isInnerQuota) {
          return {
            status: 429,
            message: "The Gemini AI resource quota for this model has been temporarily exhausted. Please wait 45-60 seconds for the rate-limit bucket to empty, then try again. You can also configure your custom Gemini API key in Settings."
          };
        }
        return {
          status: 500,
          message: innerMessage
        };
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }

  return {
    status: 500,
    message: errMsg || "An unexpected error was encountered by the clinician AI engine."
  };
}

// 1. Search Grounding route using gemini-2.5-flash with googleSearch tool
app.post('/api/gemini/search-grounding', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [
          {
            googleSearch: {}
          }
        ]
      }
    });

    const text = response.text || '';
    // Extract grounding URLs if available
    const searchChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const searchSources = searchChunks.map((chunk: any) => ({
      title: chunk.web?.title || 'Search Source',
      uri: chunk.web?.uri || ''
    })).filter((src: any) => src.uri);

    res.json({ text, sources: searchSources });
  } catch (err: any) {
    console.error('Search grounding error:', err);
    const formatted = formatAIError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Intelligence Route using correct model sizes based on complexity
app.post('/api/gemini/intelligence', async (req, res) => {
  try {
    const { prompt, complexity } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // gemini-3.1-pro-preview for complex, gemini-2.5-flash for general, gemini-3.1-flash-lite for fast
    let targetModel = 'gemini-2.5-flash';
    if (complexity === 'complex') {
      targetModel = 'gemini-3.1-pro-preview';
    } else if (complexity === 'fast') {
      targetModel = 'gemini-3.1-flash-lite';
    }

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: targetModel,
      contents: prompt
    });

    res.json({ text: response.text || '' });
  } catch (err: any) {
    console.error('Intelligence response error:', err);
    const formatted = formatAIError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Image Generation route using gemini-3-pro-image-preview
// Supports size (1K, 2K, 4K) and aspect ratios
app.post('/api/gemini/generate-image', async (req, res) => {
  try {
    const { prompt, size, aspectRatio } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const targetSize = size || '1K';
    const targetAspectRatio = aspectRatio || '1:1';

    const ai = getAI();
    let imageBase64 = '';
    let usedModel = 'gemini-3-pro-image-preview';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio: targetAspectRatio,
            imageSize: targetSize
          }
        }
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          imageBase64 = part.inlineData.data;
          break;
        }
      }
    } catch (primaryErr) {
      console.warn('Primary gemini-3-pro-image-preview failed, attempting fallback to gemini-3.1-flash-image', primaryErr);
      usedModel = 'gemini-3.1-flash-image';
      const responseFallback = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image',
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio: targetAspectRatio,
            imageSize: targetSize
          }
        }
      });

      const parts = responseFallback.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          imageBase64 = part.inlineData.data;
          break;
        }
      }
    }

    if (!imageBase64) {
      return res.status(500).json({ error: 'No image data was generated by the model' });
    }

    const imageUrl = `data:image/png;base64,${imageBase64}`;
    res.json({ imageUrl, model: usedModel });
  } catch (err: any) {
    console.error('Image generation error:', err);
    const formatted = formatAIError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Start integration setup
async function startServer() {
  // Vite dev server mounting or Production static files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server successfully started on port ${PORT}`);
  });
}

startServer();
