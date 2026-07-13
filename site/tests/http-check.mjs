import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const port = 3212;
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
  cwd: process.cwd(),
  stdio: ['ignore', 'pipe', 'pipe'],
});

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {
      // Server has not bound the port yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Next.js server did not start');
}

try {
  await waitForServer();
  const home = await fetch(base);
  const article = await fetch(`${base}/confirmation_bias`);
  const missing = await fetch(`${base}/does-not-exist`);
  const redirect = await fetch(`${base}/benjamin_franklin_effect`, { redirect: 'manual' });
  const robots = await fetch(`${base}/robots.txt`);
  const sitemap = await fetch(`${base}/sitemap.xml`);
  const articleHtml = await article.text();

  assert.equal(home.status, 200);
  assert.equal(article.status, 200);
  assert.equal(missing.status, 404);
  assert.ok([307, 308].includes(redirect.status));
  assert.equal(redirect.headers.get('location'), '/ben_franklin_effect');
  assert.equal(robots.status, 200);
  assert.equal(sitemap.status, 200);
  assert.match(articleHtml, /application\/ld\+json/);
  assert.match(articleHtml, /rel="canonical"/);
  console.log('HTTP checks passed');
} finally {
  server.kill('SIGTERM');
  await new Promise((resolve) => {
    server.once('exit', resolve);
    setTimeout(resolve, 2000);
  });
}
