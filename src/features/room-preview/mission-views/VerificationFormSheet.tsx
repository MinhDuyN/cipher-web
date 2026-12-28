import type { GameViewTaskFill } from '@/services/gameApi';

interface VerificationFormSheetProps {
  fill: GameViewTaskFill;
  value: Readonly<Record<string, string>>;
  onChange: (next: Record<string, string>) => void;
}

/**
 * Phiếu đề nghị xác minh bằng giấy ngả vàng, điền chữ mực xanh trên dòng chấm.
 * Máy chủ chấm linh hoạt theo danh sách từ khóa chuẩn hóa (không phân biệt dấu/hoa thường).
 */
export function VerificationFormSheet({ fill, value, onChange }: VerificationFormSheetProps) {
  return (
    <section
      aria-label="Phiếu đề nghị xác minh"
      className="ev-aged relative -rotate-[0.6deg] rounded-[4px] border border-[#8e7448]/65 p-5 font-dossier text-paper-ink shadow-paper sm:p-6"
    >
      <span className="ev-seal pointer-events-none absolute top-4 right-4 rotate-6 rounded-[4px] border-2 border-paper-stamp px-2 py-0.5 font-sans text-[11px] font-extrabold tracking-widest text-paper-stamp uppercase">
        Xác minh
      </span>
      <header className="border-b-2 border-paper-ink/70 pr-24 pb-3">
        <p className="font-mono text-xs font-semibold tracking-wider text-paper-ink-soft uppercase">
          Phiếu đề nghị xác minh{fill.formCode ? ` · Số: ……/${fill.formCode}` : ''}
        </p>
        <p className="mt-1 font-sans text-xs text-paper-ink-soft">
          Điền ngắn gọn bằng tiếng Việt (có dấu hoặc không dấu đều hợp lệ).
        </p>
      </header>

      <div className="mt-5 space-y-5">
        {fill.fields.map((field, index) => (
          <div key={field.id}>
            <label
              htmlFor={`fill-${field.id}`}
              className="block text-[15px] leading-6 font-bold text-paper-ink"
            >
              {index + 1}. {field.label}
            </label>
            <input
              id={`fill-${field.id}`}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={value[field.id] ?? ''}
              placeholder={field.placeholder ?? 'Ghi câu trả lời tại đây…'}
              onChange={(event) => onChange({ ...value, [field.id]: event.target.value })}
              className="dotted-ink-input mt-1"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
