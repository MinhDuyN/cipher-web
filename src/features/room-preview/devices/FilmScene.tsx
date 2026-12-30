import { useEffect, useRef, useState } from 'react';
import type { FilmSet } from '@/services/gameApi';

const MAX_W = 1600;
const MAX_AREAS = 4;
type Shot = readonly [number, number, number, number, number, number];
export const WIDE_SHOT: Shot = [0.5, 0.5, 1.04, 0.5, 0.48, 1.18];

const VERTEX = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
const FRAGMENT = `
precision highp float;
uniform sampler2D photo;
uniform vec2 screen;
uniform vec2 view;
uniform vec3 cam;
uniform vec2 hand;
uniform float t;
uniform vec4 near[${MAX_AREAS}];
uniform vec4 swayAt[${MAX_AREAS}];
uniform vec2 swayBy[${MAX_AREAS}];
uniform vec4 water;
uniform vec3 lamp;
uniform float rain;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float area(vec2 p, vec4 e) { return e.z > 0.0 ? 1.0 - smoothstep(0.55, 1.35, length((p - e.xy) / e.zw)) : 0.0; }
float depth(vec2 p) {
  float d = smoothstep(0.45, 1.0, p.y) * 0.45;
  for (int i = 0; i < ${MAX_AREAS}; i++) d = max(d, area(p, near[i]));
  return d;
}
float streaks(vec2 uv, float cells, float speed, float seed) {
  uv.x += uv.y * 0.07;
  float column = floor(uv.x * cells);
  float r = hash(vec2(column, seed));
  float y = uv.y * 1.6 - t * speed * (0.8 + r * 0.5) + r * 17.0;
  float drop = fract(y);
  float on = step(0.45, hash(vec2(column, floor(y) + seed)));
  float side = abs(fract(uv.x * cells) - 0.5);
  return on * smoothstep(0.62, 0.98, drop) * step(drop, 0.985) * smoothstep(0.22, 0.0, side);
}
float rings(vec2 p, float cells, float seed) {
  vec2 q = p * vec2(cells, cells * 2.6);
  vec2 cell = floor(q);
  float r = hash(cell + seed);
  float life = fract(t * (0.7 + r * 0.5) + r * 9.0);
  float round = floor(t * (0.7 + r * 0.5) + r * 9.0);
  vec2 center = vec2(0.3) + 0.4 * vec2(hash(cell + round), hash(cell + round + 4.7));
  float d = length(fract(q) - center);
  return smoothstep(0.05, 0.0, abs(d - life * 0.32)) * (1.0 - life);
}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y) / screen;
  vec2 p = cam.xy + (uv - 0.5) * view / cam.z;
  vec2 base = p;
  // Chỗ gần dịch nhiều hơn chỗ xa, nên ảnh phẳng nhìn như có chiều sâu.
  p = base + hand * depth(p);
  p = base + hand * depth(p);
  float close = 0.0;
  for (int i = 0; i < ${MAX_AREAS}; i++) {
    float fi = float(i);
    close = max(close, area(p, near[i]));
    p += swayBy[i] * area(p, swayAt[i]) * sin(t * (1.15 + fi * 0.23) + fi * 1.9);
  }
  float wet = smoothstep(water.x - 0.02, water.x + 0.03, p.x) * (1.0 - smoothstep(water.z - 0.03, water.z + 0.02, p.x))
    * smoothstep(water.y, water.y + 0.06, p.y) * (1.0 - smoothstep(water.w - 0.05, water.w + 0.01, p.y)) * (1.0 - close);
  float wave = sin(p.y * 210.0 - t * 2.3) * 0.6 + sin(p.y * 83.0 + t * 1.4 + p.x * 14.0);
  p.x += wave * 0.0021 * wet;
  p.y += sin(p.x * 60.0 + t * 1.8) * 0.0010 * wet;
  vec3 col = texture2D(photo, clamp(p, 0.001, 0.999)).rgb;
  col *= 1.0 + wave * 0.05 * wet;

  if (lamp.z > 0.0) {
    float dip = 1.0 - 0.34 * step(0.93, hash(vec2(floor(t * 11.0), 3.0))) * step(0.55, hash(vec2(floor(t * 0.9), 8.0)));
    float light = lamp.z * dip * (0.97 + 0.03 * sin(t * 23.0));
    float d = length((base - lamp.xy) * vec2(1.7, 1.0));
    col *= mix(1.0, light, 0.35 + 0.65 * exp(-d * 1.8));
    col += vec3(1.0, 0.72, 0.38) * exp(-d * 9.0) * 0.16 * light;
  }
  if (rain > 0.0) {
    float aspect = screen.x / screen.y;
    vec2 r = uv * vec2(aspect, 1.0);
    float far = streaks(r, 90.0, 2.6, 1.0) * 0.10 + streaks(r + 3.1, 55.0, 3.4, 5.0) * 0.13;
    float front = streaks(r + 7.7, 22.0, 4.6, 9.0) * 0.12;
    col += vec3(0.72, 0.8, 0.9) * (far + front) * rain;
    col += vec3(0.6, 0.62, 0.66) * (rings(p, 26.0, 2.0) + rings(p, 15.0, 7.0)) * 0.16 * wet * rain;
    // Một ánh chớp xa, mềm và thưa.
    float beat = mod(t, 9.0) - 3.1;
    float flash = beat > 0.0 ? exp(-beat * 3.2) * smoothstep(0.0, 0.08, beat) : 0.0;
    col *= 1.0 + flash * 0.85 * (1.0 - uv.y * 0.6);
    col += vec3(0.05, 0.06, 0.09) * flash;
  }
  col += (hash(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.055;
  col *= 1.0 - 0.5 * smoothstep(0.45, 0.95, length((uv - 0.5) * vec2(1.05, 1.0)));
  gl_FragColor = vec4(col, 1.0);
}`;

function buildProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error('Không dựng được cảnh phim.', gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader)).join('\n'));
  return null;
}

const flat = (areas: readonly (readonly number[])[], from: number, size: number) => {
  const values = new Float32Array(MAX_AREAS * size);
  areas.slice(0, MAX_AREAS).forEach((entry, order) => values.set(entry.slice(from, from + size), order * size));
  return values;
};
const ease = (x: number) => x * x * (3 - 2 * x);

/** Ảnh nền quay như cảnh phim: máy quay đi, gần xa lệch nhau, nước gợn, đèn chập chờn, mưa rơi. Máy yếu quá thì hiện ảnh thường. */
export function FilmScene({ url, set = {}, shot = WIDE_SHOT, seconds, running }: {
  url: string | null;
  set?: FilmSet;
  shot?: Shot;
  /** Máy quay đi hết đường trong chừng này. */
  seconds: number;
  running: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [plain, setPlain] = useState(false);
  const liveRef = useRef({ shot, seconds, running, moved: 0 });
  const live = liveRef.current;
  if (live.shot !== shot) live.moved = 0;
  Object.assign(live, { shot, seconds, running });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url || plain) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    const program = gl && buildProgram(gl);
    if (!gl || !program) return setPlain(true);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let stopped = false;
    const image = new Image();
    image.onerror = () => setPlain(true);
    image.onload = () => {
      if (stopped) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      } catch {
        return setPlain(true);
      }
      const at = (name: string) => gl.getUniformLocation(program, name);
      const [screenAt, viewAt, camAt, handAt, timeAt] = ['screen', 'view', 'cam', 'hand', 't'].map(at);
      gl.uniform4fv(at('near'), flat(set.near ?? [], 0, 4));
      gl.uniform4fv(at('swayAt'), flat(set.sway ?? [], 0, 4));
      gl.uniform2fv(at('swayBy'), flat(set.sway ?? [], 4, 2));
      gl.uniform4fv(at('water'), set.water ?? [2, 2, 2, 2]);
      gl.uniform3f(at('lamp'), set.lamp?.[0] ?? 0, set.lamp?.[1] ?? 0, set.lamp ? 1 : 0);
      gl.uniform1f(at('rain'), set.rain ?? 0);

      let last = performance.now();
      let time = 0;
      let drawn = '';
      let slow = 0;
      let detail = 1;
      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        const step = Math.min(0.1, (now - last) / 1000);
        last = now;
        // Vẽ không kịp nhiều khung liền thì giảm điểm ảnh, hình mềm đi một chút nhưng hết giật.
        slow = step > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 14 && detail > 0.5) {
          detail *= 0.75;
          slow = 0;
        }
        const { shot: [x0, y0, z0, x1, y1, z1], seconds: length, running: on } = liveRef.current;
        if (on && !still) {
          time += step;
          liveRef.current.moved += step;
        }
        const width = Math.min(MAX_W, Math.round(canvas.clientWidth * window.devicePixelRatio)) * detail | 0;
        const height = Math.round((width * canvas.clientHeight) / Math.max(1, canvas.clientWidth));
        const state = `${width}x${height}:${time}:${x0}:${y0}:${z0}`;
        if (width < 1 || height < 1 || state === drawn) return;
        drawn = state;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }
        const k = still ? 0.5 : ease(Math.min(1, liveRef.current.moved / length));
        const zoom = z0 + (z1 - z0) * k;
        const ratio = width / height / (image.naturalWidth / image.naturalHeight);
        const view = ratio > 1 ? [1, 1 / ratio] as const : [ratio, 1] as const;
        const inside = (value: number, size: number) => {
          const half = size / zoom / 2 + 0.012;
          return half >= 0.5 ? 0.5 : Math.min(1 - half, Math.max(half, value));
        };
        const shakeX = (Math.sin(time * 0.9) + Math.sin(time * 2.1 + 1) * 0.4) * 0.0014;
        const shakeY = (Math.sin(time * 1.1 + 2) + Math.sin(time * 2.6) * 0.35) * 0.0018;
        const x = inside(x0 + (x1 - x0) * k + shakeX, view[0]);
        const y = inside(y0 + (y1 - y0) * k + shakeY, view[1]);
        gl.uniform2f(screenAt!, width, height);
        gl.uniform2f(viewAt!, view[0], view[1]);
        gl.uniform3f(camAt!, x, y, zoom);
        gl.uniform2f(handAt!, (x - 0.5) * 0.05 + Math.sin(time * 0.45) * 0.006, (y - 0.5) * 0.03 + Math.cos(time * 0.38) * 0.003);
        gl.uniform1f(timeAt!, time);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      frame = requestAnimationFrame(draw);
    };
    image.src = url;
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
    // Ảnh nền và chỗ cử động không đổi trong một đoạn phim; đường máy quay đọc qua ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, plain]);

  if (!url) return null;
  return plain
    ? <img src={url} alt="" className="intro-push absolute inset-0 h-full w-full object-cover" />
    : <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
