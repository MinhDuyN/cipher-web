import { useState } from 'react';
import { Delete } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import type { Block } from '../evidence-templates/PagedDocument';
import { readKeyboard, suggestNext } from './deviceData';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Ghi chú của máy và bàn phím gợi ý: bấm một gợi ý thì máy đoán tiếp cụm sau. */
export function KeyboardApp({ data }: { data: any }) {
  const keyboard = readKeyboard(data);
  const [typed, setTyped] = useState<readonly string[]>([]);
  const pages: Block[][] = data?.data?.pages ?? data?.pages ?? [];
  const learned = pages.flat().find((block) => block.t === 'table')?.rows ?? [];
  const notes = pages.slice(1).flat();

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#f7f3e8] font-sans text-base leading-[26px] text-[#2a251c]">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {notes.map((block, index) =>
          block.t === 'title' ? (
            <div key={index} className="pt-2">
              <h3 className="text-lg font-bold">{ht(block.text)}</h3>
              {block.sub && <p className="text-sm leading-5 text-[#5f5747]">{ht(block.sub)}</p>}
            </div>
          ) : (
            <p key={index} className="rounded-[10px] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.12)]">
              {ht(block.text)}
            </p>
          ),
        )}
        {learned.length > 0 && (
          <section className="pt-2">
            <h3 className="text-lg font-bold">Từ máy đã học</h3>
            <dl className="mt-2 divide-y divide-[#e6dfcd] rounded-[10px] bg-white px-4 shadow-[0_1px_2px_rgb(0_0_0/0.12)]">
              {learned.slice(1).map(([word, count]) => (
                <div key={word} className="flex justify-between gap-4 py-2">
                  <dt>{ht(word)}</dt>
                  <dd className="text-[#5f5747] tabular-nums">{ht(count)} lần</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      {keyboard && (
        <section aria-label="Bàn phím gợi ý" className="shrink-0 border-t border-[#cfc7b3] bg-[#dcdfe4] text-[#1c2430]">
          <p className="px-3 pt-2 text-sm leading-5 text-[#3c4654]">Bấm gợi ý để xem máy đoán chữ tiếp theo.</p>
          <div className="mx-3 my-2 flex min-h-11 items-center gap-2 rounded-[10px] bg-white pl-3">
            <p aria-live="polite" className="min-w-0 flex-1 py-1.5 break-words">
              {typed.length > 0 ? typed.join(' ') : <span className="text-[#5a6779]">Ghi chú mới</span>}
            </p>
            <button
              type="button"
              onClick={() => setTyped((words) => words.slice(0, -1))}
              disabled={typed.length === 0}
              aria-label="Xóa cụm vừa chọn"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-[#eef2f7] disabled:opacity-40"
            >
              <Delete className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#b4bac3] border-y border-[#b4bac3]">
            {suggestNext(keyboard, typed).map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => setTyped((words) => [...words.slice(-11), word])}
                className="min-h-12 px-2 text-[17px] font-medium hover:bg-white active:bg-white"
              >
                {word}
              </button>
            ))}
          </div>
          <div className="space-y-1.5 px-2 pt-2 pb-3" aria-hidden="true">
            {KEY_ROWS.map((row) => (
              <div key={row} className="flex justify-center gap-1">
                {[...row].map((letter) => (
                  <span
                    key={letter}
                    className="flex h-9 max-w-9 flex-1 items-center justify-center rounded-[5px] bg-white text-[#3c4654] shadow-[0_1px_0_rgb(0_0_0/0.3)] select-none"
                  >
                    {letter}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
