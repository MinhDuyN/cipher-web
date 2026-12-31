import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { OpeningText, useCaption, useTimeline, type OpeningProps } from './opening';

/** Thanh kéo tính bằng giây, từ 22:19 tới 22:22. */
const LAST = 180;

/** Kéo thời gian, nước dâng theo, điện thoại rung suốt cho tới 22:22 thì mất sóng. */
export function GioOpening({ item, cover, progress, sound, setBusy, onDone }: OpeningProps) {
  const { later } = useTimeline();
  const [caption, speak] = useCaption(later);
  const [value, setValue] = useState(0);
  const valueRef = useRef(0);
  const coverRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lost = value >= LAST;

  useEffect(() => {
    sound?.play({ song: [0.16] });
    later(() => sound?.ringPhone(), 900);
  }, [sound, later]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = coverRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !image || !g) return;
    const still = document.createElement('canvas');
    let tide = 0;
    let last = performance.now();
    let frame = 0;
    // Cùng cách cắt với ảnh nền (`object-fit: cover`, 70% 50%) để bóng nước khớp cảnh.
    const fit = () => {
      const width = (canvas.width = still.width = canvas.clientWidth);
      const height = (canvas.height = still.height = canvas.clientHeight);
      if (!image.naturalWidth) return;
      const k = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * k;
      const h = image.naturalHeight * k;
      still.getContext('2d')?.drawImage(image, (width - w) * 0.7, (height - h) * 0.5, w, h);
    };
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      const passed = Math.min(60, t - last);
      if (passed <= 30) return;
      last = t;
      tide += (valueRef.current / LAST - tide) * (1 - Math.exp(-passed / 420));
      if (valueRef.current < LAST) sound?.mix('song', 0.16 + tide * 0.95);
      const { width, height } = canvas;
      g.clearRect(0, 0, width, height);
      if (tide <= 0.004) return;
      const top = height * (1.02 - tide * 0.5) + Math.sin(t * 0.0011) * 3;
      for (let y = Math.max(0, Math.floor(top)); y < height; y += 3) {
        const deep = (y - top) / height;
        const from = Math.max(0, top - (y - top) * 0.92 + Math.sin(y * 0.16 - t * 0.003) * (2 + deep * 16));
        const shift = Math.sin(y * 0.09 + t * 0.0021) * (2 + deep * 13) + Math.sin(y * 0.31 - t * 0.0034) * (1 + deep * 5);
        g.globalAlpha = Math.min(1, (y - top + 2) / 10);
        g.drawImage(still, 0, Math.min(height - 3, from), width, 3, shift - 18, y, width + 36, 3);
      }
      g.globalAlpha = 1;
      const shade = g.createLinearGradient(0, top, 0, height);
      shade.addColorStop(0, 'rgba(34,31,22,0)');
      shade.addColorStop(0.05, 'rgba(34,31,22,.34)');
      shade.addColorStop(1, 'rgba(9,10,9,.86)');
      g.fillStyle = shade;
      g.fillRect(0, top, width, height);
    };
    fit();
    image.addEventListener('load', fit);
    window.addEventListener('resize', fit);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      image.removeEventListener('load', fit);
      window.removeEventListener('resize', fit);
    };
  }, [sound]);

  const drag = (next: number) => {
    valueRef.current = next;
    setValue(next);
    if (next < LAST) return;
    sound?.mix('song', 0.22, undefined, 0.5);
    sound?.stopPhone();
    sound?.busyTone();
    later(() => {
      setBusy(true);
      speak('Từ 22:22, không ai gọi được cho Thảo nữa.');
    }, 1500);
    later(() => speak(null), 5000);
    later(onDone, 5500);
  };

  const bars = lost ? 0 : 4 - Math.floor(value / 60);
  const clock = `22:${19 + Math.floor(value / 60)}`;
  const state = lost ? 'Mất sóng' : 'Thảo đang gọi';
  return (
    <div className={lost ? 'home-lost' : ''}>
      <img ref={coverRef} src={cover} alt="" className="home-cover" style={{ objectPosition: '70% 50%' }} />
      <canvas ref={canvasRef} className="home-layer" />
      <div className="home-shade" />
      <OpeningText item={item} progress={progress} teaser={`${item.teaser.split('. ')[0]?.replace(/\.$/, '')}.`} onResume={onDone}>
        <div className="home-time">
          <output>{clock}</output>
          <div>
            <svg width="26" height="20" viewBox="0 0 26 20" fill="currentColor" aria-hidden="true">
              {[14, 10, 5, 0].map((y, index) => (
                <rect key={y} x={index * 7} y={y} width="4" height={20 - y} rx="1" opacity={index < bars ? 1 : 0.25} />
              ))}
            </svg>
            {state}
          </div>
          <div className="home-slider" style={{ '--at': value / LAST } as CSSProperties}>
            <span className="home-slider-done" aria-hidden="true" />
            {/* Mũi tên chạy ngay sau nút kéo, chỉ hướng cần kéo tới. */}
            {value < LAST * 0.85 && (
              <svg className="home-slider-hint" viewBox="0 0 66 22" aria-hidden="true">
                {[4, 26, 48].map((x) => <path key={x} d={`M${x} 3l9 8-9 8`} />)}
              </svg>
            )}
            <input
              type="range"
              min={0}
              max={LAST}
              step={1}
              value={value}
              disabled={lost}
              aria-label="Kéo thời gian từ 22:19 tới 22:22"
              aria-valuetext={`${clock}, ${state}`}
              onChange={(event) => drag(Number(event.target.value))}
            />
          </div>
        </div>
      </OpeningText>
      {caption}
    </div>
  );
}
