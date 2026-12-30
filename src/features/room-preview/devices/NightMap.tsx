import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Car, House, MessageCircle, Pause, Phone, Play, Ship, SkipForward } from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { NightEvent } from '@/services/gameApi';
import { startRainSound } from '@/services/roomAudio';
import { BOARD, boatAt, cameraAt, clockAt, eventAt, floodAt, iso, MAP_MS, STOPS, timeText, truckAt, type Mover } from './nightMapPath';
import { useFrames } from './useFrames';

type Spot = readonly [number, number, number?];
const path = (...spots: Spot[]) => spots.map(([x, y, z]) => iso(x, y, z).map((value) => value.toFixed(1)).join(',')).join(' ');
const Face = ({ at, fill, filter }: { at: Spot[]; fill: string; filter?: string }) => <polygon points={path(...at)} fill={fill} filter={filter} />;

interface House3D { x: number; y: number; w: number; d: number; h: number; flat?: boolean; wall: number; roof: number; lit?: boolean; high?: boolean }
const WALLS = [['#566673', '#3b4853'], ['#6a6a5e', '#494a42'], ['#4d6a6e', '#354a4e'], ['#70605a', '#4e433f']] as const;
const ROOFS = [['#6d4338', '#4f3029'], ['#4c5a66', '#37424c'], ['#5e5148', '#443a34'], ['#3f5a5c', '#2d4244']] as const;

const noise = (seed: number) => { const value = Math.sin(seed * 91.7) * 43758.5453; return value - Math.floor(value); };
/** Dãy nhà ống san sát, mỗi nhà lệch nhau một chút. */
function row(y: number, d: number, from: number, to: number, seed: number, high = false): House3D[] {
  const houses: House3D[] = [];
  for (let x = from, n = seed; x < to - 0.7; n += 1) {
    const w = 0.86 + noise(n) * 0.5;
    houses.push({ x, y: y + noise(n + 0.3) * 0.25, w, d: d - noise(n + 0.6) * 0.4, h: 30 + noise(n + 0.8) * (high ? 40 : 22), flat: noise(n + 0.2) > 0.62, wall: Math.floor(noise(n + 0.4) * 4), roof: Math.floor(noise(n + 0.5) * 4), lit: high && noise(n + 0.9) > 0.45, high });
    x += w + 0.08 + (noise(n + 0.7) > 0.8 ? 0.5 : 0);
  }
  return houses;
}
const HOUSES: House3D[] = [
  ...row(0.2, 1.7, -5, 7.6, 11), ...row(3.3, 1.8, -5.4, 2.6, 31), ...row(3.3, 1.8, 5.1, 8.2, 47),
  ...row(8.7, 1.7, -5, 8.3, 63), ...row(13.4, 1.8, -5, 8.2, 85),
  ...row(3.2, 1.8, 12.9, 15.6, 101, true), ...row(3.2, 1.8, 18.2, 22, 117, true), ...row(7.6, 1.8, 13, 22, 131, true),
].sort((a, b) => a.x + a.y - b.x - b.y);

/** Nước ngập chân tường: phần tường dưới ngả màu nước. */
const Wet = ({ x, y, w, d, depth }: { x: number; y: number; w: number; d: number; depth: number }) => (
  <g opacity="0.86">
    <Face at={[[x, y + d], [x + w, y + d], [x + w, y + d, depth], [x, y + d, depth]]} fill="#45686e" />
    <Face at={[[x + w, y], [x + w, y + d], [x + w, y + d, depth], [x + w, y, depth]]} fill="#365459" />
    <polyline points={path([x, y + d, depth], [x + w, y + d, depth], [x + w, y, depth])} fill="none" stroke="#c3dadd" strokeOpacity="0.55" strokeWidth="1.3" />
  </g>
);

