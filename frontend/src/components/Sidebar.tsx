import { useState } from 'react';
import type { Conversation } from '../types/chat';
import { downloadChatAsMarkdown } from '../services/export';
import { Switch } from '@/components/ui/switch';
import { useDarkMode } from '../hooks/useDarkMode';
import { X } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import {
    Sidebar as UISidebar,
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
} from '@/components/ui/sidebar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ChatItem from './ChatItem';
import TitleEditForm from './TitleEditForm';
import madlenImage from '../assets/madlen.svg';

type Props = {
    conversations: Record<string, Conversation>;
    activeId: string | null;
    onNewChat: () => void;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onUpdateTitle: (id: string, title: string) => void;
    onCloseModal: () => void;
};

function summarizeTitle(conversation: Conversation): string {
    if (conversation.title) {
        return conversation.title;
    }
    const firstUser = conversation.messages.find((m) => m.role === 'user');
    const base = firstUser ? firstUser.content.trim() : 'New Chat';
    return base.length > 30 ? base.slice(0, 30) + '…' : base;
}

export default function Sidebar({ conversations, activeId, onNewChat, onSelect, onDelete, onUpdateTitle }: Props) {
    const [editingConversation, setEditingConversation] = useState<Conversation | null>(null);
    const { isDark, toggleDarkMode } = useDarkMode();
    const { setOpenMobile } = useSidebar();
    const items = Object.values(conversations)
        .filter((conv) => conv.messages.length > 0)
        .sort((a, b) => b.updatedAt - a.updatedAt);

    return (
        <UISidebar
            className="bg-bg-sidebar border-r border-border [&[data-state=open]]:bg-bg-sidebar"
            collapsible="offcanvas"
        >
            <div className="flex items-center justify-center py-4 relative">
                <button
                    onClick={() => setOpenMobile(false)}
                    className="absolute left-4 p-1 hover:bg-border rounded transition-colors md:hidden"
                    title="Close sidebar"
                >
                    <X className="h-5 w-5 text-text-primary" />
                </button>

                <img src={madlenImage} alt="Madlen Logo" className="w-35 auto" />
            </div>

            <div className="flex justify-center px-3 py-2">
                <div className="flex items-center space-x-2">
                    <span className={`text-xs text-text-muted ${!isDark ? 'text-text-primary' : ''}`}>Light</span>
                    <Switch id="dark-mode" checked={isDark} onCheckedChange={toggleDarkMode} />
                    <span className={`text-xs text-text-muted ${isDark ? 'text-text-primary' : ''}`}>Dark</span>
                </div>
            </div>

            <SidebarHeader className="px-3 py-2">
                <button
                    onClick={() => {
                        onNewChat();
                        setOpenMobile(false);
                    }}
                    className="w-full rounded bg-primary px-3 py-2 text-sm text-white hover:bg-primary-hover"
                >
                    New Chat
                </button>
            </SidebarHeader>
            <SidebarContent className="sidebar-scrollbar">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-text-primary text-sm font-medium">Chats</SidebarGroupLabel>
                    <SidebarMenu>
                        {items.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-text-muted">No chats yet.</div>
                        ) : (
                            items.map((conv) => {
                                const isActive = conv.id === activeId;
                                return (
                                    <ChatItem
                                        key={conv.id}
                                        conversation={conv}
                                        isActive={isActive}
                                        onSelect={onSelect}
                                        onDelete={onDelete}
                                        onEdit={setEditingConversation}
                                        onExport={downloadChatAsMarkdown}
                                        summarizeTitle={summarizeTitle}
                                    />
                                );
                            })
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <Dialog open={!!editingConversation} onOpenChange={(open) => !open && setEditingConversation(null)}>
                <DialogContent className="bg-white">
                    <DialogHeader>
                        <DialogTitle>Rename Chat</DialogTitle>
                        <DialogDescription>You can rename the chat by entering a new name.</DialogDescription>
                    </DialogHeader>
                    {editingConversation && (
                        <TitleEditForm
                            conversation={editingConversation}
                            onUpdateTitle={(id, title) => {
                                onUpdateTitle(id, title);
                                setEditingConversation(null);
                            }}
                            onCloseModal={() => setEditingConversation(null)}
                            summarizeTitle={summarizeTitle}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </UISidebar>
    );
}
