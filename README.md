# Claude Shopify Description Generator

Generate **SEO-friendly Shopify product descriptions in bulk** using the [Claude API](https://docs.claude.com/en/api/overview).

Feed it a list of products (name, features, keywords, tone) and it returns a clean, ready-to-paste description for each — a refined title, an HTML body, a meta description, and Shopify tags. I built this to cut down the repetitive copywriting work when launching or migrating large catalogues.

## What it does

For every product, Claude returns a structured JSON object you can drop straight into Shopify:

```json
{
  "title": "Handwoven Cotton Throw Blanket — Cosy Artisan Comfort",
  "body_html": "<p>...</p><ul><li>...</li></ul>",
  "meta_description": "Soft, handwoven organic cotton throw made by Rajasthani artisans.",
  "tags": ["home decor", "cotton throw", "handwoven", "artisan"]
}
```

- ⚡ Uses **Claude Haiku 4.5** by default — fast and low-cost, ideal for big catalogues
- 🎯 Benefit-led, scannable copy with natural keyword usage (no stuffing)
- 🗣️ Per-product **tone of voice** control
- 🧱 Clean HTML body using `<p>` and `<ul><li>` — paste-ready for Shopify
- 🔁 Processes a whole list and saves the results to one file

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Add your API key
cp .env.example .env
# then open .env and paste your key from https://console.anthropic.com/

# 3. Run the demo on the sample catalogue
npm run demo
```

Results are written to `output/descriptions.json`.

## Use your own products

Create a JSON array of products (see `data/products.sample.json` for the shape):

```json
[
  {
    "name": "Minimalist Leather Card Wallet",
    "category": "Accessories",
    "price": "₹1,299",
    "audience": "professionals who prefer slim everyday carry",
    "tone": "sleek and confident",
    "features": ["Full-grain leather", "RFID-blocking", "Holds 6 cards"],
    "seo_keywords": ["slim leather wallet", "rfid wallet for men"]
  }
]
```

Then run:

```bash
node src/index.js data/products.json
```

Only `name` is strictly required — everything else is optional and improves the output when provided.

## Choosing a model

By default it uses `claude-haiku-4-5-20251001` (cheapest, fastest). For longer, richer copy, set a different model in `.env`:

```
CLAUDE_MODEL=claude-sonnet-4-6
```

| Model | Best for | Relative cost |
| --- | --- | --- |
| Claude Haiku 4.5 | High-volume catalogues, short/medium copy | Lowest |
| Claude Sonnet 4.6 | Premium long-form descriptions | Higher |

## Project structure

```
claude-shopify-descriptions/
├── src/
│   ├── index.js      # CLI: read products → generate → save
│   ├── generate.js   # Claude API call + JSON parsing
│   └── prompt.js     # System + user prompt templates
├── data/
│   └── products.sample.json
├── output/           # generated descriptions land here
├── .env.example
└── package.json
```

## Notes

- Your API key lives only in `.env`, which is git-ignored — never commit it.
- The script pauses briefly between requests to stay friendly with rate limits.
- Output is plain JSON, so you can transform it into a Shopify CSV import or push it via the Admin API as a next step.

## License

MIT — free to use and adapt.

---

Built by **Nitesh Kumawat** — Shopify & front-end developer specialising in AI-assisted eCommerce workflows.
Open to freelance / remote work: niteshkumawat911@gmail.com
