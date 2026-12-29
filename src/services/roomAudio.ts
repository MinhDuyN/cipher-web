export const BGM_AUDIO_URL = '/audio/bgm-board.mp3';
export const PAPER_SFX_URL = '/audio/sfx-paper.mp3';

export const DEFAULT_BGM_VOLUME = 0.5;
const PAPER_SFX_VOLUME = 0.65;
const BGM_VOLUME_STORAGE_KEY = 'cipher:room-audio:bgm-volume:v2';
/** Bản cũ tự lưu cả mức mặc định 35%, nên 35% ở khóa này không phải do người chơi chọn. */
const OLD_BGM_VOLUME_STORAGE_KEY = 'cipher:room-audio:bgm-volume';
const OLD_DEFAULT_BGM_VOLUME = 0.35;

let bgmAudio: HTMLAudioElement | null = null;
let bgmEndedListenerAttached = false;
let bgmActive = false;
let currentBgmVolume = DEFAULT_BGM_VOLUME;
let paperTemplate: HTMLAudioElement | null = null;

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BGM_VOLUME;
  return Math.min(1, Math.max(0, value));
}

export function loadBgmVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_BGM_VOLUME;
  try {
    const saved = window.localStorage.getItem(BGM_VOLUME_STORAGE_KEY);
    const raw = saved ?? window.localStorage.getItem(OLD_BGM_VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_BGM_VOLUME;
    const parsed = Number(raw);
    if (saved === null && parsed === OLD_DEFAULT_BGM_VOLUME) return DEFAULT_BGM_VOLUME;
    return Number.isFinite(parsed) ? clampVolume(parsed) : DEFAULT_BGM_VOLUME;
  } catch {
    return DEFAULT_BGM_VOLUME;
  }
}

export function saveBgmVolume(volume: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      BGM_VOLUME_STORAGE_KEY,
      String(clampVolume(volume)),
    );
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

function getBgmAudio(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  if (!bgmAudio) {
    const audio = new Audio(BGM_AUDIO_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = currentBgmVolume;
    bgmAudio = audio;
  }
  if (!bgmEndedListenerAttached && bgmAudio) {
    bgmEndedListenerAttached = true;
    bgmAudio.addEventListener('ended', () => {
      if (!bgmActive || !bgmAudio) return;
      bgmAudio.currentTime = 0;
      void bgmAudio.play().catch(() => {
        // Ignore if autoplay is blocked or file is missing.
      });
    });
  }
  return bgmAudio;
}

export function setBgmVolume(volume: number): void {
  currentBgmVolume = clampVolume(volume);
  const audio = bgmAudio;
  if (audio) {
    audio.volume = currentBgmVolume;
    audio.muted = currentBgmVolume <= 0;
  }
}

export function startBgm(volume?: number): void {
  bgmActive = true;
  if (volume !== undefined) {
    currentBgmVolume = clampVolume(volume);
  }
  const audio = getBgmAudio();
  if (!audio) return;
  audio.loop = true;
  audio.volume = currentBgmVolume;
  audio.muted = currentBgmVolume <= 0;
  if (audio.paused) {
    void audio.play().catch(() => {
      // Autoplay blocked until next user gesture, or audio file not yet added.
    });
  }
}

export function resumeBgmIfBlocked(): void {
  if (!bgmActive) return;
  const audio = getBgmAudio();
  if (!audio || !audio.paused) return;
  audio.loop = true;
  audio.volume = currentBgmVolume;
  audio.muted = currentBgmVolume <= 0;
  void audio.play().catch(() => {
    // Still blocked or file missing; keep silent.
  });
}

export function stopBgm(): void {
  bgmActive = false;
  if (!bgmAudio) return;
  bgmAudio.pause();
  bgmAudio.currentTime = 0;
}

let lastPaperPlayedAt = 0;
let sfxContext: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sfxContext) sfxContext = new AudioCtx();
    if (sfxContext.state === 'suspended') {
      void sfxContext.resume().catch(() => {});
    }
    return sfxContext;
  } catch {
    return null;
  }
}

export function playPaperSound(): void {
  if (typeof Audio === 'undefined') return;
  const now = Date.now();
  if (now - lastPaperPlayedAt < 150) return;
  lastPaperPlayedAt = now;
  try {
    if (!paperTemplate) {
      paperTemplate = new Audio(PAPER_SFX_URL);
      paperTemplate.preload = 'auto';
    }
    const instance = paperTemplate.cloneNode(true) as HTMLAudioElement;
    instance.volume = PAPER_SFX_VOLUME;
    void instance.play().catch(() => {
      // Missing file or autoplay restriction; ignore cleanly.
    });
  } catch {
    // Ignore audio errors so UI interactions never break.
  }
}

/** Tiếng đóng con dấu cao su: cú nện trầm ngắn kèm tiếng mực chạm giấy. */
export function playStampSound(tone: 'correct' | 'wrong'): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tone === 'correct' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(tone === 'correct' ? 140 : 108, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(tone === 'correct' ? 0.16 : 0.12, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(tone === 'correct' ? 950 : 620, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.08, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Hai nốt chuông ngắn khi máy có thông báo. */
export function playNoticeSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    [880, 1174.66].forEach((frequency, index) => {
      const at = ctx.currentTime + index * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.14, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.52);
    });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

export interface TearSound {
  /** Tốc độ xé, px/giây. Xé càng nhanh tiếng càng to và gắt. */
  setSpeed: (speed: number) => void;
  stop: () => void;
}

/** Tiếng xé giấy liên tục, bám theo tay kéo. Gọi trong lúc người chơi vừa chạm. */
export function startTearSound(): TearSound | null {
  const ctx = getSfxContext();
  if (!ctx) return null;
  try {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Sợi giấy đứt từng cụm: nhiễu nền nhỏ, cộng nhiều tiếng tách ngắn.
    let crackle = 0;
    for (let i = 0; i < data.length; i += 1) {
      if (Math.random() < 0.006) crackle = 0.5 + Math.random() * 0.5;
      crackle *= 0.985;
      data[i] = (Math.random() * 2 - 1) * (0.16 + crackle);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.7;
    filter.frequency.value = 1600;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    return {
      setSpeed: (speed) => {
        const strength = Math.min(1, speed / 1400);
        gain.gain.setTargetAtTime(speed > 8 ? 0.05 + strength * 0.2 : 0, ctx.currentTime, 0.018);
        filter.frequency.setTargetAtTime(1500 + strength * 2600, ctx.currentTime, 0.03);
      },
      stop: () => {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
        source.stop(ctx.currentTime + 0.25);
      },
    };
  } catch {
    return null;
  }
}
