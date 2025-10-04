#!/usr/bin/env node

// Simple test script for the image generation server
import fs from 'fs';

const SERVER_URL = 'http://localhost:3000';

async function testServer() {
  console.log('Testing HF Image Server...\n');

  // Test health endpoint
  try {
    const healthRes = await fetch(`${SERVER_URL}/health`);
    const health = await healthRes.json();
    console.log('✓ Health check:', health);
    
    if (!health.hasToken) {
      console.error('\n✗ No HF_TOKEN detected. Add your token to .env file.');
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ Server not running. Start with: npm start');
    process.exit(1);
  }

  // Test image generation
  console.log('\nGenerating test image...');
  
  try {
    const response = await fetch(`${SERVER_URL}/generate-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'A minimalist logo of a mountain at sunset',
        width: 512,
        height: 512,
        seed: 42,  // Fixed seed for reproducibility
        num_inference_steps: 4
      })
    });

    const result = await response.json();
    
    if (result.success) {
      // Save test image
      const base64Data = result.image.replace(/^data:image\/png;base64,/, '');
      const filename = `test-${Date.now()}.png`;
      
      fs.writeFileSync(filename, base64Data, 'base64');
      console.log(`✓ Image saved as ${filename}`);
      console.log(`  Dimensions: ${result.metadata.width}x${result.metadata.height}`);
      console.log(`  Seed: ${result.metadata.seed}`);
      console.log(`  Steps: ${result.metadata.steps}`);
    } else {
      console.error('✗ Generation failed:', result.error);
    }
  } catch (error) {
    console.error('✗ Request failed:', error.message);
  }
}

testServer();