function Building({ x, y, w, d, h, flat, wall, roof, lit, high, depth }: House3D & { depth: number }) {
  const [x1, y1, ym] = [x + w, y + d, y + d / 2];
  const base = high ? 16 : 0;
  const top = base + h;
  const [front, side] = WALLS[wall]!;
  const [sun, shade] = ROOFS[roof]!;
  const light = lit ? '#f2c777' : '#18222b';
  return (
    <g>
      <Face at={[[x, y1, base], [x1, y1, base], [x1, y1, top], [x, y1, top]]} fill={front} />
      <Face at={[[x1, y, base], [x1, y1, base], [x1, y1, top], [x1, y, top]]} fill={side} />
      <Face at={[[x + w * 0.16, y1, base], [x + w * 0.46, y1, base], [x + w * 0.46, y1, base + 19], [x + w * 0.16, y1, base + 19]]} fill="#1b242c" />
      <Face at={[[x + w * 0.6, y1, base + 11], [x + w * 0.86, y1, base + 11], [x + w * 0.86, y1, base + 21], [x + w * 0.6, y1, base + 21]]} fill={light} />
      {!high && <Wet x={x} y={y} w={w} d={d} depth={depth} />}
      {h > 46 && <Face at={[[x + w * 0.22, y1, base + 32], [x + w * 0.78, y1, base + 32], [x + w * 0.78, y1, base + 42], [x + w * 0.22, y1, base + 42]]} fill={light} />}
      {flat ? (
        <>
          <Face at={[[x, y, top], [x1, y, top], [x1, y1, top], [x, y1, top]]} fill="#4a545c" />
          <Face at={[[x + 0.1, y + 0.1, top], [x1 - 0.1, y + 0.1, top], [x1 - 0.1, y1 - 0.1, top], [x + 0.1, y1 - 0.1, top]]} fill="#363f46" />
        </>
      ) : (
        <>
          <Face at={[[x1, y, top], [x1, y1, top], [x1, ym, top + 17]]} fill={side} />
          <Face at={[[x - 0.05, y - 0.05, top], [x1 + 0.05, y - 0.05, top], [x1 + 0.05, ym, top + 18], [x - 0.05, ym, top + 18]]} fill={shade} />
          <Face at={[[x - 0.05, y1 + 0.08, top - 2], [x1 + 0.05, y1 + 0.08, top - 2], [x1 + 0.05, ym, top + 18], [x - 0.05, ym, top + 18]]} fill={sun} />
        </>
      )}
    </g>
  );
}

const Tree = ({ x, y, s = 1, base = 0 }: { x: number; y: number; s?: number; base?: number }) => {
  const [cx, cy] = iso(x, y, base);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ellipse rx="19" ry="8" fill="#0c1512" opacity="0.6" />
      <path d="M-1.5 0Q0-22 5-42" stroke="#4a4034" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M5-42Q-10-56-25-42Q-12-47 5-42Q-6-66-20-61Q-6-59 5-42Q6-68 20-68Q13-58 5-42Q22-58 33-46Q18-48 5-42Q20-42 25-27Q14-37 5-42Q-6-36-10-24Q-6-38 5-42" fill="#2f5043" />
    </g>
  );
};
const TREES = [[-2.6, 2.6], [1.2, 2.7], [7.9, 2.9], [-4.4, 7.7], [0.6, 11], [7.4, 11.1], [-2.2, 15.6], [5.2, 15.7], [8.2, 0]] as const;

const Name = ({ x, y, z, children }: { x: number; y: number; z: number; children: string }) => {
  const [cx, cy] = iso(x, y, z);
  return <text x={cx} y={cy} textAnchor="middle" fontSize="21" fontWeight="600" fill="#f4f1e6" stroke="#0a1014" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{children}</text>;
};

