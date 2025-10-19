import type { ChatRequest, ModelsResponse } from '../types/chat';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

async function handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
}

export async function fetchModels(): Promise<ModelsResponse> {
    const res = await fetch(`${API_BASE_URL}/api/models`);
    return handleResponse<ModelsResponse>(res);
}

export async function sendMessageStream(body: ChatRequest, onChunk: (content: string) => void): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        let errorData;
        try {
            const errorText = await res.text();
            errorData = JSON.parse(errorText);
        } catch {
            errorData = null;
        }

        const error = new Error(`HTTP ${res.status}`);
        (error as Error & { response: { status: number; data: unknown } }).response = {
            status: res.status,
            data: errorData,
        };

        throw error;
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data:')) {
                    const data = line.slice(5).trim();
                    if (data === '[DONE]') return;

                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.error) {
                            const error = new Error(`HTTP ${parsed.statusCode || 500}`);
                            (error as Error & { response: { status: number; data: unknown } }).response = {
                                status: parsed.statusCode || 500,
                                data: { error: parsed.error, statusCode: parsed.statusCode },
                            };
                            throw error;
                        }
                        const content = parsed.content;
                        if (content) {
                            onChunk(content);
                        }
                    } catch (e) {
                        if (e instanceof Error && e.message.startsWith('HTTP')) {
                            throw e; // Re-throw HTTP errors
                        }
                        continue; // Skip invalid JSON
                    }
                }
            }
        }
    } finally {
        reader.releaseLock();
    }
}
