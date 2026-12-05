#!/usr/bin/env node
/**
 * Free CC0 asset fetcher (Poly Haven HDRIs & PBR textures).
 * Saves to shared_assets/ by default (reusable across all projects), or projects/<slug>/assets/ with --project <slug>.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const getFlag = (name) => {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : null;
};

const proj = getFlag('--project');
const ASSETS = proj ? path.join(ROOT, 'projects', proj, 'assets') : path.join(ROOT, 'shared_assets');
const CREDITS = path.join(ASSETS, 'CREDITS.md');

async function downloadFile(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

function appendCredit(asset, source, license, url) {
  if (!fs.existsSync(CREDITS)) {
    fs.writeFileSync(CREDITS, '# Asset Credits (CC0 / Public Domain)\n\n| Asset | Source | License | URL |\n|---|---|---|---|\n');
  }
  const content = fs.readFileSync(CREDITS, 'utf8');
  if (!content.includes(url)) fs.appendFileSync(CREDITS, `| ${asset} | ${source} | ${license} | ${url} |\n`);
}

async function fetchPolyHavenHdri(id, res = '1k') {
  const meta = await (await fetch(`https://api.polyhaven.com/files/${encodeURIComponent(id)}`)).json();
  const entry = meta?.hdri?.[res]?.hdr;
  if (!entry?.url) throw new Error(`HDRI ${id} (${res}) not found`);
  const out = path.join(ASSETS, 'hdri', `${id}_${res}.hdr`);
  const bytes = await downloadFile(entry.url, out);
  appendCredit(`${id}_${res}.hdr`, 'Poly Haven', 'CC0', `https://polyhaven.com/a/${id}`);
  console.log(`Downloaded HDRI: ${out} (${(bytes / 1024).toFixed(0)} KB)`);
}

async function fetchPolyHavenTexture(id, res = '1k') {
  const meta = await (await fetch(`https://api.polyhaven.com/files/${encodeURIComponent(id)}`)).json();
  let count = 0;
  for (const mapKey of ['Diffuse', 'nor_gl', 'Rough']) {
    const fileInfo = meta?.[mapKey]?.[res]?.jpg || meta?.[mapKey]?.[res]?.png;
    if (!fileInfo?.url) continue;
    const ext = fileInfo.url.endsWith('.png') ? 'png' : 'jpg';
    const out = path.join(ASSETS, 'textures', id, `${mapKey.toLowerCase()}.${ext}`);
    const bytes = await downloadFile(fileInfo.url, out);
    count++;
    console.log(`Downloaded ${id} ${mapKey}: ${out} (${(bytes / 1024).toFixed(0)} KB)`);
  }
  if (!count) throw new Error(`No PBR maps found for ${id} (${res})`);
  appendCredit(`${id} (${res} PBR)`, 'Poly Haven', 'CC0', `https://polyhaven.com/a/${id}`);
}

async function main() {
  const preset = getFlag('--preset');
  const hdri = getFlag('--hdri');
  const tex = getFlag('--tex');
  const res = getFlag('--res') || '1k';
  if (preset === 'studio' || preset === 'desk') {
    await fetchPolyHavenHdri('lythwood_room', res);
    await fetchPolyHavenTexture('wood_table_001', res);
  } else if (preset === 'outdoor') {
    await fetchPolyHavenHdri('kloofendal_48d_partly_cloudy_puresky', res);
  }
  if (hdri) await fetchPolyHavenHdri(hdri, res);
  if (tex) await fetchPolyHavenTexture(tex, res);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
