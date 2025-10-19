import type { ChatMessage } from '../types/chat';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, RotateCcw } from 'lucide-react';
import madlenImage from '../assets/madlen.svg';
import madlenLogo from '../assets/madlenlogo.svg';
import { useEffect, useRef } from 'react';

interface Props {
    messages: ChatMessage[];
    isStreaming?: boolean;
    streamingContent?: string;
    streamingConversationId?: string | null;
    currentConversationId?: string | null;
    onRetry?: (messageIndex: number) => void;
}

export default function MessageList({
    messages,
    isStreaming,
    streamingContent,
    streamingConversationId,
    currentConversationId,
    onRetry,
}: Props) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch (err) {
            console.error('Kopyalama başarısız:', err);
        }
    };

    const MarkdownContent = ({ content }: { content: string }) => {
        const cleanContent = content.replace(/<think>[\s\S]*?<\/think>/gi, '');

        return (
            <div className="prose prose-sm max-w-none prose-pre:whitespace-pre-wrap leading-[2] font-medium">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                    {cleanContent}
                </ReactMarkdown>
            </div>
        );
    };

    const ActionButton = ({
        onClick,
        icon: Icon,
        title,
    }: {
        onClick: () => void;
        icon: React.ComponentType<{ className?: string }>;
        title: string;
    }) => (
        <button onClick={onClick} className="p-1 hover:bg-gray-200 rounded transition-colors" title={title}>
            <Icon className="w-4 h-4 text-gray-500" />
        </button>
    );

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, streamingContent, isStreaming]);

    if (!messages.length && !isStreaming) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <img src={madlenImage} alt="Madlen Logo" className="w-100 h-auto" />
                <p className="text-lg font-medium">How can I help you?</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {messages.map((message, index) => {
                const isLastMessage = index === messages.length - 1;
                const isLastAssistantMessage = isLastMessage && message.role === 'assistant';

                return (
                    <div
                        key={index}
                        className={`flex ${
                            message.role === 'user' ? 'justify-end px-4 py-2' : 'justify-start flex-col'
                        }`}
                    >
                        <div
                            className={`rounded-lg px-4 py-2 ${
                                message.role === 'user' ? 'bg-primary text-white' : 'text-gray-900'
                            }`}
                        >
                            {message.role === 'assistant' ? (
                                <MarkdownContent content={message.content} />
                            ) : (
                                <div>
                                    {message.images && message.images.length > 0 && (
                                        <div className="mb-2 flex gap-2 flex-wrap">
                                            {message.images.map((image, imgIndex) => (
                                                <img
                                                    key={imgIndex}
                                                    src={image}
                                                    alt={`Upload ${imgIndex + 1}`}
                                                    className="w-20 h-20 object-cover rounded border"
                                                />
                                            ))}
                                        </div>
                                    )}
                                    <div className="whitespace-pre-wrap font-medium">{message.content}</div>
                                </div>
                            )}
                        </div>
                        {message.role === 'assistant' && (
                            <div className="flex justify-between items-center mt-2 w-full px-4 py-2">
                                {isLastAssistantMessage && (
                                    <div className="flex items-center gap-2">
                                        <img src={madlenLogo} alt="Madlen Logo" className="w-8 h-8" />
                                        <span className="text-xs text-gray-500">
                                            AI may make mistakes. Check important informations.
                                        </span>
                                    </div>
                                )}
                                <div className="flex gap-1 ml-auto">
                                    <ActionButton
                                        onClick={() => copyToClipboard(message.content)}
                                        icon={Copy}
                                        title="Copy"
                                    />
                                    <ActionButton onClick={() => onRetry?.(index)} icon={RotateCcw} title="Retry" />
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            {isStreaming && streamingConversationId === currentConversationId && (
                <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-lg px-4 py-2 text-gray-900">
                        <MarkdownContent content={streamingContent || ''} />
                        <div className="flex justify-start mt-2">
                            <img src={madlenLogo} alt="Madlen Logo" className="w-8 h-8 animate-pulse" />
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
    );
}
