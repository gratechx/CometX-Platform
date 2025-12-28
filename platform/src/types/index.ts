// Types for the AI Chat Platform

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model?: string;
  timestamp: Date;
  isStreaming?: boolean;
  attachments?: Attachment[];
  error?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'text' | 'code' | 'other';
  size: number;
  url?: string;
  content?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: Date;
  updatedAt: Date;
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  provider: 'azure' | 'openai' | 'anthropic';
  capabilities: ModelCapability[];
  maxTokens: number;
  contextWindow: number;
  isAvailable: boolean;
}

export type ModelCapability = 
  | 'chat'
  | 'vision'
  | 'code'
  | 'analysis'
  | 'reasoning'
  | 'creative'
  | 'multilingual'
  | 'voice';

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  language: 'ar' | 'en' | 'fr' | 'es' | 'de';
  defaultModel: string;
  streamingEnabled: boolean;
  soundEnabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  sendOnEnter: boolean;
  showTimestamps: boolean;
  compactMode: boolean;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  preferences: Settings;
}

export interface ChatState {
  conversations: Conversation[];
  currentConversationId: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  settingsOpen: boolean;
  modelSelectorOpen: boolean;
  isMobile: boolean;
}

// API Types
export interface ChatRequest {
  messages: Array<{ role: string; content: string }>;
  model: string;
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatResponse {
  id: string;
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChunk {
  id: string;
  delta: string;
  done: boolean;
}

// Event Types
export interface ChatEvent {
  type: 'message' | 'typing' | 'error' | 'connected' | 'disconnected';
  payload?: unknown;
}
