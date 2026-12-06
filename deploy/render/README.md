# Host Scrivo for free on Render

Render's free plan puts Scrivo online in a few minutes, with HTTPS, straight from GitHub.

> **Read this first.** A free Render service has no lasting storage. Scrivo's database (accounts,
> writing, practice) is **wiped every time the service sleeps or restarts**. It sleeps after
> 15 minutes without visitors and takes about a minute to wake up. Good for demos and presentations;
> for real learners, use Oracle (`deploy/oracle/README.md`) or a paid Render plan with a disk.

## Steps

1. **Merge pull request #1** into `main` (the blueprint deploys `main`).
   To deploy the branch instead, change `branch: main` to `branch: feature/backend` in `render.yaml`.
2. Go to <https://render.com> and **sign up with your GitHub account**.
3. In the Render dashboard: **New → Blueprint**.
4. Connect the **writeWise** repository. Render finds `render.yaml` and shows one service, `scrivo`.
5. When asked for **GEMINI_API_KEY**, paste your Gemini key (leave it empty to run without AI).
6. Click **Apply** (or **Deploy Blueprint**). The first build takes a few minutes.
7. Your site is at the address Render shows, like `https://scrivo.onrender.com`
   (Render adds letters if the name is taken).

## Afterwards

- **New code:** every push to `main` deploys automatically.
- **Change the Gemini key:** service → **Environment** → edit `GEMINI_API_KEY` → save (it redeploys).
- **Logs:** service → **Logs**.
- **Before a presentation:** open the site a minute early so it is awake, and sign up fresh
  (accounts from earlier may be gone).
