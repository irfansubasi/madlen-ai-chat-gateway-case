import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMemo, type PropsWithChildren } from 'react';

export function AppProviders({ children }: PropsWithChildren) {
    const queryClient = useMemo(() => new QueryClient(), []);

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
