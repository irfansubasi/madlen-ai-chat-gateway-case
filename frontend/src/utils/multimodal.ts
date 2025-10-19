export const MULTIMODAL_MODELS = [
    'mistralai/mistral-small-3.2-24b-instruct:free',
    'google/gemini-2.0-flash-exp:free',
    'google/gemma-3-27b-it:free',
];

export function isMultimodalModel(modelId: string): boolean {
    return MULTIMODAL_MODELS.includes(modelId);
}
