# Optional: Create a local Kubernetes cluster with Kind using Terraform
# ---------------------------------------------------------------------
# What this does:
# 1. Runs "kind create cluster" so you have a cluster named weather-monitoring.
# 2. You then run: kubectl apply -f ../k8s/
#
# Prerequisites: Docker running, Kind installed (https://kind.sigs.k8s.io/docs/user/quick-start/)

terraform {
  required_version = ">= 1.0"
}

# Create the Kind cluster by calling the kind CLI.
# On Windows we use cmd; adjust for your shell if needed.
resource "null_resource" "kind_cluster" {
  # Run only once (remove this block to re-run create every time)
  triggers = {
    create_cluster = "once"
  }

  provisioner "local-exec" {
    command = "kind create cluster --name weather-monitoring"
    when    = create
  }

  provisioner "local-exec" {
    command     = "kind delete cluster --name weather-monitoring"
    when        = destroy
    on_failure  = continue
  }
}

# Output reminder
output "next_steps" {
  value = <<-EOT
    Cluster 'weather-monitoring' created with Kind.
    1. Build image in Kind's Docker: docker build -t weather-monitoring-app:latest ./app
       Then: kind load docker-image weather-monitoring-app:latest --name weather-monitoring
    2. Deploy: kubectl apply -f ../k8s/
    3. Port-forward: kubectl port-forward -n weather-monitoring svc/weather-app 3000:3000
  EOT
}
