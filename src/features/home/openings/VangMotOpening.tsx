import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { OpeningText, useCaption, useTimeline, type OpeningProps } from './opening';

/** Cô chỉ gọi một cái tên. Người chơi trả lời "Có!", rồi cả lớp cùng đáp theo. */
export function VangMotOpening({ item, cover, progress, sound, setBusy, onDone }: OpeningProps) {
  const { later } = useTimeline();
  const [caption, speak] = useCaption(later);
  const [step, setStep] = useState<'idle' | 'dim' | 'called' | 'ready' | 'answered' | 'enter'>('idle');
  const answerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    sound?.play({}, ['goi', 'co']);
  }, [sound]);

  useEffect(() => {
    if (step === 'ready') answerRef.current?.focus({ preventScroll: true });
  }, [step]);

  const call = () => {
    setBusy(true);
    setStep('dim');
    later(() => {
      sound?.say('goi');
      setStep('called');
    }, 1100);
    later(() => setStep('ready'), 2700);
  };
  const answer = () => {
    setStep('answered');
    later(() => sound?.say('co'), 120);
    later(() => speak('“Các em chắc không?”'), 3600);
    later(() => speak('Trường chưa từng có học sinh nào tên này.'), 6500);
    later(() => {
      speak(null);
      setStep('enter');
    }, 10300);
    later(onDone, 11900);
  };

  const asking = step === 'called' || step === 'ready';
  return (
    <div className={step === 'enter' ? 'enter' : ''}>
      <img src={cover} alt="" className="home-cover" style={{ objectPosition: '70% 50%', transformOrigin: '71.5% 55%' }} />
      <div className={`home-dim ${step === 'idle' ? '' : 'on'}`} />
      <div className="home-shade" />
      <OpeningText item={item} progress={progress} onResume={onDone} action={<Button onClick={call}>Điểm danh</Button>} />
      <div className={`home-call ${asking ? 'on' : ''}`}>
        <h2 aria-live="assertive">{asking ? 'Nguyễn Hoài Lâm?' : ''}</h2>
        <Button ref={answerRef} className={step === 'ready' ? '' : 'opacity-0'} disabled={step !== 'ready'} onClick={answer}>Có!</Button>
      </div>
      {caption}
    </div>
  );
}
