import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, process.env.DEMO_OUTPUT ?? 'assets/demo.gif');
const port = Number(process.env.DEMO_PORT ?? 4173);
const baseUrl = `http://127.0.0.1:${port}`;
const videoDir = mkdtempSync(join(tmpdir(), 'scroll-sprite-video-'));
let server;

async function waitForServer(url, timeoutMs = 30_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Playground did not start at ${url}`);
}

async function recordSequence(page) {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('.scroll-sprite').waitFor();
  await page.waitForTimeout(450);

  for (let i = 0; i < 12; i += 1) {
    await page.evaluate(() => window.scrollBy({ top: 48, behavior: 'instant' }));
    await page.waitForTimeout(50);
  }
  for (let i = 0; i < 7; i += 1) {
    await page.evaluate(() => window.scrollBy({ top: 240, behavior: 'instant' }));
    await page.waitForTimeout(40);
  }
  for (let i = 0; i < 10; i += 1) await page.waitForTimeout(100);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(500);
  await page.waitForTimeout(3_200);
}

function makeGif(videoPath) {
  execFileSync('ffmpeg', [
    '-y',
    '-ss', '0.6',
    '-i', videoPath,
    '-vf', 'fps=24,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
    '-loop', '0',
    output,
  ], { stdio: 'inherit' });
}

try {
  server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', String(port)], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', (chunk) => process.stdout.write(chunk));
  server.stderr.on('data', (chunk) => process.stderr.write(chunk));
  await waitForServer(baseUrl);

  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : { channel: 'chrome' }),
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } },
  });
  const page = await context.newPage();
  const video = page.video();
  await recordSequence(page);
  await page.close();
  await context.close();
  const videoPath = await video.path();
  await browser.close();

  makeGif(videoPath);
  console.log(`Recorded ${output}`);
} finally {
  server?.kill('SIGTERM');
  rmSync(videoDir, { recursive: true, force: true });
}
