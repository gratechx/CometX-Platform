import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// File upload config
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// Azure Configuration
const AZURE_CONFIG = {
  // OpenAI endpoint for GPT models
  openaiEndpoint: process.env.AZURE_OPENAI_ENDPOINT || 'https://alshammaris-2770-resource.cognitiveservices.azure.com',
  // AI Foundry endpoint for Claude models
  foundryEndpoint: 'https://alshammaris-2770-resource.services.ai.azure.com',
  apiKey: process.env.AZURE_OPENAI_API_KEY || '',
  apiVersion: '2024-08-01-preview',
  deployments: {
    'gpt-4.1': { name: 'gpt-4.1', provider: 'openai' },
    'gpt-4o': { name: 'gpt-4o', provider: 'openai' },
    'claude-opus-4-5': { name: 'claude-opus-4-5', provider: 'anthropic' },
    'claude-sonnet-4-5': { name: 'claude-sonnet-4-5', provider: 'anthropic' },
    'DeepSeek-R1-0528': { name: 'DeepSeek-R1-0528', provider: 'openai' },
  },
};

// Helper: Check if model is Claude/Anthropic
function isClaudeModel(model) {
  const deployment = AZURE_CONFIG.deployments[model];
  return deployment?.provider === 'anthropic';
}

// Helper: Build Azure OpenAI URL
function buildAzureUrl(deployment) {
  const baseUrl = `${AZURE_CONFIG.openaiEndpoint}/openai/deployments/${deployment}/chat/completions`;
  return `${baseUrl}?api-version=${AZURE_CONFIG.apiVersion}`;
}

// Helper: Build Claude/Anthropic URL
function buildClaudeUrl() {
  return `${AZURE_CONFIG.foundryEndpoint}/anthropic/v1/messages`;
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
  });
});

// Get available models
app.get('/api/models', (req, res) => {
  const models = Object.keys(AZURE_CONFIG.deployments).map((id) => ({
    id,
    name: AZURE_CONFIG.deployments[id].name,
    provider: AZURE_CONFIG.deployments[id].provider,
    available: true,
  }));
  res.json(models);
});

