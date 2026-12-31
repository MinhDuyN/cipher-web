import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Car, House, MessageCircle, Pause, Phone, Play, Ship, SkipForward } from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { NightEvent } from '@/services/gameApi';
import { startRainSound } from '@/services/roomAudio';
import type { PlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { BOARD, boatAt, cameraAt, clockAt, eventAt, floodAt, iso, MAP_MS, MAP_PACE, STOPS, timeText, truckAt, type Mover } from './nightMapPath';
import { NightTimes } from './NightTimes';
import { useFrames } from './useFrames';

type Spot = readonly [number, number, number?];
const path = (...spots: Spot[]) => spots.map(([x, y, z]) => iso(x, y, z).map((value) => value.toFixed(1)).join(',')).join(' ');
const Face = ({ at, fill }: { at: Spot[]; fill: string }) => <polygon points={path(...at)} fill={fill} />;

/** Ảnh của bản đồ, theo đúng số trong tên tệp `night_01` tới `night_05`. */
const ART = { dry: 1, flood: 2, truckBack: 3, truck: 4, boat: 5 } as const;
/** Mạng chậm thì chờ ảnh tối đa chừng này rồi vẫn chạy. */
const WAIT_MS = 6000;

function useNightArt(refs: readonly PlayerAssetRef[] | undefined) {
  // Giữ địa chỉ lúc mở phim: trang xin lại địa chỉ mới giữa chừng thì ảnh khỏi phải tải lại.
  const [urls] = useState(() => Object.fromEntries(Object.entries(ART).map(([name, order]) => {
    const ref = refs?.find((asset) => asset.assetId === `night-${order}`);
    return [name, (ref && getValidatedAssetDeliveryUrl(ref)) ?? undefined];
  })) as Record<keyof typeof ART, string | undefined>);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => { if (alive) setReady(true); };
    const timer = setTimeout(done, WAIT_MS);
    void Promise.allSettled(Object.values(urls).filter((url) => url !== undefined).map((url) => {
      const image = new Image();
      image.src = url;
      return image.decode();
    })).then(done);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [urls]);
  return { urls, ready };
}

function Sheet({ children }: { children: React.ReactNode }) {
  return <svg viewBox={`${BOARD.x} ${BOARD.y} ${BOARD.w} ${BOARD.h}`} className="night-sheet" aria-hidden="true">{children}</svg>;
}

/** Tên địa điểm có ghim, như trên bản đồ mạng. */
const Place = ({ x, y, z, children }: { x: number; y: number; z: number; children: string }) => {
  const [cx, cy] = iso(x, y, z);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <ellipse cy="1" rx="8" ry="3.5" fill="#05080a" opacity="0.55" />
      <path d="M0 0C-3-11-13-16-13-27A13 13 0 0 1 13-27C13-16 3-11 0 0Z" fill="#e2463a" stroke="#7d1d16" strokeWidth="1" />
      <circle cy="-27" r="4.8" fill="#fff" />
      <text y="-50" textAnchor="middle" fontSize="21" fontWeight="600" fill="#f6f3ea" stroke="#0a1014" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{children}</text>
    </g>
  );
};
const Places = memo(function Places() {
  return (
    <Sheet>
      <Place x={3.8} y={4.25} z={46}>Trung tâm Nắng Mai</Place>
      <Place x={16.95} y={3.85} z={92}>Nhà chị Lệ</Place>
    </Sheet>
  );
});

