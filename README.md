# Abir Sarkar — Portfolio

Personal portfolio with a scroll-driven 3D scene (Three.js), smooth scrolling, synthesized sound effects and an AI chatbot. Hosted on Cloudflare Workers.

- `public/index.html` — the whole site. Edit the `DATA` block at the top of the script to change any content.
- `src/worker.js` — serves the site and answers `POST /api/chat` with Workers AI, using the `DATA` block as the only source of facts. Each visitor is limited to 8 messages a minute.
- If the AI is unreachable, the chatbot falls back to built-in keyword answers.

## Commands

```bash
npm install
npm test          # worker tests
npx wrangler dev  # local preview (the AI binding runs remotely, so it needs `wrangler login`)
npm run deploy    # publish to Cloudflare
```
