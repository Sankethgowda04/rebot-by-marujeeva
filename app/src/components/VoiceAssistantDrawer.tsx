import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
  Radio,
  Cpu,
  Activity,
  Music,
  Square,
  SkipForward,
  QrCode,
  BookOpen,
  BrainCircuit,
  Eye,
  Sparkles,
  Radar,
  Hand,
  MessageSquareText,
  Headphones,
} from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

interface MoodTrack {
  id: string;
  mood: 'chill' | 'focus' | 'energetic' | 'romantic';
  title: string;
  artist: string;
  notes: number[];
  tempoMs: number;
  wave: OscillatorType;
}

const MOOD_TRACKS: MoodTrack[] = [
  {
    id: 'chill-1',
    mood: 'chill',
    title: 'Midnight Lo-Fi Breeze',
    artist: 'ReBot Ambient Studio',
    notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
    tempoMs: 680,
    wave: 'sine',
  },
  {
    id: 'focus-1',
    mood: 'focus',
    title: 'Deep Flow Resonance',
    artist: 'ReBot Focus Lab',
    notes: [220.0, 277.18, 329.63, 440.0, 329.63, 277.18],
    tempoMs: 540,
    wave: 'triangle',
  },
  {
    id: 'energetic-1',
    mood: 'energetic',
    title: 'Kinetic Pulse Drive',
    artist: 'ReBot Motion Deck',
    notes: [329.63, 440.0, 523.25, 659.25, 523.25, 587.33],
    tempoMs: 260,
    wave: 'sawtooth',
  },
  {
    id: 'romantic-1',
    mood: 'romantic',
    title: 'Golden Hour Serenade',
    artist: 'SG House Moods',
    notes: [293.66, 369.99, 440.0, 554.37, 440.0, 369.99],
    tempoMs: 600,
    wave: 'sine',
  },
];

function detectMood(text: string): MoodTrack['mood'] | null {
  const s = text.toLowerCase();
  if (/\b(chill|calm|relax|lo-?fi|sleep|peaceful|cool|laid back|easy)\b/.test(s)) return 'chill';
  if (/\b(focus|study|work|concentrate|deep|read|code|exam)\b/.test(s)) return 'focus';
  if (/\b(energetic|energy|workout|gym|pump|fast|upbeat|happy|party|hype|drive)\b/.test(s)) return 'energetic';
  if (/\b(romantic|love|soft|warm|date|heart|serenade|emotional)\b/.test(s)) return 'romantic';
  return null;
}

const CIRCLE_DOT_COUNT = 22;
const WAVE_BAR_COUNT = 30;

