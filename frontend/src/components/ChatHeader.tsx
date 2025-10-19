import { useState, useRef, useEffect } from 'react';
import type { Conversation } from '../types/chat';
import { ChevronDown, Download, Trash2, Edit3, Menu } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { downloadChatAsMarkdown } from '../services/export';

type Props = {
    conversation: Conversation | null;
    onUpdateTitle: (id: string, title: string) => void;
    onDelete: (id: string) => void;
    onEdit: (conversation: Conversation) => void;
    summarizeTitle: (conversation: Conversation) => string;
};

export default function ChatHeader({ conversation, onUpdateTitle, onDelete, onEdit, summarizeTitle }: Props) {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    useEffect(() => {
        if (conversation) {
            setEditTitle(conversation.title || summarizeTitle(conversation));
        }
    }, [conversation, summarizeTitle]);

    const handleSave = () => {
        if (conversation && editTitle.trim()) {
            onUpdateTitle(conversation.id, editTitle.trim());
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setIsEditing(false);
            setEditTitle(conversation?.title || summarizeTitle(conversation!));
        }
    };

    if (!conversation) return null;

    return (
        <div className="absolute top-0 left-0 right-0 z-10 bg-bg-main border-b border-border px-4 py-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="md:hidden mr-3">
                        <SidebarTrigger className="p-1 hover:bg-border rounded transition-colors text-text-primary">
                            <Menu className="h-5 w-5" />
                        </SidebarTrigger>
                    </div>
                    {isEditing ? (
                        <input
                            ref={inputRef}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={handleSave}
                            onKeyDown={handleKeyDown}
                            className="bg-transparent border-none outline-none text-lg font-medium flex-1 text-text-primary"
                            maxLength={50}
                        />
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-lg font-medium hover:bg-border px-2 py-1 rounded transition-colors flex-1 text-left text-text-primary truncate"
                            title={conversation.title || summarizeTitle(conversation)}
                        >
                            <span className="block truncate max-w-[120px] sm:max-w-none">
                                {conversation.title || summarizeTitle(conversation)}
                            </span>
                        </button>
                    )}

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="p-1 hover:bg-border rounded transition-colors">
                                <ChevronDown className="h-4 w-4 text-text-primary" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="bottom" align="start" className="bg-bg-sidebar">
                            <DropdownMenuItem
                                onClick={() => onEdit(conversation)}
                                className="text-text-primary hover:bg-border"
                            >
                                <Edit3 className="h-4 w-4 mr-2 text-text-primary" />
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onDelete(conversation.id)}
                                className="text-danger hover:bg-border"
                            >
                                <Trash2 className="h-4 w-4 mr-2 text-danger" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <button
                    onClick={() => downloadChatAsMarkdown(conversation)}
                    className="flex items-center gap-2 px-3 py-1 bg-transparent text-primary rounded hover:bg-primary hover:text-white transition-colors"
                >
                    <Download className="h-4 w-4" />
                    Export
                </button>
            </div>
        </div>
    );
}
