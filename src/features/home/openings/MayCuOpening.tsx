import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { OpeningText, useTimeline, type OpeningProps } from './opening';

const PHOTO_URL = '/home/anh-cho.webp';
const PHOTO_MS = 2200;

/** Máy tự báo có ảnh mới. Tắt thông báo thì một lúc sau nó lại hiện. */
export function MayCuOpening({ item, cover, progress, sound, setBusy, onDone }: OpeningProps) {
  const { later, clear } = useTimeline();
  const [toast, setToast] = useState(false);
  const [photo, setPhoto] = useState<'none' | 'open' | 'loading' | 'loaded' | 'full'>('none');
  const heard = useRef(true);
  const windowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef(document.title);

  const ring = useRef(() => undefined as void);
  ring.current = () => {
    heard.current = sound?.ding() ?? true;
    document.title = '(1) Ảnh mới';
    setToast(true);
  };

  useEffect(() => {
    const title = titleRef.current;
    sound?.play({ mua: [0.34, 620] });
    // Chuông reo lúc trình duyệt còn chặn tiếng thì reo lại ngay khi được phép.
    if (sound) sound.onWake = (target) => {
      if (!heard.current && !(target instanceof Element && target.closest('.home-toast'))) heard.current = sound.ding();
    };
    later(() => ring.current(), 1000);
    return () => {
      if (sound) sound.onWake = null;
      document.title = title;
    };
  }, [sound, later]);

  const open = () => {
    clear();
    document.title = titleRef.current;
    setToast(false);
    setBusy(true);
    setPhoto('open');
    windowRef.current?.focus({ preventScroll: true });
    later(() => {
      setPhoto('loading');
      sound?.photoLoading(PHOTO_MS / 1000);
    }, 700);
    later(() => setPhoto('loaded'), 700 + PHOTO_MS);
    later(() => setPhoto('full'), 4700);
    later(onDone, 5500);
  };

  const received = photo !== 'none' && photo !== 'open';
  return (
    <>
      <img src={cover} alt="" className="home-cover home-near" style={{ objectPosition: '50% 22%' }} />
      <div className="home-shade" />
      <OpeningText item={item} progress={progress} onResume={onDone} />
      <div className={`home-toast ${toast ? 'on' : ''}`} role="status">
        <button type="button" className="home-toast-go" onClick={open}>
          <span className="home-toast-app">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="1" y="2" width="14" height="12" rx="2.5" fill="#0f6cbd" />
              <circle cx="11" cy="5.6" r="1.4" fill="#fff" />
              <path d="M1.6 13 6 7.6l3.3 3.6 1.7-1.6 3.4 3.6c-.3.5-.8.8-1.4.8H3c-.6 0-1.1-.4-1.4-1Z" fill="#cfe6fa" />
            </svg>
            Ảnh<span className="ml-auto">21:14</span>
          </span>
          <strong>Ảnh mới từ điện thoại đã kết nối</strong>
          <span className="block">1 ảnh vừa được đồng bộ.</span>
          <span className="home-toast-open">Xem ảnh</span>
        </button>
        <button
          type="button"
          className="home-toast-x"
          aria-label="Bỏ qua thông báo"
          onClick={() => {
            setToast(false);
            document.title = titleRef.current;
            later(() => ring.current(), 5000);
          }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div ref={windowRef} role="dialog" aria-label="Ảnh vừa nhận" tabIndex={-1} className={`home-photo ${photo === 'none' ? '' : 'on'} ${received ? 'got' : ''} ${photo === 'full' ? 'max' : ''}`}>
        <div className="home-photo-bar">Ảnh<span aria-hidden="true">–□×</span></div>
        <div className="home-photo-view">
          <div>
            <img src={PHOTO_URL} alt="" className="low" />
            <img src={PHOTO_URL} alt="Ly cà phê sữa đá bên bờ sông, cạnh chùm chìa khóa" className="hi" />
          </div>
        </div>
        <div className="home-photo-foot">{photo === 'loaded' || photo === 'full' ? '05/12/2026 21:14' : 'Đang nhận từ điện thoại đã kết nối…'}</div>
      </div>
    </>
  );
}
