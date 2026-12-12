import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  Volume2,
  Play,
  Square,
  Download,
  Sparkles,
  Upload,
  RefreshCw,
  Sliders,
  Radio,
  CheckCircle2,
  Trash2,
  Activity,
  Headphones,
  UserCheck,
  AlertCircle,
  Search,
  AudioWaveform,
  Clock,
  Wand2,
  FileAudio,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface NeuralVoiceInfo {
  shortName: string;
  friendlyName: string;
  gender: string;
  locale: string;
  langCode: string;
}

interface VoiceCloneProfile {
  id: string;
  name: string;
  createdAt: string;
  realPitchHz: number;
  spectralCentroidHz: number;
  rmsDb: number;
  pitchRatio: number;
  recommendedPitchOffsetHz: number;
  durationSec: number;
  sampleRate: number;
  voiceRegister: string;
  inferredGender: 'Female' | 'Male';
}

interface GeneratedHistoryItem {
  id: string;
  text: string;
  voiceName: string;
  engine: string;
  audioUrl: string;
  sizeKb: number;
  createdAt: string;
}

const LANGUAGE_TABS = [
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'ur', label: 'Urdu (اردو)' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'ja', label: 'Japanese' },
  { code: 'all', label: 'All 300+ Voices' },
];

const CURATED_FALLBACK_VOICES: NeuralVoiceInfo[] = [
  { shortName: 'bn-BD-NabanitaNeural', friendlyName: 'Microsoft Nabanita Online (Natural) - Bengali (Bangladesh)', gender: 'Female', locale: 'bn-BD', langCode: 'bn' },
  { shortName: 'bn-BD-PradeepNeural', friendlyName: 'Microsoft Pradeep Online (Natural) - Bengali (Bangladesh)', gender: 'Male', locale: 'bn-BD', langCode: 'bn' },
  { shortName: 'bn-IN-TanishaaNeural', friendlyName: 'Microsoft Tanishaa Online (Natural) - Bengali (India)', gender: 'Female', locale: 'bn-IN', langCode: 'bn' },
  { shortName: 'bn-IN-BashkarNeural', friendlyName: 'Microsoft Bashkar Online (Natural) - Bengali (India)', gender: 'Male', locale: 'bn-IN', langCode: 'bn' },
  { shortName: 'en-US-AndrewMultilingualNeural', friendlyName: 'Microsoft Andrew Multilingual Online (Natural) - English (US)', gender: 'Male', locale: 'en-US', langCode: 'en' },
  { shortName: 'en-US-AvaMultilingualNeural', friendlyName: 'Microsoft Ava Multilingual Online (Natural) - English (US)', gender: 'Female', locale: 'en-US', langCode: 'en' },
  { shortName: 'en-US-AriaNeural', friendlyName: 'Microsoft Aria Online (Natural) - English (US)', gender: 'Female', locale: 'en-US', langCode: 'en' },
  { shortName: 'en-US-GuyNeural', friendlyName: 'Microsoft Guy Online (Natural) - English (US)', gender: 'Male', locale: 'en-US', langCode: 'en' },
  { shortName: 'hi-IN-SwaraNeural', friendlyName: 'Microsoft Swara Online (Natural) - Hindi (India)', gender: 'Female', locale: 'hi-IN', langCode: 'hi' },
  { shortName: 'hi-IN-MadhurNeural', friendlyName: 'Microsoft Madhur Online (Natural) - Hindi (India)', gender: 'Male', locale: 'hi-IN', langCode: 'hi' },
  { shortName: 'ar-SA-ZariyahNeural', friendlyName: 'Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', gender: 'Female', locale: 'ar-SA', langCode: 'ar' },
  { shortName: 'ar-SA-HamedNeural', friendlyName: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', gender: 'Male', locale: 'ar-SA', langCode: 'ar' },
];

function getVoiceDisplayName(voice: NeuralVoiceInfo): string {
  const parts = voice.shortName.split('-');
  const raw = parts[parts.length - 1] || voice.shortName;
  return raw.replace(/MultilingualNeural$/i, ' (Multilingual)').replace(/Neural$/i, '');
}

// ─── IndexedDB Persistence for Cloned Audio Blobs ─────────────────────────────
const DB_NAME = 'afjal_voice_studio_db';
const STORE_NAME = 'voice_samples';

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveVoiceBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal if IndexedDB restricted
  }
}

async function loadVoiceBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openVoiceDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function deleteVoiceBlob(id: string): Promise<void> {
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// ─── Pure Acoustic Signal Processing Math (Zero Random) ────────────────────────
function analyzeAcoustics(buffer: AudioBuffer): {
  pitchHz: number;
  spectralCentroidHz: number;
  rmsDb: number;
} {
  const channel = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;

  // Use middle active segment (up to 3 seconds) for reliable pitch & spectral estimation
  const maxSamples = Math.min(channel.length, sampleRate * 3);
  const offset = Math.max(0, Math.floor((channel.length - maxSamples) / 2));
  const slice = channel.subarray(offset, offset + maxSamples);

  // 1. RMS Energy in dB
  let sumSq = 0;
  for (let i = 0; i < slice.length; i++) {
    sumSq += slice[i] * slice[i];
  }
  const rms = Math.sqrt(sumSq / Math.max(1, slice.length));
  const rmsDb = Math.max(-60, Math.round(20 * Math.log10(Math.max(rms, 1e-5))));

  // 2. Autocorrelation Fundamental Pitch (F0 in 65Hz..450Hz)
  let pitchHz = 155;
  if (rms >= 0.004) {
    const windowSize = Math.min(slice.length, sampleRate); // 1 sec window
    const minLag = Math.floor(sampleRate / 450);
    const maxLag = Math.floor(sampleRate / 65);
    let bestLag = -1;
    let bestCorr = 0;

    for (let lag = minLag; lag <= maxLag; lag++) {
      let corr = 0;
      const limit = windowSize - lag;
      for (let i = 0; i < limit; i++) {
        corr += slice[i] * slice[i + lag];
      }
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }

    if (bestLag > 0 && bestCorr > 0.005) {
      pitchHz = Math.round(sampleRate / bestLag);
    }
  }

  // 3. Zero-Crossing-Weighted Spectral Brightness Estimate (Hz)
  let zeroCrossings = 0;
  for (let i = 1; i < slice.length; i++) {
    if ((slice[i - 1] >= 0 && slice[i] < 0) || (slice[i - 1] < 0 && slice[i] >= 0)) {
      zeroCrossings++;
    }
  }
  const zcrFreq = Math.round(((zeroCrossings / slice.length) * sampleRate) / 2);
  const spectralCentroidHz = Math.max(300, Math.min(4800, zcrFreq));

  return { pitchHz, spectralCentroidHz, rmsDb };
}

// ─── AudioBuffer to 16-bit PCM WAV Blob ───────────────────────────────────────
function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const out = new DataView(new ArrayBuffer(length));
  let pos = 0;

  const setUint16 = (data: number) => {
    out.setUint16(pos, data, true);
    pos += 2;
  };
  const setUint32 = (data: number) => {
    out.setUint32(pos, data, true);
    pos += 4;
  };

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1);
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  const channels: Float32Array[] = [];
  for (let i = 0; i < numOfChan; i++) {
    channels.push(buffer.getChannelData(i));
  }

  let offset = 0;
  while (offset < buffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (sample < 0 ? sample * 32768 : sample * 32767) | 0;
      out.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([out.buffer], { type: 'audio/wav' });
}

