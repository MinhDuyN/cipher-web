/** Tạm tắt nhạc nền của mọi vụ. Đổi thành true thì nhạc và thanh chỉnh âm lượng hiện lại. */
export const BGM_ENABLED: boolean = false;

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
  if (!BGM_ENABLED) return;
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

/** Một cú chạm ngắn: tiếng nhựa sắc và thân phím trầm. */
function tapAt(ctx: AudioContext, at: number, { volume, tone, body, length }: { volume: number; tone: number; body: number; length: number }) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.1;
  filter.frequency.value = tone;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = volume;
  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(at);

  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.frequency.setValueAtTime(body, at);
  osc.frequency.exponentialRampToValueAtTime(body * 0.6, at + length);
  bodyGain.gain.setValueAtTime(volume * 0.35, at);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(bodyGain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

/** Một phím laptop: nhấn xuống rồi nảy lên. Phím cách trầm hơn. Mỗi lần mỗi khác. */
export function playKeySound(space = false): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const vary = 0.8 + Math.random() * 0.4;
    tapAt(ctx, now, { volume: 0.2 * vary, tone: (space ? 1500 : 2600) * vary, body: space ? 120 : 190, length: 0.035 });
    tapAt(ctx, now + 0.05 + Math.random() * 0.02, { volume: 0.07 * vary, tone: 3600 * vary, body: 260, length: 0.018 });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Tiếng tách khi bấm nút trên máy thật. */
export function playClickSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    tapAt(ctx, ctx.currentTime, { volume: 0.6, tone: 3200, body: 320, length: 0.02 });
    tapAt(ctx, ctx.currentTime + 0.07, { volume: 0.32, tone: 4300, body: 420, length: 0.014 });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Một lá số lật xuống. Lá cuối cùng đập nặng tay hơn. */
export function playFlipSound(last = false): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    const vary = 0.85 + Math.random() * 0.3;
    tapAt(ctx, ctx.currentTime, { volume: (last ? 0.75 : 0.34) * vary, tone: 1700 * vary, body: last ? 130 : 210, length: last ? 0.07 : 0.035 });
    tapAt(ctx, ctx.currentTime + 0.035, { volume: (last ? 0.3 : 0.14) * vary, tone: 3100 * vary, body: 300, length: 0.02 });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Màn trập điện thoại. */
export function playShutterSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    tapAt(ctx, ctx.currentTime, { volume: 0.55, tone: 4200, body: 700, length: 0.03 });
    tapAt(ctx, ctx.currentTime + 0.085, { volume: 0.7, tone: 2600, body: 420, length: 0.05 });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Tích, rồi tắc. */
export function playTickSound(second: boolean): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    tapAt(ctx, ctx.currentTime, { volume: 0.4, tone: second ? 1900 : 2700, body: second ? 380 : 540, length: 0.03 });
  } catch {
    // Ignore Web Audio errors so UI interactions never break.
  }
}

/** Kết quả thử mật khẩu: hai nốt sáng đi lên, hoặc hai nốt trầm cụt. */
export function playUnlockSound(right: boolean): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    (right ? [659.25, 987.77] : [196, 155.56]).forEach((frequency, index) => {
      const at = ctx.currentTime + index * (right ? 0.11 : 0.16);
      const length = right ? 0.42 : 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = right ? 'sine' : 'triangle';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(right ? 0.16 : 0.26, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + length + 0.02);
    });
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

/** Chuông điện thoại trong phim. `in` là máy mình reo, `out` là tiếng tút chờ khi gọi đi. Trả về hàm tắt chuông. */
export function playRingSound(kind: 'in' | 'out'): () => void {
  const ctx = getSfxContext();
  if (!ctx) return () => {};
  try {
    const now = ctx.currentTime + 0.03;
    const out = ctx.createGain();
    out.connect(ctx.destination);
    // Tút chờ ở Việt Nam là một nốt 425 Hz kéo dài một giây.
    const notes: readonly (readonly [number, number, number])[] = kind === 'out'
      ? [[425, 0, 1], [425, 1.9, 1]]
      : [659.25, 783.99, 987.77, 783.99, 659.25, 783.99, 987.77, 1318.51].map((tone, order) => [tone, order * 0.15, 0.24] as const);
    const loud = kind === 'out' ? 0.045 : 0.085;
    for (const [tone, start, length] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'out' ? 'sine' : 'triangle';
      osc.frequency.value = tone;
      const at = now + start;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(loud, at + 0.015);
      if (kind === 'out') gain.gain.setValueAtTime(loud, at + length - 0.03);
      gain.gain.linearRampToValueAtTime(0, at + length);
      osc.connect(gain).connect(out);
      osc.start(at);
      osc.stop(at + length + 0.02);
    }
    return () => {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      window.setTimeout(() => out.disconnect(), 200);
    };
  } catch {
    return () => {};
  }
}

export interface RainSound {
  /** 0 là im, 1 là mưa to nhất. Đổi từ từ, không giật. */
  setLevel: (level: number) => void;
  stop: () => void;
}

/** Nắp laptop úp xuống: một tiếng cộp trầm và tiếng tách của khớp nhựa. */
export function playLidSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    const length = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const t = i / ctx.sampleRate;
      data[i] = Math.sin(t * Math.PI * 2 * 92) * Math.exp(-t * 26) * 0.7 + (Math.random() * 2 - 1) * Math.exp(-t * 130) * 0.4;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    source.connect(gain).connect(ctx.destination);
    source.start();
  } catch {
    // Không phát được thì thôi, phim vẫn chạy.
  }
}

/** Tiếng mưa: tiếng rào ở xa, cộng những giọt lộp độp gần. */
export function startRainSound(): RainSound | null {
  const ctx = getSfxContext();
  if (!ctx) return null;
  try {
    const seconds = 6;
    const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let low = 0;
      for (let i = 0; i < data.length; i += 1) {
        const white = Math.random() * 2 - 1;
        low = low * 0.93 + white * 0.07;
        data[i] = white * 0.1 + low * 0.55;
      }
      for (let drop = 0; drop < seconds * 34; drop += 1) {
        const from = Math.floor(Math.random() * (data.length - 1800));
        const tone = 700 + Math.random() * 2200;
        const size = 0.05 + Math.random() ** 3 * 0.3;
        for (let i = 0; i < 1800; i += 1) data[from + i]! += Math.sin((i / ctx.sampleRate) * tone * Math.PI * 2) * size * Math.exp(-i / 260);
      }
      // Trộn đầu với đuôi để vòng lặp không nghe thấy chỗ nối.
      const blend = Math.floor(ctx.sampleRate * 0.25);
      for (let i = 0; i < blend; i += 1) {
        const k = i / blend;
        data[data.length - blend + i] = data[data.length - blend + i]! * (1 - k) + data[i]! * k;
      }
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0.25;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    return {
      setLevel: (level) => {
        gain.gain.setTargetAtTime(level * 0.5, ctx.currentTime, 0.35);
      },
      stop: () => {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
        source.stop(ctx.currentTime + 0.7);
      },
    };
  } catch {
    return null;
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
