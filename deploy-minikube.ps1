# Deploy Weather Monitoring App on Minikube
# -----------------------------------------
# Run from project root. Prerequisites: Minikube, kubectl, Docker installed.
# Your repo: https://github.com/sharmasaket10/Weather-monitoring-application-setup

param(
    [switch]$SkipStart,   # Skip "minikube start" if cluster already running
    [switch]$DeployOnly   # Only apply k8s (assume image already built in Minikube)
)

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot

Write-Host "=== Weather Monitoring - Minikube Deploy ===" -ForegroundColor Cyan

# Step 1: Start Minikube (unless skipped)
if (-not $SkipStart) {
    Write-Host "`n[1/4] Starting Minikube..." -ForegroundColor Yellow
    minikube start
    if ($LASTEXITCODE -ne 0) { throw "minikube start failed" }
} else {
    Write-Host "`n[1/4] Skipping minikube start (SkipStart)" -ForegroundColor Gray
}

# Step 2: Use Minikube's Docker and build image (unless DeployOnly)
if (-not $DeployOnly) {
    Write-Host "`n[2/4] Pointing shell to Minikube Docker and building image..." -ForegroundColor Yellow
    & minikube -p minikube docker-env | Invoke-Expression
    docker build -t weather-monitoring-app:latest "$ProjectRoot\app"
    if ($LASTEXITCODE -ne 0) { throw "docker build failed" }
} else {
    Write-Host "`n[2/4] Skipping build (DeployOnly)" -ForegroundColor Gray
}

# Step 3: Deploy to Kubernetes
Write-Host "`n[3/4] Applying Kubernetes manifests..." -ForegroundColor Yellow
kubectl apply -f "$ProjectRoot\k8s\"
if ($LASTEXITCODE -ne 0) { throw "kubectl apply failed" }

# Step 4: Wait for pods
Write-Host "`n[4/4] Waiting for pods in weather-monitoring namespace..." -ForegroundColor Yellow
kubectl wait --for=condition=Ready pod -l app=weather-app -n weather-monitoring --timeout=120s 2>$null
kubectl wait --for=condition=Ready pod -l app=otel-collector -n weather-monitoring --timeout=60s 2>$null
kubectl wait --for=condition=Ready pod -l app=prometheus -n weather-monitoring --timeout=60s 2>$null
kubectl wait --for=condition=Ready pod -l app=grafana -n weather-monitoring --timeout=60s 2>$null

Write-Host "`n=== Deploy complete ===" -ForegroundColor Green
kubectl get pods -n weather-monitoring

Write-Host "`nTo access the app and Grafana, run in separate terminals:" -ForegroundColor Cyan
Write-Host "  kubectl port-forward -n weather-monitoring svc/weather-app 3000:3000" -ForegroundColor White
Write-Host "  kubectl port-forward -n weather-monitoring svc/grafana 3001:3000" -ForegroundColor White
Write-Host "`nThen open: App http://localhost:3000/weather?city=Phoenix   Grafana http://localhost:3001 (admin/admin)" -ForegroundColor White