// ─── Offline Modulated WAV Renderer (Real DSP Export) ─────────────────────────
async function renderModulatedWav(
  sourceBuffer: AudioBuffer,
  playbackRate: number,
  warmthDb: number,
  clarityDb: number
): Promise<Blob> {
  const targetLength = Math.max(1, Math.ceil(sourceBuffer.length / playbackRate));
  const offlineCtx = new OfflineAudioContext(
    sourceBuffer.numberOfChannels,
    targetLength,
    sourceBuffer.sampleRate
  );

  const source = offlineCtx.createBufferSource();
  source.buffer = sourceBuffer;
  source.playbackRate.value = playbackRate;

  const lowShelf = offlineCtx.createBiquadFilter();
  lowShelf.type = 'lowshelf';
  lowShelf.frequency.value = 220;
  lowShelf.gain.value = warmthDb;

  const presence = offlineCtx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 3000;
  presence.Q.value = 1.1;
  presence.gain.value = clarityDb;

  const compressor = offlineCtx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.ratio.value = 3;

  source.connect(lowShelf);
  lowShelf.connect(presence);
  presence.connect(compressor);
  compressor.connect(offlineCtx.destination);

  source.start(0);
  const rendered = await offlineCtx.startRendering();
  return audioBufferToWavBlob(rendered);
}

// ─── MediaElement Web Audio Graph Cache ───────────────────────────────────────
interface MediaAudioGraph {
  ctx: AudioContext;
  analyser: AnalyserNode;
  lowShelf: BiquadFilterNode;
  presence: BiquadFilterNode;
}
const mediaGraphMap = new WeakMap<HTMLAudioElement, MediaAudioGraph>();

