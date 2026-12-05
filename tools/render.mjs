#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { resolveProject } from './project_arg.mjs';

const ROOT = process.cwd();
const argv = process.argv.slice(2);
const { slug, projectDir } = resolveProject(argv, ROOT);

const flags = new Set(argv.filter((a) => a.startsWith('-')));
const isPreview = flags.has('--preview');
const isSheet = flags.has('--sheet');
const isDemo = flags.has('--demo');

const RENDERS_DIR = path.join(projectDir, 'renders');
const ASSETS_DIR = path.join(projectDir, 'assets');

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
  '.woff2': 'font/woff2',
};

function startStaticServer() {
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

function findAudioFile() {
  for (const name of ['audio.wav', 'audio.mp3', 'audio.m4a']) {
    const p = path.join(ASSETS_DIR, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function runFfmpeg(ffmpegArgs) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${stderr.slice(-500)}`));
    });
    proc.on('error', reject);
  });
}

async function main() {
  fs.mkdirSync(RENDERS_DIR, { recursive: true });
  const { server, url } = await startStaticServer();
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    const consoleErrors = [];
    page.on('pageerror', (err) => { console.error('[pageerror]', err.message); consoleErrors.push(err.message); });
    page.on('console', (msg) => {
      if (msg.type() === 'error') { console.error('[console.error]', msg.text()); consoleErrors.push(msg.text()); }
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof window.renderFrame === 'function' && window.VIDEO_CONFIG, { timeout: 60000 });

    const cfg = await page.evaluate(() => window.VIDEO_CONFIG);
    const scale = isPreview ? 0.5 : 1.0;
    const width = Math.round(cfg.width * scale);
    const height = Math.round(cfg.height * scale);
    const fps = isPreview ? 15 : cfg.fps;
    const durationSec = isDemo ? Math.min(10, cfg.durationSeconds) : cfg.durationSeconds;
    const totalFrames = Math.max(1, Math.round(durationSec * fps));

    await page.setViewportSize({ width, height });

    if (isSheet) {
      const sheetDir = path.join(RENDERS_DIR, '.sheet_tmp');
      fs.rmSync(sheetDir, { recursive: true, force: true });
      fs.mkdirSync(sheetDir, { recursive: true });

      const count = 16;
      const sheetW = 480;
      const sheetH = Math.round((cfg.height / cfg.width) * sheetW);
      await page.setViewportSize({ width: sheetW, height: sheetH });

      for (let i = 0; i < count; i++) {
        const f = Math.min(totalFrames - 1, Math.round((i * (totalFrames - 1)) / (count - 1)));
        await page.evaluate(([frame, renderFps]) => window.renderFrame(frame, renderFps), [f, fps]);
        await page.screenshot({ path: path.join(sheetDir, `tile_${String(i).padStart(2, '0')}.png`) });
      }

      const sheetPath = path.join(RENDERS_DIR, 'contact_sheet.png');
      await runFfmpeg([
        '-y',
        '-i', path.join(sheetDir, 'tile_%02d.png'),
        '-vf', 'scale=300:-1,tile=4x4:padding=6:color=0x111522',
        sheetPath,
      ]);
      fs.rmSync(sheetDir, { recursive: true, force: true });
      console.log(`Rendered contact sheet: ${sheetPath}`);
    } else {
      const outName = isPreview ? 'preview.mp4' : 'final.mp4';
      const outPath = path.join(RENDERS_DIR, outName);
      const audioPath = findAudioFile();

      const ffArgs = ['-y', '-f', 'image2pipe', '-vcodec', 'png', '-r', String(fps), '-i', 'pipe:0'];
      if (audioPath) ffArgs.push('-i', audioPath, '-shortest', '-c:a', 'aac', '-b:a', '192k');
      ffArgs.push(
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-crf', isPreview ? '24' : '18',
        '-preset', isPreview ? 'veryfast' : 'medium',
        '-movflags', '+faststart',
        outPath
      );

      const ffProc = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
      let ffErr = '';
      ffProc.stderr.on('data', (d) => { ffErr += d.toString(); });
      const donePromise = new Promise((resolve, reject) => {
        ffProc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg (${code}): ${ffErr.slice(-500)}`))));
        ffProc.on('error', reject);
      });

      for (let f = 0; f < totalFrames; f++) {
        await page.evaluate(([frame, renderFps]) => window.renderFrame(frame, renderFps), [f, fps]);
        const buf = await page.screenshot({ type: 'png' });
        if (!ffProc.stdin.write(buf)) await new Promise((r) => ffProc.stdin.once('drain', r));
      }
      ffProc.stdin.end();
      await donePromise;
      console.log(`Rendered ${isPreview ? 'preview' : 'final'} (${width}x${height} @ ${fps}fps, ${totalFrames} frames): ${outPath}`);
    }

    if (consoleErrors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
