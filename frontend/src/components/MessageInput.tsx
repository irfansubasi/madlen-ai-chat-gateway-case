import { useState, useRef } from 'react';
import { ArrowUpIcon, Image, X } from 'lucide-react';
import { isMultimodalModel } from '../utils/multimodal';
import { InputGroup, InputGroupTextarea, InputGroupAddon, InputGroupButton } from '@/components/ui/input-group';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import ModelSelector from './ModelSelector';

type Props = {
    disabled?: boolean;
    onSend: (text: string, images?: string[]) => void;
    model: string | null;
    onModelChange: (modelId: string) => void;
};

export default function MessageInput({ disabled, onSend, model, onModelChange }: Props) {
    const [value, setValue] = useState('');
    const [images, setImages] = useState<{ file: File; base64: string }[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isMultimodal = model ? isMultimodalModel(model) : false;

    const sendMessage = () => {
        const text = value.trim();
        if (!text || disabled) return;
        onSend(text, images.length > 0 ? images.map((img) => img.base64) : undefined);
        setValue('');
        setImages([]);
    };

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        sendMessage();
    }

    function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    }

    function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            const promises = files.map((file) => {
                return new Promise<{ file: File; base64: string }>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const base64 = event.target?.result as string;
                        resolve({ file, base64 });
                    };
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(promises).then((newImages) => {
                setImages((prev) => [...prev, ...newImages].slice(0, 5));

                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            });
        }
    }

    function removeImage(index: number) {
        setImages((prev) => prev.filter((_, i) => i !== index));
    }

    return (
        <form onSubmit={handleSubmit}>
            {images.length > 0 && (
                <div className="mb-2 flex gap-2 flex-wrap">
                    {images.map((image, index) => (
                        <div key={index} className="relative">
                            <img
                                src={image.base64}
                                alt={`Upload ${index + 1}`}
                                className="w-16 h-16 object-cover rounded border"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <InputGroup className="rounded-2xl pt-3 bg-bg-input">
                <InputGroupTextarea
                    rows={1}
                    placeholder="Ask, Search or Chat..."
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="max-h-[15rem] overflow-y-auto pt-0 text-text-primary placeholder:text-text-muted"
                />
                <InputGroupAddon align="block-end">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                    />
                    <InputGroupButton
                        variant="outline"
                        className={`border hover:bg-gray-100 cursor-pointer ${
                            isMultimodal
                                ? 'text-text-primary hover:text-text-primary'
                                : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                        }`}
                        size="icon-sm"
                        disabled={!isMultimodal}
                        onClick={() => isMultimodal && fileInputRef.current?.click()}
                        title={isMultimodal ? 'Upload images' : "This model doesn't support images"}
                    >
                        <Image />
                    </InputGroupButton>
                    <ModelSelector value={model} onChange={onModelChange} />
                    <Separator orientation="vertical" className="!h-4" />
                    <InputGroupButton
                        className="bg-primary text-white border-none hover:bg-primary-hover cursor-pointer"
                        variant="outline"
                        size="icon-sm"
                        disabled={disabled || !value.trim()}
                        type="submit"
                    >
                        {disabled ? <Spinner className="size-4" /> : <ArrowUpIcon />}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </form>
    );
}