export const VoiceAssistantDrawer: React.FC = () => {
  const ctx = useReBot() as any;
  const {
    user,
    activeTab,
    setActiveTab,
    linkMachineByQr,
    extendMachineSession,
    sendPoints,
    toggleDarkMode,
    pushAlert,
    wakeWordEnabled,
    setWakeWordEnabled,
    voiceDrawerOpen: isOpen,
    setVoiceDrawerOpen,
    pendingVoiceCommand,
    clearPendingVoiceCommand,
    triggerJarvisWake,
    setQrScannerOpen,
    dispatchGrowVoiceAction,
  } = ctx;

  const onClose = useCallback(() => setVoiceDrawerOpen(false), [setVoiceDrawerOpen]);

  // Full Voice Mode is ON by default so Reboot stays in continuous spoken two-way voice conversation
  const [fullVoiceMode, setFullVoiceMode] = useState(true);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [standbyActive, setStandbyActive] = useState(false);
  const [awaitingMood, setAwaitingMood] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [liveSpeechPreview, setLiveSpeechPreview] = useState('');
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState(
    'Siri-style voice ready. Say "Hey Siri" or "Hey ReBot", or ask me to open Recycle, Ads, Bins, or Wallet.'
  );
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [conversationLog, setConversationLog] = useState<{ role: 'user' | 'reboot'; text: string }[]>([]);
  const [activeTrack, setActiveTrack] = useState<MoodTrack | null>(null);
  const [playingMusic, setPlayingMusic] = useState(false);
  const [waveTick, setWaveTick] = useState(0);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const [visualMode, setVisualMode] = useState<'orbit' | 'holo' | 'camera'>('orbit');
  const [holoYaw, setHoloYaw] = useState(28);
  const [holoPitch, setHoloPitch] = useState(-18);
  const [holoScale, setHoloScale] = useState(1);
  const [gestureLabel, setGestureLabel] = useState('Air-Gesture Ready');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const wakeRecRef = useRef<any>(null);
  const commandModeRef = useRef<boolean>(false);
  const startCommandListeningRef = useRef<() => void>(() => {});
  const audioCtxRef = useRef<AudioContext | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const gestureCooldownRef = useRef<number>(0);

  const geminiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY as string | undefined;

  const getLiveScreenSummary = useCallback(() => {
    const parts: string[] = [`You're on ${String(activeTab).toUpperCase()} with ${user.pointsBalance} points.`];

    if (ctx.activeSession && ctx.activeSession.machineId) {
      const secs = Math.max(0, Number(ctx.activeSession.remainingSeconds ?? 0));
      parts.push(`Kiosk ${ctx.activeSession.machineId} linked (${secs}s left).`);
    } else if (ctx.linkedMachineId) {
      parts.push(`Kiosk ${ctx.linkedMachineId} active.`);
    }

    if (Array.isArray(ctx.transactions) && ctx.transactions.length > 0) {
      const latest = ctx.transactions[0];
      if (latest?.title || latest?.points) {
        parts.push(
          `Latest activity: ${latest.title ?? 'Transaction'} (${latest.points > 0 ? '+' : ''}${latest.points ?? 0} pts).`
        );
      }
    }

    if (playingMusic && activeTrack) {
      parts.push(`Playing "${activeTrack.title}" (${activeTrack.mood}).`);
    }

    return parts.join(' ');
  }, [activeTab, activeTrack, ctx, playingMusic, user.pointsBalance]);

  useEffect(() => {
    let active = true;
    const enableWakeLock = async () => {
      try {
        if ((isOpen || fullVoiceMode) && typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
          const lock = await (navigator as any).wakeLock.request('screen');
          if (!active) {
            lock.release?.();
            return;
          }
          wakeLockRef.current = lock;
          setWakeLockActive(true);
          lock.addEventListener?.('release', () => setWakeLockActive(false));
        }
      } catch {
        setWakeLockActive(false);
      }
    };

    if (isOpen || fullVoiceMode) {
      enableWakeLock();
    } else {
      try {
        wakeLockRef.current?.release?.();
      } catch {
        // Ignore
      }
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }

    return () => {
      active = false;
      try {
        wakeLockRef.current?.release?.();
      } catch {
        // Ignore
      }
    };
  }, [fullVoiceMode, isOpen]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    prevFrameRef.current = null;
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API unavailable in this browser.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 180 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play?.().catch(() => {});
        }
      }, 40);
    } catch {
      setCameraError('Allow camera permission for live air-gesture & spatial view.');
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || visualMode !== 'camera') {
      stopCamera();
      return;
    }
    startCamera();
    return () => stopCamera();
  }, [isOpen, visualMode, startCamera, stopCamera]);

  useEffect(() => {
    if (!isOpen || visualMode !== 'camera' || !cameraActive) return;
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 28;
    const c2d = canvas.getContext('2d', { willReadFrequently: true });
    if (!c2d) return;

    const timer = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      c2d.drawImage(video, 0, 0, 48, 28);
      const frame = c2d.getImageData(0, 0, 48, 28).data;
      const prev = prevFrameRef.current;
      if (prev) {
        let leftMotion = 0;
        let rightMotion = 0;
        for (let y = 0; y < 28; y++) {
          for (let x = 0; x < 48; x++) {
            const idx = (y * 48 + x) * 4;
            const diff =
              Math.abs(frame[idx] - prev[idx]) +
              Math.abs(frame[idx + 1] - prev[idx + 1]) +
              Math.abs(frame[idx + 2] - prev[idx + 2]);
            if (diff > 95) {
              if (x < 24) rightMotion += 1;
              else leftMotion += 1;
            }
          }
        }
        const now = Date.now();
        if (now - gestureCooldownRef.current > 950) {
          if (rightMotion > 55 && rightMotion > leftMotion * 1.45) {
            gestureCooldownRef.current = now;
            setHoloYaw((y) => (y + 45) % 360);
            setGestureLabel('Wave Right -> Next Chapter');
            dispatchGrowVoiceAction('next_chapter');
          } else if (leftMotion > 55 && leftMotion > rightMotion * 1.45) {
            gestureCooldownRef.current = now;
            setHoloYaw((y) => (y - 45 + 360) % 360);
            setGestureLabel('Wave Left -> Prev Chapter');
            dispatchGrowVoiceAction('prev_chapter');
          }
        }
      }
      prevFrameRef.current = new Uint8ClampedArray(frame);
    }, 180);

    return () => window.clearInterval(timer);
  }, [cameraActive, dispatchGrowVoiceAction, isOpen, visualMode]);

  useEffect(() => {
    if (!isOpen || visualMode !== 'holo') return;
    const id = window.setInterval(() => {
      setHoloYaw((y) => (y + (listening || speaking ? 4.8 : 2.0)) % 360);
      setHoloPitch(() => -18 + Math.sin(Date.now() * 0.002) * 15);
    }, 45);
    return () => window.clearInterval(id);
  }, [isOpen, visualMode, listening, speaking]);

  useEffect(() => {
    const active = isOpen || listening || speaking || thinking || playingMusic;
    if (!active) return;
    const id = window.setInterval(() => {
      setWaveTick((t) => (t + 1) % 360);
    }, 50);
    return () => window.clearInterval(id);
  }, [isOpen, listening, speaking, thinking, playingMusic]);

  const stopMusic = useCallback(() => {
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {
        // Ignore
      }
      audioElRef.current = null;
    }
    if (loopTimerRef.current) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    try {
      audioCtxRef.current?.close();
    } catch {
      // Ignore
    }
    audioCtxRef.current = null;
    setPlayingMusic(false);
  }, []);

  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const playMoodTrack = useCallback(
    (mood: MoodTrack['mood']) => {
      stopMusic();
      if (audioElRef.current) {
        try {
          audioElRef.current.pause();
        } catch {
          // Ignore
        }
      }
      const track = MOOD_TRACKS.find((t) => t.mood === mood) || MOOD_TRACKS[0];
      setActiveTrack(track);
      setPlayingMusic(true);

      // Try local MP3 in public/music/<mood>.mp3 if present; fall back to Web Audio synth
      const mp3Audio = new Audio(`/music/${mood}.mp3`);
      audioElRef.current = mp3Audio;
      mp3Audio.loop = true;
      mp3Audio.play().catch(() => {
        audioElRef.current = null;
      });

      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctxAudio = new AudioCtx();
          audioCtxRef.current = ctxAudio;
          let step = 0;
          const playStep = () => {
            if (!audioCtxRef.current) return;
            const now = ctxAudio.currentTime;
            const osc = ctxAudio.createOscillator();
            const gain = ctxAudio.createGain();
            osc.type = track.wave;
            osc.frequency.setValueAtTime(track.notes[step % track.notes.length], now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.18, track.tempoMs / 1000));
            osc.connect(gain);
            gain.connect(ctxAudio.destination);
            osc.start(now);
            osc.stop(now + Math.max(0.2, track.tempoMs / 1000));
            step += 1;
          };
          playStep();
          loopTimerRef.current = window.setInterval(playStep, track.tempoMs);
        }
      } catch {
        // Audio fallback
      }
    },
    [stopMusic]
  );

  useEffect(() => () => stopMusic(), [stopMusic]);

  const speakWithGoogleCloudTts = useCallback(async (text: string): Promise<boolean> => {
    const apiKey = (import.meta as any).env?.VITE_GOOGLE_TTS_API_KEY;
    if (!apiKey || typeof window === 'undefined') return false;
    try {
      const resp = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input: { text },
            voice: {
              languageCode: 'en-IN',
              name: 'en-IN-Neural2-A',
            },
            audioConfig: {
              audioEncoding: 'MP3',
              speakingRate: 1.0,
              pitch: 0.0,
            },
          }),
        }
      );
      if (!resp.ok) return false;
      const data = await resp.json();
      if (!data?.audioContent) return false;
      const audio = new Audio(`data:audio/mp3;base64,${data.audioContent}`);
      setSpeaking(true);
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
      setSpeaking(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length) setAvailableVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const pickFriendlyVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const rawVoices = window.speechSynthesis.getVoices()?.length
      ? window.speechSynthesis.getVoices()
      : availableVoices;
    const englishVoices = rawVoices.filter((v) => /^en([-_]|$)/i.test(v.lang));
    if (!englishVoices.length) return null;
    return (
      englishVoices.find((v) => /en-IN|en[-_]IN/i.test(v.lang) && /Natural|Neural|Google|Samantha|Siri/i.test(v.name)) ||
      englishVoices.find((v) => /en-IN|en[-_]IN/i.test(v.lang)) ||
      englishVoices.find((v) => /Samantha|Siri|Natural|Aria|Jenny|Google UK English Female|Google US English/i.test(v.name)) ||
      englishVoices.find((v) => /en-US|en-GB/i.test(v.lang)) ||
      englishVoices[0]
    );
  }, [availableVoices]);

  // In Full Voice Mode, Reboot automatically loops back into listening after every spoken reply
  const speakTimerRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(
    async (text: string, continueListening = true) => {
      setReply(text);
      setLiveSpeechPreview('');
      setConversationLog((prev) => [...prev.slice(-7), { role: 'reboot', text }]);
      pushAlert(`Reboot: ${text}`);

      if (speakTimerRef.current) {
        window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }

      // Stop active mic while speaking to prevent self-echo loop
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // Ignore
      }
      setListening(false);

      const shouldReListen = fullVoiceMode || continueListening;

      if (voiceEnabled && typeof window !== 'undefined') {
        const usedGoogleTts = await speakWithGoogleCloudTts(text);
        if (usedGoogleTts) {
          if (shouldReListen) {
            window.setTimeout(() => {
              startCommandListeningRef.current();
            }, 40);
          }
          return;
        }
      }

      if (voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-IN';
        utteranceRef.current = utter;
        const chosen = pickFriendlyVoice();
        if (chosen) {
          utter.voice = chosen;
          utter.lang = chosen.lang || 'en-IN';
        }
        utter.rate = 1.03;
        utter.pitch = 1.0;

        let finished = false;
        const finishSpeaking = () => {
          if (finished) return;
          finished = true;
          if (speakTimerRef.current) {
            window.clearTimeout(speakTimerRef.current);
            speakTimerRef.current = null;
          }
          setSpeaking(false);
          if (shouldReListen) {
            window.setTimeout(() => {
              startCommandListeningRef.current();
            }, 25);
          }
        };

        utter.onstart = () => setSpeaking(true);
        utter.onend = finishSpeaking;
        utter.onerror = finishSpeaking;

        // Generous safety fallback so longer Siri replies are never cut off mid-sentence
        const estMs = Math.min(22000, Math.max(2600, text.length * 95 + 1200));
        speakTimerRef.current = window.setTimeout(finishSpeaking, estMs);

        // Resume paused synthesis & speak cleanly
        window.setTimeout(() => {
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
            window.speechSynthesis.speak(utter);
          } catch {
            finishSpeaking();
          }
        }, 40);
      } else if (shouldReListen) {
        window.setTimeout(() => {
          startCommandListeningRef.current();
        }, 25);
      }
    },
    [fullVoiceMode, pickFriendlyVoice, pushAlert, speakWithGoogleCloudTts, voiceEnabled]
  );

  const searchInternetSummary = useCallback(async (query: string): Promise<string | null> => {
    const cleaned = query
      .replace(/^(?:search online for|look up|lookup|what is|who is|tell me about|google)\s+/i, '')
      .trim();
    if (!cleaned) return null;
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 1400);
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleaned)}`;
      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data.extract === 'string' && data.extract.trim()) {
        return data.extract.trim().split(/(?<=[.!?])\s+/).slice(0, 1).join(' ');
      }
    } catch {
      // Fast fallback
    }
    return null;
  }, []);

  const askFriendAI = useCallback(
    async (promptText: string): Promise<string | null> => {
      if (!geminiKey) return null;
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 1700);
        const contextNote = getLiveScreenSummary();
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are Reboot, talking to ${user.displayName} like a close, relaxed friend in Full Voice Mode—casual, warm, quick, and natural (1 short sentence). Live context: ${contextNote}. Friend says: "${promptText}"`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        window.clearTimeout(timer);
        if (!res.ok) return null;
        const data = await res.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        return typeof candidateText === 'string' && candidateText.trim() ? candidateText.trim() : null;
      } catch {
        return null;
      }
    },
    [geminiKey, getLiveScreenSummary, user.displayName]
  );

  const executeSingleStep = useCallback(
    async (stepCmd: string): Promise<{ msg: string; keepListening: boolean; handled: boolean }> => {
      const lower = stepCmd.toLowerCase().trim();

      if (lower.includes('full voice') || lower.includes('voice only') || lower.includes('hands free')) {
        setFullVoiceMode(true);
        setVoiceEnabled(true);
        return { msg: `Full voice mode is on—keep talking whenever you want`, keepListening: true, handled: true };
      }
      if (lower.includes('push to talk') || lower.includes('manual voice')) {
        setFullVoiceMode(false);
        return { msg: `Switched to push-to-talk mode`, keepListening: false, handled: true };
      }

      if (
        lower.includes("what's on my screen") ||
        lower.includes('what is on my screen') ||
        lower.includes('screen status') ||
        lower.includes("what's going on") ||
        lower.includes('what is going on') ||
        lower.includes('status') ||
        lower.includes('report')
      ) {
        return { msg: getLiveScreenSummary(), keepListening: true, handled: true };
      }

      if (awaitingMood) {
        setAwaitingMood(false);
        const mood = detectMood(lower) || 'chill';
        playMoodTrack(mood);
        const chosen = MOOD_TRACKS.find((t) => t.mood === mood) || MOOD_TRACKS[0];
        return { msg: `Putting on "${chosen.title}" (${mood})`, keepListening: true, handled: true };
      }

      if (lower.includes('stop music') || lower.includes('pause music') || lower.includes('stop song')) {
        stopMusic();
        return { msg: `Paused the music`, keepListening: true, handled: true };
      }

      if (lower.includes('song') || lower.includes('music') || lower.includes('play')) {
        const directMood = detectMood(lower);
        if (directMood) {
          playMoodTrack(directMood);
          const chosen = MOOD_TRACKS.find((t) => t.mood === directMood) || MOOD_TRACKS[0];
          return { msg: `Playing "${chosen.title}" (${directMood})`, keepListening: true, handled: true };
        }
        setAwaitingMood(true);
        return { msg: `Chill, focus, energetic, or romantic?`, keepListening: true, handled: true };
      }

      if (lower.includes('holo desk') || lower.includes('hologram') || lower.includes('3d cube') || lower.includes('model')) {
        setVisualMode('holo');
        return { msg: `Holo 3D desk is up`, keepListening: true, handled: true };
      }
      if (lower.includes('camera') || lower.includes('webcam') || lower.includes('show me') || lower.includes('see me')) {
        setVisualMode('camera');
        return { msg: `Live camera & air-gesture active`, keepListening: true, handled: true };
      }
      if (lower.includes('orbit') || lower.includes('dots')) {
        setVisualMode('orbit');
        return { msg: `Orbiting dots active`, keepListening: true, handled: true };
      }

      if (lower.includes('scan qr') || lower.includes('qr code') || lower.includes('open qr') || lower.includes('scanner')) {
        setQrScannerOpen(true);
        return { msg: `Opened QR scanner`, keepListening: false, handled: true };
      }

      if (lower.includes('next chapter') || lower.includes('next page')) {
        dispatchGrowVoiceAction('next_chapter');
        return { msg: `Next chapter`, keepListening: true, handled: true };
      }
      if (lower.includes('previous chapter') || lower.includes('prev chapter') || lower.includes('back chapter')) {
        dispatchGrowVoiceAction('prev_chapter');
        return { msg: `Previous chapter`, keepListening: true, handled: true };
      }
      if (lower.includes('finish book') || lower.includes('mark finished') || lower.includes('complete book')) {
        dispatchGrowVoiceAction('mark_finished');
        return { msg: `Marked book finished`, keepListening: true, handled: true };
      }
      if (lower.includes('focus timer') || lower.includes('start focus') || lower.includes('pomodoro')) {
        dispatchGrowVoiceAction('focus');
        return { msg: `Focus timer started`, keepListening: true, handled: true };
      }
      if (lower.includes('tic tac toe') || lower.includes('game') || lower.includes('quiz')) {
        dispatchGrowVoiceAction('games');
        return { msg: `Games opened`, keepListening: true, handled: true };
      }

      if (lower.includes('grow') || lower.includes('crow') || lower.includes('ebook') || lower.includes('e-book') || lower.includes('book') || lower.includes('read')) {
        const topicMatch = lower.match(/(?:books?|ebook|e-book|read)\s+(?:about|on|for)?\s*(.+)/);
        const topic = topicMatch?.[1]?.trim();
        if (topic && !['it', 'this', 'one', 'first', 'free', 'live', 'library'].includes(topic)) {
          dispatchGrowVoiceAction('search_book', topic);
          return { msg: `Checking Grow for "${topic}"`, keepListening: true, handled: true };
        }
        if (lower.includes('open') && (lower.includes('ebook') || lower.includes('book') || lower.includes('read'))) {
          dispatchGrowVoiceAction('open_first_book');
          return { msg: `Opened the book reader`, keepListening: true, handled: true };
        }
        dispatchGrowVoiceAction('open_ebooks');
        return { msg: `Opened Grow`, keepListening: true, handled: true };
      }

      if (lower.includes('thank') || lower.includes('that is all') || lower.includes("that's all") || lower.includes('stand down') || lower.includes('sleep')) {
        return { msg: `Anytime man, catch you in a bit`, keepListening: false, handled: true };
      }
      if (lower.includes('wallet') || lower.includes('home') || lower.includes('pay') || lower.includes('balance')) {
        setActiveTab('home');
        return { msg: `Wallet's up (${user.pointsBalance} pts)`, keepListening: true, handled: true };
      }
      if (lower.includes('recycle') || lower.includes('kiosk')) {
        setActiveTab('recycle');
        if (lower.includes('2') || lower.includes('two')) {
          const r = linkMachineByQr('MARUJEEVA-MCH-02');
          return { msg: r.message, keepListening: true, handled: true };
        }
        if (lower.includes('link') || lower.includes('1') || lower.includes('one')) {
          const r = linkMachineByQr('MARUJEEVA-MCH-01');
          return { msg: r.message, keepListening: true, handled: true };
        }
        if (lower.includes('extend')) {
          const r = extendMachineSession();
          return { msg: r.message, keepListening: true, handled: true };
        }
        return { msg: `Recycle screen's open`, keepListening: true, handled: true };
      }
      if (lower.includes('reward') || lower.includes('store') || lower.includes('voucher')) {
        setActiveTab('rewards');
        return { msg: `Rewards store's open`, keepListening: true, handled: true };
      }
      if (lower.includes('career')) {
        setActiveTab('career');
        return { msg: `Career hub's open`, keepListening: true, handled: true };
      }
      if (lower.includes('account') || lower.includes('profile')) {
        setActiveTab('account');
        return { msg: `Account screen's open`, keepListening: true, handled: true };
      }
      if (lower.includes('me') || lower.includes('tree') || lower.includes('note')) {
        setActiveTab('me');
        return { msg: `Me view's open`, keepListening: true, handled: true };
      }
      if (lower.includes('dark mode') || lower.includes('light mode') || lower.includes('theme')) {
        toggleDarkMode();
        return { msg: `Flipped the theme`, keepListening: true, handled: true };
      }

      const payMatch = lower.match(/(?:send|pay)\s+(\d+)\s*(?:pts|points)?\s*(?:to\s+([a-z0-9@._-]+))?/i);
      if (payMatch) {
        const pts = Number(payMatch[1]);
        const targetName = (payMatch[2] || '').toLowerCase();
        const recipientToken = targetName.includes('meera') ? 'RBT_QR_7730C4' : 'RBT_QR_4421B9';
        setActiveTab('home');
        const res = await sendPoints(recipientToken, pts, `Voice transfer: ${stepCmd}`, `voice-${Date.now()}`);
        return { msg: res.message, keepListening: true, handled: true };
      }

      return { msg: '', keepListening: true, handled: false };
    },
    [
      awaitingMood,
      dispatchGrowVoiceAction,
      extendMachineSession,
      getLiveScreenSummary,
      linkMachineByQr,
      playMoodTrack,
      sendPoints,
      setActiveTab,
      setQrScannerOpen,
      stopMusic,
      toggleDarkMode,
      user.pointsBalance,
    ]
  );

  const runCommand = useCallback(
    async (rawCmd: string) => {
      const cleanedWake = rawCmd
        .replace(/^(?:hey|hi|ok|okay|yo|bro|a)?\s*(?:siri|reboot|rebot|robot|re-bot)\b[,:\s-]*/i, '')
        .trim();
      const cmd = cleanedWake || rawCmd.trim();
      if (!cmd) {
        speak(`Yeah ${user.displayName}, what's up?`, true);
        return;
      }

      setConversationLog((prev) => [...prev.slice(-7), { role: 'user', text: cmd }]);

      const segments = cmd
        .split(/\b(?:and then|then|and)\b/i)
        .map((s) => s.trim())
        .filter(Boolean);

      if (segments.length > 1) {
        const outcomes: string[] = [];
        let shouldContinue = true;
        let allHandled = true;
        for (const seg of segments) {
          const stepRes = await executeSingleStep(seg);
          if (stepRes.handled) {
            outcomes.push(stepRes.msg);
            if (!stepRes.keepListening) shouldContinue = false;
          } else {
            allHandled = false;
          }
        }
        if (allHandled && outcomes.length > 0) {
          speak(`${outcomes.join(', and ')}.`, shouldContinue);
          return;
        }
      }

      const single = await executeSingleStep(cmd);
      if (single.handled) {
        speak(`${single.msg}.`, single.keepListening);
        return;
      }

      setThinking(true);
      const aiReply = await askFriendAI(cmd);
      if (aiReply) {
        setThinking(false);
        speak(aiReply, true);
        return;
      }

      const webAns = await searchInternetSummary(cmd);
      setThinking(false);
      if (webAns) {
        speak(`${webAns}`, true);
        return;
      }

      speak(`I can open Recycle, Ads, Bins, Wallet, or Grow, scan QR codes, or play chill or focus music.`, true);
    },
    [askFriendAI, executeSingleStep, searchInternetSummary, speak, user.displayName]
  );

  useEffect(() => {
    if (!wakeWordEnabled || isOpen) {
      try {
        wakeRecRef.current?.stop?.();
      } catch {
        // Ignore
      }
      setStandbyActive(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setStandbyActive(false);
      return;
    }

    let cancelled = false;
    let triggered = false;
    const rec = new SpeechRec();
    wakeRecRef.current = rec;
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (!cancelled) setStandbyActive(true);
    };

    rec.onresult = (event: any) => {
      if (triggered) return;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const heard = String(event.results[i][0]?.transcript ?? '').trim();
        if (!heard) continue;
        if (/\b(?:hey|hi|ok|okay|yo|a)?\s*(?:siri|reboot|rebot|robot|re-bot)\b/i.test(heard)) {
          triggered = true;
          const afterWake = heard
            .replace(/^.*?\b(?:hey|hi|ok|okay|yo|a)?\s*(?:siri|reboot|rebot|robot|re-bot)\b[,:\s-]*/i, '')
            .trim();
          try {
            rec.stop();
          } catch {
            // Ignore
          }
          triggerJarvisWake(afterWake || undefined);
          break;
        }
      }
    };

    rec.onerror = () => {
      if (!cancelled) setStandbyActive(false);
    };

    rec.onend = () => {
      if (!cancelled && !triggered && wakeWordEnabled && !isOpen) {
        window.setTimeout(() => {
          if (!cancelled) {
            try {
              rec.start();
            } catch {
              // Ignore restart race
            }
          }
        }, 80);
      } else {
        setStandbyActive(false);
      }
    };

    try {
      rec.start();
    } catch {
      setStandbyActive(false);
    }

    return () => {
      cancelled = true;
      try {
        rec.stop();
      } catch {
        // Ignore
      }
    };
  }, [isOpen, triggerJarvisWake, wakeWordEnabled]);

  const startCommandListening = useCallback(() => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      speak(`Yeah ${user.displayName}, what's up?`, false);
      return;
    }

    try {
      const rec = new SpeechRec();
      recognitionRef.current = rec;
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      setListening(true);
      setLiveSpeechPreview('');

      rec.onresult = (event: any) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = String(event.results[i][0]?.transcript ?? '');
          if (event.results[i].isFinal) finalText += chunk;
          else interim += chunk;
        }
        if (interim) setLiveSpeechPreview(interim.trim());
        if (finalText.trim()) {
          const spoken = finalText.trim();
          setTranscript(spoken);
          setLiveSpeechPreview('');
          setListening(false);
          runCommand(spoken);
        }
      };
      rec.onerror = () => {
        setListening(false);
        setLiveSpeechPreview('');
      };
      rec.onend = () => {
        setListening(false);
        if (fullVoiceMode && isOpen && !speaking && !thinking) {
          window.setTimeout(() => {
            try {
              startCommandListeningRef.current();
            } catch {
              // Ignore
            }
          }, 120);
        }
      };
      rec.start();
    } catch {
      setListening(false);
    }
  }, [fullVoiceMode, isOpen, runCommand, speak, speaking, thinking, user.displayName]);

  useEffect(() => {
    startCommandListeningRef.current = startCommandListening;
  }, [startCommandListening]);

  const stopCommandListening = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // Ignore
    }
    setListening(false);
    setLiveSpeechPreview('');
  };

  useEffect(() => {
    if (!isOpen) {
      stopCommandListening();
      commandModeRef.current = false;
      setSpeaking(false);
      return;
    }

    if (commandModeRef.current) return;
    commandModeRef.current = true;

    if (pendingVoiceCommand) {
      const cmd = pendingVoiceCommand;
      clearPendingVoiceCommand();
      runCommand(cmd);
    } else {
      speak(`Yeah ${user.displayName}, what's up?`, true);
    }
  }, [clearPendingVoiceCommand, isOpen, pendingVoiceCommand, runCommand, speak, user.displayName]);

  if (!isOpen) return null;

  const energy = listening || speaking || thinking || playingMusic ? 1 : 0.25;

  const statusText = speaking
    ? 'Speaking…'
    : listening
    ? 'Listening…'
    : thinking
    ? 'Thinking…'
    : standbyActive
    ? 'Say "Hey Siri" or "Hey ReBot"'
    : 'Ready';

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xl flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[34px] bg-[#161618]/92 backdrop-blur-3xl text-white border border-white/15 p-6 space-y-5 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
        {/* Clean Siri-style top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                speaking
                  ? 'bg-[#64D2FF] animate-ping'
                  : listening
                  ? 'bg-[#30D158] animate-pulse'
                  : 'bg-[#64D2FF]'
              }`}
            />
            <span className="text-sm font-semibold tracking-tight">ReBot</span>
            <span className="text-xs text-[#98989D]">{statusText}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                if (next) {
                  speak('Voice is on.', fullVoiceMode);
                } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  try {
                    window.speechSynthesis.cancel();
                  } catch {
                    // Ignore
                  }
                  setSpeaking(false);
                }
              }}
              aria-label={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                voiceEnabled
                  ? 'bg-white/10 border-white/20 text-white'
                  : 'bg-transparent border-white/10 text-[#98989D]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 inline mr-1" />
              {voiceEnabled ? 'Voice On' : 'Muted'}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !fullVoiceMode;
                setFullVoiceMode(next);
                if (next) {
                  setVoiceEnabled(true);
                  startCommandListening();
                } else {
                  stopCommandListening();
                }
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                fullVoiceMode
                  ? 'bg-[#30D158]/20 border-[#30D158]/40 text-[#30D158]'
                  : 'bg-white/5 border-white/10 text-[#98989D]'
              }`}
            >
              {fullVoiceMode ? 'Hands-Free' : 'Tap to Talk'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close voice assistant"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#98989D] hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Siri-inspired glowing wave ribbon + central mic button */}
        <div className="rounded-[26px] bg-gradient-to-b from-white/[0.06] to-black/40 border border-white/10 px-4 py-6 flex flex-col items-center gap-4">
          <div className="w-full h-12 flex items-center justify-center gap-1 px-2">
            {Array.from({ length: WAVE_BAR_COUNT }).map((_, idx) => {
              const distFromCenter = Math.abs(idx - (WAVE_BAR_COUNT - 1) / 2) / ((WAVE_BAR_COUNT - 1) / 2);
              const bell = Math.max(0.2, 1 - distFromCenter * 0.72);
              const wave =
                (0.22 + 0.78 * Math.abs(Math.sin(waveTick * 0.16 + idx * 0.45))) *
                bell *
                energy;
              const h = Math.max(4, Math.round(wave * 40));
              return (
                <span
                  key={idx}
                  style={{ height: `${h}px` }}
                  className="w-1 rounded-full bg-gradient-to-t from-[#30D158] via-[#64D2FF] to-[#BF5AF2] transition-[height] duration-75"
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (speaking && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                try {
                  window.speechSynthesis.cancel();
                } catch {
                  // Ignore
                }
                setSpeaking(false);
              }
              if (listening) stopCommandListening();
              else startCommandListening();
            }}
            aria-label={listening ? 'Stop listening' : 'Start listening'}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white border transition shadow-lg ${
              listening
                ? 'bg-[#FF453A] border-[#FF9F9A]'
                : 'bg-gradient-to-tr from-[#0A84FF] to-[#30D158] border-white/30 hover:scale-105'
            }`}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {liveSpeechPreview && (
            <p className="text-xs text-[#64D2FF] text-center line-clamp-2">
              &ldquo;{liveSpeechPreview}&rdquo;
            </p>
          )}
        </div>

        {/* Concise Siri-style response & recent turn */}
        <div className="rounded-[22px] bg-white/[0.05] border border-white/10 p-4 space-y-2">
          <p className="text-sm leading-relaxed text-white">{reply}</p>
          {conversationLog.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1 max-h-24 overflow-y-auto text-xs">
              {conversationLog.slice(-4).map((entry, idx) => (
                <div
                  key={idx}
                  className={entry.role === 'reboot' ? 'text-[#64D2FF]' : 'text-[#98989D]'}
                >
                  <strong className="font-medium">{entry.role === 'reboot' ? 'ReBot:' : 'You:'}</strong>{' '}
                  {entry.text}
                </div>
              ))}
            </div>
          )}
        </div>

        {activeTrack && (
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Music className="w-4 h-4 text-[#64D2FF] shrink-0" />
              <span className="truncate font-medium">
                {activeTrack.title} · {activeTrack.mood}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const idx = MOOD_TRACKS.findIndex((t) => t.id === activeTrack.id);
                  const next = MOOD_TRACKS[(idx + 1) % MOOD_TRACKS.length];
                  playMoodTrack(next.mood);
                }}
                aria-label="Next track"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={playingMusic ? stopMusic : () => playMoodTrack(activeTrack.mood)}
                aria-label={playingMusic ? 'Stop music' : 'Play music'}
                className="rounded-lg bg-[#0A84FF] p-1.5 text-white"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Quick type input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!transcript.trim()) return;
            runCommand(transcript);
            setTranscript('');
          }}
          className="flex gap-2"
        >
          <input
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Ask or command ReBot…"
            className="flex-1 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white placeholder:text-[#98989D] focus:outline-none focus:border-[#64D2FF]"
          />
          <button
            type="submit"
            aria-label="Send command"
            className="rounded-full bg-[#0A84FF] hover:bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1 transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Minimal Siri-style quick chips */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { label: 'Balance', cmd: 'What is my points balance?' },
            { label: 'Recycle', cmd: 'Open Recycle' },
            { label: '360° Ads', cmd: 'Open Ads' },
            { label: 'Bin Ops', cmd: 'Open Bin Management' },
            { label: 'Scan QR', cmd: 'Open scan qr' },
          ].map(({ label, cmd }) => (
            <button
              key={label}
              type="button"
              onClick={() => runCommand(cmd)}
              className="rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-1 text-[#E5E5EA] transition"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
