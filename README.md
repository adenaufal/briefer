# Briefer

Client fills in a form, drags style sliders, gets a designer-ready logo brief as PDF.
Optional: an AI model (your own key, called straight from your browser) rewrites the raw answers into a structured brief.

Modeled on the 99designs logo contest brief: background, colors, style sliders (nine here), inspiration, deliverables.

Live at [briefer.adenaufal.com](https://briefer.adenaufal.com). Direction check preview: [direction-check.briefer-7zt.pages.dev](https://direction-check.briefer-7zt.pages.dev).

## How to use Direction check

When the designer sends logo concepts, check them against your brief before you reply.

1. Fill in the brief on the **Brief** tab first (or use the one already saved in this browser). Direction check compares against its nine style sliders.
2. Open the **Direction check** tab (`/#check`) and click **Add concept images**: one image per concept, up to 3.
3. For each concept, move the slider handles to where the concept actually sits. Each handle starts at your brief; rows 2 or more steps away turn yellow. Sliders left at 0 in the brief mean no preference and are never flagged.
4. Pick a verdict (**Right direction**, **Close, adjust**, **Wrong direction**) and write what feels off **in your own words**.
   Optional: **Find the axes** asks an AI which sliders your words point to. Each suggestion quotes your words; keep or ignore it. A suggestion whose quote is not word for word in your feedback is dropped.
5. Click **Copy for WhatsApp** and paste the revision note in your chat with the designer, or **Download PDF**.

The note only contains slider positions and your own words. No AI-written sentences.

## Project structure

```text
briefer/
├── public/                  # Static site — Cloudflare Pages build output (no build step)
│   ├── index.html           # The whole app: form, sliders, Direction check, PDF export
│   ├── about.html           # Served at /about
│   ├── birds/               # One illustration per style-slider pole (18 PNGs)
│   ├── og.png, ade.jpg      # Social card & author avatar
│   └── robots.txt, sitemap.xml
├── reference/               # Saved web pages used as design reference (not deployed, not in git)
├── package.json             # wrangler dev/deploy scripts
└── README.md
```

## Stack

- `public/index.html` — the whole app. No build step, no framework, no server code.
- AI calls go from the browser straight to OpenAI / Anthropic / Gemini / DeepSeek with the key the user pasted. There is no Briefer server in between.
- PDF = the browser's own print dialog ("Save as PDF"). Vector text, images embedded.

## Run locally

```sh
npm install
npm run dev        # http://localhost:8788
```

## Deploy to Cloudflare Pages

Option A — CLI:

```sh
npx wrangler login
npm run deploy
```

Option B — Git: push this folder to GitLab, then in Cloudflare Dashboard → Workers & Pages → Create → Pages → connect the repo.
Build command: leave empty. Build output directory: `public`.

## BYOK AI (optional)

On the Brief tab, AI buttons are hidden by default so the client sees only the form and **Download PDF**.
Open the site with `?ai` (e.g. `https://briefer.adenaufal.com/?ai`) to show **AI settings** and **Generate with AI**. Direction check always shows **AI settings** for **Find the axes**.
Click **AI settings**, pick a provider, paste your key. Defaults:

| Provider | Default model | Alternative |
| --- | --- | --- |
| OpenAI | `gpt-5.6-sol` | `gpt-5.6-terra` |
| Claude | `claude-opus-5-5` | `claude-sonnet-5-5` |
| Gemini | `gemini-3.1-pro-preview` | `gemini-3.7-flash` |
| DeepSeek | `deepseek-v4-pro` | `deepseek-v4-flash` |

The model field is free text, so any newer id works.

### Where your key goes

- The key is saved in this browser's localStorage (`briefer.ai`) and nowhere else.
- When you click an AI button, the browser sends the request straight to the provider's API. All four providers accept browser calls (CORS); Anthropic needs the `anthropic-dangerous-direct-browser-access: true` header, which the app sends.
- You can verify it: open DevTools → Network, click an AI button, and the only request carrying your key goes to the provider's domain.
- Use a key with a spending limit, and delete it from AI settings when you are done.

Until 26 October 2026 the call went through a Cloudflare Pages Function at `/api/generate`. A course reviewer pointed out that users could not check whether that proxy kept their key, so the proxy was removed and the browser now calls the provider directly.

## Data

Form answers and uploaded images autosave to localStorage. Images are resized to max 1200 px before saving. **Clear form** wipes everything. Concepts autosave under `briefer.check`, separate from the brief (`briefer`). Nothing reaches a Briefer server: the site is static files.
