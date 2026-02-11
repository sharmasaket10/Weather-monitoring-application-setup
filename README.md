# Weather Monitoring on Kubernetes with OpenTelemetry & Grafana

This project builds a **weather monitoring application** step by step. Everything is **free and open source**.

---

## What We Are Building (Big Picture)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         YOUR KUBERNETES CLUSTER                              │
│                                                                             │
│  ┌──────────────────┐     ┌─────────────────────┐     ┌─────────────────┐ │
│  │  Weather App     │────▶│  OpenTelemetry      │────▶│  Prometheus     │ │
│  │  (Node.js)       │     │  Collector           │     │  (metrics store) │ │
│  └──────────────────┘     └─────────────────────┘     └────────┬────────┘ │
│           │                            │                        │          │
│           │ traces & metrics           │                        │          │
│           ▼                            ▼                        ▼          │
│  ┌──────────────────┐     ┌─────────────────────┐     ┌─────────────────┐ │
│  │  Free Weather    │     │  (optional)          │     │  Grafana        │ │
│  │  API (Open-Meteo)│     │  Jaeger (traces)     │     │  (dashboards)   │ │
│  └──────────────────┘     └─────────────────────┘     └─────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Weather App**: Node.js service that fetches weather from the free [Open-Meteo](https://open-meteo.com/) API (no API key).
- **OpenTelemetry**: Instrumentation in the app sends **metrics** (e.g., request count, latency) and **traces** (request flow) to the OpenTelemetry Collector.
- **OpenTelemetry Collector**: Receives telemetry and exports it to **Prometheus** (and optionally Jaeger for traces).
- **Prometheus**: Stores time-series metrics; Grafana reads from it.
- **Grafana**: Free, open-source dashboards to visualize weather and app health.

---

## Step-by-Step Guide (What Each Step Does)

### Step 1: Run the Weather App Locally (No Kubernetes Yet)
**What we do:** Run the Node.js app on your machine to confirm it works.
- Install dependencies: `npm install`
- Start: `npm start`
- Open: http://localhost:3000/weather?city=Phoenix

**Why:** Validate the app and Open-Meteo API before adding Docker and Kubernetes.

---

### Step 2: Understand OpenTelemetry in the App
**What we do:** The app is already instrumented with OpenTelemetry.
- **Metrics**: HTTP request count, duration, weather API call count.
- **Traces**: Each request creates a trace so you can see the path through the code.
- Telemetry is sent to the **OTel Collector** (when running in K8s) or can be printed to console for local dev.

**Why:** So we can monitor the app in Grafana and debug with traces.

---

### Step 3: Build and Run with Docker
**What we do:** Package the app into a Docker image and run it in a container.
- Build: `docker build -t weather-app ./app`
- Run: see `docker-compose.yml` or run the container manually.

**Why:** Kubernetes runs containers; we need a working container first.

---

### Step 4: Run Everything on Kubernetes
**What we do:** Deploy the weather app + OpenTelemetry Collector + Prometheus + Grafana using the YAML files in `k8s/`.
- You need a cluster (e.g., **minikube**, **kind**, or cloud).
- Apply manifests: `kubectl apply -f k8s/`
- Access:
  - Weather app: `kubectl port-forward svc/weather-app 3000:3000` → http://localhost:3000
  - Grafana: `kubectl port-forward svc/grafana 3001:3000` → http://localhost:3001 (default login: admin/admin)

**Why:** This is the full “production-like” setup on Kubernetes.

---

### Step 5: Terraform & Ansible (Optional)
**What we do:**
- **Terraform**: Scripts to create a Kubernetes cluster (e.g., on AWS EKS, Azure AKS, or local with kind/minikube) so you don’t click through the cloud console.
- **Ansible**: Optional playbooks to install tools (kubectl, Helm, Docker) or configure nodes.

**Why:** Reproducible infrastructure and onboarding; you can skip this and use a cluster you already have.

---

## Prerequisites (Free Tools)

| Tool | Purpose | Install |
|------|---------|--------|
| Node.js 18+ | Run the weather app | https://nodejs.org |
| Docker | Build and run containers | https://docker.com |
| kubectl | Talk to Kubernetes | https://kubernetes.io/docs/tasks/tools/ |
| Minikube or Kind | Local Kubernetes cluster | https://minikube.sigs.k8s.io or https://kind.sigs.k8s.io |

---

## Project Layout

```
.
├── README.md                 ← You are here (plan + steps)
├── app/                      ← Node.js weather application
│   ├── package.json
│   ├── server.js             ← Main app + OpenTelemetry setup
│   ├── Dockerfile
│   └── ...
├── k8s/                      ← Kubernetes manifests
│   ├── namespace.yaml
│   ├── weather-app.yaml      ← Deployment + Service for the app
│   ├── otel-collector.yaml   ← OpenTelemetry Collector
│   ├── prometheus.yaml       ← Prometheus
│   └── grafana.yaml          ← Grafana
├── terraform/                ← (Optional) Create cluster
└── ansible/                  ← (Optional) Install tools / config
```

---

## Quick Start (After You Have a Cluster)

1. **Local app (no K8s):**
   ```bash
   cd app && npm install && npm start
   ```

2. **Kubernetes (minikube example):**
   ```bash
   minikube start
   kubectl apply -f k8s/
   kubectl port-forward svc/weather-app 3000:3000
   kubectl port-forward svc/grafana 3001:3000
   ```
   - App: http://localhost:3000/weather?city=Phoenix
   - Grafana: http://localhost:3001 (admin / admin)

---

## Deploy on Minikube

See **[DEPLOY-MINIKUBE.md](DEPLOY-MINIKUBE.md)** for a one-command deploy script (`deploy-minikube.ps1`) and manual steps.

## GitHub repository

This project is intended to be the main code for:

**https://github.com/sharmasaket10/Weather-monitoring-application-setup**

See **[GITHUB.md](GITHUB.md)** for how to push to GitHub (first time and updates).

---

## License

All components used are open source. The code in this repo is provided as-is for learning and internal use.
