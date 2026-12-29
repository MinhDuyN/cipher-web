import { CheckCircle2, Lock, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SidePanel } from '@/components/ui/SidePanel';
import type { PlayerTaskView } from '@/services/playerSessionRepository';
import type { PlayerMissionDTO } from '@/types/domain';

interface MissionPanelProps {
  missions: readonly PlayerMissionDTO[];
  task: PlayerTaskView | null;
  submissionRequired: boolean;
  onOpenSubmit: () => void;
  onClose: () => void;
}

/** Tên chặng của một số vụ đã có sẵn "Chặng 1 · "; bỏ đi để không lặp với nhãn. */
const withoutStagePrefix = (title: string) => title.replace(/^Chặng \d+ · /, '');

/** Điều người chơi cần làm, theo đúng cách nhiệm vụ được trả lời. */
function describeTask(task: PlayerTaskView): string {
  if (task.requiresPassword && !task.passwordUnlocked) return 'Cần mật khẩu để mở nhiệm vụ này.';
  if (task.type === 'password') return 'Tìm mật khẩu trong hồ sơ.';
  if (task.type === 'confront') return 'Chọn một chứng cứ bác được lời khai.';
  if (task.type === 'verdict') return 'Đóng dấu 3 trạng thái cho từng nhận định trên phiếu.';
  if (task.type === 'timeline') return 'Xếp đúng thẻ sự kiện vào từng khung giờ.';
  if (task.type === 'fill') return 'Điền thông tin xác minh vào các dòng trên phiếu.';
  if (task.type === 'excerpt') return 'Chọn một trích đoạn mâu thuẫn được ghim trên bảng.';
  const evidence = task.requiresEvidence ? ` và ${task.minEvidence} chứng cứ` : '';
  return task.requiresSuspect
    ? `Chọn người chịu trách nhiệm, kết luận${evidence}.`
    : `Chọn một ${task.type === 'person' ? 'người' : 'đáp án'}${evidence}.`;
}

export function MissionPanel({
  missions,
  task,
  submissionRequired,
  onOpenSubmit,
  onClose,
}: MissionPanelProps) {
  return (
    <SidePanel
      side="left"
      title="Nhiệm vụ"
      closeLabel="Đóng bảng nhiệm vụ"
      onClose={onClose}
    >
      <ol className="space-y-4">
        {missions.map((mission) => {
          if (mission.status === 'locked') {
            return (
              <li
                key={mission.id}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-hairline px-4 py-3 text-sm text-ink-muted"
              >
                Chặng {mission.stageNumber}
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Chưa mở
                </span>
              </li>
            );
          }

          if (mission.status === 'completed') {
            return (
              <li key={mission.id} className="rounded-[10px] border border-hairline bg-obsidian p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-muted">{mission.stageLabel}</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-success">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Hoàn thành
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg leading-[26px] font-semibold text-ink-primary">
                  {withoutStagePrefix(mission.title)}
                </h3>
                {mission.objective && (
                  <p className="mt-1.5 text-sm leading-[22px] text-ink-secondary">{mission.objective}</p>
                )}
              </li>
            );
          }

          return (
            <li key={mission.id} aria-current="step" className="rounded-[10px] border border-accent bg-slate-panel p-4 shadow-card">
              <p className="text-sm font-medium text-accent-soft">{mission.stageLabel} · Đang làm</p>
              <h3 className="mt-1 font-display text-lg leading-[26px] font-semibold text-ink-primary">
                {withoutStagePrefix(mission.title)}
              </h3>
              {task && (
                <>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-sm text-ink-secondary">
                      Câu {task.index}/{task.count}
                    </span>
                    <span className="flex flex-1 gap-1.5" aria-hidden="true">
                      {Array.from({ length: task.count }, (_, index) => (
                        <span
                          key={index}
                          className={[
                            'h-1.5 flex-1 rounded-full',
                            index < task.index - 1
                              ? 'bg-success'
                              : index === task.index - 1
                                ? 'bg-accent'
                                : 'bg-hairline-strong',
                          ].join(' ')}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="mt-3 font-display text-xl leading-[30px] font-semibold text-ink-primary">
                    {task.question}
                  </p>
                  {task.statement && task.statement.count > 1 && (
                    <p className="mt-2 text-sm text-ink-secondary">
                      Lời khai {task.statement.index}/{task.statement.count}
                    </p>
                  )}
                  <p className="mt-2 text-sm leading-[22px] text-ink-secondary">{describeTask(task)}</p>
                  <Button variant="seal" className="mt-4 w-full" onClick={onOpenSubmit}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submissionRequired ? 'Nộp kết luận' : 'Trả lời câu này'}
                  </Button>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </SidePanel>
  );
}
