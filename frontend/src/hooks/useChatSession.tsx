import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChatMessage, Conversation, PersistState } from '../types/chat';

const STORAGE_KEY = 'chatLogs';

function readPersist(): PersistState {
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);
        if (!rawData) return { conversations: {}, activeConversationId: null };
        const parsedData = JSON.parse(rawData) as PersistState;
        return {
            conversations: parsedData.conversations || {},
            activeConversationId: parsedData.activeConversationId || null,
        };
    } catch {
        return { conversations: {}, activeConversationId: null };
    }
}

function writePersist(state: PersistState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function generateId(): string {
    return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function useChatSession() {
    const [persist, setPersist] = useState<PersistState>(() => readPersist());

    useEffect(() => {
        writePersist(persist);
    }, [persist]);

    const activeConversation = useMemo<Conversation | null>(() => {
        const id = persist.activeConversationId;
        if (!id) return null;
        return persist.conversations[id] || null;
    }, [persist]);

    const updateConversation = useCallback((conversationId: string, updater: (conv: Conversation) => Conversation) => {
        setPersist((s) => {
            const conv = s.conversations[conversationId];
            if (!conv) return s;
            const updated = updater(conv);
            return {
                conversations: { ...s.conversations, [conversationId]: updated },
                activeConversationId: s.activeConversationId,
            };
        });
    }, []);

    const setActiveConversation = useCallback((id: string | null) => {
        setPersist((s) => {
            const currentActiveId = s.activeConversationId;

            if (currentActiveId && id !== currentActiveId) {
                const currentConv = s.conversations[currentActiveId];

                if (currentConv && currentConv.messages.length === 0) {
                    const remainingConversations = { ...s.conversations };
                    delete remainingConversations[currentActiveId];
                    return {
                        conversations: remainingConversations,
                        activeConversationId: id,
                    };
                }
            }
            return { ...s, activeConversationId: id };
        });
    }, []);

    const startNewConversation = useCallback((model: string): Conversation => {
        const id = generateId();
        const now = Date.now();
        const conv: Conversation = {
            id,
            model,
            messages: [],
            createdAt: now,
            updatedAt: now,
        };
        setPersist((s) => ({
            conversations: { ...s.conversations, [id]: conv },
            activeConversationId: id,
        }));
        return conv;
    }, []);

    const appendMessage = useCallback(
        (conversationId: string, message: ChatMessage) => {
            updateConversation(conversationId, (conv) => ({
                ...conv,
                messages: [...conv.messages, message],
                updatedAt: Date.now(),
            }));
        },
        [updateConversation]
    );

    const removeLastMessage = useCallback((conversationId: string) => {
        setPersist((s) => {
            const conv = s.conversations[conversationId];
            if (!conv || conv.messages.length === 0) return s;
            const updated: Conversation = {
                ...conv,
                messages: conv.messages.slice(0, -1),
                updatedAt: Date.now(),
            };
            return {
                conversations: { ...s.conversations, [conversationId]: updated },
                activeConversationId: s.activeConversationId,
            };
        });
    }, []);

    const updateConversationModel = useCallback(
        (conversationId: string, model: string) => {
            updateConversation(conversationId, (conv) => ({
                ...conv,
                model,
                updatedAt: Date.now(),
            }));
        },
        [updateConversation]
    );

    const updateConversationTitle = useCallback(
        (conversationId: string, title: string) => {
            updateConversation(conversationId, (conv) => ({
                ...conv,
                title,
                updatedAt: Date.now(),
            }));
        },
        [updateConversation]
    );

    const deleteConversation = useCallback((conversationId: string) => {
        setPersist((s) => {
            if (!s.conversations[conversationId]) return s;
            const nextConversations = { ...s.conversations };
            delete nextConversations[conversationId];
            const wasActive = s.activeConversationId === conversationId;
            return {
                conversations: nextConversations,
                activeConversationId: wasActive ? null : s.activeConversationId,
            };
        });
    }, []);

    const retryFromMessage = useCallback(
        (conversationId: string, messageIndex: number) => {
            updateConversation(conversationId, (conv) => {
                const messagesToKeep = conv.messages.slice(0, messageIndex);
                return {
                    ...conv,
                    messages: messagesToKeep,
                    updatedAt: Date.now(),
                };
            });
        },
        [updateConversation]
    );

    return {
        state: persist,
        activeConversation,
        setActiveConversation,
        startNewConversation,
        appendMessage,
        removeLastMessage,
        updateConversationModel,
        updateConversationTitle,
        deleteConversation,
        retryFromMessage,
    } as const;
}
