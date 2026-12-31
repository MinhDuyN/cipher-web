/** Mặt ao phủ bèo. Gạt cho tới khi thấy ô cửa sổ sáng đèn in trên mặt nước. */
const TILE = 190;
/** Vùng ảnh bìa in xuống mặt nước, và chỗ ô cửa sổ sáng, đo trên ảnh rộng 1672. */
const COVER_WIDTH = 1672;
const SKY_HEIGHT = 540;
const WINDOW_AT = { x: 1095, y: 350, r: 105 };

interface Leaf { x: number; y: number; vx: number; vy: number; angle: number; tile: number; size: number }

export interface Pond { stop: () => void }

export function startPond({ water, weed, cover, atlas, onStir, onFound }: {
  water: HTMLCanvasElement;
  weed: HTMLCanvasElement;
  cover: HTMLImageElement;
  atlas: HTMLImageElement;
  /** Nước đang bị khua mạnh cỡ nào, 0 tới 1. */
  onStir: (level: number) => void;
  onFound: () => void;
}): Pond | null {
  const w = water.getContext('2d');
  const d = weed.getContext('2d');
  if (!w || !d) return null;
  let width = 0;
  let height = 0;
  let scale = 1;
  let leaves: Leaf[] = [];
  let mirror = document.createElement('canvas');
  let target = { x: 0, y: 0, r: 0 };
  let found = false;
  let moving = true;
  let stir = 0;
  let pointer: readonly [number, number] | null = null;
  let clearFor = 0;
  let lastWater = 0;
  let last = performance.now();
  let frame = 0;

  const build = () => {
    width = weed.clientWidth;
    height = weed.clientHeight;
    scale = Math.max(width / 1440, height / 810, 0.6);
    water.width = weed.width = width;
    water.height = weed.height = height;
    clearFor = 0;
    const sw = Math.min(COVER_WIDTH, (SKY_HEIGHT * width) / height);
    const middle = width / height < 1.2 ? WINDOW_AT.x : 890;
    const sx = Math.min(COVER_WIDTH - sw, Math.max(0, middle - sw / 2));
    const k = cover.naturalWidth / COVER_WIDTH;
    mirror = document.createElement('canvas');
    mirror.width = width;
    mirror.height = height;
    const m = mirror.getContext('2d');
    if (m) {
      m.translate(0, height);
      m.scale(1, -1);
      m.filter = 'blur(1.5px) brightness(.9)';
      m.drawImage(cover, sx * k, 0, sw * k, SKY_HEIGHT * k, 0, 0, width, height);
    }
    target = { x: ((WINDOW_AT.x - sx) / sw) * width, y: (1 - WINDOW_AT.y / SKY_HEIGHT) * height, r: WINDOW_AT.r * scale };
    leaves = [];
    const gap = 36 * scale;
    for (let y = -gap * 2; y < height + gap * 2; y += gap)
      for (let x = -gap * 2; x < width + gap * 2; x += gap)
        leaves.push({
          x: x + (Math.random() - 0.5) * gap * 0.9,
          y: y + (Math.random() - 0.5) * gap * 0.9,
          vx: 0,
          vy: 0,
          angle: Math.random() * 6.283,
          tile: Math.floor(Math.random() * 24),
          size: (0.5 + Math.random() * 0.16) * scale,
        });
    // Vài khoảng nước hở, để nhìn ra ngay đây là mặt ao chứ không phải bãi cỏ.
    for (const [a, b, r] of [[0.46, 0.6, 118], [0.55, 0.68, 74], [0.2, 0.3, 58], [0.82, 0.8, 66]] as const)
      leaves = leaves.filter((leaf) => {
        const x = (leaf.x - a * width) / 1.5;
        const y = leaf.y - b * height;
        return Math.hypot(x, y) > r * scale * (0.85 + 0.3 * Math.sin(Math.atan2(y, x) * 3 + a * 9));
      });
    leaves.sort(() => Math.random() - 0.5);
    moving = true;
  };

  const drawWeed = () => {
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.clearRect(0, 0, width, height);
    const edge = 90 * scale;
    for (const leaf of leaves) {
      if (leaf.x < -edge || leaf.y < -edge || leaf.x > width + edge || leaf.y > height + edge) continue;
      const c = Math.cos(leaf.angle) * leaf.size;
      const s = Math.sin(leaf.angle) * leaf.size;
      d.setTransform(c, s, -s, c, leaf.x, leaf.y);
      d.drawImage(atlas, (leaf.tile % 8) * TILE, Math.floor(leaf.tile / 8) * TILE, TILE, TILE, -TILE / 2, -TILE / 2, TILE, TILE);
    }
  };

  const drawWater = (t: number) => {
    const wave = (1.2 + Math.min(7, stir * 0.5)) * scale;
    for (let y = 0; y < height; y += 4) {
      const shift = Math.sin(y * 0.045 + t * 0.0016) * wave + Math.sin(y * 0.11 - t * 0.0023) * wave * 0.5;
      w.drawImage(mirror, 0, y, width, 4, shift - 8, y, width + 16, 4);
    }
  };

  const push = (x: number, y: number, dx: number, dy: number) => {
    const reach = 112 * scale;
    const length = Math.hypot(dx, dy) || 1;
    const force = Math.min(1, length / 14);
    for (const leaf of leaves) {
      const ax = leaf.x - x;
      const ay = leaf.y - y;
      const far = Math.hypot(ax, ay) || 1;
      if (far >= reach) continue;
      const k = (1 - far / reach) * force * 9 * scale;
      leaf.vx += (ax / far) * k + (dx / length) * k * 0.35;
      leaf.vy += (ay / far) * k + (dy / length) * k * 0.35;
      leaf.angle += (Math.random() - 0.5) * 0.06 * force;
    }
    stir = Math.min(16, stir + force * 1.4);
    moving = true;
  };

  const at = (event: PointerEvent): readonly [number, number] => {
    const box = weed.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const onMove = (event: PointerEvent) => {
    const [x, y] = at(event);
    if (pointer && !found) {
      const dx = x - pointer[0];
      const dy = y - pointer[1];
      const steps = Math.min(12, Math.ceil(Math.hypot(dx, dy) / (26 * scale)));
      for (let i = 1; i <= steps; i += 1) push(pointer[0] + (dx * i) / steps, pointer[1] + (dy * i) / steps, dx / steps, dy / steps);
    }
    pointer = [x, y];
  };
  const onDown = (event: PointerEvent) => {
    pointer = at(event);
  };
  const onLeave = () => {
    pointer = null;
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') pointer = null;
  };

  const loop = (t: number) => {
    frame = requestAnimationFrame(loop);
    const step = Math.min(2.5, (t - last) / 16.7 || 1);
    last = t;
    if (moving) {
      moving = false;
      const drag = 0.88 ** step;
      for (const leaf of leaves) {
        if (Math.abs(leaf.vx) + Math.abs(leaf.vy) < 0.03) {
          leaf.vx = leaf.vy = 0;
          continue;
        }
        leaf.x += leaf.vx * step;
        leaf.y += leaf.vy * step;
        leaf.vx *= drag;
        leaf.vy *= drag;
        moving = true;
      }
      drawWeed();
    }
    if (!found) {
      let covering = 0;
      const reach = target.r + 22 * scale;
      for (const leaf of leaves) if (Math.hypot(leaf.x - target.x, leaf.y - target.y) < reach) covering += 1;
      clearFor = covering <= 2 ? clearFor + step * 16.7 : 0;
      if (clearFor > 250) {
        found = true;
        for (const leaf of leaves) {
          const ax = leaf.x - target.x;
          const ay = leaf.y - target.y;
          const far = Math.hypot(ax, ay) || 1;
          const k = Math.max(0, 1 - far / (620 * scale)) * 22 * scale;
          leaf.vx += (ax / far) * k;
          leaf.vy += (ay / far) * k;
        }
        moving = true;
        stir = 9;
        onFound();
      }
    }
    stir *= 0.97 ** step;
    onStir(Math.min(1, stir / 11));
    if (t - lastWater > 30) {
      lastWater = t;
      drawWater(t);
    }
  };

  const onResize = () => {
    if (!found) build();
  };
  build();
  weed.addEventListener('pointermove', onMove);
  weed.addEventListener('pointerdown', onDown);
  weed.addEventListener('pointerleave', onLeave);
  weed.addEventListener('pointerup', onUp);
  window.addEventListener('resize', onResize);
  frame = requestAnimationFrame(loop);
  return {
    stop: () => {
      cancelAnimationFrame(frame);
      weed.removeEventListener('pointermove', onMove);
      weed.removeEventListener('pointerdown', onDown);
      weed.removeEventListener('pointerleave', onLeave);
      weed.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
    },
  };
}
