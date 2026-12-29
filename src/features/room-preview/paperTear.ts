/**
 * Túi hồ sơ xé được, vẽ bằng canvas 2D.
 *
 * Đường rách chạy theo tay kéo. Phần mép đã rời ra là một dải giấy gồm nhiều mắt nối
 * (tích phân Verlet): có độ cứng, tự cong, xoắn lật mặt trong và rơi theo trọng lực.
 * Đường rách là cố định cho mỗi mã túi, nên hai mép luôn khớp nhau.
 */

export interface TearArt {
  code: string;
  title: string;
  sheets: number;
  stamp: string;
}

interface TearEvents {
  /** 0 tới 1, và tốc độ xé (px/giây) để chỉnh tiếng. */
  onProgress: (progress: number, speed: number) => void;
  /** Mép vừa rời hẳn khỏi túi. */
  onTorn: () => void;
  /** Giấy bên trong đã trồi lên xong. */
  onDone: () => void;
}

interface Point {
  x: number;
  y: number;
  px: number;
  py: number;
}

interface Fleck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  size: number;
  life: number;
}

const SEGMENT = 11;
/** Mép đã hở sẵn một chút để người chơi thấy chỗ nắm. */
const INITIAL_TEAR = 38;
const GRIP_DISTANCE = 58;
const RISE_MS = 950;
const DISPLAY_FONT = 'Archivo, "Be Vietnam Pro", sans-serif';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function seededRandom(text: string): () => number {
  let state = [...text].reduce((sum, char) => Math.imul(sum ^ char.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Mép giấy rách: sóng dài của tay kéo, cộng răng nhỏ của sợi giấy. */
export function tornProfile(length: number, seed: string, amplitude: number): number[] {
  const random = seededRandom(seed);
  const layers = [
    { step: 70, size: 1 },
    { step: 19, size: 0.5 },
    { step: 5, size: 0.28 },
    { step: 1.5, size: 0.16 },
  ].map(({ step, size }) => ({
    step,
    size,
    knots: Array.from({ length: Math.ceil(length / step) + 2 }, () => random() * 2 - 1),
  }));
  return Array.from({ length: Math.ceil(length) + 1 }, (_, x) =>
    layers.reduce((sum, { step, size, knots }) => {
      const at = x / step;
      const index = Math.floor(at);
      const t = at - index;
      const smooth = t * t * (3 - 2 * t);
      return sum + (knots[index] * (1 - smooth) + knots[index + 1] * smooth) * size * amplitude;
    }, 0),
  );
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadImage(url: string): Promise<HTMLImageElement | null> {
  let cached = imageCache.get(url);
  if (!cached) {
    cached = new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = url;
    });
    imageCache.set(url, cached);
  }
  return cached;
}

export class PaperTear {
  private readonly context: CanvasRenderingContext2D;
  private readonly dpr = Math.min(2, window.devicePixelRatio || 1);
  private kraft: HTMLImageElement | null = null;
  private paper: HTMLImageElement | null = null;
  private frame = 0;
  private lastTime = 0;
  private destroyed = false;

  // Khung túi, tính bằng px của trang.
  private width = 0;
  private height = 0;
  private left = 0;
  private top = 0;
  private bagWidth = 0;
  private bagHeight = 0;
  private stripHeight = 0;

  private profile: number[] = [];
  private body!: HTMLCanvasElement;
  private rim!: HTMLCanvasElement;
  private lid!: HTMLCanvasElement;
  private strip!: HTMLCanvasElement;
  private shadow!: HTMLCanvasElement;
  private stripBack!: HTMLCanvasElement;
  private backPanel!: HTMLCanvasElement;
  private sheet!: HTMLCanvasElement;

  private tear = INITIAL_TEAR;
  private target = INITIAL_TEAR;
  private speed = 0;
  private strain = 0;
  private hand: { x: number; y: number } | null = null;
  private autoStart: number | null = null;
  private tornAt: number | null = null;
  private finished = false;
  private nodes: Point[] = [];
  private flecks: Fleck[] = [];
  private lastAcross = Math.PI / 2;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly art: TearArt,
    private readonly events: TearEvents,
  ) {
    this.context = canvas.getContext('2d')!;
    this.resize();
    this.frame = requestAnimationFrame(this.tick);
    void Promise.all([
      loadImage('/textures/kraft.webp'),
      loadImage('/textures/giay.webp'),
      document.fonts.load('700 24px Archivo', this.art.title),
    ])
      .catch(() => [null, null] as const)
      .then(([kraft, paper]) => {
        if (this.destroyed) return;
        this.kraft = kraft;
        this.paper = paper;
        this.paint();
      });
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    const progress = this.bagWidth ? this.tear / this.bagWidth : 0;
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.bagWidth = Math.round(Math.min(width - 32, 640, (height - 150) * 1.65));
    this.bagHeight = Math.round(Math.max(this.bagWidth * 0.6, 220));
    this.left = Math.round((width - this.bagWidth) / 2);
    this.top = Math.round(Math.max(110, (height - this.bagHeight) / 2 + 40));
    this.stripHeight = Math.round(clamp(this.bagWidth * 0.085, 36, 52));
    this.tear = Math.max(INITIAL_TEAR, progress * this.bagWidth);
    this.target = this.tear;
    this.profile = tornProfile(this.bagWidth, this.art.code, 5);
    this.nodes = [];
    this.paint();
  }

  /** Trả về false nếu bấm quá xa chỗ đang rách. */
  grab(x: number, y: number): boolean {
    if (this.tornAt !== null || this.autoStart !== null) return false;
    const alongX = x - this.left - this.tear;
    const alongY = y - this.top - this.stripHeight / 2;
    if (alongX < -this.tear - 60 || alongX > 90 || Math.abs(alongY) > 110) return false;
    this.hand = { x, y };
    return true;
  }

  drag(x: number, y: number) {
    if (!this.hand) return;
    this.hand = { x, y };
    this.target = clamp(Math.max(this.target, x - this.left), 0, this.bagWidth);
  }

  release() {
    this.hand = null;
    this.target = this.tear;
  }

  nudge(fraction: number) {
    if (this.tornAt === null) this.target = clamp(this.target + this.bagWidth * fraction, 0, this.bagWidth);
  }

  /** Tự xé, tay kéo giả đi từ chỗ đang rách tới hết mép. */
  auto() {
    if (this.tornAt !== null || this.autoStart !== null) return;
    this.autoStart = performance.now();
  }

  /** Dán lại túi khi máy chủ không mở được. */
  reset() {
    this.tear = INITIAL_TEAR;
    this.target = INITIAL_TEAR;
    this.tornAt = null;
    this.autoStart = null;
    this.finished = false;
    this.hand = null;
    this.nodes = [];
    this.events.onProgress(0, 0);
  }

  // ---------------------------------------------------------------- vẽ sẵn

  private layer(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * this.dpr);
    canvas.height = Math.ceil(height * this.dpr);
    const context = canvas.getContext('2d')!;
    context.scale(this.dpr, this.dpr);
    return [canvas, context];
  }

  private fillKraft(context: CanvasRenderingContext2D, width: number, height: number, shade = 0) {
    context.fillStyle = '#c4a070';
    context.fillRect(0, 0, width, height);
    if (this.kraft) context.drawImage(this.kraft, 0, 0, 1400, (1400 * height) / width, 0, 0, width, height);
    if (shade) {
      context.fillStyle = `rgb(48 28 8 / ${shade})`;
      context.fillRect(0, 0, width, height);
    }
  }

  private tracePath(context: CanvasRenderingContext2D, offset = 0) {
    context.beginPath();
    this.profile.forEach((value, x) => context.lineTo(x, this.stripHeight + value + offset));
  }

  private paint() {
    const { bagWidth: w, bagHeight: h, stripHeight } = this;
    const full = this.paintFront(w, h);

    // Thân túi: phần dưới đường rách.
    const [body, bodyContext] = this.layer(w, h);
    this.tracePath(bodyContext);
    bodyContext.lineTo(w, h);
    bodyContext.lineTo(0, h);
    bodyContext.clip();
    bodyContext.drawImage(full, 0, 0, w, h);
    this.body = body;

    // Ruột giấy lộ ra ở mép: một dải nhạt màu có sợi chìa lên.
    const random = seededRandom(`${this.art.code}-soi`);
    const [rim, rimContext] = this.layer(w, stripHeight + 24);
    rimContext.lineJoin = 'round';
    this.tracePath(rimContext, 1.5);
    rimContext.strokeStyle = '#ecdcbc';
    rimContext.lineWidth = 4.2;
    rimContext.stroke();
    this.tracePath(rimContext, 3.8);
    rimContext.strokeStyle = 'rgb(82 52 20 / 0.35)';
    rimContext.lineWidth = 0.9;
    rimContext.stroke();
    for (let x = 0; x < w; x += 1.6) {
      const y = stripHeight + this.profile[Math.floor(x)];
      rimContext.beginPath();
      rimContext.moveTo(x, y + 2);
      rimContext.lineTo(x + (random() - 0.4) * 5, y - random() ** 2 * 7);
      rimContext.strokeStyle = `rgb(${random() > 0.5 ? '246 234 208' : '216 190 146'} / ${0.35 + random() * 0.5})`;
      rimContext.lineWidth = 0.6;
      rimContext.stroke();
    }
    this.rim = rim;

    const paintStrip = (draw: (context: CanvasRenderingContext2D) => void, torn = true) => {
      const [strip, context] = this.layer(w, stripHeight + 14);
      context.save();
      this.tracePath(context);
      context.lineTo(w, 0);
      context.lineTo(0, 0);
      context.clip();
      draw(context);
      if (torn) {
        this.tracePath(context, -1);
        context.strokeStyle = '#ead9b6';
        context.lineWidth = 3.4;
        context.stroke();
      }
      context.restore();
      return strip;
    };
    this.lid = paintStrip((context) => context.drawImage(full, 0, 0, w, h), false);
    this.strip = paintStrip((context) => context.drawImage(full, 0, 0, w, h));
    this.stripBack = paintStrip((context) => {
      this.fillKraft(context, w, h);
      context.fillStyle = 'rgb(250 236 206 / 0.34)';
      context.fillRect(0, 0, w, h);
    });

    // Lớp giấy phía sau cũng rách, lệch lên trên lớp trước một chút.
    const behind = tornProfile(w, `${this.art.code}-sau`, 4);
    const [backPanel, backContext] = this.layer(w, h);
    backContext.beginPath();
    behind.forEach((value, x) => backContext.lineTo(x, stripHeight - 10 + value));
    backContext.lineTo(w, h);
    backContext.lineTo(0, h);
    backContext.save();
    backContext.clip();
    this.fillKraft(backContext, w, h, 0.42);
    backContext.restore();
    backContext.beginPath();
    behind.forEach((value, x) => backContext.lineTo(x, stripHeight - 9 + value));
    backContext.strokeStyle = '#d9c39a';
    backContext.lineWidth = 2.4;
    backContext.stroke();
    this.backPanel = backPanel;

    this.sheet = this.paintSheet(w * 0.86, h - stripHeight - 22);

    const [shadow, shadowContext] = this.layer(w + 160, h + 160);
    for (const [blurred, offset, alpha] of [[8, 3, 0.55], [46, 24, 0.5]]) {
      shadowContext.shadowColor = `rgb(0 0 0 / ${alpha})`;
      shadowContext.shadowBlur = blurred * this.dpr;
      shadowContext.shadowOffsetX = offset * 0.5 * this.dpr;
      shadowContext.shadowOffsetY = offset * this.dpr;
      shadowContext.fillStyle = '#3a2a16';
      shadowContext.fillRect(82, 80 + stripHeight + 6, w - 4, h - stripHeight - 8);
    }
    this.shadow = shadow;
  }

  private paintFront(w: number, h: number): HTMLCanvasElement {
    const [canvas, context] = this.layer(w, h);
    const random = seededRandom(`${this.art.code}-in`);
    const unit = w / 640;
    this.fillKraft(context, w, h);

    // Ánh đèn từ trên bên trái, mép dán hai bên và đáy.
    const light = context.createLinearGradient(0, 0, w, h);
    light.addColorStop(0, 'rgb(255 240 206 / 0.24)');
    light.addColorStop(0.5, 'rgb(255 240 206 / 0)');
    light.addColorStop(1, 'rgb(50 28 6 / 0.3)');
    context.fillStyle = light;
    context.fillRect(0, 0, w, h);
    for (const x of [16 * unit, w - 16 * unit]) {
      context.fillStyle = 'rgb(60 36 10 / 0.24)';
      context.fillRect(x, 0, 1, h);
      context.fillStyle = 'rgb(255 238 200 / 0.3)';
      context.fillRect(x + 1, 0, 1, h);
    }

    // Phần in sẵn trên bìa.
    const ink = 'rgb(34 24 14 / 0.86)';
    const pad = 38 * unit;
    context.fillStyle = ink;
    context.textBaseline = 'alphabetic';
    context.font = `600 ${Math.max(13, 15 * unit)}px ${DISPLAY_FONT}`;
    context.fillText('Hồ sơ vụ án', pad, this.stripHeight + 46 * unit);
    context.fillRect(pad, this.stripHeight + 58 * unit, w - pad * 2, Math.max(1, 1.6 * unit));
    context.font = `800 ${74 * unit}px ${DISPLAY_FONT}`;
    context.fillText(this.art.code, pad - 3 * unit, this.stripHeight + 134 * unit);

    let size = 30 * unit;
    let lines: string[] = [];
    for (; size >= 13; size -= 1) {
      context.font = `600 ${size}px ${DISPLAY_FONT}`;
      lines = wrapText(context, this.art.title, w - pad * 2 - 150 * unit);
      if (lines.length <= 2) break;
    }
    lines.slice(0, 3).forEach((line, index) => {
      context.fillText(line, pad, this.stripHeight + 180 * unit + index * size * 1.25);
    });
    context.font = `500 ${Math.max(13, 16 * unit)}px ${DISPLAY_FONT}`;
    context.fillText(`Số tài liệu: ${this.art.sheets}`, pad, h - 34 * unit);

    // Tem niêm phong dán vắt qua miệng túi, nên cũng bị xé đôi.
    context.save();
    context.translate(w * 0.72, -6);
    context.rotate(0.035);
    const tapeWidth = 104 * unit;
    const tapeHeight = this.stripHeight + 66 * unit;
    context.shadowColor = 'rgb(40 22 4 / 0.45)';
    context.shadowBlur = 5 * this.dpr;
    context.shadowOffsetY = 2 * this.dpr;
    context.fillStyle = '#f1eee4';
    context.fillRect(0, 0, tapeWidth, tapeHeight);
    context.shadowColor = 'transparent';
    context.fillStyle = '#b3211a';
    context.fillRect(0, 0, 9 * unit, tapeHeight);
    context.fillRect(tapeWidth - 9 * unit, 0, 9 * unit, tapeHeight);
    context.beginPath();
    context.rect(0, 0, tapeWidth, tapeHeight);
    context.clip();
    context.textAlign = 'center';
    context.font = `800 ${11.5 * unit}px ${DISPLAY_FONT}`;
    for (let y = 22 * unit; y < tapeHeight + 20; y += 21 * unit) {
      context.fillText('NIÊM PHONG', tapeWidth / 2, y);
    }
    context.fillStyle = 'rgb(255 255 255 / 0.22)';
    context.beginPath();
    context.moveTo(0, tapeHeight * 0.5);
    context.lineTo(tapeWidth, tapeHeight * 0.12);
    context.lineTo(tapeWidth, tapeHeight * 0.3);
    context.lineTo(0, tapeHeight * 0.72);
    context.fill();
    context.restore();

    // Dấu mộc đóng tay: mực không đều.
    const [stamp, stampContext] = this.layer(190 * unit, 76 * unit);
    stampContext.translate(95 * unit, 38 * unit);
    stampContext.strokeStyle = '#a81f18';
    stampContext.fillStyle = '#a81f18';
    stampContext.lineWidth = 3.4 * unit;
    stampContext.strokeRect(-86 * unit, -27 * unit, 172 * unit, 54 * unit);
    stampContext.textAlign = 'center';
    stampContext.textBaseline = 'middle';
    stampContext.font = `800 ${24 * unit}px ${DISPLAY_FONT}`;
    stampContext.fillText(this.art.stamp, 0, 2 * unit);
    stampContext.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i += 1) {
      stampContext.globalAlpha = random() * 0.8;
      stampContext.fillRect((random() - 0.5) * 190 * unit, (random() - 0.5) * 76 * unit, random() * 2.6, random() * 1.8);
    }
    context.save();
    context.globalCompositeOperation = 'multiply';
    context.globalAlpha = 0.84;
    context.translate(w - 128 * unit, h - 66 * unit);
    context.rotate(-0.13);
    context.drawImage(stamp, -95 * unit, -38 * unit, 190 * unit, 76 * unit);
    context.restore();
    return canvas;
  }

  private paintSheet(w: number, h: number): HTMLCanvasElement {
    const [canvas, context] = this.layer(w, h);
    const random = seededRandom(this.art.code);
    context.fillStyle = '#f3f1ea';
    context.fillRect(0, 0, w, h);
    if (this.paper) context.drawImage(this.paper, 0, 0, 900, (900 * h) / w, 0, 0, w, h);
    // Chữ đánh máy nhìn từ xa: từng từ là một vệt mực.
    for (let y = 26, row = 0; y < h; y += 15, row += 1) {
      const end = row === 0 ? w * 0.52 : w * (0.8 + random() * 0.12);
      for (let x = w * 0.08; x < end; ) {
        const word = 10 + random() * 34;
        context.fillStyle = `rgb(40 38 36 / ${row === 0 ? 0.75 : 0.42 + random() * 0.16})`;
        context.fillRect(x, y, Math.min(word, end - x), row === 0 ? 7 : 4);
        x += word + 5;
      }
    }
    context.strokeStyle = 'rgb(0 0 0 / 0.16)';
    context.strokeRect(0.5, 0.5, w - 1, h - 1);
    return canvas;
  }

  // ---------------------------------------------------------------- vật lý

  private readonly tick = (time: number) => {
    if (this.destroyed) return;
    this.frame = requestAnimationFrame(this.tick);
    const dt = clamp((time - this.lastTime) / 1000, 0.001, 0.034);
    this.lastTime = time;
    if (!this.width) return;
    this.advanceTear(time, dt);
    // Hai nhịp nhỏ mỗi khung hình cho dải giấy không bị giật khi kéo nhanh.
    this.moveRibbon(time, dt / 2);
    this.moveRibbon(time, dt / 2);
    this.moveFlecks(dt);
    this.draw(time);
  };

  private advanceTear(time: number, dt: number) {
    if (this.tornAt !== null) {
      if (!this.finished && time - this.tornAt > RISE_MS) {
        this.finished = true;
        this.events.onDone();
      }
      this.strain *= 0.86;
      return;
    }
    if (this.autoStart !== null) {
      const t = clamp((time - this.autoStart) / 1150, 0, 1);
      const eased = t * t * (3 - 2 * t);
      this.target = Math.max(this.target, eased * this.bagWidth);
      this.hand = {
        x: this.left + this.target + 24,
        y: this.top - 30 - Math.sin(t * Math.PI) * 46 + Math.sin(t * 19) * 5,
      };
    }

    const before = this.tear;
    const gap = this.target - this.tear;
    // Giấy bám rồi bật: phải căng một chút mới rách thêm, mỗi chỗ một khác.
    const grip = this.target > this.bagWidth - 14 ? 0 : 3 + 7 * Math.abs(Math.sin(this.tear * 0.137) * Math.sin(this.tear * 0.041));
    if (gap > grip) this.tear += Math.min((gap - grip * 0.4) * (1 - Math.exp(-dt * 26)), 3400 * dt);
    this.speed = (this.tear - before) / dt;
    this.strain += ((this.hand ? clamp(gap, 0, 26) : 0) - this.strain) * 0.3;

    const moved = this.tear - before;
    for (let i = 0; i < moved / 5; i += 1) this.spawnFleck(before + Math.random() * moved);
    if (moved > 0.05 || this.speed > 0) {
      this.events.onProgress(clamp((this.tear - INITIAL_TEAR) / (this.bagWidth - INITIAL_TEAR), 0, 1), this.speed);
    }

    if (this.tear >= this.bagWidth - 5) {
      this.tear = this.bagWidth;
      this.tornAt = time;
      this.autoStart = null;
      this.hand = null;
      this.speed = 0;
      for (const node of this.nodes) {
        node.px -= 2.6;
        node.py += 3.6;
      }
      this.events.onProgress(1, 0);
      this.events.onTorn();
    }
  }

  private moveRibbon(time: number, dt: number) {
    const { nodes } = this;
    const frontX = this.left + this.tear;
    const frontY = this.top + this.stripHeight / 2;
    const free = this.tornAt !== null;

    while (nodes.length * SEGMENT < this.tear) {
      const x = this.left + nodes.length * SEGMENT;
      nodes.push({ x, y: frontY, px: x, py: frontY });
    }

    const gravity = free ? 1500 : 520;
    const damping = free ? 0.996 : 0.972;
    for (const [index, node] of nodes.entries()) {
      const vx = (node.x - node.px) * damping;
      const vy = (node.y - node.py) * damping;
      node.px = node.x;
      node.py = node.y;
      node.x += vx + Math.sin(time * 0.0021 + index * 0.35) * 14 * dt * dt;
      node.y += vy + gravity * dt * dt;
    }

    const last = nodes.length - 1;
    const gripIndex = Math.max(0, last - Math.round(GRIP_DISTANCE / SEGMENT));
    for (let pass = 0; pass < 12; pass += 1) {
      // Độ cứng: mỗi mắt muốn đi tiếp hướng của mắt trước, cong dần về phía ngọn.
      let dirX = -0.86;
      let dirY = -0.5;
      let fromX = frontX;
      let fromY = frontY;
      if (free) {
        fromX = nodes[last].x;
        fromY = nodes[last].y;
        const next = nodes[Math.max(0, last - 1)];
        const length = Math.hypot(next.x - fromX, next.y - fromY) || 1;
        dirX = (next.x - fromX) / length;
        dirY = (next.y - fromY) / length;
      }
      for (let i = free ? last - 1 : last; i >= 0; i -= 1) {
        const node = nodes[i];
        const distance = last - i;
        const curl = 0.035 + Math.min(0.075, distance * 0.0022);
        const cos = Math.cos(curl);
        const sin = Math.sin(curl);
        const wantX = dirX * cos - dirY * sin;
        const wantY = dirX * sin + dirY * cos;
        const rest = i === last && !free ? Math.max(1, this.tear - i * SEGMENT) : SEGMENT;
        const stiffness = free ? 0.05 : 0.16 / (1 + distance * 0.035);
        node.x += (fromX + wantX * rest - node.x) * stiffness;
        node.y += (fromY + wantY * rest - node.y) * stiffness;

        // Chiều dài giấy không đổi.
        const dx = node.x - fromX;
        const dy = node.y - fromY;
        const length = Math.hypot(dx, dy) || 0.001;
        const correction = (length - rest) / length;
        if (i === last || (this.hand && i === gripIndex - 1)) {
          if (!(free && i === last)) {
            node.x -= dx * correction;
            node.y -= dy * correction;
          }
        } else {
          const parent = nodes[i + 1];
          node.x -= dx * correction * 0.62;
          node.y -= dy * correction * 0.62;
          if (parent) {
            parent.x += dx * correction * 0.38;
            parent.y += dy * correction * 0.38;
          }
        }
        const lengthNow = Math.hypot(node.x - fromX, node.y - fromY) || 1;
        dirX = (node.x - fromX) / lengthNow;
        dirY = (node.y - fromY) / lengthNow;
        fromX = node.x;
        fromY = node.y;
      }

      if (this.hand && nodes[gripIndex]) {
        const reachX = this.hand.x - frontX;
        const reachY = Math.min(this.hand.y, this.top + 4) - 16 - frontY;
        const reach = Math.hypot(reachX, reachY) || 1;
        const limit = Math.min(1, (this.tear - gripIndex * SEGMENT) / reach);
        const grip = nodes[gripIndex];
        grip.x += (frontX + reachX * limit - grip.x) * 0.4;
        grip.y += (frontY + reachY * limit - grip.y) * 0.4;
      }
    }
  }

  private spawnFleck(along: number) {
    if (this.flecks.length > 130) return;
    const x = clamp(along, 0, this.bagWidth);
    this.flecks.push({
      x: this.left + x,
      y: this.top + this.stripHeight + (this.profile[Math.floor(x)] ?? 0),
      vx: 40 + Math.random() * 130,
      vy: -50 - Math.random() * 190,
      angle: Math.random() * 6,
      spin: (Math.random() - 0.5) * 16,
      size: 0.7 + Math.random() ** 3 * 3,
      life: 1,
    });
  }

  private moveFlecks(dt: number) {
    for (const fleck of this.flecks) {
      fleck.vx *= 1 - 2.4 * dt;
      fleck.vy += (420 - fleck.vy * 2) * dt;
      fleck.x += fleck.vx * dt;
      fleck.y += fleck.vy * dt;
      fleck.angle += fleck.spin * dt;
      fleck.life -= dt * 0.75;
    }
    this.flecks = this.flecks.filter((fleck) => fleck.life > 0);
  }

  // ---------------------------------------------------------------- vẽ khung hình

  private draw(time: number) {
    const { context, bagWidth: w, bagHeight: h, stripHeight, dpr } = this;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, this.width, this.height);

    const opened = this.tornAt === null ? 0 : clamp((time - this.tornAt) / RISE_MS, 0, 1);
    const sink = easeOut(opened) * 34;

    context.save();
    context.translate(this.left + this.strain * 0.25, this.top + sink);
    context.rotate(this.strain * 0.0006);

    // Bóng túi trên mặt bàn.
    context.drawImage(this.shadow, -80, -80, w + 160, h + 160);

    context.drawImage(this.backPanel, 0, 0, w, h);
    const count = clamp(this.art.sheets, 1, 5);
    const sheetWidth = w * 0.86;
    for (let i = count - 1; i >= 0; i -= 1) {
      const own = clamp((opened * RISE_MS - i * 70) / 620, 0, 1);
      const lift = easeOut(own) * (this.top - 40 + sink) * (0.62 + i * 0.1);
      const side = (i - (count - 1) / 2) * easeOut(own);
      context.save();
      context.translate(w / 2 + side * w * 0.055, stripHeight + 4 + i * 1.5 - (this.tear / w) * 7 - lift);
      context.rotate(side * 0.045);
      context.fillStyle = 'rgb(0 0 0 / 0.2)';
      context.fillRect(-sheetWidth / 2 + 3, 3, sheetWidth, h * 0.6);
      context.drawImage(this.sheet, -sheetWidth / 2, 0, sheetWidth, h - stripHeight - 22);
      context.restore();
    }

    // Miệng túi tối dần vào trong.
    const mouth = context.createLinearGradient(0, stripHeight - 16, 0, stripHeight + 7);
    mouth.addColorStop(0, 'rgb(30 16 4 / 0)');
    mouth.addColorStop(1, 'rgb(30 16 4 / 0.5)');
    context.fillStyle = mouth;
    context.fillRect(3, stripHeight - 16, Math.max(0, Math.min(this.tear, w - 6)), 23);

    context.drawImage(this.body, 0, 0, w, h);
    const torn = Math.max(1, this.tear);
    context.drawImage(this.rim, 0, 0, torn * dpr, this.rim.height, 0, 0, torn, stripHeight + 24);

    // Phần mép chưa rách vẫn khít với thân túi.
    if (this.tear < w) {
      const rest = w - this.tear;
      context.drawImage(this.lid, this.tear * dpr, 0, rest * dpr, this.lid.height, this.tear, 0, rest, stripHeight + 14);
      const stretch = context.createLinearGradient(this.tear, 0, this.tear + 46, 0);
      stretch.addColorStop(0, `rgb(40 20 0 / ${0.22 + this.strain * 0.012})`);
      stretch.addColorStop(0.35, 'rgb(255 240 210 / 0.12)');
      stretch.addColorStop(1, 'rgb(255 240 210 / 0)');
      context.fillStyle = stretch;
      context.fillRect(this.tear, 0, Math.min(46, rest), stripHeight - 5);
    }
    context.restore();

    const ribbonAlpha = this.tornAt === null ? 1 : clamp(1.35 - (time - this.tornAt) / 800, 0, 1);
    if (ribbonAlpha > 0) this.drawRibbon(ribbonAlpha);

    for (const fleck of this.flecks) {
      context.save();
      context.translate(fleck.x, fleck.y);
      context.rotate(fleck.angle);
      context.globalAlpha = clamp(fleck.life * 1.6, 0, 1);
      context.fillStyle = '#ecdcba';
      context.fillRect(-fleck.size, -fleck.size * 0.3, fleck.size * 2, fleck.size * 0.6);
      context.restore();
    }
    context.globalAlpha = 1;
  }

  /**
   * Giấy chỉ cuộn được quanh trục ngang thân dải, không bẻ cong trong mặt phẳng.
   * Nên chiều rộng của dải chỉ được xoay rất chậm; chỗ nào đường đi quặt gắt hơn thì
   * lát giấy tự nghiêng đi rồi lật, đúng như nhìn một cuộn giấy từ phía trước.
   */
  private drawRibbon(alpha: number) {
    const { context, nodes, dpr } = this;
    const points: { x: number; y: number }[] = [...nodes];
    if (this.tornAt === null) points.push({ x: this.left + this.tear, y: this.top + this.stripHeight / 2 });
    const height = this.stripHeight + 14;
    const middle = this.stripHeight / 2;

    const slices = [];
    let across = Math.PI / 2;
    if (this.tornAt !== null && points.length > 1) {
      const a = points[points.length - 2];
      const b = points[points.length - 1];
      across = this.lastAcross = turnToward(this.lastAcross, Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, 0.05);
    } else {
      this.lastAcross = across;
    }
    for (let i = points.length - 2; i >= 0; i -= 1) {
      const a = points[i];
      const b = points[i + 1];
      const length = i === nodes.length - 1 ? this.tear - i * SEGMENT : SEGMENT;
      if (length < 0.2) continue;
      const alongX = (b.x - a.x) / length;
      const alongY = (b.y - a.y) / length;
      across = turnToward(across, Math.atan2(alongY, alongX) + Math.PI / 2, 0.06);
      const wideX = Math.cos(across);
      const wideY = Math.sin(across);
      slices.push({ i, a, length, alongX, alongY, wideX, wideY, face: alongX * wideY - alongY * wideX });
    }

    context.save();
    // Bóng của dải giấy rơi xuống mặt túi.
    for (const [offset, strength] of [[6, 0.12], [13, 0.07]]) {
      context.globalAlpha = alpha * strength;
      context.fillStyle = '#000';
      for (const { a, length, alongX, alongY, wideX, wideY } of slices) {
        context.setTransform(
          alongX * dpr, alongY * dpr, wideX * dpr, wideY * dpr,
          (a.x + offset * 0.7) * dpr, (a.y + offset) * dpr,
        );
        context.fillRect(0, -middle, length, this.stripHeight - 4);
      }
    }
    context.globalAlpha = alpha;
    // Vẽ từ chỗ rách ra ngọn: phần ngọn đã nhấc khỏi mặt túi nên nằm trên.
    for (const { i, a, length, alongX, alongY, wideX, wideY, face } of slices) {
      context.setTransform(alongX * dpr, alongY * dpr, wideX * dpr, wideY * dpr, a.x * dpr, a.y * dpr);
      const source = face > 0 ? this.strip : this.stripBack;
      const from = i * SEGMENT * dpr;
      const span = Math.min((length + 0.9) * dpr, source.width - from);
      if (span <= 0) continue;
      context.drawImage(source, from, 0, span, source.height, 0, -middle, span / dpr, height);
      // Chỗ giấy quay cạnh về phía người nhìn thì tối; mặt trong nằm khuất đèn.
      const shade = (1 - Math.min(1, Math.abs(face))) * 0.5 + (face > 0 ? 0 : 0.1);
      const glint = clamp(-alongY, 0, 1) * 0.16;
      context.fillStyle = shade > glint ? `rgb(38 20 4 / ${shade - glint})` : `rgb(255 244 218 / ${glint - shade})`;
      context.fillRect(0, -middle, length + 0.3, this.stripHeight - 6);
    }
    context.restore();
  }
}

/** Xoay góc về phía đích, mỗi lần không quá `step`. */
function turnToward(angle: number, target: number, step: number): number {
  const gap = Math.atan2(Math.sin(target - angle), Math.cos(target - angle));
  return angle + clamp(gap, -step, step);
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return line ? [...lines, line] : lines;
}
