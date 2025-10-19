export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
    role: ChatRole;
    content: string;
    images?: string[]; //Base64 strings
}

export interface ChatRequest {
    conversationId: string;
    model: string;
    messages: ChatMessage[];
}

export interface ChatUsage {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
}

export interface ChatResponse {
    message: ChatMessage;
    usage?: ChatUsage;
}

export interface ModelInfo {
    id: string;
    label: string;
}

export interface ModelsResponse {
    models: ModelInfo[];
}

export interface Conversation {
    id: string;
    model: string;
    messages: ChatMessage[];
    title?: string;
    createdAt: number;
    updatedAt: number;
}

export interface PersistState {
    conversations: Record<string, Conversation>;
    activeConversationId: string | null;
}
