import { useEffect } from 'react';
import { BatteryMedium, Bell, FastForward, Phone, PhoneOff, Wifi } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { playNoticeSound, playShutterSound, playTickSound } from '@/services/roomAudio';

/** Kính lúp cầm tay đặt đúng lên đồng hồ ở góc thanh tác vụ. Trong kính là chính góc đó, phóng to lên. */
export function TimeLens({ clock, fast, closing }: { clock: string; /** Giờ đang chạy nhanh. */ fast: boolean; closing: boolean }) {
  const minutes = Number(clock.slice(11, 13)) * 60 + Number(clock.slice(14, 16));
  const beat = Math.floor(minutes / 7);
  useEffect(() => {
    if (fast) playTickSound(beat % 2 === 0);
  }, [beat, fast]);
  return (
    <div className={`film-lens absolute z-[80] ${closing ? 'film-lens-out' : ''}`}>
      <span className="film-lens-handle" />
      <span className="film-lens-glass">
        <span className="film-lens-view">
          <span className="absolute right-full mr-3 flex gap-2"><Wifi className="h-4 w-4" /><BatteryMedium className="h-5 w-5" /></span>
          <span className="text-right text-[13px] leading-[17px] tabular-nums">{clock.slice(11)}<br />{clock.slice(0, 10)}</span>
          <Bell className="absolute left-full ml-3 h-5 w-5" />
        </span>
      </span>
      {fast && <span className="film-lens-fast"><FastForward className="h-4 w-4" fill="currentColor" />x2</span>}
    </div>
  );
}

/** Số điện thoại ghi dưới giấy tìm người, hiện từng số, rồi bị gạch ngang vì được dặn khoan gọi. */
export function ContactCard({ face, name, role, phone, held, t }: { face: string | null; name: string; role: string; phone: string; held: string; t: number }) {
  const digits = Math.max(0, Math.min(phone.length, Math.floor((t - 700) / 110)));
  const stopped = t >= 3300;
  useEffect(() => {
    playNoticeSound();
  }, []);
  return (
    <div className="film-contact absolute top-[9%] left-1/2 z-[60] w-[min(88%,560px)] rounded-[4px] bg-[#f3ecdd] p-6 text-[#241c14] shadow-[0_30px_80px_rgb(0_0_0/0.65)]">
      <p className="text-[15px] leading-6 font-semibold text-[#8f2418]">Ai thấy ở đâu, gọi giùm</p>
      <div className="mt-4 flex items-center gap-6">
        <AssetImage src={face} alt="" className="h-[168px] w-[132px] shrink-0 border-4 border-white object-cover object-top shadow-[0_4px_14px_rgb(0_0_0/0.3)]" fallback={<span className="flex h-[168px] w-[132px] items-center justify-center bg-white text-5xl">{name.charAt(0)}</span>} />
        <div className="min-w-0">
          <p className="text-[34px] leading-10 font-bold">{name}</p>
          <p className="text-[18px] leading-7">{role}</p>
          <p className="relative mt-3 w-fit text-[30px] leading-10 font-semibold whitespace-nowrap tabular-nums max-sm:text-[23px]">
            {phone.slice(0, digits)}<span className="invisible">{phone.slice(digits)}</span>
            {stopped && <span className="film-strike" />}
          </p>
        </div>
      </div>
      <p className={`mt-5 flex min-h-12 items-center justify-center gap-3 rounded-full text-[18px] font-semibold text-white transition-colors duration-300 ${stopped ? 'bg-[#8f2418]' : 'bg-[#1f7a3f]'}`}>
        {stopped ? <PhoneOff className="h-5 w-5" /> : <Phone className="h-5 w-5" />}{stopped ? held : 'Gọi'}
      </p>
    </div>
  );
}

/** Yên giơ điện thoại lên chụp một tấm: khung ngắm, chớp, rồi tấm ảnh rơi ra khỏi tầm mắt. */
export function PhoneSnap({ url, at, t }: { url: string | null; at: number; t: number }) {
  const shot = t >= at;
  useEffect(() => {
    if (shot) playShutterSound();
  }, [shot]);
  if (t < at - 1700 || t > at + 2600) return null;
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className={`film-phone ${shot ? 'film-phone-shot' : ''}`}>
        <span className="film-phone-view">
          {url && <img src={url} alt="" />}
          {!shot && <span className="film-focus" />}
        </span>
        <span className="film-shutter" />
      </div>
      {shot && <span className="film-snap-flash" />}
    </div>
  );
}
