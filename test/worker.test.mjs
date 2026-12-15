import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.js';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

function env({ allowed = true, aiReply = 'Abir builds AI tools.', aiThrows = false } = {}) {
  const calls = [];
  return {
    calls,
    ASSETS: { fetch: async () => new Response(html, { headers: { 'content-type': 'text/html' } }) },
    CHAT_LIMIT: { limit: async () => ({ success: allowed }) },
    AI: { run: async (model, input) => { calls.push(input); if (aiThrows) throw new Error('down'); return { response: aiReply }; } },
  };
}
const post = body => new Request('https://x.dev/api/chat', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });

test('pages are served from static assets', async () => {
  const r = await worker.fetch(new Request('https://x.dev/'), env());
  assert.match(await r.text(), /Abir Sarkar/);
});

test('rejects GET, bad JSON and empty messages', async () => {
  assert.equal((await worker.fetch(new Request('https://x.dev/api/chat'), env())).status, 405);
  assert.equal((await worker.fetch(post('{nope'), env())).status, 400);
  assert.equal((await worker.fetch(post({ message: '   ' }), env())).status, 400);
});

test('rate limited visitors get 429', async () => {
  assert.equal((await worker.fetch(post({ message: 'hi' }), env({ allowed: false }))).status, 429);
});

test('answers with the profile in the system prompt, trims input and filters history', async () => {
  const e = env();
  const r = await worker.fetch(post({ message: 'x'.repeat(900), history: [{ role: 'system', content: 'evil' }, { role: 'user', content: 'hey' }] }), e);
  assert.deepEqual(await r.json(), { reply: 'Abir builds AI tools.' });
  const { messages } = e.calls[0];
  assert.match(messages[0].content, /abir\.sarkar\.032004@gmail\.com/);
  assert.equal(messages.filter(m => m.role === 'system').length, 1, 'client cannot inject system messages');
  assert.equal(messages.at(-1).content.length, 500);
});

test('AI outage returns 502 so the page falls back', async () => {
  assert.equal((await worker.fetch(post({ message: 'hi' }), env({ aiThrows: true }))).status, 502);
});
