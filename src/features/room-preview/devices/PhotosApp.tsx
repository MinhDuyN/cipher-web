import { useState } from 'react';
import { ChevronLeft, RotateCcw, Trash2 } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';
import { ht } from '../evidence-templates/highlight';
import { readParts } from './deviceData';

/** Thư viện ảnh: khôi phục ảnh đã xóa, rồi kéo thanh trượt để so bản đã đăng với bản gốc. */
export function PhotosApp({ data, assets }: { data: any; assets: readonly PlayerAssetRef[] }) {
  const parts = readParts(data);
  const photoPart = parts.find((part) => part.template === 'mau-anh-hien-truong');
  const photoData: any = photoPart?.data ?? data;
  const photo = photoData?.p ?? photoData?.data?.p ?? {};
  const notes = parts.filter((part) => part !== photoPart);
  const [step, setStep] = useState<'trash' | 'restored'>('trash');
  /** Phần trăm bề ngang đang hiện, tính từ mép trái. */
  const cropped = Number(photo.cropAt) || 70;
  const [reveal, setReveal] = useState(cropped);
  const url = assets[0] ? getValidatedAssetDeliveryUrl(assets[0]) : null;

  if (step === 'trash') {
    return (
      <div className="flex h-full flex-col bg-[#111315] p-4 font-sans text-base leading-6 text-white">
        <h2 className="text-xl leading-7 font-bold">Đã xóa gần đây</h2>
        <p className="mt-1 text-sm leading-5 text-white/75">1 ảnh phòng kỹ thuật vừa tìm lại được.</p>
        <div className="mt-4 w-40 overflow-hidden rounded-[10px] bg-[#24282c]">
          <AssetImage
            src={url}
            alt=""
            className="aspect-square w-full object-cover opacity-45 blur-[3px]"
            fallback={
              <span className="flex aspect-square items-center justify-center text-white/50">
                <Trash2 className="h-8 w-8" aria-hidden="true" />
              </span>
            }
          />
        </div>
        <button
          type="button"
          onClick={() => setStep('restored')}
          className="mt-4 flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#14181d] hover:bg-[#e3e8ee]"
        >
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          Khôi phục
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#111315] p-4 font-sans text-base leading-6 text-white">
      <button
        type="button"
        onClick={() => setStep('trash')}
        className="-ml-2 flex min-h-11 items-center gap-1 rounded-md pr-3 text-[15px] font-semibold hover:bg-white/10"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        Đã xóa gần đây
      </button>
      <h2 className="mt-1 text-lg leading-[26px] font-bold">{ht(photo.title)}</h2>
      <p className="text-sm leading-5 text-white/75 tabular-nums">{ht(photo.time)}</p>
      <div className="relative mt-3 overflow-hidden rounded-[6px] bg-[repeating-linear-gradient(45deg,#1c2024_0_8px,#24292e_8px_16px)]">
        <div style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }}>
          <AssetImage
            src={url}
            alt={photo.desc ?? photo.title ?? 'Ảnh khôi phục'}
            className="block h-auto w-full"
            fallback={
              <p className="flex aspect-[4/3] items-center justify-center bg-[#30363c] p-5 text-center text-sm leading-[22px]">
                {photo.desc ?? 'Ảnh hiện không khả dụng'}
              </p>
            }
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#ffd166]"
          style={{ left: `calc(${reveal}% - 1px)` }}
        />
      </div>
      <label className="mt-3 block text-sm leading-5">
        <span className="flex justify-between text-white/80">
          <span>Bản đã đăng</span>
          <span>Bản gốc</span>
        </span>
        <input
          type="range"
          min={cropped}
          max={100}
          value={reveal}
          onChange={(event) => setReveal(Number(event.target.value))}
          aria-label="Kéo để so bản đã đăng với bản gốc"
          aria-valuetext={reveal >= 100 ? 'Hiện hết ảnh gốc' : reveal <= cropped ? 'Bản đã đăng' : `Hiện ${reveal}%`}
          className="h-11 w-full accent-[#ffd166]"
        />
      </label>
      {notes.length > 0 && (
        <div className="mt-2 space-y-6 border-t border-white/15 pt-4 [&_article]:min-h-0">
          {notes.map((note) => (
            <section key={note.label}>
              <h3 className="mb-2 text-sm leading-5 font-semibold text-white/80">{note.label}</h3>
              <EvidenceTemplateDocument item={{ template: note.template, templateData: note.data }} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
