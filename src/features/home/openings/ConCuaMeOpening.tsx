import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { OpeningText, useCaption, useTimeline, type OpeningProps } from './opening';
import { startPond, type Pond } from './pond';

/** Nhìn xuống ao, gạt bèo, thấy ô cửa sổ còn sáng đèn, rồi ngẩng lên đi vào nhà. */
export function ConCuaMeOpening({ item, cover, progress, sound, setBusy, onDone }: OpeningProps) {
  const { later, clear } = useTimeline();
  const [caption, speak] = useCaption(later);
  const [view, setView] = useState<'sky' | 'pond' | 'found' | 'enter'>('sky');
  const coverRef = useRef<HTMLImageElement>(null);
  const waterRef = useRef<HTMLCanvasElement>(null);
  const weedRef = useRef<HTMLCanvasElement>(null);
  const atlasRef = useRef<HTMLImageElement | null>(null);
  const pondRef = useRef<Pond | null>(null);

  useEffect(() => {
    sound?.play({ dem: [1.1], khua: [0] });
  }, [sound]);

  useEffect(() => {
    const atlas = new Image();
    atlas.src = '/home/beo.webp';
    atlasRef.current = atlas;
    return () => pondRef.current?.stop();
  }, []);

  const lookDown = async () => {
    const [image, atlas, water, weed] = [coverRef.current, atlasRef.current, waterRef.current, weedRef.current];
    if (!image || !atlas || !water || !weed) return;
    setBusy(true);
    try {
      await Promise.all([image.decode(), atlas.decode()]);
    } catch {
      // Thiếu ảnh thì bỏ đoạn mở, vào luôn.
      onDone();
      return;
    }
    if (!weedRef.current) return;
    pondRef.current?.stop();
    pondRef.current = startPond({
      water,
      weed,
      cover: image,
      atlas,
      onStir: (level) => sound?.mix('khua', level * 0.9),
      onFound: () => {
        clear();
        sound?.mix('dem', 0, undefined, 0.25);
        speak('Trong nhà vẫn còn sáng đèn.');
        setView('found');
        later(() => {
          speak(null);
          setView('sky');
        }, 3000);
        later(() => {
          pondRef.current?.stop();
          setView('enter');
        }, 4900);
        later(onDone, 6500);
      },
    });
    setView('pond');
    later(() => speak('Gạt bèo ra.'), 1500);
  };

  const lookUp = () => {
    clear();
    speak(null);
    setView('sky');
    setBusy(false);
    later(() => pondRef.current?.stop(), 1900);
  };

  const down = view === 'pond' || view === 'found';
  return (
    <>
      <div className={`home-tilt ${down ? 'down' : ''} ${view === 'enter' ? 'enter' : ''}`}>
        <div className="home-tilt-sky">
          <img ref={coverRef} src={cover} alt="" className="home-cover" />
        </div>
        <div className="home-pond">
          <canvas ref={waterRef} />
          <canvas ref={weedRef} />
        </div>
      </div>
      <div className={`home-shade ${down ? 'opacity-0' : ''}`} />
      <OpeningText item={item} progress={progress} onResume={onDone} action={<Button variant={progress ? 'secondary' : 'primary'} className={progress ? 'home-ghost' : ''} onClick={() => void lookDown()}>Nhìn xuống mặt ao</Button>} />
      {caption}
      {view === 'pond' && (
        <Button variant="secondary" className="home-back home-ghost" onClick={lookUp}>Ngẩng lên</Button>
      )}
    </>
  );
}
