# Briefer

Client fills in a form, drags style sliders, gets a designer-ready logo brief as PDF.
Optional: an AI model (your own key) rewrites the raw answers into a structured brief.

Modeled on the 99designs logo contest brief: background, colors, 7 style sliders, inspiration, deliverables.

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
├── functions/
│   └── api/generate.js      # Pages Function: POST /api/generate (BYOK AI proxy)
├── reference/               # Saved web pages used as design reference (not deployed)
├── package.json             # wrangler dev/deploy scripts
└── README.md
```

The `public/` and root-level `functions/` layout is the Cloudflare Pages convention — `functions/` is picked up automatically at deploy time.

## Stack

- `public/index.html` — the whole app. No build step, no framework.
- `functions/api/generate.js` — Cloudflare Pages Function. Proxies one request to OpenAI / Anthropic / Gemini / DeepSeek with the key the user pasted. Stores nothing.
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

Option B — Git: push this folder to GitHub, then in Cloudflare Dashboard → Workers & Pages → Create → Pages → connect the repo.
Build command: leave empty. Build output directory: `public`. The `functions/` folder is picked up automatically.

## BYOK AI (optional polish step)

AI buttons are hidden by default so the client sees only the form and **Download PDF**.
Open the site with `?ai` (e.g. `https://briefer.adenaufal.com/?ai`) to show **AI settings** and **Generate with AI**.
Click **AI settings**, pick a provider, paste your key. Defaults:

| Provider | Default model | Alternative |
| --- | --- | --- |
| OpenAI | `gpt-5.6-sol` | `gpt-5.6-terra` |
| Claude | `claude-opus-5-5` | `claude-sonnet-5-5` |
| Gemini | `gemini-3.1-pro-preview` | `gemini-3.7-flash` |
| DeepSeek | `deepseek-v4-pro` | `deepseek-v4-flash` |

The model field is free text, so any newer id works.
The key lives in the browser's localStorage and passes through `/api/generate` only when **Generate with AI** is clicked.

## Direction check

Open the **Direction check** tab (`/#check`) when the designer sends concepts. One image per concept, up to 3.

- Each concept gets the same nine sliders, starting at the brief's positions. Move them to where the concept actually sits. Rows 2+ steps from the brief are flagged; sliders left at 0 in the brief mean no preference and are never flagged.
- **Find the axes** (optional, uses the AI settings key) sends the client's own feedback through `/api/generate` and gets back `{axis, toward, quote}` picks. A pick is dropped unless its quote appears word for word in the feedback, so the designer only ever reads the client's words and slider positions.
- **Copy for WhatsApp** copies the revision note as plain text. **Download PDF** prints the note.

Concepts autosave to localStorage under `briefer.check`, separate from the brief (`briefer`).

## Data

Form answers and uploaded images autosave to localStorage. Images are resized to max 1200 px before saving. **Clear form** wipes everything. Nothing reaches the server — the API function stores nothing.
