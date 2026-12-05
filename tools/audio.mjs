#!/usr/bin/env node
/**
 * Single-command audio pipeline for projects/<slug>/: Kokoro TTS -> Whisper word sync -> SFX/Music mix.
 * Usage: node tools/audio.mjs <slug> [--audio path/to/recording.m4a]
 */
import { execFileSync } from 'node:child_process';
import { resolveProject } from './project_arg.mjs';

const args = process.argv.slice(2);
const { projectDir } = resolveProject(args);
const audioFlagIdx = args.indexOf('--audio');
const customAudio = audioFlagIdx >= 0 ? args[audioFlagIdx + 1] : null;

if (customAudio) {
  execFileSync('bash', ['tools/py', 'tools/align_words.py', projectDir, '--audio', customAudio], { stdio: 'inherit' });
} else {
  execFileSync('bash', ['tools/py', 'tools/tts.py', projectDir], { stdio: 'inherit' });
  execFileSync('bash', ['tools/py', 'tools/align_words.py', projectDir], { stdio: 'inherit' });
}
execFileSync('bash', ['tools/py', 'tools/mix_audio.py', projectDir], { stdio: 'inherit' });
