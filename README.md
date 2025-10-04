# HF Image Server

A simple Node.js server that generates images using Hugging Face's FLUX model. Includes a web interface for easy use.

## Quick Start

```bash
# Clone or download this folder
cd hf-image-server

# Install dependencies
npm install

# Get your Hugging Face token
# Go to https://huggingface.co/settings/tokens
# Create a new token (read access is enough)

# Add your token to .env file
echo "HF_TOKEN=hf_YOUR_TOKEN_HERE" > .env

# Start the server
npm start

# Open your browser
# Go to http://localhost:3000
```

That's it. The server runs on port 3000 by default.

## Features

**Web Interface**
- Clean, simple design that works on desktop and mobile
- Preset resolutions for common use cases
- Custom resolution input for any size up to 2048x2048
- Advanced settings panel with inference steps and seed control
- Shows metadata for generated images

**Resolution Presets**
- Square formats: 512×512, 768×768, 1024×1024
- Desktop: 1920×1080 (Full HD), 1366×768 (Laptop)
- Video: 1280×720 (HD)
- Portrait and Landscape orientations
- Custom input for any dimensions

**Generation Settings**
- Adjustable inference steps (1-8, default 4)
- Random or fixed seed for reproducibility
- Same seed + same prompt = identical image

**Technical Details**
- Uses FLUX.1-schnell model (optimized for speed)
- Returns base64 encoded images
- CORS enabled for cross-origin requests
- Works with free Hugging Face accounts

## API Usage

The server exposes a REST API endpoint for programmatic access.

### Generate Image

**Endpoint:** `POST /generate-image`

**Request body:**
```json
{
  "prompt": "A cyberpunk cat with neon eyes",
  "width": 1024,
  "height": 1024,
  "seed": 42,
  "num_inference_steps": 4
}
```

**Parameters:**
- `prompt` (required): Text description of the image
- `width` (optional): Image width in pixels, default 1024
- `height` (optional): Image height in pixels, default 1024  
- `seed` (optional): Fixed seed for reproducibility, random if not provided
- `num_inference_steps` (optional): Generation steps 1-8, default 4

**Response:**
```json
{
  "success": true,
  "image": "data:image/png;base64,...",
  "metadata": {
    "prompt": "...",
    "width": 1024,
    "height": 1024,
    "seed": 123456789,
    "steps": 4,
    "model": "FLUX.1-schnell"
  }
}
```

### Example with cURL

```bash
curl -X POST http://localhost:3000/generate-image \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A mountain landscape at sunset",
    "width": 1920,
    "height": 1080
  }'
```

### Health Check

```bash
curl http://localhost:3000/health
```

Returns server status and whether an API token is configured.

## Test Script

Run the included test to verify everything works:

```bash
npm test
```

This will generate a test image and save it to the current directory.

## Files

- `server.js` - Express server with image generation endpoint
- `index.html` - Web interface
- `.env` - Configuration file for your HF token
- `test.js` - Test script to verify functionality
- `package.json` - Dependencies and npm scripts

## Requirements

- Node.js 18 or higher
- A Hugging Face account (free)
- An API token from https://huggingface.co/settings/tokens

## Model Information

The server uses FLUX.1-schnell, which is:
- Fast (optimized for 4 inference steps)
- Free to use via the Hugging Face API
- Good quality for most use cases
- Supports resolutions from 256×256 to 2048×2048

## Troubleshooting

**Server won't start**
- Make sure you ran `npm install`
- Check that port 3000 is available (or set a different PORT in .env)

**Images fail to generate**
- Verify your HF_TOKEN is set correctly in .env
- Check the token has read permissions on huggingface.co
- Try a simple prompt first like "a cat"

**Generation is slow**
- First request takes longer (model needs to load)
- Keep inference steps at 4 for best speed
- Larger resolutions take more time

## Development

Run with auto-reload during development:
```bash
npm run dev
```

This uses Node's `--watch` flag to restart on file changes.

## License

Do whatever you want with this code.