// Non-streaming chat completion
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model, temperature = 0.7, max_tokens = 4096 } = req.body;

    if (!messages || !model) {
      return res.status(400).json({ error: 'Missing required fields: messages, model' });
    }

    const deploymentInfo = AZURE_CONFIG.deployments[model];
    const deployment = deploymentInfo?.name || model;

    // Handle Claude models differently
    if (isClaudeModel(model)) {
      const url = buildClaudeUrl();
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': AZURE_CONFIG.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: deployment,
          messages: messages.filter(m => m.role !== 'system').map(m => ({
            role: m.role,
            content: m.content,
          })),
          system: messages.find(m => m.role === 'system')?.content,
          temperature,
          max_tokens,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Claude API Error:', error);
        return res.status(response.status).json({ error: JSON.parse(error) });
      }

      const data = await response.json();
      const content = data.content?.[0]?.text || '';

      return res.json({
        id: data.id,
        content,
        model,
        usage: data.usage,
      });
    }

    // Handle OpenAI models
    const url = buildAzureUrl(deployment);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': AZURE_CONFIG.apiKey,
      },
      body: JSON.stringify({
        messages,
        temperature,
        max_tokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Azure API Error:', error);
      return res.status(response.status).json({ error: JSON.parse(error) });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    res.json({
      id: data.id,
      content,
      model,
      usage: data.usage,
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Streaming chat completion
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages, model, temperature = 0.7, max_tokens = 4096 } = req.body;

    if (!messages || !model) {
      return res.status(400).json({ error: 'Missing required fields: messages, model' });
    }

    const deploymentInfo = AZURE_CONFIG.deployments[model];
    const deployment = deploymentInfo?.name || model;

    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Handle Claude models differently
    if (isClaudeModel(model)) {
      const url = buildClaudeUrl();
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': AZURE_CONFIG.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: deployment,
          messages: messages.filter(m => m.role !== 'system').map(m => ({
            role: m.role,
            content: m.content,
          })),
          system: messages.find(m => m.role === 'system')?.content,
          temperature,
          max_tokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Claude Streaming Error:', error);
        res.write(`data: ${JSON.stringify({ error: error })}\n\n`);
        res.write('data: [DONE]\n\n');
        return res.end();
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          res.write('data: [DONE]\n\n');
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter((line) => line.trim() !== '');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              res.write('data: [DONE]\n\n');
              break;
            }

            try {
              const parsed = JSON.parse(data);
              // Claude uses different response format
              if (parsed.type === 'content_block_delta') {
                const delta = parsed.delta?.text || '';
                if (delta) {
                  res.write(`data: ${JSON.stringify({ delta })}\n\n`);
                }
              }
            } catch (e) {
              // Skip non-JSON chunks
            }
          }
        }
      }

      return res.end();
    }

    // Handle OpenAI models
    const url = buildAzureUrl(deployment);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': AZURE_CONFIG.apiKey,
      },
      body: JSON.stringify({
        messages,
        temperature,
        max_tokens,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Azure Streaming Error:', error);
      res.write(`data: ${JSON.stringify({ error: error })}\n\n`);
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        res.write('data: [DONE]\n\n');
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter((line) => line.trim() !== '');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          
          if (data === '[DONE]') {
            res.write('data: [DONE]\n\n');
            break;
          }

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            
            if (delta) {
              res.write(`data: ${JSON.stringify({ delta })}\n\n`);
            }
          } catch (e) {
            // Skip non-JSON chunks
          }
        }
      }
    }

    res.end();
  } catch (error) {
    console.error('Stream error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// File upload
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileId = uuidv4();
    const fileInfo = {
      id: fileId,
      name: req.file.originalname,
      size: req.file.size,
      type: req.file.mimetype,
      // In production, upload to Azure Blob Storage
      url: `/api/files/${fileId}`,
    };

    // Store file info temporarily (in production, use a database)
    // For now, we'll just return the info
    res.json(fileInfo);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Text-to-Speech (using Azure Speech Service)
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'ar-SA-HamedNeural' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Missing text' });
    }

    // Azure Speech Service endpoint
    const speechEndpoint = process.env.AZURE_SPEECH_ENDPOINT;
    const speechKey = process.env.AZURE_SPEECH_KEY;

    if (!speechEndpoint || !speechKey) {
      return res.status(503).json({ error: 'Speech service not configured' });
    }

    const ssml = `
      <speak version='1.0' xml:lang='ar-SA'>
        <voice xml:lang='ar-SA' name='${voice}'>
          ${text}
        </voice>
      </speak>
    `;

    const response = await fetch(`${speechEndpoint}/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': speechKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
      },
      body: ssml,
    });

    if (!response.ok) {
      throw new Error('TTS request failed');
    }

    const audioBuffer = await response.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    res.send(Buffer.from(audioBuffer));
  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Speech-to-Text (using Azure Speech Service)
app.post('/api/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file' });
    }

    const speechEndpoint = process.env.AZURE_SPEECH_ENDPOINT;
    const speechKey = process.env.AZURE_SPEECH_KEY;

    if (!speechEndpoint || !speechKey) {
      return res.status(503).json({ error: 'Speech service not configured' });
    }

    const response = await fetch(
      `${speechEndpoint}/speech/recognition/conversation/cognitiveservices/v1?language=ar-SA`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': speechKey,
          'Content-Type': 'audio/webm',
        },
        body: req.file.buffer,
      }
    );

    if (!response.ok) {
      throw new Error('STT request failed');
    }

    const data = await response.json();
    res.json({ text: data.DisplayText || data.NBest?.[0]?.Display || '' });
  } catch (error) {
    console.error('STT error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║                                                ║
║   🚀 GraTech AI Server                        ║
║   Running on http://localhost:${PORT}            ║
║                                                ║
║   📦 API Endpoints:                           ║
║   • POST /api/chat        - Chat completion   ║
║   • POST /api/chat/stream - Streaming chat    ║
║   • POST /api/upload      - File upload       ║
║   • POST /api/tts         - Text-to-Speech    ║
║   • POST /api/stt         - Speech-to-Text    ║
║   • GET  /api/models      - List models       ║
║   • GET  /api/health      - Health check      ║
║                                                ║
╚════════════════════════════════════════════════╝
  `);
});