// ══════════════════════════════════════════════════════════════════════════════
// Component
// ══════════════════════════════════════════════════════════════════════════════
export const VoiceStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tts' | 'clone'>('tts');

  // ── Neural Voice Library ──
  const [voices, setVoices] = useState<NeuralVoiceInfo[]>(CURATED_FALLBACK_VOICES);
  const [voicesLoaded, setVoicesLoaded] = useState<boolean>(false);
  const [selectedLang, setSelectedLang] = useState<string>('bn');
  const [voiceSearch, setVoiceSearch] = useState<string>('');
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('bn-BD-NabanitaNeural');

  // ── TTS Studio State ──
  const [text, setText] = useState<string>('');
  const [rate, setRate] = useState<number>(1.0);
  const [pitchHz, setPitchHz] = useState<number>(0);
  const [volume, setVolume] = useState<number>(100);
  const [studioEqEnabled, setStudioEqEnabled] = useState<boolean>(true);
  const [isGeneratingTts, setIsGeneratingTts] = useState<boolean>(false);
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsEngineLabel, setTtsEngineLabel] = useState<string>('Neural Edge 24kHz 96kbps MP3');
  const [history, setHistory] = useState<GeneratedHistoryItem[]>([]);
  const [previewLoadingVoice, setPreviewLoadingVoice] = useState<string | null>(null);
  const [previewPlayingVoice, setPreviewPlayingVoice] = useState<string | null>(null);

  // ── Voice Clone State ──
  const [profiles, setProfiles] = useState<VoiceCloneProfile[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_voice_clones_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [cloneProfileName, setCloneProfileName] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [decodedAudioBuffer, setDecodedAudioBuffer] = useState<AudioBuffer | null>(null);

  // Clone Tab Synthesis & DSP Modulation
  const [cloneLang, setCloneLang] = useState<string>('bn');
  const [cloneVoiceOverride, setCloneVoiceOverride] = useState<string>('');
  const [cloneScriptText, setCloneScriptText] = useState<string>('');
  const [clonePitchMod, setClonePitchMod] = useState<number>(1.0);
  const [cloneSpeedMod, setCloneSpeedMod] = useState<number>(1.0);
  const [clonePitchShiftHz, setClonePitchShiftHz] = useState<number>(0);
  const [cloneWarmthDb, setCloneWarmthDb] = useState<number>(2);
  const [cloneClarityDb, setCloneClarityDb] = useState<number>(3);
  const [isGeneratingCloneSpeech, setIsGeneratingCloneSpeech] = useState<boolean>(false);
  const [cloneSynthAudioUrl, setCloneSynthAudioUrl] = useState<string | null>(null);
  const [cloneSynthError, setCloneSynthError] = useState<string | null>(null);
  const [isPlayingSampleMod, setIsPlayingSampleMod] = useState<boolean>(false);
  const [isExportingWav, setIsExportingWav] = useState<boolean>(false);

  // ── Real-Time Audio Spectrum Bars (FFT Driven) ──
  const [audioBars, setAudioBars] = useState<number[]>(new Array(32).fill(8));

  const ttsAudioElRef = useRef<HTMLAudioElement | null>(null);
  const cloneAudioElRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const previewAbortRef = useRef<AbortController | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeSourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);

  // ── Load 315+ Neural Voices from Backend ──
  useEffect(() => {
    let cancelled = false;
    fetch('/api/tts/voices')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data) => {
        if (!cancelled && Array.isArray(data.voices) && data.voices.length > 0) {
          setVoices(data.voices);
          setVoicesLoaded(true);
        }
      })
      .catch(() => {
        // Keep curated fallback voices if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist profiles metadata
  useEffect(() => {
    localStorage.setItem('afjal_voice_clones_v2', JSON.stringify(profiles));
    if (profiles.length > 0 && !profiles.some((p) => p.id === selectedProfileId)) {
      setSelectedProfileId(profiles[0].id);
    }
  }, [profiles]);

  const currentProfile = useMemo(
    () => profiles.find((p) => p.id === selectedProfileId) || null,
    [profiles, selectedProfileId]
  );

  // Load saved audio blob from IndexedDB when switching profile
  useEffect(() => {
    if (!currentProfile) return;
    let cancelled = false;

    loadVoiceBlob(currentProfile.id).then(async (blob) => {
      if (cancelled || !blob) return;
      const url = URL.createObjectURL(blob);
      setRecordedAudioUrl(url);
      try {
        const arr = await blob.arrayBuffer();
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = audioContextRef.current || new AudioCtxClass();
        audioContextRef.current = ctx;
        const decoded = await ctx.decodeAudioData(arr);
        if (!cancelled) {
          setDecodedAudioBuffer(decoded);
          drawRealWaveform(decoded.getChannelData(0));
        }
      } catch {
        // ignore decode issue
      }
    });

    // Apply profile acoustic pitch offset automatically
    setClonePitchShiftHz(currentProfile.recommendedPitchOffsetHz);
    return () => {
      cancelled = true;
    };
  }, [selectedProfileId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      clearInterval(recordTimerRef.current);
      if (activeSourceNodeRef.current) {
        try {
          activeSourceNodeRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (previewSourceRef.current) {
        try {
          previewSourceRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (previewAbortRef.current) previewAbortRef.current.abort();
      if (previewAudioRef.current) previewAudioRef.current.pause();
    };
  }, []);

  // ── Filter Voices for TTS Tab ──
  const filteredVoices = useMemo(() => {
    const q = voiceSearch.trim().toLowerCase();
    return voices.filter((v) => {
      const langMatch = selectedLang === 'all' || v.langCode === selectedLang;
      const queryMatch =
        !q ||
        v.shortName.toLowerCase().includes(q) ||
        v.locale.toLowerCase().includes(q) ||
        v.gender.toLowerCase().includes(q);
      return langMatch && queryMatch;
    });
  }, [voices, selectedLang, voiceSearch]);

  // When changing language tab, pick first matching voice automatically
  const handleSelectLanguage = (code: string) => {
    setSelectedLang(code);
    if (code !== 'all') {
      const match = voices.find((v) => v.langCode === code);
      if (match) setSelectedVoiceName(match.shortName);
    }
  };

  // Auto-matched neural voice for Clone Profile
  const matchedCloneVoice = useMemo(() => {
    if (cloneVoiceOverride) {
      return voices.find((v) => v.shortName === cloneVoiceOverride) || voices[0];
    }
    const targetGender = currentProfile?.inferredGender || 'Female';
    const langVoices = voices.filter((v) => v.langCode === cloneLang);
    return (
      langVoices.find((v) => v.gender.toLowerCase() === targetGender.toLowerCase()) ||
      langVoices[0] ||
      voices[0]
    );
  }, [voices, cloneLang, currentProfile, cloneVoiceOverride]);

  // ── Real-Time AnalyserNode FFT Spectrum Loop (Zero Math.random) ──
  const stopFftAnimation = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setAudioBars(new Array(32).fill(8));
  };

  const startFftAnimation = (analyser: AnalyserNode, isRunning: () => boolean) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (!isRunning()) {
        stopFftAnimation();
        return;
      }
      analyser.getByteFrequencyData(dataArray);
      const bars: number[] = [];
      const step = Math.max(1, Math.floor(dataArray.length / 32));
      for (let i = 0; i < 32; i++) {
        const val = dataArray[Math.min(dataArray.length - 1, i * step)] || 0;
        bars.push(Math.max(8, Math.round((val / 255) * 100)));
      }
      setAudioBars(bars);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const ensureMediaGraph = (audioEl: HTMLAudioElement): MediaAudioGraph | null => {
    try {
      let graph = mediaGraphMap.get(audioEl);
      if (!graph) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = audioContextRef.current || new AudioCtxClass();
        audioContextRef.current = ctx;

        const source = ctx.createMediaElementSource(audioEl);
        const lowShelf = ctx.createBiquadFilter();
        lowShelf.type = 'lowshelf';
        lowShelf.frequency.value = 200;

        const presence = ctx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2800;
        presence.Q.value = 1.0;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;

        source.connect(lowShelf);
        lowShelf.connect(presence);
        presence.connect(analyser);
        analyser.connect(ctx.destination);

        graph = { ctx, analyser, lowShelf, presence };
        mediaGraphMap.set(audioEl, graph);
      }

      if (graph.ctx.state === 'suspended') {
        graph.ctx.resume();
      }
      graph.lowShelf.gain.value = studioEqEnabled ? 2.5 : 0;
      graph.presence.gain.value = studioEqEnabled ? 3.0 : 0;
      return graph;
    } catch {
      return null;
    }
  };

  const unlockAudioContext = (): AudioContext | null => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioContextRef.current || new AudioCtxClass();
      audioContextRef.current = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const stopVoicePreview = () => {
    if (previewAbortRef.current) {
      previewAbortRef.current.abort();
      previewAbortRef.current = null;
    }
    if (previewSourceRef.current) {
      try {
        previewSourceRef.current.onended = null;
        previewSourceRef.current.stop();
      } catch {
        // ignore
      }
      previewSourceRef.current = null;
    }
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    setPreviewLoadingVoice(null);
    setPreviewPlayingVoice(null);
    stopFftAnimation();
  };

  // ── Neural Voice Quick Sample Preview (Instant AudioContext Playback) ──
  const handlePreviewVoiceActor = async (voice: NeuralVoiceInfo, e: React.MouseEvent) => {
    e.stopPropagation();

    // Clicking an active/loading voice stops it immediately
    if (previewLoadingVoice === voice.shortName || previewPlayingVoice === voice.shortName) {
      stopVoicePreview();
      return;
    }

    stopVoicePreview();
    setTtsError(null);
    const ctx = unlockAudioContext();

    const controller = new AbortController();
    previewAbortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    setPreviewLoadingVoice(voice.shortName);

    const sampleLineByLang: Record<string, string> = {
      bn: 'হ্যালো, আমি আপনার প্রজেক্টের জন্য প্রস্তুত নিউরাল ভয়েস।',
      en: 'Hello, I am ready to narrate your script with studio clarity.',
      hi: 'नमस्ते, मैं आपके प्रोजेक्ट के लिए तैयार एक नेचुरल आवाज़ हूँ।',
      ar: 'مرحباً، أنا جاهز لقراءة نصك بجودة استوديو احترافية.',
      ur: 'السلام علیکم، میں آپ کے اسکرپٹ کو پڑھنے کے لیے تیار ہوں۔',
    };
    const sampleText =
      sampleLineByLang[voice.langCode] ||
      'Hello, this is a live preview of this neural voice.';

    try {
      const res = await fetch('/api/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: sampleText,
          voice: voice.shortName,
          rate: 1.0,
          pitchHz: 0,
          volume: 100,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Preview request failed (${res.status})`);
      }

      const arrayBuf = await res.arrayBuffer();
      if (controller.signal.aborted) return;

      setPreviewLoadingVoice(null);

      // Prefer Web Audio BufferSource (immune to Chrome post-async autoplay blocking)
      if (ctx) {
        try {
          if (ctx.state === 'suspended') await ctx.resume();
          const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
          if (controller.signal.aborted) return;

          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;

          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;

          source.connect(analyser);
          analyser.connect(ctx.destination);

          let playing = true;
          source.onended = () => {
            playing = false;
            if (previewSourceRef.current === source) {
              previewSourceRef.current = null;
              setPreviewPlayingVoice(null);
              stopFftAnimation();
            }
          };

          previewSourceRef.current = source;
          setPreviewPlayingVoice(voice.shortName);
          source.start(0);
          startFftAnimation(analyser, () => playing);
          return;
        } catch {
          // Fall back to HTML Audio element below if decodeAudioData fails
        }
      }

      const blob = new Blob([arrayBuf], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      previewAudioRef.current = audio;
      setPreviewPlayingVoice(voice.shortName);
      audio.onended = () => {
        setPreviewPlayingVoice(null);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setPreviewPlayingVoice(null);
        URL.revokeObjectURL(url);
      };
      await audio.play();
    } catch (err: any) {
      setPreviewLoadingVoice(null);
      setPreviewPlayingVoice(null);
      if (err?.name !== 'AbortError') {
        setTtsError(err?.message || `Could not play preview for ${voice.shortName}.`);
      }
    } finally {
      clearTimeout(timeoutId);
      if (previewAbortRef.current === controller) {
        previewAbortRef.current = null;
      }
    }
  };

  // ── Generate & Play Neural TTS ──
  const handleGenerateTts = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setTtsError('Please enter your text or script before generating speech.');
      return;
    }

    stopVoicePreview();
    unlockAudioContext();
    setTtsError(null);
    setIsGeneratingTts(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch('/api/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: trimmed,
          voice: selectedVoiceName,
          rate,
          pitchHz,
          volume,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Speech synthesis error (${res.status})`);
      }

      const engineHeader = res.headers.get('X-Audio-Engine') || 'Neural Edge 24kHz 96kbps MP3';
      const rawBuf = await res.arrayBuffer();
      const blob = new Blob([rawBuf], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(blob);

      setTtsAudioUrl(audioUrl);
      setTtsEngineLabel(engineHeader);

      const newHistoryItem: GeneratedHistoryItem = {
        id: 'tts-' + Date.now(),
        text: trimmed.length > 75 ? trimmed.slice(0, 75) + '...' : trimmed,
        voiceName: selectedVoiceName,
        engine: engineHeader,
        audioUrl,
        sizeKb: Math.max(1, Math.round(blob.size / 1024)),
        createdAt: new Date().toLocaleTimeString(),
      };
      setHistory((prev) => [newHistoryItem, ...prev.slice(0, 14)]);

      const el = ttsAudioElRef.current;
      if (el) {
        el.src = audioUrl;
        el.load();
        const graph = ensureMediaGraph(el);
        if (graph && graph.ctx.state === 'suspended') {
          await graph.ctx.resume().catch(() => {});
        }
        el.play()
          .then(() => {
            setIsPlayingTts(true);
            if (graph) startFftAnimation(graph.analyser, () => !el.paused && !el.ended);
          })
          .catch(() => {
            setIsPlayingTts(false);
          });
      }
    } catch (err: any) {
      setTtsError(
        err?.name === 'AbortError'
          ? 'Speech generation timed out. Please try a shorter text or another voice.'
          : err.message || 'Could not generate neural speech.'
      );
    } finally {
      clearTimeout(timeoutId);
      setIsGeneratingTts(false);
    }
  };

  const handleDownloadMp3 = (url: string | null, filenamePrefix: string) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filenamePrefix}-${Date.now()}.mp3`;
    a.click();
  };

  // ── Record Live Microphone with Real FFT Bars ──
  const startRecording = async () => {
    setAnalysisError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      // Live Mic FFT Visualizer
      try {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = audioContextRef.current || new AudioCtxClass();
        audioContextRef.current = ctx;
        const micSource = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        micSource.connect(analyser);
        startFftAnimation(analyser, () => mediaRecorder.state === 'recording');
      } catch {
        // non-fatal if mic visualizer unavailable
      }

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stopFftAnimation();
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        await processAndAnalyzeAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setAnalysisError(
        'Microphone access denied. Please enable microphone permission or upload a voice recording file.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordTimerRef.current);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setRecordedAudioUrl(url);
      processAndAnalyzeAudio(file);
      e.target.value = '';
    }
  };

  // ── Decode & Extract Real Acoustic Voiceprint + Persist in IndexedDB ──
  const processAndAnalyzeAudio = async (blob: Blob) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const arrayBuffer = await blob.arrayBuffer();
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = audioContextRef.current || new AudioCtxClass();
      audioContextRef.current = audioCtx;

      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      setDecodedAudioBuffer(audioBuffer);

      const { pitchHz: realPitchHz, spectralCentroidHz, rmsDb } = analyzeAcoustics(audioBuffer);
      const durationSec = parseFloat(audioBuffer.duration.toFixed(1));
      const pitchRatio = parseFloat((realPitchHz / 155).toFixed(2));

      let voiceRegister = 'Tenor / Neutral';
      let inferredGender: 'Female' | 'Male' = 'Male';
      let baselineHz = 130;

      if (realPitchHz < 120) {
        voiceRegister = 'Deep Bass / Male';
        inferredGender = 'Male';
        baselineHz = 115;
      } else if (realPitchHz < 155) {
        voiceRegister = 'Baritone / Warm Male';
        inferredGender = 'Male';
        baselineHz = 135;
      } else if (realPitchHz < 190) {
        voiceRegister = 'Alto / Warm Voice';
        inferredGender = spectralCentroidHz > 1400 ? 'Female' : 'Male';
        baselineHz = inferredGender === 'Female' ? 195 : 145;
      } else {
        voiceRegister = 'Soprano / Bright Female';
        inferredGender = 'Female';
        baselineHz = 210;
      }

      const recommendedPitchOffsetHz = Math.max(
        -50,
        Math.min(50, Math.round((realPitchHz - baselineHz) * 0.6))
      );

      drawRealWaveform(audioBuffer.getChannelData(0));

      const id = 'clone-' + Date.now();
      await saveVoiceBlob(id, blob);

      const profileName = cloneProfileName.trim() || `Voice Clone #${profiles.length + 1}`;
      const newProfile: VoiceCloneProfile = {
        id,
        name: profileName,
        createdAt: new Date().toLocaleDateString(),
        realPitchHz,
        spectralCentroidHz,
        rmsDb,
        pitchRatio,
        recommendedPitchOffsetHz,
        durationSec,
        sampleRate: audioBuffer.sampleRate,
        voiceRegister,
        inferredGender,
      };

      setProfiles((prev) => [newProfile, ...prev]);
      setSelectedProfileId(id);
      setCloneProfileName('');
      setClonePitchShiftHz(recommendedPitchOffsetHz);
      setCloneVoiceOverride('');
    } catch {
      setAnalysisError('Could not decode audio file. Try a standard .wav, .mp3, .m4a, or microphone recording.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const drawRealWaveform = (samples: Float32Array) => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const barCount = 96;
    const barWidth = canvas.width / barCount;
    const step = Math.max(1, Math.floor(samples.length / barCount));

    for (let i = 0; i < barCount; i++) {
      let peak = 0;
      const start = i * step;
      for (let j = 0; j < step; j += Math.max(1, Math.floor(step / 12))) {
        const val = Math.abs(samples[start + j] || 0);
        if (val > peak) peak = val;
      }
      const barHeight = Math.max(3, peak * (canvas.height - 8));
      const y = (canvas.height - barHeight) / 2;
      ctx.fillStyle = i % 2 === 0 ? '#00f5ff' : '#38bdf8';
      ctx.fillRect(i * barWidth + 0.5, y, Math.max(1.5, barWidth - 1.5), barHeight);
    }
  };

  // ── Mode A: Play Modulated Recorded Sample (Web Audio DSP Chain) ──
  const playModulatedSample = () => {
    if (!decodedAudioBuffer) {
      alert('Please record or select a saved voice sample first.');
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioContextRef.current || new AudioCtxClass();
      audioContextRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume();

      if (activeSourceNodeRef.current) {
        try {
          activeSourceNodeRef.current.stop();
        } catch {
          // ignore
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = decodedAudioBuffer;
      source.playbackRate.value = cloneSpeedMod * clonePitchMod;

      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 220;
      lowShelf.gain.value = cloneWarmthDb;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 3000;
      presence.Q.value = 1.1;
      presence.gain.value = cloneClarityDb;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 3;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;

      source.connect(lowShelf);
      lowShelf.connect(presence);
      presence.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      let active = true;
      source.onended = () => {
        active = false;
        setIsPlayingSampleMod(false);
        stopFftAnimation();
      };

      source.start(0);
      activeSourceNodeRef.current = source;
      setIsPlayingSampleMod(true);
      startFftAnimation(analyser, () => active);
    } catch (err) {
      console.error('Playback error:', err);
    }
  };

  const stopModulatedSample = () => {
    if (activeSourceNodeRef.current) {
      try {
        activeSourceNodeRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsPlayingSampleMod(false);
    stopFftAnimation();
  };

  const handleDownloadModulatedWav = async () => {
    if (!decodedAudioBuffer) {
      alert('Please record or upload a voice sample first.');
      return;
    }
    setIsExportingWav(true);
    try {
      const wavBlob = await renderModulatedWav(
        decodedAudioBuffer,
        cloneSpeedMod * clonePitchMod,
        cloneWarmthDb,
        cloneClarityDb
      );
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentProfile?.name || 'cloned-voice').replace(/\s+/g, '-').toLowerCase()}-modulated.wav`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Could not render WAV audio.');
    } finally {
      setIsExportingWav(false);
    }
  };

  // ── Mode B: Neural Speech Synthesis Matched to Cloned Voiceprint ──
  const handleSynthesizeWithClone = async () => {
    const script = cloneScriptText.trim();
    if (!script) {
      setCloneSynthError('Please enter text to synthesize with your cloned voice profile.');
      return;
    }
    if (!matchedCloneVoice) {
      setCloneSynthError('No neural voice model available.');
      return;
    }

    unlockAudioContext();
    setCloneSynthError(null);
    setIsGeneratingCloneSpeech(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch('/api/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: script,
          voice: matchedCloneVoice.shortName,
          rate: cloneSpeedMod,
          pitchHz: clonePitchShiftHz,
          volume: 100,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Synthesis failed');
      }

      const rawBuf = await res.arrayBuffer();
      const blob = new Blob([rawBuf], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      setCloneSynthAudioUrl(url);

      const el = cloneAudioElRef.current;
      if (el) {
        el.src = url;
        el.load();
        const graph = ensureMediaGraph(el);
        if (graph && graph.ctx.state === 'suspended') {
          await graph.ctx.resume().catch(() => {});
        }
        el.play()
          .then(() => {
            if (graph) startFftAnimation(graph.analyser, () => !el.paused && !el.ended);
          })
          .catch(() => {});
      }
    } catch (err: any) {
      setCloneSynthError(
        err?.name === 'AbortError'
          ? 'Synthesis timed out. Please try again.'
          : err.message || 'Failed to synthesize cloned speech.'
      );
    } finally {
      clearTimeout(timeoutId);
      setIsGeneratingCloneSpeech(false);
    }
  };

  const handleDeleteProfile = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteVoiceBlob(id);
    setProfiles((prev) => prev.filter((item) => item.id !== id));
    if (selectedProfileId === id) {
      setRecordedAudioUrl(null);
      setDecodedAudioBuffer(null);
    }
  };

  const selectedVoiceObj = voices.find((v) => v.shortName === selectedVoiceName);

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-cyan-500/30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <AudioWaveform className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 flex-wrap">
              Neural Voice AI & Instant Voice Clone Studio
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                {voicesLoaded ? `${voices.length} Neural Voices` : '24kHz 96kbps Studio MP3'}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Studio-grade Neural Text-to-Speech (Male & Female across 50+ languages) & real acoustic Voiceprint Cloning with zero CORS limits.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setActiveTab('tts')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'tts'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Neural Text to Speech</span>
          </button>
          <button
            onClick={() => setActiveTab('clone')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'clone'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Instant Voice Clone</span>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: ELEVENLABS-GRADE NEURAL TEXT-TO-SPEECH STUDIO                   */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'tts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Voice Actor Selection + Script + Settings */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 flex-wrap gap-2">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  1. Select Language & Neural Voice Actor
                </span>
                <span className="text-[11px] text-cyan-300 font-mono">
                  {selectedVoiceObj
                    ? `${getVoiceDisplayName(selectedVoiceObj)} (${selectedVoiceObj.gender})`
                    : selectedVoiceName}
                </span>
              </div>

              {/* Language Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {LANGUAGE_TABS.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all ${
                      selectedLang === lang.code
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 font-bold'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              {/* Search Filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={voiceSearch}
                  onChange={(e) => setVoiceSearch(e.target.value)}
                  placeholder="Search voices by name, gender (Male/Female), or locale (bn-BD, en-US)..."
                  className="w-full bg-[#030611] border border-slate-800 focus:border-cyan-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* Neural Voice Cards List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {filteredVoices.slice(0, 40).map((voice) => {
                  const isSelected = voice.shortName === selectedVoiceName;
                  const isLoadingPreview = previewLoadingVoice === voice.shortName;
                  const isPlayingPreview = previewPlayingVoice === voice.shortName;
                  return (
                    <div
                      key={voice.shortName}
                      onClick={() => setSelectedVoiceName(voice.shortName)}
                      className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-all ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-glow-cyan'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs truncate">
                            {getVoiceDisplayName(voice)}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                              voice.gender === 'Female'
                                ? 'bg-fuchsia-500/20 text-fuchsia-300'
                                : 'bg-blue-500/20 text-blue-300'
                            }`}
                          >
                            {voice.gender}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono block truncate">
                          {voice.locale} • Neural
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handlePreviewVoiceActor(voice, e)}
                        className={`p-1.5 rounded-lg border flex-shrink-0 transition-colors ${
                          isPlayingPreview
                            ? 'bg-rose-500/20 border-rose-400 text-rose-300 hover:bg-rose-500/30'
                            : 'bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 border-slate-700'
                        }`}
                        title={
                          isLoadingPreview
                            ? 'Loading preview... (click to cancel)'
                            : isPlayingPreview
                            ? 'Stop preview'
                            : 'Preview this neural voice'
                        }
                      >
                        {isLoadingPreview ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : isPlayingPreview ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Script Input */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    2. Enter Script / Text (Up to 15,000 characters)
                  </label>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                    <span>{text.length} / 15,000 chars</span>
                    {text.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setText('')}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type or paste your text in Bengali, English, Hindi, Arabic, or any language..."
                  className="w-full bg-[#030611] border border-slate-800 rounded-xl p-3 font-sans text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 resize-y leading-relaxed"
                />
              </div>

              {/* Voice Tuning Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Speed</span>
                    <span className="text-cyan-400 font-mono font-bold">{rate}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.75"
                    step="0.05"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Pitch Offset</span>
                    <span className="text-cyan-400 font-mono font-bold">
                      {pitchHz >= 0 ? `+${pitchHz}Hz` : `${pitchHz}Hz`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="2"
                    value={pitchHz}
                    onChange={(e) => setPitchHz(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Gain / Volume</span>
                    <span className="text-cyan-400 font-mono font-bold">{volume}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="5"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Studio EQ Toggle */}
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 cursor-pointer">
                <span className="text-xs text-slate-300 flex items-center gap-2">
                  <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Studio Mastering EQ (Vocal Warmth + Presence Boost)</span>
                </span>
                <input
                  type="checkbox"
                  checked={studioEqEnabled}
                  onChange={(e) => setStudioEqEnabled(e.target.checked)}
                  className="accent-cyan-400 w-4 h-4"
                />
              </label>

              {ttsError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{ttsError}</span>
                </div>
              )}

              {/* Primary Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={handleGenerateTts}
                  disabled={isGeneratingTts}
                  className="btn-neon-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan disabled:opacity-50"
                >
                  {isGeneratingTts ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Synthesizing Neural Speech...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate & Play Speech</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDownloadMp3(ttsAudioUrl, `afjal-${selectedVoiceName}`)}
                  disabled={!ttsAudioUrl}
                  className="py-3 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 text-cyan-400" />
                  <span>Download Studio MP3</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Real-Time FFT Visualizer + Audio Player + Generation History */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-card flex flex-col items-center justify-between min-h-[340px] text-center space-y-4">
              <div className="w-full flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-bold uppercase tracking-wider">Real-Time FFT Spectrum</span>
                <span className="text-emerald-400 font-mono">24kHz • 96kbps MP3</span>
              </div>

              <div className="w-full flex flex-col items-center justify-center py-2">
                <div
                  className={`w-24 h-24 rounded-full bg-cyan-500/10 border-2 border-cyan-400/40 flex items-center justify-center transition-all ${
                    isPlayingTts ? 'shadow-glow-cyan scale-105 border-cyan-300' : ''
                  }`}
                >
                  <Headphones
                    className={`w-10 h-10 ${isPlayingTts ? 'text-cyan-300' : 'text-slate-600'}`}
                  />
                </div>

                {/* Real FFT Frequency Bars */}
                <div className="flex items-end justify-center gap-1 h-20 w-full max-w-[300px] mt-5">
                  {audioBars.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className="w-1.5 rounded-full bg-gradient-to-t from-blue-600 via-cyan-400 to-emerald-300 transition-[height] duration-75"
                    />
                  ))}
                </div>
              </div>

              {/* Built-In Audio Player */}
              <div className="w-full space-y-2">
                <audio
                  ref={ttsAudioElRef}
                  controls
                  onPlay={async () => {
                    setIsPlayingTts(true);
                    if (ttsAudioElRef.current) {
                      const graph = ensureMediaGraph(ttsAudioElRef.current);
                      if (graph) {
                        if (graph.ctx.state === 'suspended') {
                          await graph.ctx.resume().catch(() => {});
                        }
                        startFftAnimation(
                          graph.analyser,
                          () => !!ttsAudioElRef.current && !ttsAudioElRef.current.paused && !ttsAudioElRef.current.ended
                        );
                      }
                    }
                  }}
                  onPause={() => {
                    setIsPlayingTts(false);
                    stopFftAnimation();
                  }}
                  onEnded={() => {
                    setIsPlayingTts(false);
                    stopFftAnimation();
                  }}
                  className="w-full h-9"
                />
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-left text-[11px] flex justify-between items-center">
                  <span className="text-slate-400">Active Engine:</span>
                  <span className="text-cyan-300 font-mono truncate max-w-[220px]">
                    {ttsEngineLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Session History (Like ElevenLabs History) */}
            <div className="p-4 rounded-2xl glass-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  Generated Audio History ({history.length})
                </span>
              </div>

              {history.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Your synthesized MP3 clips will appear here for instant replay and download.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-slate-200 font-medium truncate">{item.text}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {item.voiceName} • {item.sizeKb} KB • {item.createdAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={async () => {
                            unlockAudioContext();
                            setTtsAudioUrl(item.audioUrl);
                            const el = ttsAudioElRef.current;
                            if (el) {
                              el.src = item.audioUrl;
                              el.load();
                              const graph = ensureMediaGraph(el);
                              if (graph && graph.ctx.state === 'suspended') {
                                await graph.ctx.resume().catch(() => {});
                              }
                              el.play()
                                .then(() => {
                                  setIsPlayingTts(true);
                                  if (graph) {
                                    startFftAnimation(graph.analyser, () => !el.paused && !el.ended);
                                  }
                                })
                                .catch(() => {});
                            }
                          }}
                          className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30"
                          title="Replay"
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </button>
                        <button
                          onClick={() => handleDownloadMp3(item.audioUrl, `history-${item.voiceName}`)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-cyan-300"
                          title="Download MP3"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setHistory((prev) => prev.filter((h) => h.id !== item.id))}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: INSTANT VOICE CLONE (ACOUSTIC VOICEPRINT + NEURAL SYNTHESIS)    */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'clone' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Capture / Upload + Voiceprint Vault */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Mic className="w-4 h-4 text-cyan-400" />
                1. Capture or Upload Voice Sample
              </h4>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  Voice Clone Name
                </label>
                <input
                  type="text"
                  value={cloneProfileName}
                  onChange={(e) => setCloneProfileName(e.target.value)}
                  placeholder="e.g. Afjal Narrator Voice"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Microphone Recorder + Live Spectrum */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center space-y-3 text-center">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse shadow-glow-cyan'
                      : 'bg-cyan-500 text-slate-950 hover:scale-105 shadow-glow-cyan'
                  }`}
                >
                  {isRecording ? <Square className="w-6 h-6 fill-current" /> : <Mic className="w-7 h-7" />}
                </button>
                <div>
                  <p className="text-xs font-bold text-white">
                    {isRecording
                      ? `Recording... (${recordingSeconds}s) — Click to Finish`
                      : 'Click to Record Voice Sample'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Speak naturally for 5–15 seconds for accurate pitch & timbre extraction
                  </p>
                </div>

                {isRecording && (
                  <div className="flex items-end justify-center gap-1 h-10 w-full max-w-[220px]">
                    {audioBars.slice(0, 24).map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className="w-1.5 rounded-full bg-rose-400"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Alternative */}
              <div className="text-center">
                <span className="text-[11px] text-slate-500 block mb-2">— OR UPLOAD AUDIO FILE —</span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-slate-300 hover:text-cyan-300 flex items-center justify-center gap-2 transition-colors bg-slate-900"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Audio (.wav, .mp3, .m4a, .ogg)</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {isAnalyzing && (
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center gap-2 text-xs text-cyan-300">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Extracting F0 pitch, spectral timbre & RMS energy...</span>
                </div>
              )}

              {analysisError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{analysisError}</span>
                </div>
              )}

              {/* Waveform Canvas */}
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 block font-semibold">
                  Measured Audio Waveform:
                </span>
                <canvas
                  ref={waveformCanvasRef}
                  width={360}
                  height={64}
                  className="w-full h-16 bg-[#02050E] border border-slate-800 rounded-xl"
                />
              </div>

              {recordedAudioUrl && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Reference Voice Sample Ready</span>
                  </div>
                  <audio src={recordedAudioUrl} controls className="w-full h-8" />
                </div>
              )}
            </div>

            {/* Persistent Voice Vault */}
            <div className="p-5 rounded-2xl glass-card space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-cyan-400" />
                Saved Cloned Voices ({profiles.length})
              </span>

              {profiles.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No cloned voice profiles yet. Record or upload your voice above to create one.
                </p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {profiles.map((p) => {
                    const isSelected = selectedProfileId === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedProfileId(p.id)}
                        className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/10 text-white shadow-glow-cyan'
                            : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-xs">{p.name}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                              {p.realPitchHz} Hz
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {p.inferredGender}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {p.voiceRegister} • {p.durationSec}s • {p.rmsDb} dB
                          </p>
                        </div>

                        <button
                          onClick={(e) => handleDeleteProfile(p.id, e)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 rounded"
                          title="Delete voice profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Acoustic Voiceprint + Neural Clone Synthesis + Sample DSP */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-5">
              <div className="border-b border-slate-800 pb-2.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  2. Acoustic Voiceprint & Neural Synthesis
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automatically matches your measured vocal pitch & timbre to our Neural Voice Engine or transforms your original voice sample directly.
                </p>
              </div>

              {/* Acoustic Metrics Grid */}
              {currentProfile ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Fundamental F0</span>
                    <span className="font-mono text-cyan-300 font-bold">
                      {currentProfile.realPitchHz} Hz
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Timbre Brightness</span>
                    <span className="font-mono text-white font-bold">
                      {currentProfile.spectralCentroidHz} Hz
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Register Match</span>
                    <span className="font-mono text-emerald-300 font-bold">
                      {currentProfile.inferredGender}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Sample / Energy</span>
                    <span className="font-mono text-cyan-300 font-bold">
                      {currentProfile.durationSec}s ({currentProfile.rmsDb}dB)
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 text-center">
                  Record or upload a voice sample on the left to extract your real vocal acoustic profile.
                </div>
              )}

              {/* Section A: Neural Text-to-Speech using Cloned Voiceprint */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-cyan-500/20 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    A. Speak Any Text Using Cloned Voiceprint (Neural MP3)
                  </span>
                  {matchedCloneVoice && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                      Matched Model: {getVoiceDisplayName(matchedCloneVoice)} ({matchedCloneVoice.locale})
                    </span>
                  )}
                </div>

                {/* Language + Optional Voice Override */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 mb-1 block">
                      Output Language
                    </label>
                    <select
                      value={cloneLang}
                      onChange={(e) => {
                        setCloneLang(e.target.value);
                        setCloneVoiceOverride('');
                      }}
                      className="w-full bg-[#030611] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {LANGUAGE_TABS.filter((l) => l.code !== 'all').map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 mb-1 block">
                      Base Neural Actor (Auto-Matched or Custom)
                    </label>
                    <select
                      value={cloneVoiceOverride || matchedCloneVoice?.shortName || ''}
                      onChange={(e) => setCloneVoiceOverride(e.target.value)}
                      className="w-full bg-[#030611] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {voices
                        .filter((v) => v.langCode === cloneLang)
                        .map((v) => (
                          <option key={v.shortName} value={v.shortName}>
                            {getVoiceDisplayName(v)} ({v.gender} • {v.locale})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Cloned Pitch Match & Speed Sliders */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">Voiceprint Pitch Match</span>
                      <span className="text-cyan-400 font-mono font-bold">
                        {clonePitchShiftHz >= 0 ? `+${clonePitchShiftHz}Hz` : `${clonePitchShiftHz}Hz`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-60"
                      max="60"
                      step="2"
                      value={clonePitchShiftHz}
                      onChange={(e) => setClonePitchShiftHz(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">Speaking Speed</span>
                      <span className="text-cyan-400 font-mono font-bold">{cloneSpeedMod}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.75"
                      step="0.05"
                      value={cloneSpeedMod}
                      onChange={(e) => setCloneSpeedMod(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={cloneScriptText}
                  onChange={(e) => setCloneScriptText(e.target.value)}
                  placeholder="Enter any script in Bengali, English, Hindi, Arabic... to synthesize with your matched pitch & speed."
                  className="w-full bg-[#030611] border border-slate-800 rounded-xl p-3 font-sans text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 resize-y leading-relaxed"
                />

                {cloneSynthError && (
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                    {cloneSynthError}
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleSynthesizeWithClone}
                    disabled={isGeneratingCloneSpeech}
                    className="flex-1 btn-neon-primary py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan disabled:opacity-50"
                  >
                    {isGeneratingCloneSpeech ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Synthesizing Cloned Audio...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>Generate Cloned Voice Speech</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      handleDownloadMp3(
                        cloneSynthAudioUrl,
                        `cloned-${(currentProfile?.name || 'speech').replace(/\s+/g, '-').toLowerCase()}`
                      )
                    }
                    disabled={!cloneSynthAudioUrl}
                    className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Download MP3</span>
                  </button>
                </div>

                <audio
                  ref={cloneAudioElRef}
                  controls
                  onPlay={async () => {
                    if (cloneAudioElRef.current) {
                      const graph = ensureMediaGraph(cloneAudioElRef.current);
                      if (graph) {
                        if (graph.ctx.state === 'suspended') {
                          await graph.ctx.resume().catch(() => {});
                        }
                        startFftAnimation(
                          graph.analyser,
                          () => !!cloneAudioElRef.current && !cloneAudioElRef.current.paused && !cloneAudioElRef.current.ended
                        );
                      }
                    }
                  }}
                  onPause={stopFftAnimation}
                  onEnded={stopFftAnimation}
                  className={cloneSynthAudioUrl ? 'w-full h-8 pt-1' : 'hidden'}
                />
              </div>

              {/* Section B: Direct Recorded Voice Transformer (Real DSP + Offline WAV Export) */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <FileAudio className="w-3.5 h-3.5 text-cyan-400" />
                  B. Transform & Export Your Recorded Voice Sample (DSP Studio)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">Pitch / Rate</span>
                      <span className="text-cyan-400 font-mono font-bold">{clonePitchMod}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.6"
                      max="1.6"
                      step="0.05"
                      value={clonePitchMod}
                      onChange={(e) => setClonePitchMod(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">Warmth (Bass)</span>
                      <span className="text-cyan-400 font-mono font-bold">
                        {cloneWarmthDb >= 0 ? `+${cloneWarmthDb}dB` : `${cloneWarmthDb}dB`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-8"
                      max="10"
                      step="1"
                      value={cloneWarmthDb}
                      onChange={(e) => setCloneWarmthDb(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">Clarity (Presence)</span>
                      <span className="text-cyan-400 font-mono font-bold">
                        {cloneClarityDb >= 0 ? `+${cloneClarityDb}dB` : `${cloneClarityDb}dB`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-6"
                      max="10"
                      step="1"
                      value={cloneClarityDb}
                      onChange={(e) => setCloneClarityDb(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {!isPlayingSampleMod ? (
                    <button
                      onClick={playModulatedSample}
                      disabled={!decodedAudioBuffer}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center gap-2 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play Transformed Sample</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopModulatedSample}
                      className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs flex items-center gap-2 transition-all"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop</span>
                    </button>
                  )}

                  <button
                    onClick={handleDownloadModulatedWav}
                    disabled={!decodedAudioBuffer || isExportingWav}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition-all"
                  >
                    {isExportingWav ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-cyan-400" />
                    )}
                    <span>Download Transformed WAV</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
