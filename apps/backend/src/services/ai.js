import dotenv from 'dotenv';
dotenv.config();

const AZURE_CONFIG = {
  endpoint: process.env.AZURE_OPENAI_ENDPOINT || 'https://gratech-aoai.openai.azure.com',
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-12-01-preview',
  deployments: {
    'gpt-4.1': process.env.MODEL_GPT_41 || 'gpt-41',
    'gpt-4o': process.env.MODEL_GPT_4O || 'gpt-4o',
    'o3-mini': process.env.MODEL_O3_MINI || 'o3-mini'
  }
};

if (!AZURE_CONFIG.apiKey) {
  console.warn('⚠️  AZURE_OPENAI_API_KEY not set. Set it in apps/backend/.env');
}

function buildUrl(deployment) {
  return `${AZURE_CONFIG.endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${AZURE_CONFIG.apiVersion}`;
}

/**
 * Chat completion with Azure OpenAI
 * @param {string} modelId - Model ID (gpt-4.1, gpt-4o, o3-mini)
 * @param {Array} messages - Chat messages
 * @param {Object} options - { temperature, max_tokens, stream }
 * @param {Response} res - Express response object (for streaming)
 */
export async function chatCompletion(modelId, messages, options = {}, res = null) {
  const deployment = AZURE_CONFIG.deployments[modelId] || modelId;
  const url = buildUrl(deployment);
  
  const { temperature = 0.7, max_tokens = 4096, stream = false } = options;
  
  console.log(`[AI] ${stream ? 'Stream' : 'Chat'} | Model: ${modelId} → Deployment: ${deployment}`);
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': AZURE_CONFIG.apiKey
    },
    body: JSON.stringify({
      messages,
      temperature,
      max_tokens,
      stream
    })
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('[AI Error]', errorText);
    throw new Error(`Azure OpenAI error: ${response.status} ${errorText}`);
  }
  
  // Non-streaming response
  if (!stream) {
    const data = await response.json();
    return {
      id: data.id,
      content: data.choices?.[0]?.message?.content || '',
      model: modelId,
      usage: data.usage
    };
  }
  
  // Streaming response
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
}

/**
 * Smart Router: Auto-select model based on content
 * @param {string} text - User input
 * @returns {string} - Recommended model ID
 */
export function smartRoute(text) {
  const t = text.toLowerCase();
  const arabicRegex = /[\u0600-\u06FF]/;
  
  // Arabic or long text → GPT-4.1 (best for Arabic)
  if (arabicRegex.test(text) || text.length > 500) {
    return 'gpt-4.1';
  }
  
  // Code-related → GPT-4o (fastest for code)
  if (t.includes('```') || t.includes('function') || t.includes('def ') || t.includes('code')) {
    return 'gpt-4o';
  }
  
  // Complex reasoning → O3-Mini
  if (t.includes('analyze') || t.includes('explain') || t.includes('why') || t.includes('how')) {
    return 'o3-mini';
  }
  
  // Default
  return 'gpt-4.1';
}
