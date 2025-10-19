import React, { useState, useEffect } from 'react';
import type { Conversation } from '../types/chat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = {
    conversation: Conversation;
    onUpdateTitle: (id: string, title: string) => void;
    onCloseModal: () => void;
    summarizeTitle: (conversation: Conversation) => string;
};

export default function TitleEditForm({ conversation, onUpdateTitle, onCloseModal, summarizeTitle }: Props) {
    const [title, setTitle] = useState('');

    useEffect(() => {
        const currentTitle = conversation.title || summarizeTitle(conversation);
        setTitle(currentTitle);
    }, [conversation, summarizeTitle]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim()) {
            onUpdateTitle(conversation.id, title.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50} />
            <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={onCloseModal}>
                    Cancel
                </Button>
                <Button type="submit">Save</Button>
            </div>
        </form>
    );
}
