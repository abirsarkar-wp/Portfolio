import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Runs the page's offline chatbot (DATA + intents + reply) exactly as written in index.html.
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const slice = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); assert.ok(a >= 0 && b > a, `missing ${from}`); return html.slice(a, b); };
const code = slice('const D = {', '/* ====') + slice('const intents = [', 'const chat=');
const { reply, D } = new vm.Script(code + '\n;({ reply, D })').runInNewContext({});

test('greets, but "hire" is not mistaken for "hi"', () => {
  assert.match(reply('hi'), /assistant/);
  assert.ok(reply('can I hire you?').includes(D.email));
});

test('answers skills, certifications, education and AI questions', () => {
  assert.ok(reply('what skills').includes('C++'));
  assert.ok(reply('which certifications?').includes('Udemy'));
  assert.ok(reply('what is his cgpa').includes('8.33'));
  assert.ok(reply('does he do ai agents?').includes('PR Sentinel'));
});

test('finds projects by name, including two-word names', () => {
  assert.ok(reply(`tell me about ${D.projects[0].title}`).includes(D.projects[0].desc));
  assert.ok(reply('tell me about pr sentinel').includes('pull requests'));
  assert.ok(reply('tell me about sentinelai').includes('never authorize'));
  assert.ok(reply('tell me about knowledgeos').includes('RAG'));
  assert.ok(reply('realtime').includes('DevPulse'));
});

test('falls back when nothing matches', () => {
  assert.match(reply('qwerty'), /not sure/);
});
