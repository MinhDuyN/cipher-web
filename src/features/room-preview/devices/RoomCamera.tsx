import { useRef, useState, type ReactNode } from 'react';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { between, cornerMatrix, fit, PERSON_AT, personAt, project, ROOM, screenCorners, SHOTS, smooth, WINDOW_AT, type Point, type Pose, type ShotName } from './roomPath';
import { useFrames } from './useFrames';

export interface RoomLayers { readonly room: string; readonly person: string; readonly window: string }

/** Phòng đã tách lớp: `intro_02` phòng trống, `intro_03` Yên, `intro_04` cửa sổ mưa. Thiếu một tấm thì không bay được. */
export function roomLayersOf(assets: readonly PublicPlayerAssetRef[] | undefined): RoomLayers | null {
  const url = (index: number) => {
    const asset = assets?.find((entry) => entry.assetId === `intro-${index}`);
    return asset ? getValidatedAssetDeliveryUrl(asset) : null;
  };
  const [room, person, window] = [url(2), url(3), url(4)];
  return room && person && window ? { room, person, window } : null;
}

interface RoomCameraProps {
  layers: RoomLayers;
  shot: ShotName;
  /** Máy quay đi tới cảnh này trong chừng này. */
  ms: number;
  startAt: ShotName;
  paused?: boolean;
  rain?: boolean;
  /** Màn hình laptop đang hiện sẵn máy của Yên, hay còn là trang web trong ảnh. */
  screenOn?: boolean;
  /** Tắt màn hình: cả phòng tối theo vì chỉ có nó là đèn. */
  dark?: boolean;
  onError: () => void;
  /** Màn hình Windows, được đặt đúng vào mặt kính laptop. */
  children?: ReactNode;
}

const matrixOf = ([x, y]: Point, scale: number) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${scale.toFixed(5)})`;

/** Một cú máy liền: từ mưa ngoài kinh, lùi qua song cửa, lướt vai Yên rồi vào hẳn trong màn hình laptop. */
export function RoomCamera({ layers, shot, ms, startAt, paused = false, rain = false, screenOn = false, dark = false, onError, children }: RoomCameraProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLImageElement>(null);
  const windowRef = useRef<HTMLImageElement>(null);
  const personRef = useRef<HTMLImageElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const rainRef = useRef<HTMLDivElement>(null);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const moveRef = useRef<{ shot: ShotName; from: Pose; since: number; now: Pose }>({ shot: startAt, from: SHOTS[startAt], since: 0, now: SHOTS[startAt] });

  useFrames((time) => {
    const frame = frameRef.current;
    if (!frame) return;
    const vw = frame.clientWidth;
    const vh = frame.clientHeight;
    if (vw < 1 || vh < 1) return;
    const move = moveRef.current;
    if (move.shot !== shot) Object.assign(move, { shot, from: move.now, since: time });
    const k = still ? 1 : smooth((time - move.since) / (move.from.inside > 0.5 ? Math.min(ms, 2800) : ms));
    move.now = between(move.from, SHOTS[shot], k);
    const pose = fit(move.now, vw, vh);
    // Tay cầm máy hơi rung, vào tới màn hình thì đứng yên.
    const sway = still ? 0 : pose.w * 0.004 * (1 - pose.inside);
    const cam = fit({ ...pose, x: pose.x + Math.sin(time * 0.00061) * sway, y: pose.y + Math.sin(time * 0.00083 + 1) * sway * 0.7 }, vw, vh);
    const inside = cam.inside >= 0.999;
    const scale = vw / cam.w;

    const show = (node: HTMLElement | null, on: boolean) => {
      if (node) node.style.visibility = on ? 'visible' : 'hidden';
    };
    show(roomRef.current, !inside);
    show(windowRef.current, !inside);
    show(personRef.current, !inside);
    if (!inside) {
      roomRef.current!.style.transform = matrixOf(project(cam, vw, vh, [0, 0]), scale);
      const pane = windowRef.current!;
      pane.style.transform = matrixOf(project(cam, vw, vh, [WINDOW_AT[0], WINDOW_AT[1]]), (scale * WINDOW_AT[2]) / (pane.offsetWidth || 1));
      const person = personAt(cam);
      const figure = personRef.current!;
      figure.style.transform = matrixOf(project(cam, vw, vh, [person.x, person.y]), scale * person.scale);
      figure.style.opacity = person.opacity.toFixed(3);
    }
    const screen = screenRef.current;
    if (screen) {
      const seen = screenOn ? 1 : smooth(cam.inside / 0.3);
      show(screen, seen > 0);
      screen.style.opacity = seen.toFixed(3);
      screen.style.transform = inside ? 'none' : `matrix3d(${cornerMatrix(vw, vh, screenCorners(cam, vw, vh)).map((value) => value.toFixed(7)).join(',')})`;
    }
    if (rainRef.current) {
      const wet = cam.x > 700 ? 0 : 1 - smooth((cam.w - 230) / 330);
      show(rainRef.current, wet > 0.01);
      rainRef.current.style.opacity = wet.toFixed(3);
    }
  }, paused);

  return (
    <div ref={frameRef} className="absolute inset-0 overflow-hidden bg-black" aria-hidden="true">
      <img ref={roomRef} src={layers.room} alt="" onError={onError} className="room-layer" style={{ width: ROOM.w, height: ROOM.h }} />
      <img ref={windowRef} src={layers.window} alt="" onError={onError} className="room-layer" />
      {children && <div ref={screenRef} inert className="room-layer flex h-full w-full" style={{ visibility: 'hidden' }}>{children}</div>}
      <img ref={personRef} src={layers.person} alt="" onError={onError} className="room-layer" style={{ width: PERSON_AT[2] }} />
      {rain && <div ref={rainRef} className={`absolute inset-0 ${paused ? 'film-paused' : ''}`}><span className="film-rain film-rain-far" /><span className="film-rain film-rain-near" /></div>}
      <div className={`room-dark ${dark ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}
