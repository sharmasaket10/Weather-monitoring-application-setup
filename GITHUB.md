# Push this repo to GitHub

This project is set up to use your repository as **origin**:

- **Repo:** [https://github.com/sharmasaket10/Weather-monitoring-application-setup](https://github.com/sharmasaket10/Weather-monitoring-application-setup)
- **Branch:** `main`
- **Status:** Initial commit is done locally; you only need to **push**.

---

## Push the code (one time)

From the **project root** in PowerShell or Git Bash:

```powershell
cd "c:\Users\hroch\Documents\BannerHealth\oPEN tELEMETRY\Local Application - Kubernates"
git push -u origin main
```

- If GitHub asks for login, use your GitHub username and a **Personal Access Token** (not your password).  
  Create a token: GitHub → **Settings → Developer settings → Personal access tokens**.
- If the repo was created with a README on GitHub, you may need to pull first:
  ```powershell
  git pull origin main --allow-unrelated-histories
  git push -u origin main
  ```

After a successful push, your repo will show the full weather monitoring application as the main code.

---

## Later: push updates

```powershell
git add -A
git commit -m "Your message"
git push
```