function Sheet({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <svg viewBox={`${BOARD.x} ${BOARD.y} ${BOARD.w} ${BOARD.h}`} className={`night-sheet ${className}`} aria-hidden="true">{children}</svg>;
}

/** Mặt đất, kinh, đường và cầu. Vẽ một lần rồi đứng yên. */
const Ground = memo(function Ground() {
  return (
    <Sheet>
      <defs>
        <linearGradient id="nm-river" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1d4050" /><stop offset="1" stopColor="#0f2631" /></linearGradient>
      </defs>
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} fill="#16211f" />
      <Face at={[[-9, -6], [9, -6], [9, 24], [-9, 24]]} fill="#1f2d29" />
      <Face at={[[9, -8], [12.2, -8], [12.2, 28], [9, 28]]} fill="url(#nm-river)" />
      {Array.from({ length: 26 }, (_, n) => { const y = -6 + n * 1.1; const x = 9.4 + noise(n) * 2; return <polyline key={n} points={path([x, y], [x, y + 0.7 + noise(n + 0.5)])} stroke="#6f99a8" strokeOpacity="0.35" strokeWidth="1.6" fill="none" />; })}
      {/* Bờ cao bên kia cầu. */}
      <Face at={[[12.2, -8, 0], [12.2, 28, 0], [12.2, 28, 16], [12.2, -8, 16]]} fill="#4b5250" />
      <Face at={[[12.2, -8, 16], [28, -8, 16], [28, 28, 16], [12.2, 28, 16]]} fill="#2c3b33" />
      <Face at={[[12.2, 5.6, 16], [28, 5.6, 16], [28, 6.5, 16], [12.2, 6.5, 16]]} fill="#454c50" />
      {/* Đê, chỗ vỡ nằm phía trên. */}
      <Face at={[[8.7, 2.1, 0], [8.7, 28, 0], [8.7, 28, 9], [8.7, 2.1, 9]]} fill="#3a3f36" />
      <Face at={[[8.7, 2.1, 9], [9, 2.1, 9], [9, 28, 9], [8.7, 28, 9]]} fill="#6a6b58" />
      <Face at={[[8.7, -8, 9], [9, -8, 9], [9, 0.6, 9], [8.7, 0.6, 9]]} fill="#6a6b58" />
      <Face at={[[8.7, 0.6, 0], [9, 0.6, 0], [9, 0.6, 9], [8.7, 0.6, 9]]} fill="#4a4c3f" />
      {/* Đường trước trung tâm, kinh nội đồng, đường song song. */}
      <Face at={[[-9, 5.55], [9, 5.55], [9, 6.5], [-9, 6.5]]} fill="#4a5256" />
      <Face at={[[-9, 6.9], [8.7, 6.9], [8.7, 7.7], [-9, 7.7]]} fill="#17333f" />
      <Face at={[[-9, 11.5], [8.7, 11.5], [8.7, 12.5], [-9, 12.5]]} fill="#454d51" />
      {Array.from({ length: 11 }, (_, n) => <polyline key={n} points={path([-8 + n * 1.6, 6.02], [-7.4 + n * 1.6, 6.02])} stroke="#b9b48f" strokeOpacity="0.55" strokeWidth="2" />)}
      {/* Cầu. */}
      <Face at={[[8.7, 6.5, 2], [12.4, 6.5, 16], [12.4, 6.5, 8], [8.7, 6.5, -4]]} fill="#343c40" />
      <Face at={[[8.6, 5.5, 2], [12.4, 5.5, 16], [12.4, 6.5, 16], [8.6, 6.5, 2]]} fill="#62696c" />
      <polyline points={path([8.6, 5.5, 11], [12.4, 5.5, 25])} stroke="#aeb6b8" strokeWidth="2.4" />
    </Sheet>
  );
});

