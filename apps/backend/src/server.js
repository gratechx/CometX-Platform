import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    platform: 'GraTech Nexus AI',
    models: ['GPT-4.1', 'GPT-4o', 'O3-Mini']
  });
});

// Models endpoint
app.get('/api/models', async (req, res) => {
  const models = [
    {
      id: 'gpt-4.1',
      name: 'GPT-4.1',
      displayName: 'GPT-4.1 Turbo',
      provider: 'OpenAI',
      deployment: process.env.MODEL_GPT_41 || 'gpt-41',
      capabilities: ['chat', 'code', 'analysis', 'vision'],
      contextWindow: 128000,
      description: 'Most powerful OpenAI model',
      icon: '🧠',
      available: true
    },
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      displayName: 'GPT-4 Optimized',
      provider: 'OpenAI',
      deployment: process.env.MODEL_GPT_4O || 'gpt-4o',
      capabilities: ['chat', 'code', 'vision', 'speed'],
      contextWindow: 128000,
      description: 'Fast and efficient GPT-4',
      icon: '⚡',
      available: true
    },
    {
      id: 'o3-mini',
      name: 'O3-Mini',
      displayName: 'O3 Mini Reasoning',
      provider: 'OpenAI',
      deployment: process.env.MODEL_O3_MINI || 'o3-mini',
      capabilities: ['chat', 'reasoning', 'analysis'],
      contextWindow: 200000,
      description: 'Advanced reasoning model',
      icon: '🔬',
      available: true
    }
  ];
  
  res.json(models);
});

// Chat endpoint (non-streaming)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model = 'gpt-4.1', temperature = 0.7, max_tokens = 4096 } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }
    
    // Import AI service
    const { chatCompletion } = await import('./services/ai.js');
    const result = await chatCompletion(model, messages, { temperature, max_tokens, stream: false });
    
    res.json(result);
  } catch (error) {
    console.error('[Chat Error]', error);
    res.status(500).json({ error: error.message });
  }
});

// Streaming chat endpoint
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages, model = 'gpt-4.1', temperature = 0.7, max_tokens = 4096 } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.write(`data: ${JSON.stringify({ error: 'Messages required' })}\n\n`);
      res.write('data: [DONE]\n\n');
      return res.end();
    }
    
    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    
    const { chatCompletion } = await import('./services/ai.js');
    await chatCompletion(model, messages, { temperature, max_tokens, stream: true }, res);
    
  } catch (error) {
    console.error('[Stream Error]', error);
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/event-stream');
    }
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// Start HTTP server
const httpServer = createServer(app);

// WebSocket for real-time features
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

wss.on('connection', (ws) => {
  console.log('✅ WebSocket client connected');
  
  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString());
      // Handle real-time features (voice, live updates, etc.)
      ws.send(JSON.stringify({ type: 'ack', data: message }));
    } catch (error) {
      ws.send(JSON.stringify({ type: 'error', error: error.message }));
    }
  });
  
  ws.on('close', () => {
    console.log('❌ WebSocket client disconnected');
  });
});

httpServer.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║            GraTech Nexus AI Platform API                 ║
╠══════════════════════════════════════════════════════════╣
║  🚀 HTTP: http://localhost:${PORT}                          ║
║  🔌 WebSocket: ws://localhost:${PORT}/ws                    ║
║  🧠 Models: GPT-4.1, GPT-4o, O3-Mini                     ║
║  🌍 Region: UAE North                                    ║
╚══════════════════════════════════════════════════════════╝
  `);
});
