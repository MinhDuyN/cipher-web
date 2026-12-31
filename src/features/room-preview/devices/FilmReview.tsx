import { useState } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, RotateCcw, X } from 'lucide-react';

/** Nút lùi, tới và xem lại chỉ để kiểm tra trên máy nhà. Trang mở từ tên miền thật thì không có. */
export const canReviewFilms = (hostname: string): boolean => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
export const FILM_REVIEW = typeof window !== 'undefined' && canReviewFilms(window.location.hostname);

/** Lùi một câu, tới một câu; ở câu cuối thì nút tới thành xem lại từ đầu. */
export function FilmStepButtons({ index, count, file, voiced, onGo }: {
  index: number;
  count: number;
  /** Tên tệp giọng đọc của câu này, để biết cần làm lại tệp nào. */
  file: string;
  voiced: boolean;
  onGo: (index: number) => void;
}) {
  if (!FILM_REVIEW) return null;
  const isLast = index === count - 1;
  const button = 'flex h-11 w-11 items-center justify-center rounded-full bg-black/80 hover:bg-black disabled:opacity-40';
  return (
    <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 text-white">
      <button type="button" onClick={() => onGo(index - 1)} disabled={index === 0} aria-label="Lùi một câu" title="Lùi một câu" className={button}><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>
      <button type="button" onClick={() => onGo(isLast ? 0 : index + 1)} aria-label={isLast ? 'Xem lại từ đầu' : 'Tới một câu'} title={isLast ? 'Xem lại từ đầu' : 'Tới một câu'} className={button}>
        {isLast ? <RotateCcw className="h-5 w-5" aria-hidden="true" /> : <ChevronRight className="h-6 w-6" aria-hidden="true" />}
      </button>
      {/* Tên tệp chỉ để người làm game soát lời, nên bản build không có. */}
      {import.meta.env.DEV && <p className="rounded-full bg-black/80 px-3.5 py-1.5 text-sm leading-5 tabular-nums">{index + 1}/{count}<span className="max-sm:hidden"> · {file}{voiced ? '' : ', chưa có tiếng'}</span></p>}
    </div>
  );
}

/** Danh sách các đoạn dẫn chuyện đã xem, mở lại lúc nào cũng được. */
export function FilmReviewMenu({ films, onOpen }: { films: readonly { readonly key: string; readonly title: string }[]; onOpen: (key: string) => void }) {
  const [open, setOpen] = useState(false);
  if (!FILM_REVIEW) return null;
  return (
    <div className="fixed bottom-[3px] left-2 z-[65] text-[15px] leading-5 text-[#1b1f24] max-md:bottom-16">
      {open && (
        <ul aria-label="Các đoạn dẫn chuyện" className="mb-3 w-[260px] rounded-[8px] bg-white p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.35)]">
          {films.map((film) => (
            <li key={film.key}><button type="button" onClick={() => { setOpen(false); onOpen(film.key); }} className="min-h-11 w-full rounded-[6px] px-3 text-left hover:bg-[#e6eef7]">{film.title}</button></li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex h-10 items-center gap-2 rounded-[6px] bg-white/90 px-3 font-semibold hover:bg-white max-md:h-11">
        {open ? <X className="h-4.5 w-4.5" aria-hidden="true" /> : <Clapperboard className="h-4.5 w-4.5" aria-hidden="true" />}
        Xem lại dẫn chuyện
      </button>
    </div>
  );
}
