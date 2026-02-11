# Run step by step (what each command does)

Follow these in order so you understand what is happening.

---

## Step 1: Run the app on your machine (no Docker, no Kubernetes)

**What we do:** Run the Node.js weather app locally to see it work.

```powershell
cd app
npm install
npm start
```

Then open in browser: **http://localhost:3000/weather?city=Phoenix**

- You should see JSON with temperature, wind, etc. from the free Open-Meteo API.
- Open **http://localhost:3000/health** to see the health check.

**Stop:** Press `Ctrl+C` when done.

---

## Step 2: Build the Docker image

**What we do:** Package the app into a container image so Kubernetes can run it.

From the **project root** (parent of `app`):

```powershell
docker build -t weather-monitoring-app:latest ./app
```

- `-t weather-monitoring-app:latest` = tag name for the image.
- `./app` = folder where the Dockerfile and app code live.

Check: `docker images` — you should see `weather-monitoring-app`.

---

## Step 3: Start a local Kubernetes cluster (choose one)

**What we do:** Create a small Kubernetes cluster on your machine.

**Option A – Minikube (recommended on Windows):**

```powershell
minikube start
```

**Option B – Kind:**

```powershell
kind create cluster --name weather
```

If you use **Minikube**, you must build the image **inside** Minikube’s Docker so the cluster can see it:

```powershell
minikube docker-env | Invoke-Expression
docker build -t weather-monitoring-app:latest ./app
```

---

## Step 4: Deploy everything to Kubernetes

**What we do:** Create the namespace, then the OpenTelemetry Collector, Prometheus, Grafana, and the weather app.

From the **project root**:

```powershell
kubectl apply -f k8s/
```

This applies all YAML files in `k8s/` in order (namespace first, then collector, app, Prometheus, Grafana).

Check that pods are running:

```powershell
kubectl get pods -n weather-monitoring
```

Wait until all pods show `Running` (and `1/1` or `2/2` ready). If the weather-app pod is `ImagePullBackOff`, you forgot to build the image inside Minikube (see Step 3).

---

## Step 5: Use the app and Grafana

**What we do:** Expose the app and Grafana on your machine with port-forwarding.

**Terminal 1 – Weather app:**

```powershell
kubectl port-forward -n weather-monitoring svc/weather-app 3000:3000
```

Open: **http://localhost:3000/weather?city=Phoenix**

**Terminal 2 – Grafana:**

```powershell
kubectl port-forward -n weather-monitoring svc/grafana 3001:3000
```

Open: **http://localhost:3001**

- Login: **admin** / **admin** (change password if asked).
- Go to **Explore** (compass icon) → choose **Prometheus** → run a query like `weather_` or `http_server_` to see metrics from the weather app via OpenTelemetry.

**Optional – Prometheus UI:**

```powershell
kubectl port-forward -n weather-monitoring svc/prometheus 9090:9090
```

Open: **http://localhost:9090** → Status → Targets. You should see `otel-collector:8888` as UP.

---

## Step 6: Generate some traffic (so you see metrics in Grafana)

**What we do:** Call the app a few times so OpenTelemetry sends metrics to the collector and Prometheus.

In browser or PowerShell:

```powershell
# PowerShell
Invoke-WebRequest -Uri "http://localhost:3000/weather?city=Phoenix" -UseBasicParsing
Invoke-WebRequest -Uri "http://localhost:3000/weather?city=London" -UseBasicParsing
```

Repeat a few times. Wait ~30 seconds, then in Grafana **Explore** with Prometheus try:

- `http_server_duration_bucket` or
- `weather_` (if we added custom metrics with that prefix)

The auto-instrumentation from OpenTelemetry will expose HTTP metrics with names like `http_server_*`.

---

## Summary

| Step | What you did |
|------|----------------|
| 1 | Ran the app locally (Node.js + free weather API) |
| 2 | Built a Docker image of the app |
| 3 | Started a local Kubernetes cluster (Minikube or Kind) |
| 4 | Deployed app + OpenTelemetry Collector + Prometheus + Grafana with `kubectl apply -f k8s/` |
| 5 | Opened the app and Grafana via port-forward |
| 6 | Generated traffic and viewed metrics in Grafana |

To tear down:

- **Pods/services:** `kubectl delete namespace weather-monitoring`
- **Cluster:** `minikube stop` or `kind delete cluster --name weather`
