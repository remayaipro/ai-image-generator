# AI Image Generator

Generate stunning images from text prompts using AI. Powered by FLUX.2 [klein] 9B model on Cloudflare Workers AI.

## Features

- 🎨 Text-to-image generation
- ⚡ Fast inference with FLUX.2 model
- 📱 Responsive web interface
- 💾 Download generated images

## Live Demo

**https://micro-saas-image-optimizer.remayaipro.workers.dev**

## Tech Stack

- **Frontend:** HTML/CSS/JavaScript
- **Backend:** Cloudflare Workers
- **AI Model:** FLUX.2 [klein] 9B (Black Forest Labs)

## Pricing

| Resolution | Price |
|------------|-------|
| First MP (1024x1024) | $0.015 |
| Subsequent MP | $0.002 |

Free tier includes 10,000 AI requests/day.

## Deployment

1. Install wrangler:
```bash
npm install -g wrangler
```

2. Login to Cloudflare:
```bash
wrangler login
```

3. Deploy:
```bash
wrangler deploy
```

## Local Development

```bash
wrangler dev
```

## Project Structure

```
ai-image-generator/
├── app.js          # Main Worker code
├── wrangler.toml   # Cloudflare config
└── README.md
```

## License

MIT
