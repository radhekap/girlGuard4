/**
 * downloadCode.ts
 *
 * Packages the COMPLETE project source + GitHub Pages deployment config
 * into a ready-to-push ZIP using JSZip.
 *
 * srcBundle.generated.ts is written by src-bundle-plugin in configResolved,
 * guaranteeing the import resolves in both dev and production builds.
 */

import JSZip from 'jszip';
import allSourceFiles from './srcBundle.generated';

// ─── GitHub Pages: 404.html SPA redirect ─────────────────────────────────────
// GitHub Pages returns this file for any unknown path on the deployed branch.
// It encodes the real path into a query string, then redirects to index.html,
// which decodes it and hands it to React Router.
//
// pathSegmentsToKeep is auto-detected at runtime:
//   0 → user/org site   (username.github.io)          path like /dashboard
//   1 → project site    (username.github.io/repo-name) path like /repo-name/dashboard
//
// Ref: https://github.com/rafgraph/spa-github-pages
const PAGE_404 = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Digitally Fortified</title>
    <script>
      // Auto-detect: project site (path has 2+ real segments) → keep 1 segment,
      // user/org site (path has 1 real segment) → keep 0.
      var segments = window.location.pathname.split('/').filter(function(s){ return s.length > 0; });
      var pathSegmentsToKeep = segments.length > 1 ? 1 : 0;
      var l = window.location;
      l.replace(
        l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
        l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
        l.pathname.slice(1).split('/').join('/').replace(/&/g, '~and~') +
        (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
        l.hash
      );
    <\/script>
  </head>
  <body></body>
</html>
`;

// ─── GitHub Actions workflow ──────────────────────────────────────────────────
// Builds the app, then deploys the dist/ folder to the gh-pages branch using
// JamesIves/github-pages-deploy-action — the most widely-used Pages deploy action.
//
// After pushing to GitHub:
//   Settings → Pages → Source: "Deploy from a branch"
//                     Branch:  gh-pages  /  (root)
//
// The workflow auto-detects user/org sites vs project sites and sets
// VITE_BASE_PATH accordingly so asset paths in the built HTML are correct.
const GITHUB_WORKFLOW = `name: Deploy to GitHub Pages

on:
  push:
    branches: [main, master]
  workflow_dispatch:

permissions:
  contents: write   # JamesIves action pushes to the gh-pages branch

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install dependencies
        run: npm install

      # Detect whether this is a user/org site (repo == owner.github.io)
      # or a project site (all other repos). Sets VITE_BASE_PATH accordingly.
      - name: Detect base path
        id: base
        run: |
          REPO="\${{ github.event.repository.name }}"
          OWNER="\${{ github.repository_owner }}"
          if [[ "\$REPO" == "\$OWNER.github.io" || "\$REPO" == "\$OWNER.github.com" ]]; then
            echo "VITE_BASE_PATH=/" >> "\$GITHUB_OUTPUT"
          else
            echo "VITE_BASE_PATH=/\$REPO" >> "\$GITHUB_OUTPUT"
          fi

      - name: Build
        run: npm run build
        env:
          # Add these in Settings → Secrets and variables → Actions
          VITE_SUPABASE_URL: \${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: \${{ secrets.VITE_SUPABASE_ANON_KEY }}
          # Tells Vite which sub-path to use for asset references
          VITE_BASE_PATH: \${{ steps.base.outputs.VITE_BASE_PATH }}

      - name: Deploy to gh-pages branch
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          folder: dist      # the Vite build output directory
          branch: gh-pages  # target branch — created automatically if absent
          clean: true       # remove stale files from previous deploys
`;

// ─── .env.example ────────────────────────────────────────────────────────────
const ENV_EXAMPLE = `# Digitally Fortified — environment variables
# Copy this file to .env and fill in your Supabase credentials.

VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: override the Vite base path (defaults to /).
# Only needed when self-hosting at a sub-path.
# VITE_BASE_PATH=/my-repo-name
`;

// ─── README.md ───────────────────────────────────────────────────────────────
const README = `# Digitally Fortified

A full-stack parental-control & kids-safety web platform built with
React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Supabase.

---

## Local development

\`\`\`bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
#    → open .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Start the dev server
npm run dev
\`\`\`

---

## Deploy to GitHub Pages

The repo includes a GitHub Actions workflow that builds the app and
pushes the compiled output to a \`gh-pages\` branch automatically on
every push to **main** or **master**.

### One-time setup (do this once after creating the repo)

**Step 1 — Add secrets**
Go to  Settings → Secrets and variables → Actions → New repository secret

| Name | Value |
|---|---|
| \`VITE_SUPABASE_URL\` | your Supabase project URL |
| \`VITE_SUPABASE_ANON_KEY\` | your Supabase anon key |

**Step 2 — Enable GitHub Pages**
Go to  Settings → Pages

| Field | Value |
|---|---|
| Source | **Deploy from a branch** |
| Branch | **gh-pages** |
| Folder | **/ (root)** |

Click **Save**.

**Step 3 — Trigger the first deploy**
Push any commit to \`main\` (or click Actions → "Deploy to GitHub Pages" →
Run workflow).  The site will be live at:

\`\`\`
https://<your-username>.github.io/<repo-name>/
\`\`\`

### How SPA routing works on GitHub Pages

GitHub Pages normally returns a real 404 for any URL that isn't a
static file.  This repo ships with two complementary fixes:

1. **\`public/404.html\`** — served by GitHub Pages for unknown paths.
   Encodes the real route as a query string, then redirects to
   \`index.html\`.
2. **\`index.html\` redirect script** — decodes the query string and
   calls \`history.replaceState\` so React Router sees the correct URL.

Result: every deep link (e.g. \`/dashboard\`, \`/safety\`) works on
direct access and page refresh — no extra server config needed.

---

## Deploy to Netlify

\`netlify.toml\` is already present.  Connect your repo in the Netlify
dashboard (no extra config needed), then add the two environment
variables under Site settings → Environment variables.

---

## Deploy to Vercel

Import the repo into Vercel; it auto-detects Vite.  Add the two
environment variables under Project settings → Environment variables.

---

## Project structure

\`\`\`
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
\`\`\`

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Supabase (Postgres + Auth + Storage + Edge Functions) |
| Deploy | GitHub Pages / Netlify / Vercel |
`;

// ─── helpers ─────────────────────────────────────────────────────────────────

function addToZip(folder: JSZip, filePath: string, content: string): void {
  const parts = filePath.split('/');
  if (parts.length === 1) {
    folder.file(filePath, content);
    return;
  }
  let dir = folder;
  for (let i = 0; i < parts.length - 1; i++) {
    dir = dir.folder(parts[i])!;
  }
  dir.file(parts[parts.length - 1], content);
}

// ─── main export ─────────────────────────────────────────────────────────────

export async function downloadAllCode(): Promise<void> {
  const zip  = new JSZip();
  const root = zip.folder('digitally-fortified')!;

  // 1. All source files captured at dev/build start
  for (const [filePath, content] of Object.entries(allSourceFiles)) {
    addToZip(root, filePath, content);
  }

  // 2. GitHub Pages deployment files
  addToZip(root, '.github/workflows/deploy.yml', GITHUB_WORKFLOW);
  addToZip(root, 'public/404.html',               PAGE_404);
  // .nojekyll prevents GitHub Pages from running Jekyll, which would otherwise
  // ignore files/folders whose names begin with _ (e.g. _assets/).
  addToZip(root, 'public/.nojekyll',              '');

  // 3. Docs / env helpers (replace any stale README)
  root.file('.env.example', ENV_EXAMPLE);
  root.file('README.md',    README);

  // 4. Generate ZIP and trigger browser download
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url  = URL.createObjectURL(blob);
  const ts   = new Date().toISOString().slice(0, 10);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `digitally-fortified-${ts}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
