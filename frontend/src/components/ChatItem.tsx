import type { Conversation } from '../types/chat';
import { MoreHorizontal, Edit3, Trash2, Download } from 'lucide-react';
import { SidebarMenuItem, SidebarMenuButton, SidebarMenuAction, useSidebar } from '@/components/ui/sidebar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Props = {
    conversation: Conversation;
    isActive: boolean;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onEdit: (conversation: Conversation) => void;
    onExport: (conversation: Conversation) => void;
    summarizeTitle: (conversation: Conversation) => string;
};

export default function ChatItem({
    conversation,
    isActive,
    onSelect,
    onDelete,
    onEdit,
    onExport,
    summarizeTitle,
}: Props) {
    const { setOpenMobile } = useSidebar();

    const createMenuItem = (
        Icon: React.ComponentType<{ className?: string }>,
        text: string,
        onClick: () => void,
        className = 'text-text-primary'
    ) => (
        <DropdownMenuItem
            className={`hover:bg-border ${className}`}
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
        >
            <Icon className={`h-4 w-4 mr-2 ${className}`} />
            {text}
        </DropdownMenuItem>
    );

    return (
        <SidebarMenuItem className="cursor-pointer hover:bg-border">
            <div className="flex items-start gap-2 w-full">
                <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    onClick={() => {
                        onSelect(conversation.id);
                        setOpenMobile(false);
                    }}
                    className={`flex-1 ${isActive ? 'bg-border' : ''}`}
                >
                    <div className="flex-1 text-left">
                        <div className="text-sm font-medium truncate text-text-primary">
                            {summarizeTitle(conversation)}
                        </div>
                    </div>
                </SidebarMenuButton>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild className="cursor-pointer hover:bg-border">
                        <SidebarMenuAction onClick={(e) => e.stopPropagation()}>
                            <MoreHorizontal className="h-4 w-4 text-text-primary" />
                        </SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="right" align="start" className="bg-bg-sidebar">
                        {createMenuItem(Edit3, 'Edit', () => onEdit(conversation))}
                        {createMenuItem(Download, 'Export', () => onExport(conversation))}
                        {createMenuItem(Trash2, 'Delete', () => onDelete(conversation.id), 'text-danger')}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </SidebarMenuItem>
    );
}
