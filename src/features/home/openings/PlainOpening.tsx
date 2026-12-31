import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { OpeningText, type OpeningProps } from './opening';

/** Vụ chưa có cách mở riêng: ảnh bìa và nút vào. */
export function PlainOpening({ item, cover, progress, sound, onDone }: OpeningProps) {
  useEffect(() => {
    sound?.play({});
  }, [sound]);
  return (
    <>
      <img src={cover} alt="" className="home-cover home-near" />
      <div className="home-shade" />
      <OpeningText item={item} progress={progress} onResume={onDone} action={progress ? undefined : <Button onClick={onDone}>Vào vụ án</Button>} />
    </>
  );
}