/** Ánh đèn và vệt nước, vẽ quanh gốc tọa độ, nằm dưới ảnh xe. */
const Glow = ({ id, from, to, at, color }: { id: string; from: number; to: number; at: Spot[]; color: string }) => (
  <>
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={iso(from, 0)[0]} y1={iso(from, 0)[1]} x2={iso(to, 0)[0]} y2={iso(to, 0)[1]}><stop stopColor={color} stopOpacity="0.62" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient>
      <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
    </defs>
    <g filter={`url(#${id}-soft)`}><Face at={at} fill={`url(#${id})`} /></g>
  </>
);
const Foam = ({ from, to, y }: { from: number; to: number; y: number }) => (
  <polyline className="night-foam" points={path([from, y], [(from + to) / 2, y + 0.05], [to, y])} fill="none" stroke="#c8d8da" strokeWidth="4" strokeLinecap="round" />
);
const Truck = memo(function Truck({ back, src }: { back: boolean; src?: string }) {
  const nose = back ? -0.7 : 0.7;
  const beam = back ? -3.8 : 3.8;
  return (
    <>
      <svg viewBox="-230 -130 460 260" className="night-mover" aria-hidden="true">
        <Glow id={`nm-beam-${back}`} from={nose} to={beam} color="#ffedbd" at={[[nose, -0.2, 4], [beam, -0.8], [beam, 0.8], [nose, 0.2, 4]]} />
      </svg>
      {src && <img src={src} alt="" className={`night-sprite ${back ? 'night-truck-back' : 'night-truck'}`} />}
      <svg viewBox="-230 -130 460 260" className="night-mover" aria-hidden="true"><Foam from={-0.75} to={0.75} y={0.3} /></svg>
    </>
  );
});
const Boat = memo(function Boat({ src }: { src?: string }) {
  return (
    <>
      <svg viewBox="-230 -130 460 260" className="night-mover" aria-hidden="true">
        <Glow id="nm-wake" from={0.9} to={3.6} color="#c9dcdf" at={[[0.9, -0.12], [3.6, -0.7], [3.6, 0.7], [0.9, 0.12]]} />
        <Glow id="nm-lamp" from={-0.9} to={-4.2} color="#fff0c8" at={[[-0.9, -0.1, 6], [-4.2, -0.8], [-4.2, 0.8], [-0.9, 0.1, 6]]} />
      </svg>
      {src && <img src={src} alt="" className="night-sprite" />}
    </>
  );
});

const ICONS = { message: MessageCircle, phone: Phone, car: Car, boat: Ship, home: House } as const;
const CENTER_LIGHT = iso(4.4, 5.1, 16);
const DISTANCE = [iso(3.8, 5.5, 6), iso(3.8, 12, 6)] as const;

