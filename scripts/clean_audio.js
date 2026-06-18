/**
 * scripts/clean_audio.js
 * Removes orphaned MP3s from public/assets/audio/ that are no longer
 * referenced in audioMap.js. Run after editing generate_audio.js phrases.
 * Usage: node scripts/clean_audio.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { audioMap } from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.join(__dirname, '../public/assets/audio');

const referenced = new Set(Object.values(audioMap).map(p => path.basename(p)));
const existing   = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3'));
const orphaned   = existing.filter(f => !referenced.has(f));

if (orphaned.length === 0) {
  console.log('✅  No orphaned audio files found.');
  process.exit(0);
}

console.log(`\n🧹 Found ${orphaned.length} orphaned file(s):\n`);
orphaned.forEach(f => {
  fs.unlinkSync(path.join(AUDIO_DIR, f));
  console.log(`  🗑️  Deleted: ${f}`);
});
console.log(`\n✅  Cleanup complete.\n`);
