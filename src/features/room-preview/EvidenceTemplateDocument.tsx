import type { CSSProperties, ReactNode } from 'react';

type Block = { t: string; text?: string; sub?: string; left?: string[]; date?: string; rows?: string[][]; who?: string[]; from?: string; time?: string; st?: string };
type Page = Block[];

function Paper({ children }: { children: ReactNode }) {
  return <div className="space-y-5 rounded-sm bg-[#f7f4ed] p-6 text-[#17202a] shadow-xl sm:p-9" style={{ fontFamily: 'Georgia, serif' }}>{children}</div>;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return <div className="space-y-3 text-[13px] leading-relaxed">
    {blocks.map((b, i) => {
      if (b.t === 'letterhead') return <div key={i} className="grid grid-cols-2 gap-4 border-b border-[#9da1a5] pb-3 text-center text-[11px] font-semibold whitespace-pre-line"><div>{b.left?.join('\n')}</div><div>{b.date}</div></div>;
      if (b.t === 'title') return <div key={i} className="text-center text-xl font-bold uppercase">{b.text}<div className="text-xs font-normal italic">{b.sub}</div></div>;
      if (b.t === 'h') return <h3 key={i} className="pt-2 text-sm font-bold uppercase">{b.text}</h3>;
      if (b.t === 'table' || b.t === 'rx') return <table key={i} className="w-full border-collapse text-xs"><tbody>{b.rows?.map((r, j) => <tr key={j}>{r.map((cell, k) => <td key={k} className="border border-[#687078] px-2 py-1.5 align-top">{cell}</td>)}</tr>)}</tbody></table>;
      if (b.t === 'sign') return <div key={i} className="grid grid-cols-2 gap-8 pt-5 text-center text-xs italic">{b.who?.map((w, j) => <div key={j}>{w}<div className="mt-8 text-2xl text-blue-700">〰〰</div></div>)}</div>;
      return <p key={i}>{b.text}</p>;
    })}
  </div>;
}

function Photo({ data, assetUrl }: { data: any; assetUrl?: string | null }) {
  const p = data?.p;
  return <div className="rounded-sm bg-[#f7f4ed] p-4 text-[#17202a] shadow-xl" style={{ fontFamily: 'Georgia, serif' }}><div className="flex justify-between text-xs"><span>{p?.title}</span><span>{p?.time}</span></div><div className="relative mt-2 aspect-[4/3] overflow-hidden bg-[#9aa5b1]">{assetUrl ? <img src={assetUrl} alt={p?.title} className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-sm text-[#45515d]">[ảnh: {p?.src}]</div>}{p?.tags?.map((tag: any[], i: number) => <span key={i} className="absolute rounded bg-yellow-400 px-1.5 py-0.5 text-xs font-bold" style={{ left: `${tag[1]}%`, top: `${tag[2]}%` } as CSSProperties}>{tag[0]}</span>)}</div><div className="mt-2 grid grid-cols-2 gap-1 text-xs">{p?.tags?.map((tag: any[], i: number) => <div key={i}><b className="mr-1 rounded bg-yellow-400 px-1">{tag[0]}</b>{tag[3]}</div>)}</div></div>;
}

function Chat({ data }: { data: any }) {
  const chat = data?.chat;
  return <div className="rounded-2xl border border-[#3d4652] bg-[#10151c] p-4 text-sm text-[#e6edf5] shadow-xl"><div className="border-b border-[#303844] pb-3"><b>{chat?.title}</b><div className="text-xs text-[#8e9aaa]">{chat?.sub}</div></div><div className="space-y-2 pt-4">{chat?.blocks?.map((b: any, i: number) => b.t === 'day' ? <div key={i} className="py-2 text-center text-xs text-[#b78a52]">{b.text}</div> : <div key={i} className={b.from === 'me' ? 'ml-8 rounded-lg bg-[#234d3d] p-2' : 'mr-8 rounded-lg bg-[#202832] p-2'}><div>{b.text}</div><div className="mt-1 text-[10px] text-[#9ba7b5]">{b.time} {b.st ?? ''}</div></div>)}</div></div>;
}

export function EvidenceTemplateDocument({ item, assetUrl }: { item: { template?: string; templateData?: any }; assetUrl?: string | null }) {
  const data = item.templateData;
  if (!data) return null;
  if (item.template === 'mau-anh-hien-truong') return <Photo data={data.data} assetUrl={assetUrl} />;
  if (item.template === 'mau-tin-nhan-chat') return <Chat data={data.data} />;
  const pages: Page[] = data.data?.pages ?? [];
  return <div className="space-y-5">{pages.map((page, i) => <Paper key={i}><Blocks blocks={page} /></Paper>)}</div>;
}
