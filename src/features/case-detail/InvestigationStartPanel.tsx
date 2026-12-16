import { useState } from 'react';
import { Play, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GameLoadingOverlay } from '@/features/room-preview/GameLoadingOverlay';
import type { CaseDetail } from '@/types/case';

interface InvestigationStartPanelProps { caseDetail: CaseDetail; }

export function InvestigationStartPanel({ caseDetail }: InvestigationStartPanelProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const canStart = caseDetail.status === 'available' || caseDetail.status === 'preview';
  const handleStart = () => {
    if (!canStart || loading) return;
    setLoading(true);
    window.setTimeout(() => {
      navigate(`/room-preview/${encodeURIComponent(caseDetail.slug)}`);
    }, 900);
  };

  return (
    <>
      {loading && (
        <GameLoadingOverlay
          title={caseDetail.title}
          asset={caseDetail.coverAsset}
        />
      )}
      <aside className="rounded-lg border border-hairline bg-charcoal p-6 lg:sticky lg:top-24">
        <p className="font-mono text-xs tracking-[0.18em] text-brass uppercase">Bắt đầu điều tra</p>
        <h2 className="mt-2 font-serif text-xl font-semibold text-ink-primary">Sẵn sàng mở hồ sơ?</h2>
        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">Tự đọc tài liệu, ghim chứng cứ và hoàn thành từng chặng điều tra.</p>
        <button type="button" disabled={!canStart || loading} onClick={handleStart} className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded border px-4 py-3 text-sm font-semibold transition-colors ${canStart ? 'border-brass bg-brass text-obsidian hover:bg-brass-soft' : 'cursor-not-allowed border-hairline bg-obsidian text-ink-muted'}`}>
          <Play className="h-4 w-4" />
          Bắt đầu điều tra
        </button>
        <div className="mt-6 border-t border-hairline pt-5">
          <p className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">Chế độ chơi</p>
          <div className="mt-3 rounded border border-hairline bg-obsidian/70 p-3.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-primary"><UserRound className="h-3.5 w-3.5 text-brass" />Chơi đơn</span>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">Không cần đăng ký. Tiến trình được lưu trong phiên chơi trên thiết bị này.</p>
          </div>
        </div>
      </aside>
    </>
  );
}
