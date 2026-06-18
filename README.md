# 🌊 Aqua Quest — Volume in Litres
### Grade 2 Mathematics | Gamified Educational Web Platform

Inspired by the [Equal learning platform](https://equal-tau.vercel.app/) by Intellia SG.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and add your ElevenLabs key (optional)
cp .env.example .env.local

# 3. Start dev server
npm run dev
# → http://localhost:3000
```

---

## 🎙️ Audio Setup (ElevenLabs)

The platform uses **Web Speech API** by default (no setup needed).  
For premium human-like narration, add your ElevenLabs key:

```bash
# .env.local
VITE_ELEVENLABS_API_KEY=your_key_here
ELEVENLABS_API_KEY=your_key_here   # for the /api/elevenlabs proxy
```

Then pre-generate all audio assets:
```bash
node scripts/generate_audio.js
```

Clean up orphaned audio files:
```bash
node scripts/clean_audio.js
```

---

## 📁 Project Structure

```
aqua-quest/
├── api/
│   └── elevenlabs.js          # Serverless ElevenLabs proxy (Vercel)
├── public/
│   └── assets/audio/          # Pre-generated MP3s (after generate_audio.js)
├── scripts/
│   ├── generate_audio.js      # Pre-generates all narration MP3s
│   └── clean_audio.js         # Removes orphaned audio files
├── src/
│   ├── App.jsx                # Main game component (all 5 phases)
│   ├── main.jsx               # React entry point
│   ├── index.css              # Ocean-dark design system
│   └── utils/
│       ├── audio.js           # Audio engine (ElevenLabs + Web Speech)
│       ├── audioMap.js        # Auto-generated audio asset map
│       └── narration.js       # All narration scripts
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## 🎮 Learning Journey (5 Phases)

| Phase | Name | Description |
|-------|------|-------------|
| 🔍 | **Wonder** | A mystery question sparks curiosity |
| 📖 | **Story** | 6 cinematic slides — Aquaria's water crisis |
| 🧪 | **Simulate** | Pour → Read → Solve (CPA model) |
| 🎮 | **Play** | 5 ocean worlds × 5 questions each |
| 📓 | **Reflect** | Teach the mascot + earn certificate |

---

## 🌏 Curriculum Coverage

- **Singapore Math** — Meas 2A: Volume in litres
- **Common Core (USA)** — 2.MD.A.1
- **UK Key Stage 1** — Y2 Measurement
- **Australian Curriculum** — ACMMG037
- **CBSE/ICSE** — Grade 2 Measurement

---

## 🚢 Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Set environment variable in Vercel dashboard:
```
ELEVENLABS_API_KEY = your_key_here
```

---

## 🎨 Design Reference

UI and learning philosophy mirrors the **Equal platform**:
- One concept per screen
- Audio-first narration
- Simulation before instruction
- Story-driven exploration
- Minimal cognitive load

---

*Built by Intellia SG · Grade 2 Maths · Chapter 6.1 — Volume in Litres*
