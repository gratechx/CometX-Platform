// Azure OpenAI API Service
// Supports: GPT-4, Claude (via Azure), DeepSeek

import { fetchEventSource } from '@microsoft/fetch-event-source';

// API Configuration
const API_BASE_URL = '/api';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatOptions {
  model: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

interface StreamCallbacks {
  onStart?: () => void;
  onToken?: (token: string) => void;
  onComplete?: (fullResponse: string) => void;
  onError?: (error: Error) => void;
}

// Non-streaming chat completion
export async function sendMessage(
  messages: ChatMessage[],
  options: ChatOptions
): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages,
      model: options.model,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 4096,
      stream: false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(`API Error (${response.status}): ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  return data.content || data.choices?.[0]?.message?.content || '';
}

// Streaming chat completion
export async function streamMessage(
  messages: ChatMessage[],
  options: ChatOptions,
  callbacks: StreamCallbacks
): Promise<void> {
  let fullResponse = '';

  callbacks.onStart?.();

  try {
    await fetchEventSource(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        model: options.model,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 4096,
        stream: true,
      }),
      onmessage(event) {
        if (event.data === '[DONE]') {
          callbacks.onComplete?.(fullResponse);
          return;
        }

        try {
          const data = JSON.parse(event.data);
          const token = data.delta || data.choices?.[0]?.delta?.content || '';
          if (token) {
            fullResponse += token;
            callbacks.onToken?.(token);
          }
        } catch {
          // Skip parsing errors for non-JSON chunks
        }
      },
      onerror(err) {
        callbacks.onError?.(err);
        throw err;
      },
    });
  } catch (error) {
    callbacks.onError?.(error as Error);
    throw error;
  }
}

// Upload file for analysis
export async function uploadFile(file: File): Promise<{ id: string; url: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload file');
  }

  return response.json();
}

// Text-to-Speech
export async function textToSpeech(text: string, voice?: string): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/tts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text, voice: voice || 'ar-SA-HamedNeural' }),
  });

  if (!response.ok) {
    throw new Error('TTS failed');
  }

  return response.blob();
}

// Speech-to-Text
export async function speechToText(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');

  const response = await fetch(`${API_BASE_URL}/stt`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('STT failed');
  }

  const data = await response.json();
  return data.text || '';
}

// Get available models
export async function getModels(): Promise<{ id: string; name: string }[]> {
  const response = await fetch(`${API_BASE_URL}/models`);
  if (!response.ok) {
    throw new Error('Failed to fetch models');
  }
  return response.json();
}

// Health check
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
