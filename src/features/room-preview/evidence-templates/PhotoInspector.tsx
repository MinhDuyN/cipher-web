import { useContext, useState, type ReactNode } from 'react';
import { FileSearch, RotateCcw, SlidersHorizontal, ZoomIn } from 'lucide-react';
import { PreviewContext } from './paper';

export interface PhotoRevealOverlay {
  text: string;
  x?: number;
  y?: number;
  minBrightness?: number;
  minContrast?: number;
  rotate?: number;
  className?: string;
}

export type PhotoExifMetadata = Record<string, string | number | boolean | null | undefined>;

const EXIF_LABELS: Record<string, string> = {
  device: 'Thiết bị',
  software: 'Phần mềm',
  createDate: 'Ngày chụp gốc',
  modifyDate: 'Ngày chỉnh sửa',
  gps: 'Tọa độ GPS',
  gpsOriginal: 'GPS gốc',
  sourceNote: 'Ghi chú tệp',
  resolution: 'Độ phân giải',
  flash: 'Đèn flash',
  comment: 'Nhận xét EXIF',
};

const ZOOM_STEPS = [1, 1.5, 2, 3] as const;

export function hasPhotoInspector(meta: { exif?: PhotoExifMetadata; inspectable?: boolean; revealOverlay?: PhotoRevealOverlay | PhotoRevealOverlay[] } | null | undefined): boolean {
  if (!meta) return false;
  return Boolean(meta.inspectable || meta.revealOverlay || (meta.exif && Object.keys(meta.exif).length > 0));
}

function overlayOpacity(
  overlay: PhotoRevealOverlay,
  brightness: number,
  contrast: number,
): number {
  const minB = overlay.minBrightness ?? 160;
  const minC = overlay.minContrast ?? 110;
  const bProgress = minB <= 100 ? 1 : Math.max(0, Math.min(1, (brightness - (minB - 40)) / 40));
  const cProgress = minC <= 100 ? 1 : Math.max(0, Math.min(1, (contrast - (minC - 25)) / 25));
  return Math.min(bProgress, cProgress);
}

/** Bọc ảnh hiện trường / khung camera bằng công cụ tăng sáng, tương phản, zoom và đọc metadata EXIF. */
export function PhotoInspector({
  exif,
  inspectable,
  revealOverlay,
  children,
}: {
  exif?: PhotoExifMetadata;
  inspectable?: boolean;
  revealOverlay?: PhotoRevealOverlay | PhotoRevealOverlay[];
  children: ReactNode;
}) {
  const isPreview = useContext(PreviewContext);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [zoom, setZoom] = useState<number>(1);
  const [showExif, setShowExif] = useState(false);

  if (isPreview || !hasPhotoInspector({ exif, inspectable, revealOverlay })) {
    return <>{children}</>;
  }

  const overlays = !revealOverlay
    ? []
    : Array.isArray(revealOverlay)
      ? revealOverlay
      : [revealOverlay];
  const hasExif = Boolean(exif && Object.keys(exif).length > 0);
  const isDefault = brightness === 100 && contrast === 100 && zoom === 1;
  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%)`;

  return (
    <div className="space-y-2">
      <div className="overflow-hidden bg-black">
        <div
          className="relative origin-center transition-transform duration-150"
          style={{
            filter: filterStyle,
            transform: zoom === 1 ? undefined : `scale(${zoom})`,
          }}
        >
          {children}
          {overlays.map((overlay, index) => {
            const opacity = overlayOpacity(overlay, brightness, contrast);
            if (opacity <= 0.01) return null;
            return (
              <span
                key={index}
                aria-label={`Chi tiết hiện rõ: ${overlay.text}`}
                style={{
                  left: `${overlay.x ?? 50}%`,
                  top: `${overlay.y ?? 50}%`,
                  opacity,
                  transform: `translate(-50%, -50%)${overlay.rotate ? ` rotate(${overlay.rotate}deg)` : ''}`,
                }}
                className={
                  overlay.className ??
                  'pointer-events-none absolute rounded border border-amber-300/60 bg-black/45 px-2 py-0.5 font-mono text-sm font-bold tracking-widest text-amber-200 shadow-lg backdrop-blur-[1px] select-text'
                }
              >
                {overlay.text}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[8px] border border-hairline-strong bg-[#15181b] px-3 py-2 text-xs text-white/90">
        {(inspectable || overlays.length > 0) && (
          <>
            <label className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="whitespace-nowrap">Sáng {brightness}%</span>
              <input
                type="range"
                min={100}
                max={320}
                step={5}
                value={brightness}
                onChange={(event) => setBrightness(Number(event.target.value))}
                className="w-24 accent-accent"
                aria-label="Độ sáng ảnh"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="whitespace-nowrap">Tương phản {contrast}%</span>
              <input
                type="range"
                min={100}
                max={240}
                step={5}
                value={contrast}
                onChange={(event) => setContrast(Number(event.target.value))}
                className="w-24 accent-accent"
                aria-label="Độ tương phản ảnh"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                const idx = ZOOM_STEPS.indexOf(zoom as (typeof ZOOM_STEPS)[number]);
                setZoom(ZOOM_STEPS[(idx + 1) % ZOOM_STEPS.length]);
              }}
              className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/5 px-2 py-1 font-mono hover:border-accent hover:text-accent"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              {zoom}×
            </button>
            {!isDefault && (
              <button
                type="button"
                onClick={() => {
                  setBrightness(100);
                  setContrast(100);
                  setZoom(1);
                }}
                className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-white/75 hover:border-white/40 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Đặt lại
              </button>
            )}
          </>
        )}

        {hasExif && (
          <button
            type="button"
            onClick={() => setShowExif((prev) => !prev)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono transition-colors ${
              showExif
                ? 'border-accent bg-accent/20 text-accent'
                : 'border-white/20 bg-white/5 text-white/90 hover:border-accent hover:text-accent'
            }`}
          >
            <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
            {showExif ? 'Ẩn EXIF' : 'Soi EXIF'}
          </button>
        )}
      </div>

      {hasExif && showExif && exif && (
        <dl className="grid gap-x-4 gap-y-1.5 rounded-[8px] border border-accent/35 bg-[#101316] p-3 font-mono text-xs text-white/90 sm:grid-cols-2">
          {Object.entries(exif)
            .filter(([, val]) => val !== null && val !== undefined && val !== '')
            .map(([key, val]) => (
              <div key={key} className="min-w-0">
                <dt className="text-white/55">{EXIF_LABELS[key] ?? key}</dt>
                <dd className="break-words text-amber-100">{String(val)}</dd>
              </div>
            ))}
        </dl>
      )}
    </div>
  );
}
