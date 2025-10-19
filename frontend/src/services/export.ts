import type { Conversation } from '../types/chat';

export function downloadChatAsMarkdown(conversation: Conversation) {
    let markdown = `# ${conversation.title || 'Chat Export'}\n\n`;
    markdown += `**Date:** ${new Date(conversation.createdAt).toLocaleDateString()}\n`;
    markdown += `**Model:** ${conversation.model}\n\n`;
    markdown += `---\n\n`;

    conversation.messages.forEach((message, index) => {
        const role = message.role === 'user' ? 'User' : 'AI';
        markdown += `## ${role} (${index + 1})\n\n`;
        markdown += `${message.content}\n\n---\n\n`;
    });

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-${conversation.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
}
