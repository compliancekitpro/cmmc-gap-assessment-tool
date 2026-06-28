# CMMC Gap Assessment Tool — Deploy Guide

This is a ready-to-go Vite + React project. The same kind of setup as your
other gap tools (GDPR, SOC 2, HIPAA, NYDFS) — just with everything already
wired together so you don't have to start from scratch.

## 1. Install dependencies

```
npm install
```

(This is the step that actually needs internet access — it pulls React,
lucide-react, Tailwind, and Vite from npm. Nothing in this project requires
network access after that.)

## 2. Test it locally (optional)

```
npm run dev
```

Opens at http://localhost:5173 — click around, confirm scoring looks right,
before you deploy.

## 3. Deploy to Vercel

**Easiest path — Vercel CLI:**
```
npm install -g vercel
vercel
```
Follow the prompts (it auto-detects Vite). Then `vercel --prod` to push it live.

**Or — GitHub + Vercel dashboard** (same flow you likely used for your other
tools): push this folder to a new GitHub repo, then "Import Project" in the
Vercel dashboard and point it at that repo. No config needed — Vercel
recognizes the Vite framework automatically.

## 4. Update your site

Once deployed, Vercel gives you a URL like `cmmc-gap-tool-xyz.vercel.app`
(or whatever you name the project). Update the two placeholder links in
`index.html` on compliancekitpro.com:

- The "Launch Tool →" link in the **Free Tools** section
- Optionally, the "Buy CMMC Kit" product card already points to Etsy
  separately — no change needed there

## What's in this folder

- `src/App.jsx` — the actual tool (110 NIST SP 800-171 requirements, weighted
  SPRS-style scoring, Level 1/Level 2 toggle, auto-saving progress)
- `src/main.jsx` — mounts the app
- `src/index.css` — Tailwind directives
- `vite.config.js`, `tailwind.config.js`, `postcss.config.js` — build config,
  already set up, no edits needed
- `index.html` — page shell with title/meta tags already filled in

Progress saves automatically to the visitor's browser via `localStorage` —
this copy of the component has already been adjusted for standalone
deployment (the version in your Etsy kit / Claude artifact uses a different
storage mechanism meant for that context, so don't mix the two files up).