/** Đêm vỡ đê diễn lại trên bản đồ nhìn từ trên cao, theo đúng thứ tự người chơi vừa xếp. */
export function NightMap({ events, date, art, onDone }: { events: readonly NightEvent[]; date?: string; art?: readonly PlayerAssetRef[]; onDone: () => void }) {
  const { urls, ready } = useNightArt(art);
  const [paused, setPaused] = useState(false);
  const [minute, setMinute] = useState(() => clockAt(events, 0));
  const [current, setCurrent] = useState(-1);
  const [end, setEnd] = useState(false);
  const frameRef = useDialogFocus<HTMLDivElement>(onDone);
  const boardRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLImageElement>(null);
  const farRef = useRef<HTMLImageElement>(null);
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

  useFrames((real) => {
    const ms = real * MAP_PACE;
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
    // Nước tràn từ chỗ vỡ tới trung tâm trước, rồi mới phủ hết bờ bên này.
    fade(nearRef.current, 0.75 + flood);
    fade(farRef.current, 0.12 + flood * 1.25);
    const move = (node: HTMLElement | null, { x, y, opacity }: Mover, climb = 0) => {
      if (!node) return;
      const [px, py] = iso(x, y, climb);
      node.style.transform = `translate3d(${((px - BOARD.x) * drawn).toFixed(2)}px,${((py - BOARD.y) * drawn + Math.sin(real / 420) * 0.6).toFixed(2)}px,0) scale(${drawn.toFixed(4)})`;
      fade(node, opacity);
      node.classList.toggle('night-wading', x < 8.5);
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
  }, paused || !ready);

  const event = events[current];
  const Icon = event?.icon ? ICONS[event.icon] : null;
  const percent = ([x, y]: readonly [number, number]) => ({ left: `${((x - BOARD.x) / BOARD.w) * 100}%`, top: `${((y - BOARD.y) / BOARD.h) * 100}%` });
  return (
    <div ref={frameRef} role="dialog" aria-modal="true" aria-label="Đêm vỡ đê" tabIndex={-1} className={`fixed inset-0 z-[70] overflow-hidden bg-[#0b1114] text-white outline-none ${paused ? 'film-paused' : ''}`}>
      <div ref={boardRef} className="night-board" aria-hidden="true">
        {urls.dry && <img src={urls.dry} alt="" className="night-sheet" />}
        {urls.flood && <img ref={nearRef} src={urls.flood} alt="" className="night-sheet night-water night-near" />}
        {urls.flood && <img ref={farRef} src={urls.flood} alt="" className="night-sheet night-water" style={{ opacity: 0 }} />}
        <div className="night-glow" style={percent(CENTER_LIGHT)} />
        <div ref={signalRef} className="night-signal" style={percent(iso(4, 4.6, 58))}><span /><span /></div>
        <div ref={lineRef} className="night-water" style={{ opacity: 0 }}>
          <Sheet>
            <line x1={DISTANCE[0][0]} y1={DISTANCE[0][1]} x2={DISTANCE[1][0]} y2={DISTANCE[1][1]} stroke="#fff3cf" strokeWidth="3" strokeDasharray="9 8" strokeLinecap="round" />
            <text x={(DISTANCE[0][0] + DISTANCE[1][0]) / 2 - 16} y={(DISTANCE[0][1] + DISTANCE[1][1]) / 2 - 16} textAnchor="end" fontSize="27" fontWeight="700" fill="#fff3cf" stroke="#0a1014" strokeWidth="6" paintOrder="stroke">400 mét</text>
          </Sheet>
        </div>
        <div ref={backRef} className="night-carrier"><Truck back src={urls.truckBack} /></div>
        <div ref={truckRef} className="night-carrier"><Truck back={false} src={urls.truck} /></div>
        <div ref={boatRef} className="night-carrier"><Boat src={urls.boat} /></div>
        <Places />
      </div>
      <span className="film-rain film-rain-far" aria-hidden="true" />
      <span className="film-rain film-rain-near" aria-hidden="true" />
      <div className="night-shade" aria-hidden="true" />

      <div className="pointer-events-none absolute top-[7%] left-[5%]">
        <p className="film-font text-[64px] leading-none font-medium tabular-nums sm:text-[92px]" style={{ textShadow: '0 2px 24px rgb(0 0 0 / 0.8)' }}>{timeText(minute)}</p>
        {date && <p className="mt-2 text-lg font-semibold text-[#e6e2d2]">{date}</p>}
        <NightTimes events={events} minute={minute} current={current} />
      </div>
      <p aria-live="polite" className="intro-subtitle pointer-events-none absolute inset-x-0 bottom-0 flex min-h-[45px] items-center justify-center gap-4 px-5 pb-16 text-center text-[24px] leading-[34px] font-medium sm:pb-20 sm:text-[33px] sm:leading-[45px]">
        {event && <span key={current} className="film-rise flex items-center gap-3">{Icon && <Icon className="h-8 w-8 shrink-0" aria-hidden="true" />}{event.label}</span>}
      </p>
      <div className={`room-dark ${end || !ready ? 'opacity-100' : 'opacity-0'}`} />

      <div className="absolute top-3 right-3 flex gap-2">
        <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Phát tiếp' : 'Tạm dừng'} className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 hover:bg-black">
          {paused ? <Play className="h-5 w-5 pl-0.5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
        </button>
        <button type="button" onClick={onDone} className="flex h-11 items-center gap-2 rounded-full bg-black/70 px-4 text-[15px] font-semibold hover:bg-black">Bỏ qua<SkipForward className="h-4 w-4" aria-hidden="true" /></button>
      </div>
    </div>
  );
}
