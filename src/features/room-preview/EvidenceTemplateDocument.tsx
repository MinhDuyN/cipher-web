import {
  createContext,
  Fragment,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

type Block = {
  t: string;
  text?: string;
  sub?: string;
  left?: string[];
  date?: string;
  rows?: string[][];
  who?: string[];
  time?: string;
};
type Page = Block[];

interface HighlightContextValue {
  readonly phrases: readonly string[];
  readonly onRemove?: (phrase: string) => void;
}

const HighlightContext = createContext<HighlightContextValue>({ phrases: [] });

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function HighlightedText({ text }: { text: unknown }): ReactNode {
  const { phrases, onRemove } = useContext(HighlightContext);
  if (text === null || text === undefined) return null;
  const raw = String(text);
  if (!raw || phrases.length === 0) return raw;

  const sorted = [...phrases]
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (sorted.length === 0) return raw;

  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const segments = raw.split(pattern);
  if (segments.length <= 1) return raw;

  return segments.map((seg, idx) => {
    const matchedPhrase = sorted.find(
      (phrase) => phrase.toLowerCase() === seg.toLowerCase(),
    );
    if (!matchedPhrase) {
      return <Fragment key={idx}>{seg}</Fragment>;
    }
    return (
      <mark
        key={idx}
        data-no-zoom="true"
        onClick={
          onRemove
            ? (event) => {
                event.stopPropagation();
                onRemove(matchedPhrase);
              }
            : undefined
        }
        title={onRemove ? 'Đã tô sáng · Nhấn để bỏ tô đoạn này' : undefined}
        className={[
          'ev-user-highlight',
          onRemove ? 'cursor-pointer hover:brightness-95' : '',
        ].join(' ')}
      >
        {seg}
      </mark>
    );
  });
}

function ht(value: unknown): ReactNode {
  return <HighlightedText text={value} />;
}

function Paper({
  children,
  pageNumber,
  pageCount,
  docCode,
}: {
  children: ReactNode;
  pageNumber: number;
  pageCount: number;
  docCode?: string;
}) {
  return (
    <article
      className="relative rounded-[2px] border border-[#dad3c5] bg-[#f6f3ec] px-6 pt-7 pb-6 text-[14.5px] leading-[1.72] text-[#1c1b18] shadow-[0_14px_38px_rgba(0,0,0,0.42)] sm:px-11 sm:pt-9 sm:pb-7"
      style={{ fontFamily: 'var(--font-dossier)' }}
    >
      {/* Archival corner staple mark via decorative bar */}
      <div className="pointer-events-none absolute top-4 left-5 h-[2px] w-5 -rotate-[24deg] rounded-full bg-[#7c8087] shadow-[0_1px_0_rgba(255,255,255,0.75)]" />
      {children}
      <footer className="mt-8 flex items-center justify-between border-t border-[#cec7b8] pt-3 text-[11px] text-[#5c5850]">
        <span className="italic">
          {docCode ? `Hồ sơ lưu trữ · ${docCode}` : 'Hồ sơ điều tra lưu trữ'}
        </span>
        <span className="font-medium">
          Trang {pageNumber}/{pageCount}
        </span>
      </footer>
    </article>
  );
}

function SignatureMark({ name }: { name: string }) {
  const cleaned = String(name)
    .replace(/^[^:]+:\s*/, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const shortName = words.length <= 2 ? words.join(' ') : words.slice(-2).join(' ');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 54"
      className="mx-auto mt-1 h-11 w-36 text-[#1c3f94]"
      fill="none"
    >
      <path
        d="M52 44c26-6 58-7 92-3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.75"
      />
      <text
        x="92"
        y="34"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: 'var(--font-handwriting)' }}
        fontSize="22"
      >
        {shortName}
      </text>
    </svg>
  );
}

function RoundSeal({ label, compact = false }: { label: string; compact?: boolean }) {
  const sealName = label.replace(/^Dấu tròn\s*:?\s*/i, '').trim();
  return (
    <div
      className={[
        ' flex rotate-[-8deg] items-center justify-center rounded-full border-[2.5px] border-double border-[#b3261e]/85 p-1 text-center text-[#b3261e]/90 select-none',
        compact ? 'h-20 w-20' : 'mx-auto h-24 w-24',
      ].join(' ')}
      aria-label={label}
    >
      <div className="flex h-full w-full items-center justify-center rounded-full border border-[#b3261e]/75 px-1.5">
        <span className="font-sans text-[8.5px] font-bold tracking-tight uppercase leading-[1.25]">
          DẤU TRÒN
          <br />
          {sealName}
        </span>
      </div>
    </div>
  );
}

