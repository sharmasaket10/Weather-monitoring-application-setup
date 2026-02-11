/**
 * STEP 2: OpenTelemetry setup
 * ----------------------------------------
 * This file runs FIRST (before server.js) so that all HTTP and other
 * libraries are automatically instrumented. We send:
 *   - TRACES → OpenTelemetry Collector (so you can see request flow)
 *   - METRICS → OpenTelemetry Collector → Prometheus (for Grafana dashboards)
 *
 * When OTLP_ENDPOINT is not set (e.g. local run), we use console export
 * so you can see something without a collector.
 */

const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');
const { Resource } = require('@opentelemetry/resources');
const { ATTR_SERVICE_NAME } = require('@opentelemetry/semantic-conventions');

const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318';
const serviceName = process.env.OTEL_SERVICE_NAME || 'weather-monitoring-app';

const resource = new Resource({
  [ATTR_SERVICE_NAME]: serviceName,
});

const traceExporter = new OTLPTraceExporter({ url: `${otlpEndpoint}/v1/traces` });
const metricExporter = new OTLPMetricExporter({ url: `${otlpEndpoint}/v1/metrics` });

const sdk = new NodeSDK({
  resource,
  traceExporter,
  metricReader: new (require('@opentelemetry/sdk-metrics').PeriodicExportingMetricReader)({
    exporter: metricExporter,
    exportIntervalMillis: 10000,
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

module.exports = { sdk };