const ripples = (seed: number, count: number, fromX: number, toX: number) => Array.from({ length: count }, (_, n) => {
  const [x, y] = [fromX + noise(n + seed) * (toX - fromX), -4 + noise(n + seed + 0.37) * 20];
  return <polyline key={n} points={path([x, y], [x + 0.5 + noise(n) * 0.7, y])} stroke="#a8c6cb" strokeOpacity="0.3" strokeWidth="1.5" />;
});
const NearWater = memo(function NearWater() {
  return (
    <Sheet>
      <defs><filter id="nm-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="15" /></filter></defs>
      <Face at={[[9, 0.6], [9, 2.1], [8.2, 4.2], [6.4, 6.4], [2.6, 7.6], [-0.4, 7], [1.4, 3], [3.4, -0.6], [6, -3.2], [8, -3.4]]} fill="#547a80" filter="url(#nm-soft)" />
      {[0.8, 1.2, 1.6, 1.95].map((y) => <polyline key={y} points={path([9.3, y], [8.1, y + 0.05], [6.6, y * 1.7 - 0.4])} stroke="#dcebec" strokeOpacity="0.65" strokeWidth="2.4" fill="none" />)}
      {ripples(3, 16, 2, 8)}
    </Sheet>
  );
});
const FarWater = memo(function FarWater() {
  return <Sheet><Face at={[[-9, -7], [8.7, -7], [8.7, 26], [-9, 26]]} fill="#45686e" />{ripples(7, 70, -8, 8.4)}</Sheet>;
});

