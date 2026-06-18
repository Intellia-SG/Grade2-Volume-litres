/**
 * api/elevenlabs.js — Serverless proxy for ElevenLabs TTS
 * Deploy on Vercel (api/ folder) or as an Express route.
 * Keeps your API key server-side and out of the browser bundle.
 */

const EL_API = 'https://api.elevenlabs.io/v1/text-to-speech';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, voiceId, voiceSettings } = req.body;

  if (!text || !voiceId) {
    return res.status(400).json({ error: 'Missing text or voiceId' });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ELEVENLABS_API_KEY not configured' });
  }

  try {
    const upstream = await fetch(`${EL_API}/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: voiceSettings || {
          stability: 0.20,
          similarity_boost: 0.55,
          style: 0.50,
          use_speaker_boost: true,
        },
      }),
    });

    if (!upstream.ok) {
      const err = await upstream.text();
      return res.status(upstream.status).json({ error: err });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400'); // cache 24h
    res.send(buffer);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
