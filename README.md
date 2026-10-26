# Briefer

Client fills in a form, drags style sliders, gets a designer-ready logo brief as PDF.
Optional: an AI model (your own key) rewrites the raw answers into a structured brief.

Modeled on the 99designs logo contest brief: background, colors, style sliders (nine here), inspiration, deliverables.

Live at [briefer.adenaufal.com](https://briefer.adenaufal.com).

## Project structure

```text
briefer/
├── public/                  # Static site — Cloudflare Pages build output (no build step)
│   ├── index.html           # The whole app: form, sliders, PDF export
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

## BYOK AI (optional polish step)

AI buttons are hidden by default so the client sees only the form and **Download PDF**.
Open the site with `?ai` (e.g. `https://briefer.adenaufal.com/?ai`) to show **AI settings** and **Generate with AI**.
Click **AI settings**, pick a provider, paste your key. Defaults:

| Provider | Default model | Alternative |
|---|---|---|
| OpenAI | `gpt-5.6-sol` | `gpt-5.6-terra` |
| Claude | `claude-opus-5` | `claude-sonnet-5` |
| Gemini | `gemini-3.1-pro-preview` | `gemini-3.7-flash` |
| DeepSeek | `deepseek-v4-pro` | `deepseek-v4-flash` |

The model field is free text, so any newer id works.

### Where your key goes

- The key is saved in this browser's localStorage (`briefer.ai`) and nowhere else.
- When you click **Generate with AI**, the browser sends the request straight to the provider's API. All four providers accept browser calls (CORS); Anthropic needs the `anthropic-dangerous-direct-browser-access: true` header, which the app sends.
- You can verify it: open DevTools → Network, click **Generate with AI**, and the only request carrying your key goes to the provider's domain.
- Use a key with a spending limit, and delete it from AI settings when you are done.

Until 26 October 2026 the call went through a Cloudflare Pages Function at `/api/generate`. A course reviewer pointed out that users could not check whether that proxy kept their key, so the proxy was removed and the browser now calls the provider directly.

## Data

Form answers and uploaded images autosave to localStorage. Images are resized to max 1200 px before saving. **Clear form** wipes everything. Nothing reaches a Briefer server: the site is static files.
