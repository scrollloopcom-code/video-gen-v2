#!/usr/bin/env node
/**
 * Automated pre-render QA verifier for projects/<slug>/:
 * 0 console/page errors, 0 404s, valid WebGL canvas, 0 pill/caption overlap.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { resolveProject } from './project_arg.mjs';

const ROOT = process.cwd();
const argv = process.argv.slice(2);
const { slug } = resolveProject(argv, ROOT);
const isDemo = argv.includes('--demo');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.hdr': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
      const filePath = path.join(ROOT, safeRel);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/?project=${slug}` }));
  });
}

async function launchBrowser() {
  const opts = {
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  };
  try {
    return await chromium.launch({ ...opts, channel: 'chrome' });
  } catch {
    return await chromium.launch(opts);
  }
}

async function main() {
  const { server, url } = await startServer();
  const browser = await launchBrowser();
  const errors = [];

  try {
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof window.renderFrame === 'function' && window.VIDEO_CONFIG, { timeout: 60000 });

    const cfg = await page.evaluate(() => window.VIDEO_CONFIG);
    await page.setViewportSize({ width: 540, height: Math.round((cfg.height / cfg.width) * 540) });

    const dur = isDemo ? Math.min(10, cfg.durationSeconds) : cfg.durationSeconds;
    const total = Math.max(1, Math.round(dur * cfg.fps));
    const samples = [0, Math.round(total * 0.25), Math.round(total * 0.5), Math.round(total * 0.75), total - 1];

    for (const f of samples) {
      const check = await page.evaluate(([frame, fps]) => {
        window.renderFrame(frame, fps);
        const canvas = document.querySelector('canvas');
        const pill = document.getElementById('pill');
        const cap = document.getElementById('caption');
        const pr = pill?.getBoundingClientRect();
        const cr = cap?.getBoundingClientRect();
        const pillVis = pill && parseFloat(getComputedStyle(pill).opacity || '0') > 0.1 && pill.textContent.trim();
        const capVis = cap && cap.textContent.trim().length > 0;
        const overlap = Boolean(
          pillVis && capVis && pr && cr &&
          !(pr.right < cr.left || pr.left > cr.right || pr.bottom < cr.top || pr.top > cr.bottom)
        );
        return { hasCanvas: Boolean(canvas && canvas.width > 0 && canvas.height > 0), overlap };
      }, [f, cfg.fps]);

      if (!check.hasCanvas) errors.push(`Frame ${f}: WebGL canvas empty`);
      if (check.overlap) errors.push(`Frame ${f}: Pill overlaps Caption`);
    }

    if (errors.length) {
      console.error('QA CHECK FAILED:\n' + errors.map((e) => ` - ${e}`).join('\n'));
      process.exit(1);
    }
    console.log(`QA CHECK OK [${slug}] (${cfg.width}x${cfg.height} @ ${cfg.fps}fps, 0 errors, 0 overlaps)`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
