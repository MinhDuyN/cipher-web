import { Home, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

interface ExitSessionDialogProps {
  onContinue: () => void;
  onStartNew: () => void;
  onGoHome: () => void;
}

export function ExitSessionDialog({
  onContinue,
  onStartNew,
  onGoHome,
}: ExitSessionDialogProps) {
  return (
    <Dialog title="Bạn muốn làm gì tiếp?" closeLabel="Tiếp tục điều tra" onClose={onContinue}>
      <p className="text-base leading-[26px] text-ink-secondary">
        Tiến trình được lưu trên trình duyệt này. Quay lại trong vòng 60 phút để chơi tiếp;
        lâu hơn, vụ án sẽ bắt đầu lại từ đầu.
      </p>
      <div className="mt-5 grid gap-2.5">
        <Button onClick={onContinue}>
          <Play className="h-4 w-4" aria-hidden="true" />
          Tiếp tục điều tra
        </Button>
        <Button variant="secondary" onClick={onGoHome}>
          <Home className="h-4 w-4" aria-hidden="true" />
          Về trang chủ
        </Button>
        <Button variant="danger" onClick={onStartNew}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Chơi mới từ đầu
        </Button>
      </div>
    </Dialog>
  );
}
