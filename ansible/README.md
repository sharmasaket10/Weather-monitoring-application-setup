# Ansible (optional)

**What this does:** Ansible playbooks to install the tools you need (Docker, kubectl, Kind or Minikube) on a machine. Use this so you don’t have to install everything manually.

**When to use:** Setting up a new dev machine or a Linux server where you want a repeatable setup.

---

## Prerequisites

- [Ansible](https://docs.ansible.com/ansible/latest/installation_guide/index.html) installed (e.g. `pip install ansible` or use WSL).
- Target: Windows is less common for Ansible; these playbooks are written for **Linux** (e.g. Ubuntu). On Windows you can use WSL and run Ansible against `localhost` or a Linux VM.

---

## What the playbook does

- **playbook.yml** – Installs Docker, kubectl, and Kind (or Minikube) on the target host.
- Run against `localhost` (WSL/Ubuntu) or another host by changing the inventory.

---

## Commands (Linux/WSL)

```bash
cd ansible
ansible-playbook -i inventory playbook.yml
```

To run only on localhost:

```bash
ansible-playbook -i "localhost," -c local playbook.yml
```

(Requires Ansible on the same machine and Docker/kubectl/kind installable via package manager.)

---

## Inventory

Edit `inventory` to add your host (e.g. `localhost` or a server IP). For local:

```
localhost ansible_connection=local
```
