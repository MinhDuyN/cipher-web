/** Tiếng ở trang chủ. Trình duyệt chỉ cho phát sau lần bấm đầu tiên, nên mọi thứ được xếp sẵn và chờ. */
export type LoopName = 'mua' | 'dem' | 'song' | 'khua' | 'bom';
export type VoiceName = 'goi' | 'co';
/** [âm lượng, bỏ tiếng cao trên mức này]. */
export type Beds = Partial<Record<LoopName, readonly [volume: number, lowpass?: number]>>;

/** Vòng lặp nằm bên trong tệp: đầu và cuối tệp chép dư 0,25 giây để nối không nghe vết. */
const LOOP_FROM = 0.2;
const LOOP_EXTRA = 0.5;
const MUTE_KEY = 'cipher:home:muted';
const RING_EVERY_MS = 950;

interface Bed { source: AudioBufferSourceNode; gain: GainNode }

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export class HomeSound {
  muted = readMuted();
  /** Chạy ngay sau lần bấm đầu tiên được phép phát tiếng. */
  onWake: ((target: EventTarget | null) => void) | null = null;

  private readonly ctx: AudioContext;
  private readonly out: GainNode;
  private readonly files = new Map<string, Promise<AudioBuffer | null>>();
  private beds = new Map<LoopName, Bed>();
  private scene = 0;
  private talk: AudioBufferSourceNode | null = null;
  private phone: { gain: GainNode; timer: number } | null = null;

  constructor() {
    this.ctx = new AudioContext();
    this.out = this.ctx.createGain();
    this.out.gain.value = this.muted ? 0 : 1;
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    this.out.connect(limiter).connect(this.ctx.destination);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private readonly onVisibility = () => {
    void (document.hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => undefined);
  };

  dispose() {
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.stopPhone();
    this.scene += 1;
    void this.ctx.close().catch(() => undefined);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.out.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Không lưu được thì lần sau lại bật tiếng.
    }
  }

  private get live() {
    return this.ctx.state === 'running' && !this.muted;
  }

  /** Gọi trong lúc người chơi bấm. */
  private wake(target: EventTarget | null): Promise<void> {
    if (this.ctx.state === 'running') return Promise.resolve();
    return this.ctx.resume().then(() => this.onWake?.(target)).catch(() => undefined);
  }

  private load(name: string): Promise<AudioBuffer | null> {
    let file = this.files.get(name);
    if (!file) {
      file = fetch(`/home/${name}.mp3`)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(name))))
        .then((bytes) => this.ctx.decodeAudioData(bytes))
        .catch(() => null);
      this.files.set(name, file);
    }
    return file;
  }

  /** Đổi tiếng nền sang vụ khác, tải sẵn giọng nói sẽ cần. */
  play(beds: Beds, voices: readonly VoiceName[] = []) {
    this.hush();
    const scene = this.scene;
    voices.forEach((name) => void this.load(name));
    for (const [name, bed] of Object.entries(beds) as [LoopName, readonly [number, number?]][]) {
      void this.load(name).then((buffer) => {
        if (!buffer || scene !== this.scene) return;
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = LOOP_FROM;
        source.loopEnd = LOOP_FROM + Math.round(buffer.duration - LOOP_EXTRA);
        gain.gain.value = 0;
        gain.gain.setTargetAtTime(bed[0], this.ctx.currentTime, 0.5);
        let last: AudioNode = source;
        if (bed[1]) {
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = bed[1];
          last = source.connect(filter);
        }
        last.connect(gain).connect(this.out);
        source.start(0, LOOP_FROM + Math.random() * 2);
        this.beds.set(name, { source, gain });
      });
    }
  }

  hush(seconds = 0.6) {
    this.scene += 1;
    this.stopPhone();
    const now = this.ctx.currentTime;
    for (const { source, gain } of this.beds.values()) {
      gain.gain.cancelScheduledValues(0);
      gain.gain.setTargetAtTime(0, now, seconds / 3);
      source.stop(now + seconds * 2);
    }
    this.beds = new Map();
    this.talk?.stop();
    this.talk = null;
  }

  mix(name: LoopName, volume: number, rate?: number, seconds = 0.08) {
    const bed = this.beds.get(name);
    if (!bed) return;
    bed.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, seconds);
    if (rate) bed.source.playbackRate.setTargetAtTime(rate, this.ctx.currentTime, seconds);
  }

  say(name: VoiceName) {
    const scene = this.scene;
    void this.load(name).then((buffer) => {
      if (!buffer || scene !== this.scene) return;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.out);
      source.onended = () => {
        if (this.talk === source) this.talk = null;
      };
      source.start();
      this.talk = source;
    });
  }

  private tone(hz: number, at: number, length: number, volume: number, options: { type?: OscillatorType; fade?: boolean; to?: AudioNode } = {}) {
    const start = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = options.type ?? 'sine';
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    if (options.fade) gain.gain.exponentialRampToValueAtTime(0.0005, start + length);
    else {
      gain.gain.setValueAtTime(volume, start + length - 0.015);
      gain.gain.linearRampToValueAtTime(0, start + length);
    }
    osc.connect(gain).connect(options.to ?? this.out);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  /** Một cú chạm ngắn: tiếng sắc và thân trầm. Cùng cách tạo với tiếng bấm chuột trong phòng chơi. */
  private tap(at: number, volume: number, hz: number, body: number, length: number) {
    const start = this.ctx.currentTime + at;
    const buffer = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * length), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.value = hz;
    gain.gain.value = volume;
    noise.connect(filter).connect(gain).connect(this.out);
    noise.start(start);
    const osc = this.ctx.createOscillator();
    const low = this.ctx.createGain();
    osc.frequency.setValueAtTime(body, start);
    osc.frequency.exponentialRampToValueAtTime(body * 0.6, start + length);
    low.gain.setValueAtTime(volume * 0.35, start);
    low.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(low).connect(this.out);
    osc.start(start);
    osc.stop(start + length);
  }

  /** Nhấn chuột xuống. Lần đầu tiên cũng là lúc mở tiếng. */
  press(target: EventTarget | null) {
    void this.wake(target).then(() => {
      if (this.live) this.tap(0, 0.42, 3200, 320, 0.02);
    });
  }

  release() {
    if (this.live) this.tap(0, 0.24, 4300, 420, 0.014);
  }

  /** Bấm bằng bàn phím: nhấn và nhả liền nhau. */
  click(target: EventTarget | null) {
    void this.wake(target).then(() => {
      if (!this.live) return;
      this.tap(0, 0.42, 3200, 320, 0.02);
      this.tap(0.07, 0.24, 4300, 420, 0.014);
    });
  }

  /** Chuông thông báo. Trả về đã kêu được hay chưa. */
  ding(): boolean {
    if (!this.live) return false;
    [784, 1175].forEach((hz, order) => {
      const at = order * 0.13;
      this.tone(hz, at, 0.9, 0.13, { fade: true });
      this.tone(hz * 2, at, 0.45, 0.035, { fade: true });
      this.tone(hz * 3.01, at, 0.2, 0.012, { fade: true });
    });
    return true;
  }

  /** Ảnh đang về: ổ cứng cũ đọc lách tách theo từng đoạn, xong thì một nốt nhỏ. */
  photoLoading(seconds: number) {
    if (!this.live) return;
    let at = 0;
    while (at < seconds - 0.1) {
      const burst = 2 + Math.floor(Math.random() * 5);
      for (let i = 0; i < burst && at < seconds - 0.1; i += 1) {
        this.tap(at, 0.3 + Math.random() * 0.3, 1100 + Math.random() * 1500, 150 + Math.random() * 90, 0.016);
        at += 0.028 + Math.random() * 0.03;
      }
      at += 0.05 + Math.random() * 0.13;
    }
    this.tone(988, seconds, 0.6, 0.15, { fade: true });
    this.tone(1976, seconds, 0.3, 0.04, { fade: true });
  }

  /** Điện thoại rung không ngừng cho tới khi gọi `stopPhone`. */
  ringPhone() {
    this.stopPhone();
    const gain = this.ctx.createGain();
    gain.connect(this.out);
    const buzz = () => {
      if (!this.live) return;
      this.tone(158, 0, 0.55, 0.1, { type: 'triangle', to: gain });
      this.tone(316, 0, 0.55, 0.035, { type: 'sawtooth', to: gain });
      this.tone(79, 0, 0.55, 0.09, { to: gain });
    };
    buzz();
    this.phone = { gain, timer: window.setInterval(buzz, RING_EVERY_MS) };
  }

  stopPhone() {
    if (!this.phone) return;
    window.clearInterval(this.phone.timer);
    this.phone.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
    this.phone = null;
  }

  /** Tút tút: máy bên kia không còn sóng. */
  busyTone() {
    if (!this.live) return;
    for (let i = 0; i < 4; i += 1) this.tone(425, 0.35 + i * 0.9, 0.42, 0.085);
  }
}
