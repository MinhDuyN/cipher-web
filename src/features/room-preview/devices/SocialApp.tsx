import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, MessageCircle, Reply } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import { readSocialPosts, type FlashComment, type SocialEntry } from './deviceData';

const AVATAR_COLORS = ['#4d6d8f', '#7a5c8a', '#8a6a3f', '#4a7a63', '#96565a'];
const colorOf = (name: string) =>
  AVATAR_COLORS[[...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % AVATAR_COLORS.length];

function Avatar({ name, size = 'h-9 w-9' }: { name: string; size?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${size}`}
      style={{ background: colorOf(name) }}
    >
      {name.trim().split(' ').at(-1)?.charAt(0)}
    </span>
  );
}

type FlashPhase = 'waiting' | 'typing' | 'shown' | 'gone';
/** Mỗi bước kéo dài bao lâu (mili giây) rồi chuyển sang bước nào. */
const FLASH_STEPS = {
  waiting: ['typing', 2500],
  typing: ['shown', 2500],
  shown: ['gone', 7000],
} as const;

function wasFlashSeen(key: string): boolean {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

/**
 * Bình luận biến mất: chỉ bắt đầu khi phần bình luận đang trên màn hình, và chỉ một lần mỗi lượt chơi.
 * Đóng ứng dụng trước khi nó hiện thì lần sau mở lại vẫn thấy.
 */
function useFlashComment(flash: FlashComment | null, key: string) {
  const [phase, setPhase] = useState<FlashPhase>(() => (flash && !wasFlashSeen(key) ? 'waiting' : 'gone'));
  const [inView, setInView] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (phase !== 'waiting' || !anchor) return;
    const observer = new IntersectionObserver((entries) => setInView(entries.at(-1)?.isIntersecting ?? false));
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [phase]);

  useEffect(() => {
    if (phase === 'gone' || (phase === 'waiting' && !inView)) return;
    if (phase === 'shown') {
      try {
        window.localStorage.setItem(key, '1');
      } catch {
        // Trình duyệt không cho lưu thì lần mở sau hiện lại, không ảnh hưởng gì khác.
      }
    }
    const [next, delay] = FLASH_STEPS[phase];
    const timer = window.setTimeout(() => setPhase(next), delay);
    return () => window.clearTimeout(timer);
  }, [phase, inView, key]);

  return { phase, anchorRef };
}

const stampOf = ({ time, day }: SocialEntry) => `${time} · ${day}`;

function Comment({ author, text, quote, stamp }: { author: string; text: string; quote?: string; stamp: string }) {
  return (
    <li className="flex gap-2">
      <Avatar name={author} size="h-8 w-8 text-sm" />
      <div className="min-w-0">
        <div className="w-fit max-w-full rounded-[14px] bg-[#eef1f5] px-3 py-2">
          <p className="text-sm leading-5 font-semibold">{ht(author)}</p>
          {quote && (
            <p className="flex items-center gap-1 text-sm leading-5 text-[#4a5666]">
              <Reply className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {ht(quote)}
            </p>
          )}
          <p className="break-words whitespace-pre-line">{ht(text)}</p>
        </div>
        <p className="mt-0.5 pl-3 text-[13px] leading-5 text-[#4a5666] tabular-nums">{ht(stamp)}</p>
      </div>
    </li>
  );
}

/** Trang cá nhân: bài mới nhất ở trên, bình luận nằm dưới từng bài. */
export function SocialApp({ data, flashKey }: { data: unknown; flashKey: string }) {
  const { owner, bio, captured, posts, flash } = readSocialPosts(data);
  const { phase, anchorRef } = useFlashComment(flash, flashKey);
  return (
    <div className="min-h-full bg-[#e8ebf0] pb-6 font-sans text-base leading-6 text-[#1c2430]">
      <header className="bg-white pb-4 text-center">
        <div className="h-20 bg-[linear-gradient(120deg,#5c7a96,#a9b7a0)]" aria-hidden="true" />
        <div className="-mt-9 flex justify-center">
          <span className="rounded-full border-4 border-white">
            <Avatar name={owner} size="h-[72px] w-[72px] text-2xl" />
          </span>
        </div>
        <h2 className="mt-1 text-xl leading-7 font-bold">{owner}</h2>
        {bio && <p className="px-4 text-sm leading-5 text-[#4a5666]">{ht(bio)}</p>}
        {captured && <p className="mt-1 px-4 text-sm leading-5 font-semibold">{ht(captured)}</p>}
      </header>
      <ol className="mt-2 space-y-2">
        {posts.map((post, postIndex) => {
          const live = postIndex === 0 ? flash : null;
          const count = post.comments.length + (live && phase === 'shown' ? 1 : 0);
          return (
            <li key={`${post.day}-${post.time}`} className="bg-white px-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={post.author} />
                <div className="min-w-0">
                  <p className="leading-5 font-semibold">{ht(post.author)}</p>
                  <p className="text-sm leading-5 text-[#4a5666] tabular-nums">{ht(stampOf(post))}</p>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line">{ht(post.text)}</p>
              {post.photo && (
                <p className="mt-3 flex items-center gap-3 rounded-[10px] bg-[#d9dde3] px-4 py-6 text-sm leading-5 text-[#36424f]">
                  <ImageIcon className="h-7 w-7 shrink-0" aria-hidden="true" />
                  {ht(post.photo)}
                </p>
              )}
              {count > 0 && (
                <p className="mt-3 flex items-center gap-1.5 border-t border-[#dbe1ea] pt-3 text-sm leading-5 text-[#4a5666]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {count} bình luận
                </p>
              )}
              {post.comments.length > 0 && (
                <ul className="mt-2 space-y-2.5">
                  {post.comments.map((comment, index) => (
                    <Comment key={index} {...comment} stamp={stampOf(comment)} />
                  ))}
                </ul>
              )}
              {live && (
                <div ref={anchorRef} role="status">
                  {phase === 'typing' && (
                    <p className="mt-2.5 text-sm leading-5 text-[#4a5666] italic">Có người đang viết bình luận…</p>
                  )}
                  {phase === 'shown' && (
                    <ul className="mt-2.5">
                      <Comment author={live.author} text={live.text} stamp="Vừa xong" />
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
