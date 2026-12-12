import { MsEdgeTTS, OUTPUT_FORMAT, Voice } from 'msedge-tts';

export interface NeuralVoiceInfo {
  shortName: string;
  friendlyName: string;
  gender: string;
  locale: string;
  langCode: string;
}

export interface SynthesizeParams {
  text: string;
  voice?: string;
  rate?: number;   // 0.5 to 2.0 (1.0 = normal)
  pitchHz?: number; // -80 to +80 Hz
  volume?: number; // 0 to 100
}

let cachedVoices: NeuralVoiceInfo[] | null = null;
let voicesCacheExpiry = 0;

// Short clip synthesis cache so voice previews respond instantaneously
const synthCache = new Map<string, { audioBuffer: Buffer; engine: string; expiresAt: number }>();

function getCacheKey(voice: string, rate: number, pitchHz: number, volume: number, text: string): string {
  return `${voice}|${rate}|${pitchHz}|${volume}|${text}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function splitTextIntoChunks(text: string, maxLen = 1400): string[] {
  const cleaned = text.trim();
  if (cleaned.length <= maxLen) return [cleaned];

  const chunks: string[] = [];
  let remaining = cleaned;

  while (remaining.length > maxLen) {
    let splitIdx = -1;
    const windowStr = remaining.slice(0, maxLen);

    // Prefer sentence terminators (English, Bengali dari '।', Hindi, Arabic, etc.)
    for (const sep of ['।', '!', '?', '.', '\n', ';', ',', ' ']) {
      const idx = windowStr.lastIndexOf(sep);
      if (idx > maxLen * 0.4) {
        splitIdx = idx + 1;
        break;
      }
    }

    if (splitIdx <= 0) splitIdx = maxLen;
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }

  if (remaining.length > 0) chunks.push(remaining);
  return chunks.filter(Boolean);
}

export async function getNeuralVoices(): Promise<NeuralVoiceInfo[]> {
  const now = Date.now();
  if (cachedVoices && now < voicesCacheExpiry) {
    return cachedVoices;
  }

  const tts = new MsEdgeTTS({ connectionTimeoutMs: 10000 });
  const rawVoices: Voice[] = await tts.getVoices();

  cachedVoices = rawVoices.map((v) => ({
    shortName: v.ShortName,
    friendlyName: v.FriendlyName,
    gender: v.Gender,
    locale: v.Locale,
    langCode: v.Locale.split('-')[0].toLowerCase(),
  }));

  voicesCacheExpiry = now + 60 * 60 * 1000; // 1 hour
  return cachedVoices;
}

async function synthesizeChunkEdge(
  chunk: string,
  voiceName: string,
  rate: number,
  pitchHz: number,
  volume: number
): Promise<Buffer> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 6000,
    synthesisTimeoutMs: 10000,
  });

  try {
    await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

    const clampedRate = Math.max(0.5, Math.min(2.0, rate));
    const clampedPitch = Math.max(-80, Math.min(80, Math.round(pitchHz)));
    const clampedVol = Math.max(10, Math.min(100, Math.round(volume)));

    const pitchStr = clampedPitch >= 0 ? `+${clampedPitch}Hz` : `${clampedPitch}Hz`;
    const safeText = escapeXml(chunk);

    const { audioStream } = tts.toStream(safeText, {
      rate: clampedRate,
      pitch: pitchStr,
      volume: clampedVol,
    });

    const buffers: Buffer[] = [];
    for await (const data of audioStream) {
      buffers.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
    }

    const result = Buffer.concat(buffers);
    if (result.length === 0) {
      throw new Error('Neural TTS returned empty audio stream.');
    }
    return result;
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeFallbackGoogle(text: string, langCode: string): Promise<Buffer> {
  const chunks = splitTextIntoChunks(text, 180);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      chunk
    )}&tl=${encodeURIComponent(langCode)}&client=tw-ob`;

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) {
      throw new Error(`Fallback TTS HTTP ${res.status}`);
    }
    const arr = await res.arrayBuffer();
    buffers.push(Buffer.from(arr));
  }

  return Buffer.concat(buffers);
}

export async function synthesizeSpeechMp3(params: SynthesizeParams): Promise<{
  audioBuffer: Buffer;
  engine: string;
}> {
  const cleanText = (params.text || '').trim();
  if (!cleanText) {
    throw new Error('Input text is required for synthesis.');
  }
  if (cleanText.length > 15000) {
    throw new Error('Text exceeds maximum limit of 15,000 characters per request.');
  }

  const voiceName = params.voice || 'bn-BD-NabanitaNeural';
  const rate = typeof params.rate === 'number' ? params.rate : 1.0;
  const pitchHz = typeof params.pitchHz === 'number' ? params.pitchHz : 0;
  const volume = typeof params.volume === 'number' ? params.volume : 100;

  const cacheKey = cleanText.length <= 200 ? getCacheKey(voiceName, rate, pitchHz, volume, cleanText) : '';
  if (cacheKey) {
    const cached = synthCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return { audioBuffer: cached.audioBuffer, engine: cached.engine };
    }
  }

  let output: { audioBuffer: Buffer; engine: string };
  try {
    const chunks = splitTextIntoChunks(cleanText, 1400);
    const mp3Parts: Buffer[] = [];
    for (const chunk of chunks) {
      const part = await synthesizeChunkEdge(chunk, voiceName, rate, pitchHz, volume);
      mp3Parts.push(part);
    }
    output = {
      audioBuffer: Buffer.concat(mp3Parts),
      engine: `Neural Edge (${voiceName} | 24kHz 96kbps MP3)`,
    };
  } catch (edgeErr: any) {
    // Graceful server-side fallback so user never gets CORS error
    const langCode = voiceName.split('-')[0].toLowerCase() || 'en';
    const fallbackBuffer = await synthesizeFallbackGoogle(cleanText, langCode);
    output = {
      audioBuffer: fallbackBuffer,
      engine: `Cloud Fallback TTS (${langCode})`,
    };
  }

  if (cacheKey && output.audioBuffer.length > 0) {
    if (synthCache.size > 60) {
      const firstKey = synthCache.keys().next().value;
      if (firstKey) synthCache.delete(firstKey);
    }
    synthCache.set(cacheKey, {
      ...output,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
  }

  return output;
}
