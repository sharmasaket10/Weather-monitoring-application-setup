# Kubernetes manifests – what each file does

Apply in order (or run `kubectl apply -f k8s/` which applies all).

| File | What it does |
|------|----------------|
| **00-namespace.yaml** | Creates `weather-monitoring` namespace. |
| **01-otel-collector-config.yaml** | ConfigMap: OTLP receiver + Prometheus exporter. |
| **02-otel-collector.yaml** | Runs OpenTelemetry Collector (receives from app, exposes /metrics for Prometheus). |
| **03-weather-app.yaml** | Our Node.js app; env points to `http://otel-collector:4318`. |
| **04-prometheus-config.yaml** | ConfigMap: Prometheus scrapes `otel-collector:8888`. |
| **05-prometheus.yaml** | Prometheus deployment and service. |
| **06-grafana.yaml** | Grafana + Prometheus datasource. |

**Grafana dashboard:** In Grafana go to **Dashboards → New → Import** and upload `k8s/grafana-dashboard-weather.json`, then select the Prometheus data source. Metric names may vary by OpenTelemetry version; use **Explore** to discover names like `http_server_*` or `http_*`.

**Image for weather-app:** Build and (for Kind) load the image:

```powershell
docker build -t weather-monitoring-app:latest ./app
# If using Kind:
kind load docker-image weather-monitoring-app:latest --name weather-monitoring
```
