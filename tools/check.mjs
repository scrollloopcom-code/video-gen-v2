#!/usr/bin/env node
/**
 * Single-command QA + Contact Sheet (saves agent turns & tokens).
 * Usage: node tools/check.mjs <slug> [--demo]
 */
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
execFileSync('node', ['tools/qa_check.mjs', ...args], { stdio: 'inherit' });
execFileSync('node', ['tools/render.mjs', '--sheet', ...args], { stdio: 'inherit' });
