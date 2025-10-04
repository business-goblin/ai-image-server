import express from 'express';
import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';

// Load environment variables
dotenv.config();

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Hugging Face client
const hf = new HfInference(process.env.HF_TOKEN);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Serve GUI at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * POST /generate-image
 * Generate an image from a text prompt
 * Body: { prompt: string, width?: number, height?: number, seed?: number, num_inference_steps?: number }
 */
app.post('/generate-image', async (req, res) => {
  try {
    const { 
      prompt, 
      width = 1024, 
      height = 1024,
      seed = null,
      num_inference_steps = 4  // Default for Schnell
    } = req.body;

    // Validate prompt
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ 
        error: 'Prompt is required and must be a string' 
      });
    }

    // Validate dimensions (be more flexible with sizes)
    const minSize = 256;
    const maxSize = 2048;
    
    // Clamp to valid range and round to nearest 8 for better compatibility
    const w = Math.round(Math.max(minSize, Math.min(maxSize, width)) / 8) * 8;
    const h = Math.round(Math.max(minSize, Math.min(maxSize, height)) / 8) * 8;

    // Generate random seed if not provided
    const actualSeed = seed || Math.floor(Math.random() * 2147483647);

    console.log(`Generating: "${prompt}" | ${w}x${h} | Seed: ${actualSeed} | Steps: ${num_inference_steps}`);

    // Generate image using Flux Schnell
    const imageBlob = await hf.textToImage({
      model: 'black-forest-labs/FLUX.1-schnell',
      inputs: prompt,
      parameters: {
        width: w,
        height: h,
        num_inference_steps: num_inference_steps,
        seed: actualSeed
      }
    });

    // Convert to base64
    const buffer = Buffer.from(await imageBlob.arrayBuffer());
    const base64 = buffer.toString('base64');

    res.json({
      success: true,
      image: `data:image/png;base64,${base64}`,
      metadata: {
        prompt,
        width: w,
        height: h,
        seed: actualSeed,
        steps: num_inference_steps,
        model: 'FLUX.1-schnell'
      }
    });

  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate image',
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    model: 'FLUX.1-schnell',
    hasToken: !!process.env.HF_TOKEN 
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 Server running!');
  console.log(`\n📱 Web GUI: http://localhost:${PORT}`);
  console.log(`🔧 API endpoint: http://localhost:${PORT}/generate-image`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  
  if (!process.env.HF_TOKEN) {
    console.warn('\n⚠️  Warning: HF_TOKEN not found in environment');
    console.warn('Get your token at: https://huggingface.co/settings/tokens');
  } else {
    console.log('\n✅ Ready to generate images!');
  }
});