function Signatures({ names }: { names: string[] }) {
  const entries = names.filter((name) => !/^Trang\s+\d+\s*\/\s*\d+$/i.test(name.trim()));
  if (entries.length === 0) return null;

  const seals = entries.filter((name) => /^Dấu tròn\b/i.test(name.trim()));
  const signers = entries.filter((name) => !/^Dấu tròn\b/i.test(name.trim()));

  if (signers.length === 0 && seals.length > 0) {
    return (
      <div className="flex justify-end pt-5">
        {seals.map((seal, idx) => (
          <RoundSeal key={idx} label={seal} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={[
        'grid gap-6 pt-6 text-center',
        signers.length >= 2 ? 'sm:grid-cols-2' : 'justify-items-end',
      ].join(' ')}
    >
      {signers.map((rawSigner, index) => {
        const colonIdx = rawSigner.indexOf(':');
        const roleLabel =
          colonIdx > 0 ? rawSigner.slice(0, colonIdx).trim() : 'NGƯỜI KÝ XÁC NHẬN';
        const fullName =
          colonIdx > 0 ? rawSigner.slice(colonIdx + 1).trim() : rawSigner.trim();
        const attachSeal = index === signers.length - 1 && seals.length > 0;

        return (
          <div key={`${rawSigner}-${index}`} className="relative min-w-[200px]">
            <p className="text-[12.5px] font-bold uppercase tracking-wide text-[#181715]">
              {ht(roleLabel)}
            </p>
            <p className="text-[11.5px] italic text-[#555149]">(Ký, ghi rõ họ tên)</p>
            <div className="relative mx-auto flex min-h-[62px] w-48 items-center justify-center">
              {attachSeal && (
                <div className="pointer-events-none absolute -left-2 top-0 opacity-85">
                  <RoundSeal label={seals[0]} compact />
                </div>
              )}
              <SignatureMark name={fullName} />
            </div>
            {/* Chữ ký không rõ tên: nét ký đã ghi "(đã ký)", không lặp lại bên dưới. */}
            {fullName !== '(đã ký)' && (
              <p className="mt-0.5 text-[13.5px] font-semibold text-[#181715]">
                {ht(fullName)}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 text-[14.5px] leading-[1.74]">
      {blocks.map((block, index) => {
        if (block.t === 'letterhead') {
          const agencyLines = block.left ?? [];
          const numberLine = agencyLines.find((l) => /^số\s*:/i.test(l.trim()));
          const orgLines = agencyLines.filter((l) => l !== numberLine);
          return (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 border-b border-[#b7b0a2] pb-3.5 text-center text-[12.5px] leading-5 sm:grid-cols-[44%_56%]"
            >
              <div>
                {orgLines.map((line, lIdx) => (
                  <p
                    key={lIdx}
                    className={
                      lIdx === orgLines.length - 1
                        ? 'font-bold uppercase tracking-tight'
                        : 'uppercase tracking-tight text-[#2b2925]'
                    }
                  >
                    {ht(line)}
                  </p>
                ))}
                <div className="mx-auto my-1 h-[1px] w-20 bg-[#4e4b45]" />
                {numberLine && (
                  <p className="text-[12px] text-[#35322d]">{ht(numberLine)}</p>
                )}
              </div>
              <div>
                <p className="font-bold uppercase tracking-tight">
                  CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                </p>
                <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
                <div className="mx-auto my-1 h-[1px] w-32 bg-[#3d3a35]" />
                {block.date && (
                  <p className="mt-1 text-[12.5px] italic text-[#35322d]">
                    {ht(block.date)}
                  </p>
                )}
              </div>
            </div>
          );
        }
        if (block.t === 'title') {
          return (
            <div key={index} className="pt-2 pb-1 text-center">
              <h2 className="text-[18px] font-bold uppercase leading-7 tracking-tight text-[#141310] sm:text-[19.5px]">
                {ht(block.text)}
              </h2>
              {block.sub && (
                <p className="mt-1 text-[13px] italic text-[#45413a]">
                  ({ht(block.sub)})
                </p>
              )}
            </div>
          );
        }
        if (block.t === 'h') {
          return (
            <h3
              key={index}
              className="pt-2 text-[14.5px] font-bold uppercase tracking-tight text-[#151412]"
            >
              {ht(block.text)}
            </h3>
          );
        }
        if (block.t === 'table' || block.t === 'rx') {
          const rows = block.rows ?? [];
          const hasHeaderRow = rows.length > 2 && (rows[0]?.length ?? 0) >= 2;
          return (
            <div key={index} className="overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px] leading-[1.6]">
                <tbody>
                  {rows.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className={
                        hasHeaderRow && rowIndex === 0
                          ? 'bg-[#e8e2d4]/80 font-bold text-[#171613]'
                          : 'even:bg-[#efeae0]/40'
                      }
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={[
                            'break-words border border-[#969083] px-3 py-2 align-top',
                            !hasHeaderRow && cellIndex === 0 && row.length === 2
                              ? 'w-[30%] font-semibold text-[#24221e]'
                              : '',
                          ].join(' ')}
                        >
                          {ht(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.t === 'sign') {
          return <Signatures key={index} names={block.who ?? []} />;
        }
        return (
          <p key={index} className="text-justify sm:text-left">
            {ht(block.text)}
          </p>
        );
      })}
    </div>
  );
}

function FloorPlan({ data, docCode }: { data: any; docCode?: string }) {
  const plan = data?.plan ?? data;
  const [layers, setLayers] = useState({ cameras: true, furniture: true, paths: true, details: true });
  const size = Array.isArray(plan?.size) && plan.size.length === 2 ? plan.size : [12, 9];
  const width = Number(size[0]) || 12;
  const height = Number(size[1]) || 9;
  const point = (value: any) => Array.isArray(value) ? value : [0, 0];
  const line = (from: any, to: any, className: string) => {
    const [x1, y1] = point(from);
    const [x2, y2] = point(to);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} className={className} />;
  };
  const cameraSector = (camera: any) => {
    const [x, y] = point(camera.at);
    const angle = Number(camera.angle ?? 0);
    const fov = Math.min(150, Math.max(10, Number(camera.fov ?? 50)));
    const range = Math.min(Math.max(width, height) * 1.4, Number(camera.range ?? 3));
    const start = ((angle - fov / 2) * Math.PI) / 180;
    const end = ((angle + fov / 2) * Math.PI) / 180;
    const samples = Array.from({ length: 13 }, (_, index) => {
      const current = start + ((end - start) * index) / 12;
      return `${x + Math.cos(current) * range},${y + Math.sin(current) * range}`;
    });
    return `${x},${y} ${samples.join(' ')}`;
  };
  const toggle = (key: keyof typeof layers) =>
    setLayers((current) => ({ ...current, [key]: !current[key] }));

  return (
    <section
      className="rounded-[2px] border border-[#c9c7bd] bg-[#f7f6f1] p-3 text-[#1c2430] shadow-[0_16px_42px_rgba(0,0,0,0.48)] sm:p-4"
      style={{ fontFamily: 'var(--font-sans)' }}
      aria-label="Sơ đồ mặt bằng"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-2 border-[#1c2430] px-3 py-2 text-xs">
        <strong className="font-bold uppercase">{ht(plan?.title ?? 'Sơ đồ mặt bằng')}</strong>
        <span>{ht([plan?.code, plan?.by, plan?.date].filter(Boolean).join(' · '))}</span>
      </header>
      <div className="my-2 flex flex-wrap gap-1.5 text-[11px]">
        {([
          ['cameras', 'Vùng camera'],
          ['furniture', 'Nội thất'],
          ['paths', 'Lối đi'],
          ['details', 'Cửa, cửa sổ & chú thích'],
        ] as const).map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center gap-1 border border-[#9aa3ad] bg-white px-2 py-1">
            <input type="checkbox" checked={layers[key]} onChange={() => toggle(key)} />
            {label}
          </label>
        ))}
      </div>
      <div className="overflow-auto border border-[#c9c7bd] bg-white">
        <svg
          viewBox={`-0.5 -0.5 ${width + 1} ${height + 1}`}
          className="block h-auto min-w-[560px] w-full"
          role="img"
          aria-label={plan?.title ?? 'Sơ đồ mặt bằng'}
        >
          <defs>
            <marker id="floorplan-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0L10 5L0 10z" fill="#1d5fa8" />
            </marker>
          </defs>
          <rect x="0" y="0" width={width} height={height} fill="#fff" />
          {(plan?.rooms ?? []).map((room: any, index: number) => (
            <g key={`room-${index}`}>
              <rect x={room.x} y={room.y} width={room.w} height={room.h} fill={room.fill ?? '#f2f0e8'} stroke="#b8b4a9" strokeWidth="0.035" />
              <text x={room.x + room.w / 2} y={room.y + room.h / 2} textAnchor="middle" dominantBaseline="middle" fontSize=".28" className="fill-[#1c2430] font-semibold">{room.name}</text>
            </g>
          ))}
          {(layers.cameras ? plan?.cameras ?? [] : []).map((camera: any, index: number) => (
            <polygon key={`camera-field-${index}`} points={cameraSector(camera)} fill="#e8a317" fillOpacity=".16" stroke="#b87d00" strokeWidth=".025" />
          ))}
          {(layers.furniture ? plan?.furniture ?? [] : []).map((item: any, index: number) => (
            <g key={`furniture-${index}`}>
              <rect x={item.x} y={item.y} width={item.w} height={item.h} fill="#dedbd2" stroke="#6b675c" strokeWidth=".025" />
              <text x={item.x + item.w / 2} y={item.y + item.h / 2} textAnchor="middle" dominantBaseline="middle" fontSize=".22" className="fill-[#1c2430]">{item.name}</text>
            </g>
          ))}
          {(plan?.walls ?? []).map((wall: any, index: number) => (
            <g key={`wall-${index}`}>{line(wall.from, wall.to, wall.type === 'partition' ? 'stroke-[#4d463c] stroke-[0.07]' : 'stroke-[#1c2430] stroke-[0.13]')}</g>
          ))}
          {(layers.details ? plan?.windows ?? [] : []).map((window: any, index: number) => (
            <g key={`window-${index}`}>{line(window.from, window.to, 'stroke-[#2b86c5] stroke-[0.11]')}<text x={point(window.from)[0]} y={point(window.from)[1] - .12} fontSize=".22" className="fill-[#1c2430]">{window.id}</text></g>
          ))}
          {(layers.details ? plan?.doors ?? [] : []).map((door: any, index: number) => (
            <g key={`door-${index}`}>{line(door.from, door.to, door.kind === 'main' ? 'stroke-[#8a2f1d] stroke-[0.1]' : 'stroke-[#5b4a3a] stroke-[0.08]')}<text x={(point(door.from)[0] + point(door.to)[0]) / 2} y={(point(door.from)[1] + point(door.to)[1]) / 2 - .12} fontSize=".22" className="fill-[#1c2430]">{door.id}</text></g>
          ))}
          {(layers.cameras ? plan?.cameras ?? [] : []).map((camera: any, index: number) => {
            const [x, y] = point(camera.at);
            return <g key={`camera-${index}`}><circle cx={x} cy={y} r=".1" fill="#b87d00" /><text x={x} y={y - .18} textAnchor="middle" fontSize=".22" className="fill-[#1c2430] font-semibold">{camera.id}</text></g>;
          })}
          {(layers.details ? plan?.sensors ?? [] : []).map((sensor: any, index: number) => {
            const [x, y] = point(sensor.at);
            return <g key={`sensor-${index}`}><rect x={x - .07} y={y - .07} width=".14" height=".14" fill="#7a3fa0" /><text x={x + .18} y={y + .05} fontSize=".22" className="fill-[#1c2430]">{sensor.id}</text></g>;
          })}
          {(layers.paths ? plan?.paths ?? [] : []).map((path: any, index: number) => (
            <g key={`path-${index}`}>
              <polyline points={(path.points ?? []).map((item: any) => point(item).join(',')).join(' ')} fill="none" stroke="#1d5fa8" strokeWidth=".045" strokeDasharray=".16 .1" markerEnd="url(#floorplan-arrow)" />
              {path.points?.length > 0 && <text x={point(path.points[0])[0]} y={point(path.points[0])[1] - .18} fontSize=".22" className="fill-[#174f8e] font-semibold">{path.label}</text>}
            </g>
          ))}
          {(plan?.measures ?? []).map((measure: any, index: number) => (
            <g key={`measure-${index}`}>
              {line(measure.from, measure.to, 'stroke-[#1c2430] stroke-[0.025]')}
              <text x={(point(measure.from)[0] + point(measure.to)[0]) / 2} y={(point(measure.from)[1] + point(measure.to)[1]) / 2 - .08} textAnchor="middle" fontSize=".2" className="fill-[#1c2430]">{measure.label ?? ''}</text>
            </g>
          ))}
          {(layers.details ? plan?.annotations ?? [] : []).map((annotation: any, index: number) => {
            const [x, y] = point(annotation.at);
            return <text key={`annotation-${index}`} x={x} y={y} fontSize=".26" className="fill-[#1c2430] font-semibold">{annotation.text}</text>;
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#485363]">
        <span>▬ Tường</span><span>▬ Cửa chính</span><span className="text-[#2b86c5]">▬ Cửa sổ</span><span className="text-[#b87d00]">● Camera</span><span className="text-[#7a3fa0]">■ Cảm biến</span>
      </div>
      {(plan?.notes?.length ?? 0) > 0 && <p className="mt-2 border-t border-[#d2cfc5] pt-2 text-[11px] leading-relaxed text-[#526071]">{plan.notes.map((note: string) => String(note)).join(' ')}</p>}
      <footer className="mt-3 flex items-center justify-between border-t border-[#cec7b8] pt-2 text-[10px] text-[#5c5850]">
        <span className="italic">Hồ sơ lưu trữ · {docCode ?? plan?.code ?? 'EV003'}</span>
        <span>Sơ đồ phác họa · Không theo tỷ lệ</span>
      </footer>
    </section>
  );
}

function Photo({ data, assetUrl }: { data: any; assetUrl?: string | null }) {
  const photo = data?.p ?? data;
  const tags = Array.isArray(photo?.tags) ? photo.tags : [];
  const tagValue = (tag: any, index: number) =>
    Array.isArray(tag)
      ? index === 0 ? tag[0] : index === 1 ? tag[1] : index === 2 ? tag[2] : tag[3]
      : index === 0 ? tag?.n : index === 1 ? tag?.x : index === 2 ? tag?.y : tag?.label;
  return (
    <div
      className="rounded-[2px] border border-[#ddd7ca] bg-[#faf8f2] p-3.5 text-[#1c1b18] shadow-[0_16px_42px_rgba(0,0,0,0.48)] sm:p-5"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="relative aspect-[4/3] overflow-hidden border border-[#cfcac0] bg-[#22272e]">
        <AssetImage
          src={assetUrl ?? null}
          alt={photo?.title ?? 'Ảnh hiện trường'}
          className="absolute inset-0 h-full w-full object-cover"
          fallback={
            <div className="absolute inset-0 flex items-center justify-center text-sm text-[#9aa5b1]">
              Ảnh tư liệu hiện không khả dụng
            </div>
          }
        />
        {tags.map((tag: any, index: number) => (
          <span
            key={index}
            className="absolute flex h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#111827] bg-[#facc15] px-1.5 font-mono text-xs font-extrabold text-[#111827] shadow-md"
            style={{ left: `${tagValue(tag, 1)}%`, top: `${tagValue(tag, 2)}%` } as CSSProperties}
          >
            {tagValue(tag, 0)}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#e2ddd2] pb-2.5">
        <p className="font-dossier text-[15px] font-bold text-[#191815]">
          {ht(photo?.title)}
        </p>
        {photo?.time && (
          <span className="shrink-0 font-mono text-xs font-medium text-[#5f5a52]">
            {ht(photo.time)}
          </span>
        )}
      </div>
      {tags.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 text-[13px] sm:grid-cols-2">
          {tags.map((tag: any, index: number) => (
            <div key={index} className="flex items-start gap-2 leading-relaxed text-[#25231f]">
              <span className="mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-[#111827]/40 bg-[#facc15] px-1 font-mono text-[11px] font-bold text-[#111827]">
                {tagValue(tag, 0)}
              </span>
              <span>{ht(tagValue(tag, 3))}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Chat({ data, activePage, assets }: { data: any; activePage?: number | null; assets: readonly PlayerAssetRef[] }) {
  const allParts: any[] = Array.isArray(data?.parts)
    ? data.parts
    : Array.isArray(data?.data?.parts)
      ? data.data.parts
      : [data];
  const parts =
    typeof activePage === 'number' && allParts[activePage]
      ? [allParts[activePage]]
      : allParts;

  return (
    <div className="space-y-5" style={{ fontFamily: 'var(--font-sans)' }}>
      {parts.map((part, partIndex) => {
        const partData = part?.data ?? part;
        const chat =
          partData?.chat ??
          part?.chat ??
          (Array.isArray(partData?.blocks) ? partData : null);
        if (part?.mau === 'mau-cuoc-goi-sms') {
          return (
            <section key={`${part.label ?? 'sms'}-${partIndex}`} className="space-y-3">
              {part.label && (
                <p className="font-mono text-[11px] font-semibold tracking-wider text-brass uppercase">
                  {ht(part.label)}
                </p>
              )}
              <SmsLog data={partData} />
            </section>
          );
        }
        if (!chat) return null;
        const isZalo = /\bzalo\b/i.test(
          `${part?.label ?? ''} ${chat.title ?? ''} ${chat.sub ?? ''}`,
        );
        const deviceOwner =
          typeof chat.me === 'string' && chat.me.trim().length > 0
            ? chat.me.trim()
            : null;

        if (isZalo) {
          return (
            <section
              key={`${part.label ?? chat.title}-${partIndex}`}
              className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-[#b9c6d8] bg-[#e2e8f0] text-[13.5px] text-[#141b24] shadow-2xl"
            >
              {/* Evidence metadata bar: explicitly tells player whose phone was screenshotted */}
              {(part.label || deviceOwner) && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0052cc] bg-[#072b61] px-4 py-2 text-[11px] text-white">
                  {part.label && (
                    <span className="font-mono font-semibold tracking-wide text-[#ffd97d]">
                      {ht(part.label)}
                    </span>
                  )}
                  {deviceOwner && (
                    <span className="rounded bg-white/15 px-2 py-0.5 font-sans text-[11px] font-semibold text-white">
                      📱 Chụp màn hình từ máy: {ht(deviceOwner)}
                    </span>
                  )}
                </div>
              )}

              {/* Phone status bar */}
              {(chat.clock || chat.battery) && (
                <div className="flex items-center justify-between bg-[#005ae0] px-4 py-1 font-mono text-[10.5px] text-white/90">
                  <span>{chat.clock ?? ''}</span>
                  <span>4G · Zalo {chat.battery ? `· Pin ${chat.battery}` : ''}</span>
                </div>
              )}

              {/* Zalo signature blue top bar */}
              <div className="bg-[#0068ff] px-4 py-3 text-white shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-bold text-white">{ht(chat.title)}</p>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase">
                    Zalo
                  </span>
                </div>
                {chat.sub && (
                  <p className="mt-0.5 text-xs text-white/85">{ht(chat.sub)}</p>
                )}
              </div>

              {/* Zalo chat canvas */}
              <div className="space-y-2.5 p-4">
                {chat.blocks?.map((block: any, index: number) => {
                  if (block.t === 'day') {
                    return (
                      <div key={index} className="py-1 text-center">
                        <span className="rounded-full bg-[#cbd5e1] px-3 py-0.5 font-mono text-[11px] font-medium text-[#334155]">
                          {ht(block.text)}
                        </span>
                      </div>
                    );
                  }
                  const isMe = block.from === 'me';
                  const senderLabel =
                    block.sender ??
                    (block.from &&
                    block.from !== 'me' &&
                    block.from !== 'them' &&
                    block.from !== 'other'
                      ? block.from
                      : null);

                  return (
                    <div
                      key={index}
                      className={
                        isMe
                          ? 'ml-10 rounded-2xl rounded-tr-xs border border-[#9fd6f5] bg-[#d5f1ff] px-3.5 py-2.5 text-[#111827] shadow-2xs'
                          : 'mr-10 rounded-2xl rounded-tl-xs border border-[#d1d9e4] bg-white px-3.5 py-2.5 text-[#111827] shadow-2xs'
                      }
                    >
                      {!isMe && senderLabel && (
                        <div className="mb-1 text-xs font-bold text-[#005ae0]">
                          {ht(senderLabel)}
                        </div>
                      )}
                      {isMe && block.sender && (
                        <div className="mb-1 text-right text-[11px] font-semibold text-[#0369a1]">
                          {ht(block.sender)}
                        </div>
                      )}
                      {block.text !== '[Hình ảnh]' && (
                        <div className="leading-relaxed">{ht(block.text)}</div>
                      )}
                      {block.attachmentEvidenceId && assets[0] && (
                        <AssetImage
                          src={getValidatedAssetDeliveryUrl(assets[0])}
                          alt="Ảnh được gửi trong tin nhắn Zalo"
                          className="mt-2 max-h-[360px] max-w-full rounded-lg border border-[#cbd5e1] object-contain"
                          fallback={
                            <div className="mt-2 flex h-36 w-56 items-center justify-center rounded-lg border border-[#cbd5e1] bg-[#dbe4ee] text-xs text-[#526071]">
                              Ảnh đính kèm không khả dụng
                            </div>
                          }
                        />
                      )}
                      <div className="mt-1.5 flex items-center justify-end gap-1 font-mono text-[10.5px] text-[#526071]">
                        <span>{ht(block.time)}</span>
                        {block.st && <span>· {block.st}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        }

        return (
          <section
            key={`${part.label ?? chat.title}-${partIndex}`}
            className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-[#313b48] bg-[#111720] text-[13.5px] text-[#e8eef5] shadow-2xl"
          >
            {(part.label || deviceOwner) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e3a] bg-[#0c1118] px-4 py-2">
                {part.label && (
                  <span className="font-mono text-[10.5px] font-semibold tracking-wider text-brass-soft uppercase">
                    {ht(part.label)}
                  </span>
                )}
                {deviceOwner && (
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#e2e8f0]">
                    📱 Máy trích xuất: {ht(deviceOwner)}
                  </span>
                )}
              </div>
            )}
            <div className="border-b border-[#26303d] bg-[#161e2a] px-4 py-3">
              <p className="text-[14.5px] font-semibold text-white">{ht(chat.title)}</p>
              {chat.sub && (
                <p className="mt-0.5 text-xs text-[#95a3b5]">{ht(chat.sub)}</p>
              )}
            </div>
            <div className="space-y-2.5 p-4">
              {chat.blocks?.map((block: any, index: number) => {
                if (block.t === 'day') {
                  return (
                    <div key={index} className="py-1.5 text-center">
                      <span className="rounded-full bg-[#1c2532] px-3 py-0.5 font-mono text-[11px] text-[#c9a36a]">
                        {ht(block.text)}
                      </span>
                    </div>
                  );
                }
                const isMe = block.from === 'me';
                const senderLabel =
                  block.sender ??
                  (block.from &&
                  block.from !== 'me' &&
                  block.from !== 'them' &&
                  block.from !== 'other'
                    ? block.from
                    : null);
                return (
                  <div
                    key={index}
                    className={
                      isMe
                        ? 'ml-10 rounded-xl rounded-tr-xs border border-[#2d624d] bg-[#1d4636] px-3.5 py-2.5'
                        : 'mr-10 rounded-xl rounded-tl-xs border border-[#2d3746] bg-[#1c2430] px-3.5 py-2.5'
                    }
                  >
                    {!isMe && senderLabel && (
                      <div className="mb-1 text-xs font-semibold text-brass-soft">
                        {ht(senderLabel)}
                      </div>
                    )}
                    <div className="leading-relaxed">{ht(block.text)}</div>
                    <div className="mt-1.5 font-mono text-[10.5px] text-[#9fb0c4]">
                      {ht(block.time)} {block.st ? `· ${block.st}` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function SmsLog({ data }: { data: any }) {
  const record = data?.d ?? data?.data?.d ?? data;
  return (
    <div
      className="mx-auto max-w-xl overflow-hidden rounded-xl border border-[#cfd6de] bg-[#f4f6f8] text-[#1e252d] shadow-xl"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <header className="bg-[#1e5b94] px-4 py-3 text-white">
        <p className="text-[15px] font-semibold">{ht(record?.title)}</p>
        <p className="mt-0.5 text-xs text-white/80">{ht(record?.sec)}</p>
      </header>
      <section className="p-4">
        <h3 className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
          Nhật ký cuộc gọi
        </h3>
        <div className="divide-y divide-[#dde3ea] rounded-lg border border-[#cfd6de] bg-white">
          {record?.call?.map((call: string[], index: number) => (
            <div
              key={index}
              className="grid grid-cols-[3.5rem_1fr] items-center gap-x-2 gap-y-0.5 px-3 py-2.5 text-[13px] sm:grid-cols-[6.5rem_1fr_auto]"
            >
              <span className="font-mono text-xs text-[#526071] tabular-nums">
                {ht(call[0])}
              </span>
              <span className="font-medium text-[#1b222a]">{ht(call[2])}</span>
              <span
                className={`col-start-2 sm:col-start-auto ${
                  call[1] === 'missed'
                    ? 'font-semibold text-[#b91c1c]'
                    : 'font-mono text-xs text-[#526071]'
                }`}
              >
                {call[1] === 'missed' ? 'Cuộc gọi nhỡ' : ht(call[3])}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="border-t border-[#d5dce4] p-4">
        <h3 className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
          Tin nhắn SMS
        </h3>
        <div className="space-y-2.5">
          {record?.sms?.map((message: string[], index: number) => (
            <article
              key={index}
              className="rounded-lg border border-[#d4dbe3] bg-white p-3 shadow-2xs"
            >
              <div className="flex justify-between gap-2 border-b border-[#eef1f5] pb-1.5 text-xs">
                <span className="font-semibold text-[#1e3a5f]">{ht(message[1])}</span>
                <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
                  {ht(message[0])}
                </span>
              </div>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#1e252d]">
                {ht(message[2])}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function CameraFrames({
  data,
  assets,
  activePage,
  expandedFrames,
}: {
  data: any;
  assets: readonly PlayerAssetRef[];
  activePage?: number | null;
  expandedFrames?: boolean;
}) {
  const record = data?.data ?? data;
  const camera = record?.cam ?? record;
  const blocks = camera?.blocks ?? [];
  const allFrames: Array<{
    frame: any;
    asset: PlayerAssetRef | undefined;
    index: number;
  }> = blocks
    .filter((block: any) => block.t === 'frame')
    .map((frame: any, index: number) => ({ frame, asset: assets[index], index }));
  const logs = blocks.filter((block: any) => block.t === 'log');

  const visibleFrames =
    typeof activePage === 'number' && allFrames[activePage]
      ? [allFrames[activePage]]
      : allFrames;
  const singleColumn = expandedFrames || visibleFrames.length === 1;

  return (
    <div className="space-y-5" style={{ fontFamily: 'var(--font-sans)' }}>
      {camera?.app && (
        <div className="flex items-center justify-between rounded border border-[#2f3846] bg-[#131922] px-4 py-2.5 font-mono text-xs text-[#c5d0de]">
          <span>{ht(camera.app)}</span>
          <span className="text-[11px] text-brass-soft">
            {allFrames.length} khung hình trích xuất
          </span>
        </div>
      )}
      <div className={singleColumn ? 'space-y-5' : 'grid gap-4 sm:grid-cols-2'}>
        {visibleFrames.map(({ frame, asset, index }) => (
          <figure
            key={`${frame.cam}-${frame.time}-${index}`}
            className="overflow-hidden rounded-[3px] border border-[#dad4c7] bg-[#faf8f2] text-[#1b1a17] shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#252d38] bg-[#141920] px-3.5 py-2 font-mono text-[11.5px] text-[#e5ebf3]">
              <span className="font-semibold">{ht(frame.cam)}</span>
              <span className="text-[#f3d08e] tabular-nums">{ht(frame.time)}</span>
            </div>
            <div className="p-2 pb-0">
              <AssetImage
                src={getValidatedAssetDeliveryUrl(asset)}
                alt={`${frame.cam} · ${frame.time}`}
                className="aspect-[4/3] w-full border border-[#cfcac0] object-cover"
                fallback={
                  <div className="flex aspect-[4/3] items-center justify-center bg-[#1c222b] font-mono text-xs text-[#8f9ba8]">
                    Ảnh camera hiện không khả dụng
                  </div>
                }
              />
            </div>
            {frame.corner && (
              <figcaption className="px-3.5 py-2.5 text-[13px] leading-relaxed text-[#262420]">
                {ht(frame.corner)}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      {(activePage == null || activePage === allFrames.length - 1 || visibleFrames.length === allFrames.length) &&
        logs.map((log: any, logIndex: number) => (
          <section
            key={logIndex}
            className="overflow-hidden rounded-[3px] border border-[#d6d0c3] bg-[#f6f3ec] text-[#1c1b18] shadow-xl"
          >
            <h3 className="border-b border-[#cec7b8] bg-[#eae5d9] px-4 py-2.5 font-mono text-xs font-bold tracking-wide text-[#2b2720] uppercase">
              {ht(log.title)}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <tbody>
                  {log.rows?.map((row: string[], rowIndex: number) => (
                    <tr
                      key={rowIndex}
                      className="border-b border-[#ddd6c7] last:border-0 even:bg-[#efeae0]/45"
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={[
                            'px-3.5 py-2.5 align-top',
                            cellIndex === 0
                              ? 'whitespace-nowrap font-mono text-xs font-semibold text-[#33302a] tabular-nums'
                              : 'text-[#1f1d1a]',
                          ].join(' ')}
                        >
                          {ht(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {log.note && (
              <p className="border-t border-[#cec7b8] bg-[#efeae0]/60 px-4 py-2.5 text-xs italic leading-relaxed text-[#4d4941]">
                {ht(log.note)}
              </p>
            )}
          </section>
        ))}
    </div>
  );
}

function Testimony({ data, activePage }: { data: any; activePage?: number | null }) {
  const record = data?.data ?? data;
  const pages: any[][] = Array.isArray(record?.pages) ? record.pages : [];
  const entries = pages
    .map((questions, index) => ({ questions, index }))
    .filter(({ index }) => activePage == null || index === activePage);

  let questionOffset = 0;
  const pageOffsets = pages.map((qList) => {
    const start = questionOffset;
    questionOffset += Array.isArray(qList) ? qList.length : 0;
    return start;
  });

  return (
    <div className="space-y-6">
      {entries.map(({ questions, index }) => (
        <Paper
          key={index}
          pageNumber={index + 1}
          pageCount={pages.length}
          docCode={record.no}
        >
          {index === 0 && (
            <>
              <div className="grid grid-cols-1 gap-3 border-b border-[#b7b0a2] pb-3.5 text-center text-[12.5px] leading-5 sm:grid-cols-[44%_56%]">
                <div>
                  {(record.agency ?? []).map((line: string, aIdx: number) => (
                    <p
                      key={aIdx}
                      className={
                        aIdx === (record.agency?.length ?? 1) - 1
                          ? 'font-bold uppercase tracking-tight'
                          : 'uppercase tracking-tight text-[#2b2925]'
                      }
                    >
                      {ht(line)}
                    </p>
                  ))}
                  <div className="mx-auto my-1 h-[1px] w-20 bg-[#4e4b45]" />
                  {record.no && (
                    <p className="text-[12px] text-[#35322d]">Số: {ht(record.no)}</p>
                  )}
                </div>
                <div>
                  <p className="font-bold uppercase tracking-tight">
                    CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                  </p>
                  <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
                  <div className="mx-auto my-1 h-[1px] w-32 bg-[#3d3a35]" />
                </div>
              </div>
              <header className="space-y-1 pt-5 pb-4 text-center">
                <h2 className="text-[19px] font-bold uppercase tracking-tight text-[#141310]">
                  {ht(record.title)}
                </h2>
                {record.sub && (
                  <p className="text-[13px] italic text-[#45413a]">({ht(record.sub)})</p>
                )}
              </header>
              <p className="mb-3.5 text-[14px] leading-[1.72]">
                Hồi <b>{ht(record.start)}</b>, tại {ht(record.place)}. Điều tra viên / Cán bộ ghi lời khai: <b>{ht(record.officer)}</b>.
              </p>
              <table className="w-full border-collapse text-[13.5px] leading-[1.6]">
                <tbody>
                  {[
                    ['Họ và tên người khai', record.person?.name],
                    ['Năm sinh / Tuổi', record.person?.born],
                    ['Nghề nghiệp / Chức vụ', record.person?.job],
                    ['Nơi cư trú / Lưu trú', record.person?.address],
                    ['Tư cách tham gia & Liên hệ', record.person?.role],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <tr key={String(label)} className="even:bg-[#efeae0]/40">
                        <td className="w-[31%] border border-[#969083] px-3 py-2 font-bold text-[#22201c]">
                          {label}
                        </td>
                        <td className="border border-[#969083] px-3 py-2">
                          {ht(value)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {record.opening && (
                <p className="mt-4 text-[14px] italic leading-[1.7] text-[#33302b]">
                  {ht(record.opening)}
                </p>
              )}
            </>
          )}

          {index > 0 && (
            <div className="mb-5 flex items-center justify-between border-b border-[#b7b0a2] pb-2.5 text-xs italic text-[#555149]">
              <span>
                {ht(record.title)} · {ht(record.person?.name)}
              </span>
              <span>
                Trang {index + 1}/{pages.length}
              </span>
            </div>
          )}

          <div className="space-y-4 py-5">
            {questions.map((entry, questionIndex) => {
              const qNum = (pageOffsets[index] ?? 0) + questionIndex + 1;
              return (
                <div key={questionIndex} className="space-y-1.5 text-[14.5px] leading-[1.75]">
                  <p>
                    <b className="text-[#141310]">Câu hỏi {qNum}:</b> {ht(entry.q)}
                  </p>
                  <p className="whitespace-pre-line pl-3 border-l-2 border-[#cfc8b8] text-[#1c1b18]">
                    <b className="text-[#141310]">Trả lời:</b> {ht(entry.a)}
                  </p>
                </div>
              );
            })}
          </div>
          {index === pages.length - 1 && (
            <>
              {record.closing && (
                <p className="border-t border-[#cec7b8] pt-3.5 text-[13.5px] italic leading-[1.7] text-[#33302b]">
                  {ht(record.closing)}
                </p>
              )}
              <div className="grid grid-cols-2 gap-6 pt-6 text-center text-[12.5px]">
                <div>
                  <p className="font-bold uppercase">NGƯỜI KHAI</p>
                  <p className="text-[11.5px] italic text-[#555149]">
                    (Đã đọc lại, công nhận đúng và ký tên)
                  </p>
                  <SignatureMark name={record.person?.name ?? record.initials ?? ''} />
                  <p className="mt-0.5 text-[13.5px] font-semibold">
                    {ht(record.person?.name ?? record.initials)}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase">CÁN BỘ GHI LỜI KHAI</p>
                  <p className="text-[11.5px] italic text-[#555149]">(Ký, ghi rõ họ tên)</p>
                  <SignatureMark name={record.officer ?? ''} />
                  <p className="mt-0.5 text-[13.5px] font-semibold">{ht(record.officer)}</p>
                </div>
              </div>
            </>
          )}
        </Paper>
      ))}
    </div>
  );
}

function SystemLog({ data }: { data: any }) {
  const record = data?.data ?? data;
  return (
    <article
      className="overflow-hidden rounded-[3px] border border-[#d5cfc2] bg-[#f7f5ef] text-[#1b222a] shadow-[0_14px_38px_rgba(0,0,0,0.42)]"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <header className="border-b border-[#ccc5b7] bg-[#eae6dc] px-5 py-4">
        <p className="font-mono text-xs font-bold tracking-wider text-[#1e293b] uppercase">
          {ht(record.app)}
        </p>
        <p className="mt-1 text-[13px] font-medium text-[#334155]">{ht(record.device)}</p>
        <p className="mt-1.5 font-mono text-[11.5px] text-[#526071] tabular-nums">
          {ht(record.range)}
        </p>
      </header>
      {Array.isArray(record.cards) && record.cards.length > 0 && (
        <div className="grid gap-2.5 p-4 sm:grid-cols-3">
          {record.cards.map((card: string[], index: number) => (
            <div
              key={index}
              className="rounded border border-[#d3cdc0] bg-white/85 px-3.5 py-2.5 text-xs"
            >
              <p className="text-[#5b6572]">{ht(card[0])}</p>
              <p className="mt-1 text-[13px] font-bold text-[#17202a]">{ht(card[1])}</p>
            </div>
          ))}
        </div>
      )}
      {record.filter && (
        <div className="flex flex-wrap gap-2 border-y border-[#d3cdc0] bg-[#f0ece3] px-4 py-2.5 font-mono text-[10.5px]">
          {record.filter.map((filter: string, index: number) => (
            <span
              key={index}
              className="rounded border border-[#b9b3a6] bg-white px-2 py-0.5 text-[#334155]"
            >
              {ht(filter)}
            </span>
          ))}
        </div>
      )}
      <div className="overflow-x-auto p-4">
        <table className="w-full border-collapse text-left text-[13px]">
          <tbody>
            {record.rows?.map((row: string[], rowIndex: number) => (
              <tr
                key={rowIndex}
                className="border-b border-[#dcd6c9] last:border-0 hover:bg-[#ece7dc]/60"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={[
                      'px-2.5 py-2.5 align-top',
                      cellIndex === 0
                        ? 'whitespace-nowrap font-mono text-xs font-medium text-[#334155] tabular-nums'
                        : '',
                    ].join(' ')}
                  >
                    {cellIndex === 4 ? (
                      <span
                        className={
                          cell === 'wn' || cell === 'warn'
                            ? 'inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900'
                            : cell === 'err' || cell === 'error' || cell === 'Từ chối'
                              ? 'inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-900'
                              : 'inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900'
                        }
                      >
                        {cell === 'wn' || cell === 'warn'
                          ? 'Cảnh báo'
                          : cell === 'err' || cell === 'error'
                            ? 'Lỗi / Từ chối'
                            : cell === 'ok'
                              ? 'Thành công'
                              : ht(cell)}
                      </span>
                    ) : (
                      ht(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {record.foot && (
        <footer className="border-t border-[#ccc5b7] bg-[#ece8de] px-5 py-3 text-xs italic leading-relaxed text-[#47505c]">
          {ht(record.foot)}
        </footer>
      )}
    </article>
  );
}

function parseTranscriptSeconds(timeStr: string): number {
  const parts = String(timeStr).split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0] ?? 0;
}

function AudioVideoTranscript({
  data,
  assets,
}: {
  data: any;
  assets: readonly PlayerAssetRef[];
}) {
  const mediaRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mediaFailed, setMediaFailed] = useState(false);
  const record = data?.m ?? data?.data?.m ?? data;
  const isVideo = record?.kind === 'video';
  const mediaAsset = assets.find((asset) => asset.category === 'audio') ?? assets[0];
  const mediaUrl = mediaAsset ? getValidatedAssetDeliveryUrl(mediaAsset) : null;
  const lines: any[][] = Array.isArray(record?.lines) ? record.lines : [];

  const handleSeek = (timeStr: string) => {
    const el = isVideo ? videoRef.current : mediaRef.current;
    if (!el) return;
    try {
      el.currentTime = parseTranscriptSeconds(timeStr);
      void el.play().catch(() => {});
    } catch {
      // ignore media seek errors before metadata loads
    }
  };

  return (
    <div
      className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#2b333d] bg-[#171b20] text-[#dfe5ea] shadow-xl"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0f1215] px-4 py-2.5 text-xs text-[#9aa6b0]">
        <span className="font-medium text-[#e6edf5]">{ht(record?.title)}</span>
        <span className="font-mono text-[11px] uppercase">
          {isVideo ? 'Video' : 'Âm thanh'}
        </span>
      </div>

      <div className="space-y-3 border-b border-[#232a31] p-4">
        {mediaUrl && !mediaFailed ? (
          isVideo ? (
            <video
              ref={videoRef}
              controls
              preload="metadata"
              src={mediaUrl}
              onError={() => setMediaFailed(true)}
              className="w-full rounded bg-black"
            />
          ) : (
            <audio
              ref={mediaRef}
              controls
              preload="metadata"
              src={mediaUrl}
              onError={() => setMediaFailed(true)}
              className="w-full"
            />
          )
        ) : (
          <div className="flex aspect-[16/4] items-center justify-center rounded border border-[#303844] bg-[#101419] px-4 text-center font-mono text-xs text-[#8f9ba5]">
            {mediaFailed
              ? 'Tệp âm thanh/video hiện không tải được.'
              : 'Chưa có tệp phát trực tiếp; sử dụng bản gỡ băng bên dưới.'}
          </div>
        )}

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#8f9ba5]">
          {record?.dur && <span>Thời lượng: {ht(record.dur)}</span>}
          {record?.device && <span>Nguồn: {ht(record.device)}</span>}
        </div>
      </div>

      <div className="divide-y divide-[#232a31] px-3 py-2">
        {lines.map((line, index) => {
          const time = String(line?.[0] ?? '');
          const speaker = String(line?.[1] ?? '');
          const text = String(line?.[2] ?? '');
          const isNote = Boolean(line?.[3]);
          return (
            <button
              key={`${time}-${index}`}
              type="button"
              data-no-zoom="true"
              onClick={() => handleSeek(time)}
              className={[
                'flex w-full items-start gap-3 px-2 py-2 text-left text-sm leading-relaxed transition-colors hover:bg-[#202830]',
                isNote ? 'italic text-[#8f9ba5]' : 'text-[#dfe5ea]',
              ].join(' ')}
            >
              <span className="w-12 shrink-0 font-mono text-xs text-[#7aa7d6]">{ht(time)}</span>
              <span className="w-24 shrink-0 text-xs font-medium text-[#9bb0c3]">
                {ht(speaker)}
              </span>
              <span className="min-w-0 flex-1">{ht(text)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function formatVnd(amount: number): string {
  return `${amount < 0 ? '−' : ''}${Math.abs(amount).toLocaleString('vi-VN')}`;
}

function BankStatement({ data }: { data: any }) {
  const st = data?.st ?? data?.data?.st ?? data?.data ?? data;
  const open = Number(st?.open ?? 0);
  const rows: any[][] = Array.isArray(st?.rows) ? st.rows : [];
  const info: any[][] = Array.isArray(st?.info) ? st.info : [];
  const stamp: string[] = Array.isArray(st?.stamp) ? st.stamp : [];

  let runningBalance = open;
  let totalDebit = 0;
  let totalCredit = 0;
  const computedRows = rows.map((row) => {
    const amount = Number(row?.[2] ?? 0);
    runningBalance += amount;
    if (amount < 0) totalDebit -= amount;
    else totalCredit += amount;
    return {
      time: String(row?.[0] ?? ''),
      desc: String(row?.[1] ?? ''),
      amount,
      balance: runningBalance,
    };
  });

  return (
    <article
      className="relative overflow-hidden rounded-[2px] border border-[#d6d1c6] bg-[#fbfaf7] p-6 text-[13.5px] leading-relaxed text-[#1b1f24] shadow-[0_14px_38px_rgba(0,0,0,0.42)] sm:p-9"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-[#0f5c63] pb-3">
        <b className="text-xl tracking-wide text-[#0f5c63]">{ht(st?.bank)}</b>
        <span className="text-right text-xs text-[#4b5560]">
          {ht(st?.bankSub)}
          {st?.no && (
            <>
              <br />
              Số: {ht(st.no)}
            </>
          )}
        </span>
      </div>

      <h3 className="mt-5 text-center font-dossier text-lg font-bold uppercase text-[#1b1f24]">
        {ht(st?.title)}
      </h3>
      {st?.sub && <p className="mt-1 text-center text-xs text-[#4b5560]">{ht(st.sub)}</p>}

      {info.length >= 2 && (
        <table className="mt-4 w-full border-collapse text-xs">
          <tbody>
            {[0, 2].map((idx) => {
              const left = info[idx];
              const right = info[idx + 1];
              if (!left && !right) return null;
              return (
                <tr key={idx}>
                  <td className="w-[18%] py-1.5 pr-2 text-[#4b5560]">{ht(left?.[0])}</td>
                  <td className="py-1.5 pr-4 font-semibold">
                    {left?.[1] === null ? formatVnd(open) : ht(left?.[1])}
                  </td>
                  <td className="w-[18%] py-1.5 pr-2 text-[#4b5560]">{ht(right?.[0])}</td>
                  <td className="py-1.5 font-semibold">
                    {right?.[1] === null ? formatVnd(open) : ht(right?.[1])}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-[#0f5c63] text-left text-white">
              <th className="px-2.5 py-2 font-semibold">Thời gian</th>
              <th className="px-2.5 py-2 font-semibold">Nội dung giao dịch</th>
              <th className="px-2.5 py-2 text-right font-semibold">Ghi nợ</th>
              <th className="px-2.5 py-2 text-right font-semibold">Ghi có</th>
              <th className="px-2.5 py-2 text-right font-semibold">Số dư</th>
            </tr>
          </thead>
          <tbody>
            {computedRows.map((row, index) => (
              <tr key={index} className="border-b border-[#d9dee3] even:bg-[#f3f5f4]">
                <td className="whitespace-nowrap px-2.5 py-2.5 align-top font-mono text-xs tabular-nums">
                  {ht(row.time)}
                </td>
                <td className="px-2.5 py-2.5 align-top leading-relaxed">{ht(row.desc)}</td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-mono text-xs text-[#991b1b] tabular-nums">
                  {row.amount < 0 ? formatVnd(-row.amount) : ''}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-mono text-xs font-semibold text-[#065f46] tabular-nums">
                  {row.amount > 0 ? formatVnd(row.amount) : ''}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-mono text-xs tabular-nums">
                  {formatVnd(row.balance)}
                </td>
              </tr>
            ))}
            <tr className="border-t-2 border-[#0f5c63] bg-[#eef4f4] font-bold">
              <td colSpan={2} className="px-2.5 py-2.5">
                Tổng phát sinh · Số dư cuối kỳ
              </td>
              <td className="whitespace-nowrap px-2.5 py-2.5 text-right font-mono text-xs tabular-nums">
                {formatVnd(totalDebit)}
              </td>
              <td className="whitespace-nowrap px-2.5 py-2.5 text-right font-mono text-xs tabular-nums">
                {formatVnd(totalCredit)}
              </td>
              <td className="whitespace-nowrap px-2.5 py-2.5 text-right font-mono text-xs tabular-nums">
                {formatVnd(runningBalance)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {st?.note && (
        <p className="mt-4 pr-24 text-xs leading-relaxed text-[#4b5560]">{ht(st.note)}</p>
      )}

      {stamp.length > 0 && (
        <div className="mt-4 flex justify-end">
          <div className="flex h-24 w-24 -rotate-12 items-center justify-center rounded-full border-[3px] border-double border-[#b3261e] p-1 text-center text-[9.5px] font-bold text-[#b3261e] opacity-85">
            <span>
              {stamp[0]}
              {stamp[1] && (
                <>
                  <br />
                  {stamp[1]}
                </>
              )}
            </span>
          </div>
        </div>
      )}

      <footer className="mt-5 flex justify-between border-t border-[#d9dee3] pt-2.5 text-[11px] text-[#4b5560]">
        <span>Số: {st?.no}</span>
        <span>Trang 1/1</span>
      </footer>
    </article>
  );
}

function HandwrittenNotes({
  data,
  activePage,
}: {
  data: any;
  activePage?: number | null;
}) {
  const allPages: any[] = Array.isArray(data?.pages)
    ? data.pages
    : Array.isArray(data?.data?.pages)
      ? data.data.pages
      : [];
  const entries = allPages
    .map((page, index) => ({ page, index }))
    .filter(({ index }) => activePage == null || index === activePage);

  return (
    <div className="space-y-6">
      {entries.map(({ page, index: pageIndex }) => {
        const paper =
          page?.paper === 'sticky'
            ? 'sticky'
            : page?.paper === 'plain'
              ? 'plain'
              : 'ruled';
        const paperClass =
          paper === 'sticky'
            ? 'mx-auto max-w-sm border border-[#e5cc58] bg-[#ffe97a] p-6 shadow-xl'
            : paper === 'plain'
              ? 'mx-auto max-w-xl border border-[#ded8ca] bg-[#faf8f2] p-8 shadow-xl'
              : 'relative mx-auto max-w-xl border border-[#ded8ca] bg-[#fdfbf4] py-7 pr-7 pl-14 shadow-xl';

        const ruledStyle: CSSProperties =
          paper === 'ruled'
            ? {
                color: page?.ink ?? '#1c2b45',
                backgroundImage:
                  'repeating-linear-gradient(transparent 0 33px, rgba(132, 162, 196, 0.45) 33px 34px)',
                backgroundPosition: '0 26px',
                fontFamily: 'var(--font-handwriting)',
              }
            : {
                color: page?.ink ?? '#1c2b45',
                fontFamily: 'var(--font-handwriting)',
              };

        return (
          <article key={pageIndex} className={paperClass} style={ruledStyle}>
            {paper === 'ruled' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-10 w-[1.5px] bg-[#df7a7a]/75"
              />
            )}
            <div className="space-y-1.5 text-[20px] leading-[34px]">
              {page?.blocks?.map((block: any, idx: number) => {
                if (block.t === 'dt') {
                  return (
                    <div
                      key={idx}
                      className="text-right text-[16px] font-medium text-[#5c574f]"
                    >
                      {ht(block.text)}
                    </div>
                  );
                }
                if (block.t === 'sg') {
                  return (
                    <div key={idx} className="pt-2 text-right text-[23px] font-semibold">
                      {ht(block.text)}
                    </div>
                  );
                }
                if (block.t === 's') {
                  return (
                    <div key={idx} className="line-through decoration-2 opacity-75">
                      {ht(block.text)}
                    </div>
                  );
                }
                if (block.t === 'i') {
                  return (
                    <div key={idx} className="-mt-1 text-[17px] text-[#9b2226]">
                      {ht(block.text)}
                    </div>
                  );
                }
                if (block.t === 'blot') {
                  return (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="pointer-events-none absolute h-20 w-20 rounded-full opacity-30"
                      style={{
                        left: `${block.x ?? 50}%`,
                        top: `${block.y ?? 50}%`,
                        background: 'radial-gradient(#7a4a1e, transparent 70%)',
                      }}
                    />
                  );
                }
                return (
                  <div key={idx} className="break-words">
                    {ht(block.text)}
                  </div>
                );
              })}
            </div>
            {allPages.length > 1 && (
              <div className="mt-4 text-right font-sans text-[11px] text-[#6e6a61]">
                Trang sổ {pageIndex + 1}/{allPages.length}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function EmailDocument({
  data,
  activePage,
}: {
  data: any;
  activePage?: number | null;
}) {
  const m = data?.m ?? data?.data?.m ?? data?.data ?? data;
  const allMails: any[] = Array.isArray(m?.mails) ? m.mails : [];
  const mails =
    typeof activePage === 'number' && allMails[activePage]
      ? [allMails[activePage]]
      : allMails;

  return (
    <div
      className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#cfd6df] bg-[#f2f4f8] text-[#1c2430] shadow-xl"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="flex items-center justify-between bg-[#223047] px-4 py-2.5 text-xs text-white">
        <span className="font-semibold">{ht(m?.app ?? 'Hộp thư điện tử')}</span>
        <span className="text-white/75">
          {allMails.length > 1 ? `${allMails.length} thư trích xuất` : 'Bản trích xuất hồ sơ'}
        </span>
      </div>
      <div className="space-y-3.5 p-3.5">
        {mails.map((mail, index) => (
          <article key={index} className="rounded-md border border-[#d2d9e2] bg-white shadow-2xs">
            <header className="border-b border-[#e4e9f0] px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15.5px] font-bold text-[#151c26]">
                  {ht(mail?.subject)}
                </h3>
                {mail?.flag && (
                  <span className="rounded-full bg-[#fde9c8] px-2.5 py-0.5 text-[11px] font-semibold text-[#7a5200]">
                    {ht(mail.flag)}
                  </span>
                )}
              </div>
              <dl className="mt-2.5 space-y-1 text-[12.5px]">
                {[
                  ['Từ', mail?.from],
                  ['Đến', mail?.to],
                  ['Cc', mail?.cc],
                  ['Bcc', mail?.bcc],
                  ['Ngày', mail?.date],
                ]
                  .filter(([, value]) => Boolean(value))
                  .map(([label, value]) => (
                    <div key={String(label)} className="flex gap-2">
                      <dt className="w-12 shrink-0 font-medium text-[#647080]">{label}:</dt>
                      <dd className="min-w-0 break-words text-[#1f2937]">{ht(value)}</dd>
                    </div>
                  ))}
              </dl>
            </header>
            <div className="space-y-2.5 px-4 py-4 text-[14px] leading-[1.7] text-[#1c2430]">
              {(Array.isArray(mail?.body) ? mail.body : []).map((para: string, pIdx: number) => (
                <p key={pIdx}>{ht(para)}</p>
              ))}
            </div>
            {mail?.quote && (
              <blockquote className="mx-4 mb-3.5 border-l-[3px] border-[#c5cdd8] pl-3 text-xs leading-relaxed text-[#5b6676]">
                {ht(mail.quote)}
              </blockquote>
            )}
            {Array.isArray(mail?.att) && mail.att.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-[#edf1f6] px-4 py-3">
                {mail.att.map((att: any[], aIdx: number) => (
                  <span
                    key={aIdx}
                    className="rounded border border-[#cfd6df] bg-[#f4f6fa] px-2.5 py-1 font-mono text-[11.5px] text-[#334155]"
                  >
                    📎 {ht(att?.[0])} {att?.[1] ? `· ${att[1]}` : ''}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export function EvidenceTemplateDocument({
  item,
  assetUrl,
  activePage = null,
  highlights,
  onRemoveHighlight,
  expandedFrames = false,
}: {
  item: {
    code?: string;
    template?: string;
    templateData?: any;
    assets?: readonly PlayerAssetRef[];
  };
  assetUrl?: string | null;
  activePage?: number | null;
  highlights?: readonly string[];
  onRemoveHighlight?: (phrase: string) => void;
  expandedFrames?: boolean;
}) {
  const highlightCtx = useMemo<HighlightContextValue>(
    () => ({
      phrases: highlights ?? [],
      onRemove: onRemoveHighlight,
    }),
    [highlights, onRemoveHighlight],
  );

  const data = item.templateData;
  if (!data) return null;

  const renderBody = () => {
    const topParts = Array.isArray(data.parts)
      ? data.parts
      : Array.isArray(data.data?.parts)
        ? data.data.parts
        : null;
    if (topParts) {
      let photoIndex = 0;
      const entries: Array<{
        part: any;
        template: string | undefined;
        photoAsset: PlayerAssetRef | undefined;
        index: number;
      }> = topParts.map((part: any, index: number) => {
        const template = part?.mau ?? item.template;
        const photoAsset =
          template === 'mau-anh-hien-truong' ? item.assets?.[photoIndex++] : undefined;
        return { part, template, photoAsset, index };
      });
      const visibleEntries =
        typeof activePage === 'number' && entries[activePage]
          ? [entries[activePage]]
          : entries;

      return (
        <div className="space-y-6">
          {visibleEntries.map(({ part, template, photoAsset, index }) => {
            const partData = part?.data ?? part;
            return (
              <section key={`${part.label ?? template}-${index}`} className="space-y-3">
                {part.label && (
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-brass uppercase">
                    {ht(part.label)}
                  </p>
                )}
                <EvidenceTemplateDocument
                  item={{
                    code: item.code,
                    template,
                    templateData: partData,
                    assets: photoAsset ? [photoAsset] : item.assets,
                  }}
                  assetUrl={
                    photoAsset ? getValidatedAssetDeliveryUrl(photoAsset) : assetUrl
                  }
                  highlights={highlights}
                  onRemoveHighlight={onRemoveHighlight}
                  expandedFrames={expandedFrames}
                />
              </section>
            );
          })}
        </div>
      );
    }

    if (item.template === 'mau-bien-ban-loi-khai') {
      return <Testimony data={data} activePage={activePage} />;
    }
    if (item.template === 'mau-nhat-ky-he-thong') {
      return <SystemLog data={data} />;
    }
    if (item.template === 'mau-anh-hien-truong') {
      return <Photo data={data.data ?? data} assetUrl={assetUrl} />;
    }
    if (item.template === 'mau-camera-giam-sat') {
      return (
        <CameraFrames
          data={data.data ?? data}
          assets={item.assets ?? []}
          activePage={activePage}
          expandedFrames={expandedFrames}
        />
      );
    }
    if (item.template === 'mau-tin-nhan-chat') {
      return <Chat data={data} activePage={activePage} assets={item.assets ?? []} />;
    }
    if (item.template === 'mau-cuoc-goi-sms') {
      return <SmsLog data={data.data ?? data} />;
    }
    if (item.template === 'mau-ghi-am-video') {
      return <AudioVideoTranscript data={data} assets={item.assets ?? []} />;
    }
    if (item.template === 'mau-sao-ke-ngan-hang') {
      return <BankStatement data={data} />;
    }
    if (item.template === 'mau-thu-tay-so-ghi-chep') {
      return <HandwrittenNotes data={data} activePage={activePage} />;
    }
    if (item.template === 'mau-email') {
      return <EmailDocument data={data} activePage={activePage} />;
    }
    if (item.template === 'mau-so-do-mat-bang') {
      return <FloorPlan data={data.data?.plan ?? data.plan} docCode={data.id ?? item.code} />;
    }

    const rawPages: unknown[] = data.data?.pages ?? data.pages ?? [];
    const pages: Page[] = rawPages.filter((page): page is Page => Array.isArray(page));
    const visiblePages = pages
      .map((page, index) => ({ page, index }))
      .filter(({ index }) => activePage == null || index === activePage);

    return (
      <div className="space-y-6">
        {visiblePages.map(({ page, index }) => (
          <Paper
            key={index}
            pageNumber={index + 1}
            pageCount={pages.length}
            docCode={data.id ?? item.code}
          >
            <Blocks blocks={page} />
          </Paper>
        ))}
      </div>
    );
  };

  return (
    <HighlightContext.Provider value={highlightCtx}>
      {renderBody()}
    </HighlightContext.Provider>
  );
}
