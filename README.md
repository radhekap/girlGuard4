# Digitally Fortified

A full-stack parental-control & kids-safety web platform built with
React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Supabase.

---

## Local development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
#    → open .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Start the dev server
npm run dev
```

---

## Deploy to GitHub Pages

The repo includes a GitHub Actions workflow that builds the app and
pushes the compiled output to a `gh-pages` branch automatically on
every push to **main** or **master**.

### One-time setup (do this once after creating the repo)

**Step 1 — Add secrets**
Go to  Settings → Secrets and variables → Actions → New repository secret

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | your Supabase anon key |

**Step 2 — Enable GitHub Pages**
Go to  Settings → Pages

| Field | Value |
|---|---|
| Source | **Deploy from a branch** |
| Branch | **gh-pages** |
| Folder | **/ (root)** |

Click **Save**.

**Step 3 — Trigger the first deploy**
Push any commit to `main` (or click Actions → "Deploy to GitHub Pages" →
Run workflow).  The site will be live at:

```
https://<your-username>.github.io/<repo-name>/
```

### How SPA routing works on GitHub Pages

GitHub Pages normally returns a real 404 for any URL that isn't a
static file.  This repo ships with two complementary fixes:

1. **`public/404.html`** — served by GitHub Pages for unknown paths.
   Encodes the real route as a query string, then redirects to
   `index.html`.
2. **`index.html` redirect script** — decodes the query string and
   calls `history.replaceState` so React Router sees the correct URL.

Result: every deep link (e.g. `/dashboard`, `/safety`) works on
direct access and page refresh — no extra server config needed.

---

## Deploy to Netlify

`netlify.toml` is already present.  Connect your repo in the Netlify
dashboard (no extra config needed), then add the two environment
variables under Site settings → Environment variables.

---

## Deploy to Vercel

Import the repo into Vercel; it auto-detects Vite.  Add the two
environment variables under Project settings → Environment variables.

---

## Project structure

```
src/
  components/   shadcn/ui + custom components
  pages/        One file per route
  contexts/     Auth & Theme providers
  hooks/        Reusable React hooks
  lib/          Utilities (Supabase client, helpers)
  services/     API / data-access layer
  types/        Shared TypeScript types
supabase/
  functions/    Edge Functions
  migrations/   Database migrations
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Supabase (Postgres + Auth + Storage + Edge Functions) |
| Deploy | GitHub Pages / Netlify / Vercel |
