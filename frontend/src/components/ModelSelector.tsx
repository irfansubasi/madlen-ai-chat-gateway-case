import { useQuery } from '@tanstack/react-query';
import { fetchModels } from '../services/api';
import type { ModelInfo } from '../types/chat';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { InputGroupButton } from '@/components/ui/input-group';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

type Props = { value: string | null; onChange: (modelId: string) => void };

export default function ModelSelector({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const { data, isLoading, isError } = useQuery({
        queryKey: ['models'],
        queryFn: fetchModels,
        staleTime: 5 * 60 * 1000,
        gcTime: 5 * 60 * 1000,
    });

    const StateButton = ({ text, disabled = true }: { text: string; disabled?: boolean }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <InputGroupButton variant="ghost" disabled={disabled}>
                    {text}
                </InputGroupButton>
            </DropdownMenuTrigger>
        </DropdownMenu>
    );

    const ChevronIcon = ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? (
            <ChevronUp className="h-4 w-4 text-text-primary" />
        ) : (
            <ChevronDown className="h-4 w-4 text-text-primary" />
        );

    if (isLoading) {
        return <StateButton text="Loading..." />;
    }

    if (isError || !data) {
        return <StateButton text="Error" />;
    }

    return (
        <DropdownMenu onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild className="ml-auto">
                <InputGroupButton className="flex items-center justify-between cursor-pointer text-text-muted">
                    <span className="text-text-primary">{value || data.models[0].label}</span>
                    <ChevronIcon isOpen={isOpen} />
                </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="[--radius:0.95rem] bg-bg-sidebar">
                {data.models.map((m: ModelInfo) => (
                    <DropdownMenuItem
                        key={m.id}
                        onClick={() => onChange(m.id)}
                        className="hover:bg-border text-text-primary"
                    >
                        {m.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
