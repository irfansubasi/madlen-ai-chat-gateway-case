export interface ApiError {
    statusCode: number;
    error: string;
    message: string;
    userMessage: string;
    details?: unknown;
}

export function handleApiError(error: unknown): ApiError {
    if (error && typeof error === 'object' && 'response' in error) {
        const errorWithResponse = error as { response: { data?: unknown; status: number }; message?: string };
        if (errorWithResponse.response?.data) {
            const errorData = errorWithResponse.response.data;
            if (errorData && typeof errorData === 'object') {
                const data = errorData as Record<string, unknown>;
                return {
                    statusCode: (data.statusCode as number) || errorWithResponse.response.status,
                    error: (data.error as string) || 'UNKNOWN_ERROR',
                    message: (data.message as string) || errorWithResponse.message || 'Unknown error',
                    userMessage:
                        (data.userMessage as string) || (data.error as string) || 'An unexpected error occurred',
                    details: data.details,
                };
            }
        }
    }

    const errorMessage =
        error && typeof error === 'object' && 'message' in error
            ? (error as { message: string }).message
            : 'Network error';

    return {
        statusCode: 500,
        error: 'NETWORK_ERROR',
        message: errorMessage,
        userMessage: 'Connection error. Please check your internet connection.',
        details: null,
    };
}

export function getChatErrorMessage(apiError: ApiError): string {
    const { statusCode, userMessage } = apiError;
    return `${statusCode} ${userMessage}`;
}
