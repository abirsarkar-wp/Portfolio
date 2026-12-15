# Abir Sarkar — Portfolio

Personal portfolio with a scroll-driven 3D scene (Three.js), smooth scrolling, synthesized sound effects and an AI chatbot. Hosted on Cloudflare Workers.

- `public/index.html` — the whole site. Edit the `DATA` block at the top of the script to change any content.
- `src/worker.js` — serves the site and answers `POST /api/chat` with Workers AI, using the `DATA` block as the only source of facts. Each visitor is limited to 8 messages a minute.
- If the AI is unreachable, the chatbot falls back to built-in keyword answers.
- `public/vendor/` holds the fonts, three.js and Lenis, so the site needs no third-party servers.
- Cloudflare runs `npm test` before every deploy: a failing test stops the deploy and the live site stays as it was.

## Workflow: laptop → GitHub → Cloudflare

```
edit files ──► git push ──► GitHub (abirsarkar-wp/Portfolio) ──► Cloudflare Workers Builds ──► live site
                                  main branch = production          other branches = preview URLs
```

**One-time setup (Windows)**
1. Install [Git for Windows](https://git-scm.com/download/win) if `git --version` doesn't work.
2. Double-click `setup-git.cmd` in this folder. It links the folder to the GitHub repo, installs dependencies and runs the tests.
3. Optional, for local preview with the real AI chatbot: `npx wrangler login`.

**Every change**
```powershell
npm run dev                    # preview at http://localhost:8787
npm test                       # worker tests
git add -A
git commit -m "Describe the change"
git push                       # Cloudflare builds and deploys main in about a minute
```
Watch the build under Cloudflare → Workers & Pages → abir-portfolio → Deployments.

**Try something without touching the live site**
```powershell
git switch -c new-idea
git push -u origin new-idea    # Cloudflare posts a preview URL for this branch
```
Merge it into `main` (on GitHub, or `git switch main; git merge new-idea; git push`) to go live.

**Undo a bad deploy:** Cloudflare → Deployments → Rollback, or `git revert HEAD; git push`.

Live site: https://abir-portfolio.event-booking-api.workers.dev

## Commands

```bash
npm install
npm test          # worker + chatbot tests
npx wrangler dev  # local preview (the AI binding runs remotely, so it needs `wrangler login`)
npm run deploy    # publish to Cloudflare
```
