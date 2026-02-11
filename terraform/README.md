# Terraform (optional)

**What this does:** Uses Terraform to create a local Kubernetes cluster with **Kind** (Kubernetes in Docker), so you don’t have to run `kind create cluster` by hand. Everything stays on your machine and is free.

**When to use:** When you want to treat “create cluster” as part of your infrastructure-as-code.

---

## Prerequisites

- [Terraform](https://www.terraform.io/downloads) installed (e.g. `choco install terraform` or download binary).
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) running.
- [Kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) installed (optional if you use the install script; Terraform can create the cluster with a script that uses kind if present).

---

## What the script does

1. **main.tf** – Defines a `kind` cluster by running the `kind` CLI via a local script (or uses a Terraform Kind provider if you add it).
2. After `terraform apply`, you get a cluster named `weather-monitoring`.
3. You then run `kubectl apply -f ../k8s/` yourself (or add a null_resource that runs kubectl apply).

We keep it minimal so you can see each step; you can extend it later (e.g. add EKS/AKS with Terraform).

---

## Commands

```powershell
cd terraform
terraform init
terraform plan
terraform apply
```

Then configure kubectl to use the new cluster:

```powershell
kind get kubeconfig --name weather-monitoring
# Or if kind created default cluster:
kubectl cluster-info --context kind-kind
```

Then from project root: `kubectl apply -f k8s/`.

---

## Destroy

```powershell
terraform destroy
```

This deletes the Kind cluster.
