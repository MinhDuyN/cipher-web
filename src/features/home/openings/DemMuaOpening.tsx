import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { OpeningText, useCaption, useTimeline, type OpeningProps } from './opening';

const SLOW_SECONDS = 2.3;
const RESUME_SECONDS = 1.1;

/** Giữ chuột thì mưa chậm lại rồi đứng yên giữa trời. Buông ra thì mưa rơi tiếp. */
export function DemMuaOpening({ item, cover, progress, sound, setBusy, onDone }: OpeningProps) {
  const { later } = useTimeline();
  const [caption, speak] = useCaption(later);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heldRef = useRef(false);
  const stopped = useRef(() => undefined as void);
  stopped.current = () => {
    setBusy(true);
    later(() => speak('Đêm mưa. Máy bơm tưới vẫn chạy.'), 900);
    later(() => {
      speak(null);
      rootRef.current?.classList.add('enter');
    }, 4600);
    later(onDone, 6200);
  };

  useEffect(() => {
    sound?.play({ mua: [0.95], bom: [0.05] });
  }, [sound]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    let drops: { x: number; y: number; near: number }[] = [];
    let flow = 1;
    let still = 0;
    let last = performance.now();
    let frame = 0;
    const fill = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      drops = Array.from({ length: Math.round((canvas.width * canvas.height) / 2300) }, () => ({
        x: Math.random() * (canvas.width + 120),
        y: Math.random() * canvas.height,
        near: Math.random() ** 1.7,
      }));
    };
    const loop = (t: number) => {
      const passed = (t - last) / 1000 || 0.016;
      // Giọt mưa không nhảy xa, nhưng lúc giữ chuột phải tính đủ giờ thật kể cả khi máy vẽ chậm.
      const seconds = Math.min(0.05, passed);
      const real = Math.min(0.5, passed);
      last = t;
      if (!still) flow = heldRef.current ? Math.max(0, flow - real / SLOW_SECONDS) : Math.min(1, flow + real / RESUME_SECONDS);
      const speed = flow * flow;
      if (!still || t - still < 200) {
        sound?.mix('mua', 0.95 * speed, 0.4 + 0.6 * flow);
        sound?.mix('bom', 0.05 + 0.5 * (1 - flow));
      }
      const fade = still ? Math.max(0, 1 - (t - still - 900) / 1500) : 1;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.lineCap = 'round';
      g.strokeStyle = '#dbe8f2';
      for (const drop of drops) {
        const fall = 620 + drop.near * 1300;
        drop.y += fall * speed * seconds;
        drop.x -= fall * speed * seconds * 0.06;
        if (drop.y > canvas.height + 60) {
          drop.y = -40;
          drop.x = Math.random() * (canvas.width + 120);
        }
        const length = fall * 0.034 * speed + 2.2 + drop.near * 2.6;
        g.globalAlpha = Math.min(1, (0.13 + drop.near * 0.3) * (1 + 0.9 * (1 - speed))) * Math.min(1, fade);
        g.lineWidth = 0.7 + drop.near * 1.5;
        g.beginPath();
        g.moveTo(drop.x, drop.y);
        g.lineTo(drop.x + length * 0.06, drop.y - length);
        g.stroke();
      }
      if (!still && flow === 0) {
        still = t;
        stopped.current();
      }
      if (fade > 0) frame = requestAnimationFrame(loop);
    };
    const letGo = () => {
      heldRef.current = false;
    };
    fill();
    frame = requestAnimationFrame(loop);
    window.addEventListener('resize', fill);
    window.addEventListener('pointerup', letGo);
    window.addEventListener('pointercancel', letGo);
    window.addEventListener('blur', letGo);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', fill);
      window.removeEventListener('pointerup', letGo);
      window.removeEventListener('pointercancel', letGo);
      window.removeEventListener('blur', letGo);
    };
  }, [sound]);

  return (
    <div
      ref={rootRef}
      className="home-rain"
      onPointerDown={(event) => {
        const button = event.target instanceof Element ? event.target.closest('button') : null;
        if (event.button === 0 && (!button || button.hasAttribute('data-hold'))) heldRef.current = true;
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <img src={cover} alt="" draggable={false} className="home-cover" style={{ objectPosition: '50% 42%', transformOrigin: '47% 40%' }} />
      <canvas ref={canvasRef} className="home-layer" />
      <div className="home-shade" />
      <OpeningText
        item={item}
        progress={progress}
        onResume={onDone}
        action={
          <Button
            data-hold
            onKeyDown={(event) => {
              if (event.key !== ' ' && event.key !== 'Enter') return;
              event.preventDefault();
              heldRef.current = true;
            }}
            onKeyUp={() => {
              heldRef.current = false;
            }}
          >
            Nhấn giữ cho mưa ngừng
          </Button>
        }
      />
      {caption}
    </div>
  );
}
