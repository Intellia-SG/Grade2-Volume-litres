/**
 * scripts/generate_audio.js
 * Pre-generates all narration MP3s via ElevenLabs and writes audioMap.js.
 * Run: node scripts/generate_audio.js
 * Requires: VITE_ELEVENLABS_API_KEY in .env.local
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load env ──────────────────────────────────────
const envPath = path.join(__dirname, '../.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [k, ...v] = line.split('=');
    if (k && v.length) process.env[k.trim()] = v.join('=').trim();
  });
}

const API_KEY  = process.env.VITE_ELEVENLABS_API_KEY;
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const MODEL    = 'eleven_multilingual_v2';
const OUT_DIR  = path.join(__dirname, '../public/assets/audio');
const MAP_FILE = path.join(__dirname, '../src/utils/audioMap.js');
const RATE_MS  = 500; // ms between API calls

if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not found in .env.local');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

// ── Voice settings per style ──────────────────────
const SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ── ALL phrases to pre-generate ───────────────────
// IMPORTANT: Only paragraph/question text — NEVER titles or headings.
const phrases = [
  // Intro
  { text: "Welcome to Aqua Quest!", style: 'celebration' },
  { text: "Today we are going to explore volume and learn how to measure liquids in litres.", style: 'statement' },
  { text: "Are you ready to dive into the world of Aquaria and help Captain Marina?", style: 'question' },
  { text: "Let us begin your learning journey!", style: 'encouragement' },
  // Wonder
  { text: "Great thinking! Let us dive in and discover the answer together!", style: 'encouragement' },
  // Story slide 0
  { text: "Welcome to Aquaria, a magical ocean world where all life depends on clean, measured water.", style: 'statement' },
  { text: "A mysterious Drought Shadow has been draining the planet's water. Captain Marina needs YOUR help!", style: 'emphasis' },
  // Story slide 1
  { text: "Volume is the amount of liquid that fills a container.", style: 'statement' },
  { text: "When a jug is full, it holds its maximum volume. When it is empty, it holds nothing at all.", style: 'emphasis' },
  // Story slide 2
  { text: "We measure volume in litres, written as the letter L.", style: 'statement' },
  { text: "One litre is about the same as a standard water bottle. That is our benchmark!", style: 'emphasis' },
  // Story slide 3
  { text: "A measuring jug has markings on the side, just like a ruler.", style: 'statement' },
  { text: "Look where the water surface lines up with the scale, then read the nearest mark. That is your measurement!", style: 'instruction' },
  // Story slide 4
  { text: "We can compare volumes using more than, less than, or equal to.", style: 'statement' },
  { text: "If Container A holds 6 litres and Container B holds 4 litres, then A holds more than B. We write this as 6L is greater than 4L.", style: 'emphasis' },
  // Story slide 5
  { text: "Now you know all about volume in litres!", style: 'celebration' },
  { text: "Let us practise by measuring, pouring, and comparing. Ready to be a Water Guardian?", style: 'question' },
  // Simulate
  { text: "Pour water into the container one litre at a time. Your target is shown on the right.", style: 'instruction' },
  { text: "Can you fill it to exactly the right level? Press the pour button to try!", style: 'question' },
  { text: "Look at the scale on the measuring jug. Find where the water surface lines up.", style: 'instruction' },
  { text: "How many litres does it show? Tap the correct answer!", style: 'question' },
  // Play
  { text: "Fantastic! That is exactly right! Well done, Water Guardian!", style: 'celebration' },
  { text: "Not quite — look carefully and try again. You can do it!", style: 'encouragement' },
  // Reflect
  { text: "Let us see what you have learned. Help Captain Marina by answering these questions!", style: 'statement' },
  { text: "Teach the mascot what you know about volume in litres!", style: 'encouragement' },
  { text: "Yes! You are a true teacher! Marina is impressed!", style: 'celebration' },
  { text: "Almost! The correct answer is shown. Keep going — you are doing great!", style: 'statement' },
  // Certificates
  { text: "Incredible! You are a certified Aquaria Water Guardian Master!", style: 'celebration' },
  { text: "Great effort! Keep practising and you will be a master very soon!", style: 'encouragement' },
  { text: "Good start! Try the journey again to strengthen your volume skills!", style: 'statement' },
];

function slugify(text, index) {
  return 'audio_' + text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 50) + `_${index}.mp3`;
}

async function generateOne(text, style, filename) {
  const settings = SETTINGS[style] || SETTINGS.statement;
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ text, model_id: MODEL, voice_settings: settings });
    const req = https.request({
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY,
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      if (res.statusCode !== 200) {
        let errBody = '';
        res.on('data', d => errBody += d);
        res.on('end', () => reject(new Error(`HTTP ${res.statusCode}: ${errBody}`)));
        return;
      }
      const chunks = [];
      res.on('data', d => chunks.push(d));
      res.on('end', () => {
        fs.writeFileSync(path.join(OUT_DIR, filename), Buffer.concat(chunks));
        resolve();
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log(`\n🌊 Aqua Quest — Audio Generation\n`);
  console.log(`📁 Output: ${OUT_DIR}`);
  console.log(`🎙️  Voice: Alice (${VOICE_ID})`);
  console.log(`📝 Phrases: ${phrases.length}\n`);

  const audioMapEntries = {};

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = slugify(text, i);
    const assetPath = `/assets/audio/${filename}`;
    const fullPath = path.join(OUT_DIR, filename);

    if (fs.existsSync(fullPath)) {
      console.log(`  ⏭️  [${i+1}/${phrases.length}] Skipped (exists): ${filename}`);
      audioMapEntries[text] = assetPath;
      continue;
    }

    try {
      process.stdout.write(`  🎙️  [${i+1}/${phrases.length}] Generating: ${text.slice(0, 55)}...`);
      await generateOne(text, style, filename);
      audioMapEntries[text] = assetPath;
      process.stdout.write(` ✅\n`);
    } catch (e) {
      process.stdout.write(` ❌ ${e.message}\n`);
    }

    if (i < phrases.length - 1) await sleep(RATE_MS);
  }

  // Write audioMap.js
  const entries = Object.entries(audioMapEntries)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
    .join('\n');
  const output = `/**\n * audioMap.js — AUTO-GENERATED by scripts/generate_audio.js\n * Do not edit manually.\n */\nexport const audioMap = {\n${entries}\n};\n`;
  fs.writeFileSync(MAP_FILE, output);

  console.log(`\n✅  Done! ${Object.keys(audioMapEntries).length} entries written to audioMap.js\n`);
})();
