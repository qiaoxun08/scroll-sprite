import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, process.env.DEMO_OUTPUT ?? 'assets/demo.gif');
const port = Number(process.env.DEMO_PORT ?? 4173);
const baseUrl = `http://127.0.0.1:${port}`;
const frameDir = mkdtempSync(join(tmpdir(), 'scroll-sprite-frames-'));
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

async function captureSequence(page) {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.locator('.scroll-sprite').waitFor();
  let frame = 0;
  const shot = async (label) => {
    await page.screenshot({ path: join(frameDir, `frame-${String(frame++).padStart(3, '0')}.png`) });
  };

  await shot('start');
  for (let i = 0; i < 14; i += 1) {
    await page.evaluate(() => window.scrollBy({ top: 38, behavior: 'instant' }));
    await page.waitForTimeout(45);
    if (i % 2 === 0) await shot(`slow-${i}`);
  }
  for (let i = 0; i < 7; i += 1) {
    await page.evaluate(() => window.scrollBy({ top: 230, behavior: 'instant' }));
    await page.waitForTimeout(35);
    await shot(`fast-${i}`);
  }
  for (let i = 0; i < 10; i += 1) {
    await page.waitForTimeout(90);
    await shot(`settle-${i}`);
  }
  await page.waitForTimeout(2_500);
  for (let i = 0; i < 6; i += 1) {
    await page.waitForTimeout(260);
    await shot(`blink-${i}`);
  }
}

function makeGif() {
  mkdirSync(dirname(output), { recursive: true });
  const input = join(frameDir, 'frame-%03d.png');
  execFileSync('ffmpeg', [
    '-y',
    '-framerate', '12',
    '-i', input,
    '-vf', 'scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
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
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await captureSequence(page);
  await browser.close();
  makeGif();
  console.log(`Recorded ${output}`);
} finally {
  server?.kill('SIGTERM');
  rmSync(frameDir, { recursive: true, force: true });
}
