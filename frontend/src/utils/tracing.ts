import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { XMLHttpRequestInstrumentation } from '@opentelemetry/instrumentation-xml-http-request';

const exporter = new OTLPTraceExporter({
    url: 'http://localhost:8080/api/traces',
});

const provider = new WebTracerProvider({
    resource: new Resource({
        [ATTR_SERVICE_NAME]: 'chat-frontend',
    }),
    spanProcessors: [new BatchSpanProcessor(exporter)],
});

provider.register();

registerInstrumentations({
    instrumentations: [
        new FetchInstrumentation({
            propagateTraceHeaderCorsUrls: ['http://localhost:8080'],
            clearTimingResources: true,
        }),
        new XMLHttpRequestInstrumentation({
            propagateTraceHeaderCorsUrls: ['http://localhost:8080'],
        }),
    ],
});

export default provider;