const Buildings = memo(function Buildings({ depth }: { depth: number }) {
  return (
    <Sheet>
      {[...HOUSES.map((house) => ({ at: house.x + house.y + house.d / 2, node: <Building key={`${house.x}-${house.y}`} {...house} depth={depth} /> })),
        ...TREES.map(([x, y]) => ({ at: x + y, node: <Tree key={`t${x}-${y}`} x={x} y={y} /> })),
        { at: 8, node: <CenterHouse key="center" depth={depth} /> },
        { at: 21.4, node: <Building key="home" x={16} y={2.9} w={1.9} d={1.9} h={74} flat wall={1} roof={1} lit high depth={0} /> },
      ].sort((a, b) => a.at - b.at).map(({ node }) => node)}
      <Name x={3.7} y={4.4} z={86}>Trung tâm Nắng Mai</Name>
      <Name x={16.9} y={3.9} z={122}>Nhà chị Lệ</Name>
    </Sheet>
  );
});
function CenterHouse({ depth }: { depth: number }) {
  const [x, y, x1, y1] = [2.8, 3.4, 4.8, 5.1];
  return (
    <g>
      <Face at={[[x, y1], [x1, y1], [x1, y1, 40], [x, y1, 40]]} fill="#8a7a5c" />
      <Face at={[[x1, y], [x1, y1], [x1, y1, 40], [x1, y, 40]]} fill="#544c3e" />
      <Face at={[[x + 0.15, y1], [x + 1.15, y1], [x + 1.15, y1, 24], [x + 0.15, y1, 24]]} fill="#5d6468" />
      <Face at={[[x + 1.35, y1, 8], [x + 1.8, y1, 8], [x + 1.8, y1, 23], [x + 1.35, y1, 23]]} fill="#ffd98c" />
      <Wet x={x} y={y} w={x1 - x} d={y1 - y} depth={depth} />
      <Face at={[[x, y, 40], [x1, y, 40], [x1, y1, 40], [x, y1, 40]]} fill="#5a6166" />
      <Face at={[[x, y1, 28], [x1, y1, 28], [x1, y1 + 0.4, 25], [x, y1 + 0.4, 25]]} fill="#7d8a8e" />
      <Face at={[[x + 0.1, y1, 30], [x1 - 0.1, y1, 30], [x1 - 0.1, y1, 42], [x + 0.1, y1, 42]]} fill="#b4572f" />
    </g>
  );
}
const Block = ({ x, y, z, w, d, h, top, left, right }: { x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string }) => (
  <>
    <Face at={[[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]} fill={left} />
    <Face at={[[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]} fill={right} />
    <Face at={[[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]} fill={top} />
  </>
);
/** Xe và xuồng vẽ quanh gốc tọa độ; `back` là đang chạy về phía xa, bên trái. */
const Truck = memo(function Truck({ back }: { back: boolean }) {
  const cab = back ? -0.5 : 0;
  const nose = back ? -0.62 : 0.62;
  const beam = back ? -3.6 : 3.6;
  return (
    <svg viewBox="-230 -130 460 260" className="night-mover" aria-hidden="true">
      <defs><linearGradient id={`nm-beam-${back}`} gradientUnits="userSpaceOnUse" x1={iso(nose, 0)[0]} y1={iso(nose, 0)[1]} x2={iso(beam, 0)[0]} y2={iso(beam, 0)[1]}><stop stopColor="#fff0c2" stopOpacity="0.75" /><stop offset="1" stopColor="#fff0c2" stopOpacity="0" /></linearGradient></defs>
      <Face at={[[nose, -0.16, 4], [beam, -0.75], [beam, 0.75], [nose, 0.16, 4]]} fill={`url(#nm-beam-${back})`} />
      <Block x={-0.62} y={-0.25} z={5} w={1.24} d={0.5} h={9} top="#c5ccd0" left="#98a1a7" right="#737c83" />
      <Block x={cab} y={-0.22} z={14} w={0.5} d={0.44} h={11} top="#dbe1e4" left="#26323a" right="#1b252c" />
      {[-0.38, 0.38].map((x) => { const [cx, cy] = iso(x, 0.25, 4); return <ellipse key={x} cx={cx} cy={cy} rx="5" ry="6" fill="#0b0e10" />; })}
      {[-0.17, 0.17].map((y) => { const [cx, cy] = iso(-nose, y, 11); return <circle key={y} cx={cx} cy={cy} r="3.4" fill="#ff3b30" />; })}
      {[-0.17, 0.17].map((y) => { const [cx, cy] = iso(nose, y, 10); return <circle key={y} cx={cx} cy={cy} r="3.6" fill="#fff6dc" />; })}
    </svg>
  );
});
const Boat = memo(function Boat() {
  const [mx, my] = iso(0.35, 0, 6);
  return (
    <svg viewBox="-230 -130 460 260" className="night-mover" aria-hidden="true">
      <defs><linearGradient id="nm-wake" gradientUnits="userSpaceOnUse" x1={iso(1, 0)[0]} y1={iso(1, 0)[1]} x2={iso(3, 0)[0]} y2={iso(3, 0)[1]}><stop stopColor="#d9ebee" stopOpacity="0.6" /><stop offset="1" stopColor="#d9ebee" stopOpacity="0" /></linearGradient><linearGradient id="nm-lamp" gradientUnits="userSpaceOnUse" x1={iso(-0.2, 0)[0]} y1={iso(-0.2, 0)[1]} x2={iso(-3.4, 0)[0]} y2={iso(-3.4, 0)[1]}><stop stopColor="#fff3cf" stopOpacity="0.8" /><stop offset="1" stopColor="#fff3cf" stopOpacity="0" /></linearGradient></defs>
      <Face at={[[1, -0.1], [3, -0.6], [3, 0.6], [1, 0.1]]} fill="url(#nm-wake)" />
      <Face at={[[-0.2, -0.05, 22], [-3.4, -0.7], [-3.4, 0.7], [-0.2, 0.05, 22]]} fill="url(#nm-lamp)" />
      <Face at={[[-1.3, 0, 9], [-0.7, 0.24, 0], [0.9, 0.24, 0], [1.05, 0, 5], [0.9, -0.24, 6], [-0.7, -0.24, 6]]} fill="#6b4a30" />
      <Face at={[[-1.3, 0, 9], [-0.7, 0.24, 6], [0.9, 0.24, 6], [1.05, 0, 6], [0.9, -0.24, 6], [-0.7, -0.24, 6]]} fill="#3a281b" />
      <g transform={`translate(${mx} ${my})`}><path d="M-7 0V-17Q0-23 7-17V0Z" fill="#f0782a" /><circle cy="-25" r="6" fill="#c99b77" /><circle cx="-5" cy="-27" r="3.2" fill="#fffbe6" /></g>
    </svg>
  );
});

const ICONS = { message: MessageCircle, phone: Phone, car: Car, boat: Ship, home: House } as const;
const CENTER_LIGHT = iso(4.4, 5.1, 16);
const DISTANCE = [iso(3.8, 5.5, 6), iso(3.8, 12, 6)] as const;

/** Đêm vỡ đê diễn lại trên sa bàn, theo đúng thứ tự người chơi vừa xếp. */
export function NightMap({ events, date, onDone }: { events: readonly NightEvent[]; date?: string; onDone: () => void }) {
  const [paused, setPaused] = useState(false);
  const [minute, setMinute] = useState(() => clockAt(events, 0));
  const [current, setCurrent] = useState(-1);
  const [end, setEnd] = useState(false);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  const boardRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const highRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<HTMLDivElement>(null);
  const signalRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const rain = useMemo(() => ({ sound: null as ReturnType<typeof startRainSound> }), []);

  useEffect(() => {
    rain.sound = startRainSound();
    return () => {
      rain.sound?.stop();
      rain.sound = null;
    };
  }, [rain]);
  useEffect(() => {
    rain.sound?.setLevel(paused || end ? 0 : 0.7);
  }, [rain, paused, end]);

  useFrames((ms) => {
    const [frame, board] = [frameRef.current, boardRef.current];
    if (!frame || !board) return;
    const [cx, cy, zoom] = cameraAt(ms) as [number, number, number];
    // Khung vẽ đặt sẵn lớn hơn màn hình một chút nên phóng vào không bị nhòe.
    const unit = Math.max(frame.clientWidth / 1560, frame.clientHeight / 860);
    const drawn = board.offsetWidth / BOARD.w;
    const scale = (unit * zoom) / drawn;
    board.style.transform = `translate3d(${(frame.clientWidth / 2 - (cx - BOARD.x) * unit * zoom).toFixed(2)}px,${(frame.clientHeight / 2 - (cy - BOARD.y) * unit * zoom).toFixed(2)}px,0) scale(${scale.toFixed(5)})`;
    const flood = floodAt(events, ms);
    const fade = (node: HTMLElement | null, value: number) => { if (node) node.style.opacity = Math.min(1, Math.max(0, value)).toFixed(3); };
    fade(nearRef.current, 0.8);
    fade(farRef.current, 0.18 + flood * 0.68);
    fade(highRef.current, (flood - 0.15) * 1.6);
    const move = (node: HTMLElement | null, { x, y, opacity }: Mover, climb = 0) => {
      if (!node) return;
      const [px, py] = iso(x, y, climb);
      node.style.transform = `translate3d(${((px - BOARD.x) * drawn).toFixed(2)}px,${((py - BOARD.y) * drawn + Math.sin(ms / 420) * 0.6).toFixed(2)}px,0) scale(${drawn.toFixed(4)})`;
      fade(node, opacity);
    };
    const truck = truckAt(ms);
    const climb = Math.min(1, Math.max(0, (truck.x - 8.6) / 3.8)) * 16;
    move(backRef.current, { ...truck, opacity: truck.back ? truck.opacity : 0 }, climb);
    move(truckRef.current, { ...truck, opacity: truck.back ? 0 : truck.opacity }, climb);
    move(boatRef.current, boatAt(ms));
    const event = eventAt(ms);
    fade(signalRef.current, event === 0 || event === 1 ? 1 : 0);
    fade(lineRef.current, ms > STOPS[4][0] ? Math.min((ms - STOPS[4][0]) / 700, (31200 - ms) / 900) : 0);
    // Chỉ đổi chữ khi thật sự có số mới, React không phải vẽ lại mỗi khung hình.
    setMinute(Math.floor(clockAt(events, ms) + 0.001));
    setCurrent(event);
    setEnd(ms > MAP_MS - 1700);
    if (ms >= MAP_MS && !doneRef.current) {
      doneRef.current = true;
      onDone();
    }
  }, paused);

  const event = events[current];
  const Icon = event?.icon ? ICONS[event.icon] : null;
  const percent = ([x, y]: readonly [number, number]) => ({ left: `${((x - BOARD.x) / BOARD.w) * 100}%`, top: `${((y - BOARD.y) / BOARD.h) * 100}%` });
  return (
    <div ref={frameRef} role="dialog" aria-modal="true" aria-label="Đêm vỡ đê" tabIndex={-1} className={`fixed inset-0 z-[70] overflow-hidden bg-[#0b1114] text-white outline-none ${paused ? 'film-paused' : ''}`}>
      <div ref={boardRef} className="night-board" aria-hidden="true">
        <Ground />
        <div ref={farRef} className="night-water"><FarWater /></div>
        <div ref={nearRef} className="night-water"><NearWater /></div>
        <Buildings depth={8} />
        <div ref={highRef} className="night-water" style={{ opacity: 0 }}><Buildings depth={17} /></div>
        <div className="night-glow" style={percent(CENTER_LIGHT)} />
        <div ref={signalRef} className="night-signal" style={percent(iso(4, 4.6, 58))}><span /><span /></div>
        <div ref={lineRef} className="night-water" style={{ opacity: 0 }}>
          <Sheet>
            <line x1={DISTANCE[0][0]} y1={DISTANCE[0][1]} x2={DISTANCE[1][0]} y2={DISTANCE[1][1]} stroke="#fff3cf" strokeWidth="3" strokeDasharray="9 8" strokeLinecap="round" />
            <text x={(DISTANCE[0][0] + DISTANCE[1][0]) / 2 - 16} y={(DISTANCE[0][1] + DISTANCE[1][1]) / 2 - 16} textAnchor="end" fontSize="27" fontWeight="700" fill="#fff3cf" stroke="#0a1014" strokeWidth="6" paintOrder="stroke">400 mét</text>
          </Sheet>
        </div>
        <div ref={backRef} className="night-carrier"><Truck back /></div>
        <div ref={truckRef} className="night-carrier"><Truck back={false} /></div>
        <div ref={boatRef} className="night-carrier"><Boat /></div>
      </div>
      <span className="film-rain film-rain-far" aria-hidden="true" />
      <span className="film-rain film-rain-near" aria-hidden="true" />
      <div className="night-shade" aria-hidden="true" />

      <div className="pointer-events-none absolute top-[7%] left-[5%]">
        <p className="film-font text-[64px] leading-none font-medium tabular-nums sm:text-[92px]" style={{ textShadow: '0 2px 24px rgb(0 0 0 / 0.8)' }}>{timeText(minute)}</p>
        {date && <p className="mt-2 text-lg font-semibold text-[#e6e2d2]">{date}</p>}
      </div>
      <p aria-live="polite" className="intro-subtitle pointer-events-none absolute inset-x-0 bottom-0 flex min-h-[45px] items-center justify-center gap-4 px-5 pb-16 text-center text-[24px] leading-[34px] font-medium sm:pb-20 sm:text-[33px] sm:leading-[45px]">
        {event && <span key={current} className="film-rise flex items-center gap-3">{Icon && <Icon className="h-8 w-8 shrink-0" aria-hidden="true" />}{event.label}</span>}
      </p>
      <div className={`room-dark ${end ? 'opacity-100' : 'opacity-0'}`} />

      <div className="absolute top-3 right-3 flex gap-2">
        <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Phát tiếp' : 'Tạm dừng'} className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 hover:bg-black">
          {paused ? <Play className="h-5 w-5 pl-0.5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
        </button>
        <button type="button" onClick={onDone} className="flex h-11 items-center gap-2 rounded-full bg-black/70 px-4 text-[15px] font-semibold hover:bg-black">Bỏ qua<SkipForward className="h-4 w-4" aria-hidden="true" /></button>
      </div>
    </div>
  );
}
