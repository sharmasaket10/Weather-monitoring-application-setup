# Deploy on Minikube

This guide deploys the Weather Monitoring app (Node.js + OpenTelemetry + Prometheus + Grafana) on **Minikube** on your machine.

**Repository:** [github.com/sharmasaket10/Weather-monitoring-application-setup](https://github.com/sharmasaket10/Weather-monitoring-application-setup)

---

## Prerequisites

- [Minikube](https://minikube.sigs.k8s.io/docs/start/) installed
- [kubectl](https://kubernetes.io/docs/tasks/tools/) installed
- [Docker](https://www.docker.com/products/docker-desktop/) (used by Minikube to build the app image)

---

## Option A: One-command deploy (PowerShell)

From the **project root** (where `deploy-minikube.ps1` is):

```powershell
.\deploy-minikube.ps1
```

This will:

1. Start Minikube (`minikube start`)
2. Use Minikube’s Docker and build `weather-monitoring-app:latest` from `./app`
3. Apply all manifests in `k8s/`
4. Wait for pods to be ready

**If Minikube is already running and you only want to redeploy:**

```powershell
.\deploy-minikube.ps1 -DeployOnly
```

**If the cluster is already up and you only want to rebuild the app image and apply:**

```powershell
.\deploy-minikube.ps1 -SkipStart
```

---

## Option B: Manual steps

1. **Start Minikube**
   ```powershell
   minikube start
   ```

2. **Build the image inside Minikube’s Docker**
   ```powershell
   minikube docker-env | Invoke-Expression
   docker build -t weather-monitoring-app:latest ./app
   ```

3. **Deploy**
   ```powershell
   kubectl apply -f k8s/
   ```

4. **Check pods**
   ```powershell
   kubectl get pods -n weather-monitoring
   ```

5. **Access the app and Grafana** (run in two terminals):
   ```powershell
   kubectl port-forward -n weather-monitoring svc/weather-app 3000:3000
   kubectl port-forward -n weather-monitoring svc/grafana 3001:3000
   ```
   - App: http://localhost:3000/weather?city=Phoenix  
   - Grafana: http://localhost:3001 (login: **admin** / **admin**)

---

## Troubleshooting

| Issue | What to do |
|--------|------------|
| `ImagePullBackOff` on `weather-app` | Image was built in your local Docker, not Minikube’s. Run `minikube docker-env \| Invoke-Expression` then build again. |
| Pods stuck `Pending` | Check: `kubectl describe pod -n weather-monitoring <pod-name>`. Often resources; try `minikube start --cpus=2 --memory=4096`. |
| Port 3000/3001 in use | Use different host ports, e.g. `kubectl port-forward -n weather-monitoring svc/weather-app 3080:3000`. |

---

## Teardown

Delete only the app and monitoring stack:

```powershell
kubectl delete namespace weather-monitoring
```

Stop Minikube:

```powershell
minikube stop
```

Delete the cluster:

```powershell
minikube delete
```
