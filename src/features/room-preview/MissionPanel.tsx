import { CheckCircle2, Circle, Lock, ShieldCheck, Target, X } from 'lucide-react';
import type { PlayerMissionDTO } from '@/types/domain';

interface MissionPanelProps {
  missions: readonly PlayerMissionDTO[];
  onClose: () => void;
}

export function MissionPanel({ missions, onClose }: MissionPanelProps) {
  const completedCount = missions.filter((m) => m.status === 'completed').length;
  const progressPercent = Math.round((completedCount / Math.max(missions.length, 1)) * 100);

  return (
    <aside
      className="fixed inset-y-0 left-0 z-50 flex w-full max-w-md flex-col border-r border-hairline-strong bg-charcoal/98 shadow-2xl backdrop-blur-md"
      aria-label="Bảng nhiệm vụ điều tra"
    >
      <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
            Điều phối nhiệm vụ · Xem trước
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink-primary">
            Tiến trình & Nhiệm vụ điều tra
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hairline-strong bg-obsidian p-1.5 text-ink-secondary transition-colors hover:border-brass/60 hover:text-ink-primary"
          aria-label="Đóng bảng nhiệm vụ"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Summary */}
      <div className="border-b border-hairline bg-obsidian/70 px-5 py-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-medium text-ink-secondary uppercase">
            Tiến độ điều tra
          </span>
          <span className="font-mono font-semibold text-brass-soft">
            {completedCount}/{missions.length} chặng ({progressPercent}%)
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-obsidian">
          <div
            className="h-full rounded-full bg-brass transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Missions List — Locked future chapters strictly show generic status only */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {missions.map((mission) => {
          if (mission.status === 'locked') {
            return (
              <article
                key={mission.id}
                className="rounded-lg border border-hairline bg-obsidian/55 px-4 py-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
                    Chặng {mission.stageNumber}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border border-hairline bg-charcoal px-2 py-0.5 font-mono text-[10px] text-ink-muted uppercase">
                    <Lock className="h-3 w-3" />
                    Chưa mở khóa
                  </span>
                </div>
                <p className="mt-2 text-xs text-ink-muted">{mission.genericNotice}</p>
              </article>
            );
          }

          const isCurrent = mission.status === 'current';

          return (
            <article
              key={mission.id}
              className={[
                'rounded-lg border p-4 transition-colors',
                isCurrent
                  ? 'border-brass bg-gradient-to-b from-brass/15 to-obsidian/95 shadow-lg'
                  : 'border-status-open/35 bg-obsidian/75',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={[
                    'font-mono text-[11px] font-semibold tracking-[0.14em] uppercase',
                    isCurrent ? 'text-brass-soft' : 'text-status-open',
                  ].join(' ')}
                >
                  {mission.stageLabel}
                </span>

                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-brass/60 bg-brass/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brass-soft uppercase">
                    <Target className="h-3 w-3" />
                    Đang thực hiện
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-status-open uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Hoàn thành
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 font-serif text-base font-semibold text-ink-primary">
                {mission.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {mission.objective}
              </p>

              <ul className="mt-3.5 space-y-2 border-t border-hairline pt-3">
                {mission.checklist.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 text-xs leading-snug"
                  >
                    {item.done ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-open" />
                    ) : (
                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" />
                    )}
                    <span
                      className={
                        item.done
                          ? 'text-ink-muted line-through'
                          : 'font-medium text-ink-primary'
                      }
                    >
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}

        <div className="flex items-start gap-2 rounded border border-hairline bg-obsidian/60 p-3 text-[11px] leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass/80" />
          <span>
            Trong phiên bản chính thức, dữ liệu chặng tiếp theo chỉ được máy chủ trả về sau khi
            nhiệm vụ hiện tại được xác thực hợp lệ.
          </span>
        </div>
      </div>
    </aside>
  );
}
