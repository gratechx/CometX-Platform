import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Azure OpenAI Configuration - GraTech AOAI (UAE North)
const AZURE_CONFIG = {
  endpoint: process.env.AZURE_OPENAI_ENDPOINT || 'https://gratech-aoai.openai.azure.com',
  apiKey: process.env.AZURE_OPENAI_API_KEY || 'YOUR_AZURE_OPENAI_KEY_HERE',
  apiVersion: '2024-12-01-preview',
  deployments: {
    'gpt-4.1': 'gpt-41',
    'gpt-4o': 'gpt-4o',
    'o3-mini': 'o3-mini',
  },
};

// Build Azure OpenAI URL
function buildUrl(deployment) {
  return `${AZURE_CONFIG.endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${AZURE_CONFIG.apiVersion}`;
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    models: Object.keys(AZURE_CONFIG.deployments),
  });
});

// Get available models
app.get('/api/models', (req, res) => {
  const models = Object.entries(AZURE_CONFIG.deployments).map(([id, deployment]) => ({
    id,
    deployment,
    available: true,
  }));
  res.json(models);
});

// Non-streaming chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model, temperature = 0.7, max_tokens = 4096 } = req.body;

    if (!messages || !model) {
      return res.status(400).json({ error: 'Missing required fields: messages, model' });
    }

    const deployment = AZURE_CONFIG.deployments[model] || model;
    const url = buildUrl(deployment);

    console.log(`[Chat] Model: ${model} -> Deployment: ${deployment}`);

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
      const errorText = await response.text();
      console.error('[Chat Error]', errorText);
      return res.status(response.status).json({ error: errorText });
    }

    const data = await response.json();
    res.json({
      id: data.id,
      content: data.choices?.[0]?.message?.content || '',
      model,
      usage: data.usage,
    });

  } catch (error) {
    console.error('[Chat Exception]', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Streaming chat
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages, model, temperature = 0.7, max_tokens = 4096 } = req.body;

    if (!messages || !model) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.write(`data: ${JSON.stringify({ error: 'Missing required fields' })}\n\n`);
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    const deployment = AZURE_CONFIG.deployments[model] || model;
    const url = buildUrl(deployment);

    console.log(`[Stream] Model: ${model} -> Deployment: ${deployment}`);

    // Set SSE headers FIRST
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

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
      const errorText = await response.text();
      console.error('[Stream Error]', errorText);
      res.write(`data: ${JSON.stringify({ error: errorText })}\n\n`);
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
      const lines = chunk.split('\n').filter(line => line.trim() !== '');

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
    console.error('[Stream Exception]', error.message);
    
    // Make sure headers are set
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/event-stream');
    }
    
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                   NexusAI API Server                     ║
╠══════════════════════════════════════════════════════════╣
║  🚀 Server running on http://localhost:${PORT}              ║
║  🧠 Azure OpenAI Endpoint configured                     ║
║  📦 Models: ${Object.keys(AZURE_CONFIG.deployments).join(', ')}          ║
╚══════════════════════════════════════════════════════════╝
  `);
});
