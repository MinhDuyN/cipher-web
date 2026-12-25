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

export function playPaperSound(): void {
  if (typeof Audio === 'undefined') return;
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
