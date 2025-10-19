import { AppProviders } from './providers/AppProviders';
import MessageInput from './components/MessageInput';
import MessageList from './components/MessageList';
import Sidebar from './components/Sidebar';
import ChatHeader from './components/ChatHeader';
import { useChatSession } from './hooks/useChatSession';
import { sendMessageStream } from './services/api';
import { useState, useRef, useEffect } from 'react';
import { SidebarProvider } from './components/ui/sidebar';
import { ChevronDown } from 'lucide-react';
import { handleApiError, getChatErrorMessage } from './utils/errorHandler';
import type { ChatMessage } from './types/chat';

function App() {
    const {
        state,
        activeConversation,
        setActiveConversation,
        startNewConversation,
        appendMessage,
        updateConversationModel,
        updateConversationTitle,
        deleteConversation,
        retryFromMessage,
    } = useChatSession();
    const DEFAULT_MODEL = 'qwen/qwen3-235b-a22b:free';

    const [isStreaming, setIsStreaming] = useState(false);
    const [streamingContent, setStreamingContent] = useState('');
    const [streamingConversationId, setStreamingConversationId] = useState<string | null>(null);

    const [showScrollButton, setShowScrollButton] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const resetStreamingState = () => {
        setIsStreaming(false);
        setStreamingContent('');
        setStreamingConversationId(null);
    };

    const startStreamingState = (conversationId: string) => {
        setIsStreaming(true);
        setStreamingContent('');
        setStreamingConversationId(conversationId);
    };

    const handleStreamingResponse = (conversationId: string, messages: ChatMessage[]) => {
        startStreamingState(conversationId);

        let fullContent = '';
        return sendMessageStream(
            {
                conversationId,
                model: activeConversation?.model || DEFAULT_MODEL,
                messages,
            },
            (content) => {
                fullContent += content;
                setStreamingContent(fullContent);
            }
        )
            .then(() => {
                appendMessage(conversationId, {
                    role: 'assistant',
                    content: fullContent,
                });
                resetStreamingState();
            })
            .catch((error) => {
                const apiError = handleApiError(error);
                const errorMessage = getChatErrorMessage(apiError);
                appendMessage(conversationId, {
                    role: 'assistant',
                    content: errorMessage,
                });
                resetStreamingState();
            });
    };

    const scrollToBottom = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    };

    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
            const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10;
            setShowScrollButton(!isAtBottom);
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [isStreaming, activeConversation?.messages.length]);

    function handleSend(text: string, images?: string[]) {
        let conv = activeConversation;
        if (!conv) {
            conv = startNewConversation(DEFAULT_MODEL);
        }

        const isFirstMessage = conv.messages.length === 0;

        const messageContent =
            images && images.length > 0
                ? {
                      role: 'user' as const,
                      content: text,
                      images: images,
                  }
                : { role: 'user' as const, content: text };

        appendMessage(conv.id, messageContent);

        const messages = [...conv.messages, messageContent];
        handleStreamingResponse(conv.id, messages).then(() => {
            if (isFirstMessage) {
                const title = text.slice(0, 30) + (text.length > 30 ? '…' : '');
                updateConversationTitle(conv.id, title);
            }
        });
    }

    function handleRetry(messageIndex: number) {
        if (!activeConversation) return;

        retryFromMessage(activeConversation.id, messageIndex);

        const messagesToKeep = activeConversation.messages.slice(0, messageIndex);
        const lastUserMessage = messagesToKeep.filter((m) => m.role === 'user').pop();
        if (lastUserMessage) {
            handleStreamingResponse(activeConversation.id, messagesToKeep);
        }
    }

    return (
        <AppProviders>
            <SidebarProvider>
                <div className="flex h-screen w-full flex-row">
                    <Sidebar
                        conversations={state.conversations}
                        activeId={state.activeConversationId}
                        onNewChat={() => startNewConversation(DEFAULT_MODEL)}
                        onSelect={(id) => setActiveConversation(id)}
                        onDelete={(id) => deleteConversation(id)}
                        onUpdateTitle={(id, title) => updateConversationTitle(id, title)}
                        onCloseModal={() => {}}
                    />
                    <div className="size-full bg-bg-main">
                        <div className="bg-bg-main relative h-full">
                            <ChatHeader
                                conversation={activeConversation}
                                onUpdateTitle={updateConversationTitle}
                                onDelete={deleteConversation}
                                onEdit={() => {}}
                                summarizeTitle={(conv) => {
                                    if (conv.title) return conv.title;
                                    const firstUser = conv.messages.find((m) => m.role === 'user');
                                    const base = firstUser ? firstUser.content.trim() : 'Yeni Sohbet';
                                    return base.length > 30 ? base.slice(0, 30) + '…' : base;
                                }}
                            />

                            <main className="h-full max-w-3xl mx-auto pt-20 pb-40">
                                <div
                                    ref={scrollContainerRef}
                                    className="h-full overflow-y-scroll no-scrollbar"
                                    onScroll={handleScroll}
                                >
                                    <MessageList
                                        messages={activeConversation?.messages || []}
                                        isStreaming={isStreaming}
                                        streamingContent={streamingContent}
                                        streamingConversationId={streamingConversationId}
                                        currentConversationId={activeConversation?.id || null}
                                        onRetry={handleRetry}
                                    />
                                </div>
                            </main>

                            {showScrollButton && (
                                <button
                                    onClick={scrollToBottom}
                                    className="absolute bottom-[150px] left-1/2 transform -translate-x-1/2 z-10 bg-primary text-white rounded-full p-2 shadow-lg hover:bg-primary-hover transition-colors cursor-pointer"
                                    title="Scroll to bottom"
                                >
                                    <ChevronDown className="h-4 w-4" />
                                </button>
                            )}

                            <div className="absolute bottom-4 max-w-3xl mx-auto left-1/2 transform -translate-x-1/2 w-full px-4">
                                <MessageInput
                                    disabled={isStreaming}
                                    onSend={handleSend}
                                    model={activeConversation?.model ?? DEFAULT_MODEL}
                                    onModelChange={(modelId) =>
                                        updateConversationModel(activeConversation?.id ?? '', modelId)
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </SidebarProvider>
        </AppProviders>
    );
}

export default App;
