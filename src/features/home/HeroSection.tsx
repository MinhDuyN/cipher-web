import { ArrowRight, FolderSearch, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-obsidian archival-grid">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-brass/[0.06] via-transparent to-transparent" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-charcoal/90 px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-brass-soft uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-hidden="true" />
            Nền tảng điều tra tương tác
          </div>
          <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.15] tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
            Đọc kỹ. Ghép dữ kiện.
            <span className="block text-ink-secondary">Đến gần hơn với sự thật.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            Mỗi vụ án là một hồ sơ có nhiều lớp bí ẩn. Tìm ý nghĩa trong tài liệu, đối chiếu lời khai và để bằng chứng dẫn bạn đến kết luận duy nhất.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/cases" className="inline-flex items-center justify-center gap-2 rounded border border-brass bg-brass px-5 py-3 text-sm font-semibold text-obsidian transition-colors hover:bg-brass-soft">
              Mở danh mục vụ án
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/#how-to-play" className="inline-flex items-center justify-center gap-2 rounded border border-hairline-strong bg-charcoal px-5 py-3 text-sm font-medium text-ink-primary transition-colors hover:border-brass/50 hover:bg-slate-panel">
              <FolderSearch className="h-4 w-4 text-brass" aria-hidden="true" />
              Xem quy trình điều tra
            </Link>
          </div>
        </div>
        <div className="mt-14 grid gap-4 border-t border-hairline pt-8 sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs tracking-[0.15em] text-brass uppercase">01 · Đọc kỹ</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">Mở từng biên bản, bức ảnh và lời khai. Chú ý cả những chi tiết không ai nhắc tới.</p>
          </div>
          <div>
            <p className="font-mono text-xs tracking-[0.15em] text-brass uppercase">02 · Ghép chứng cứ</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">Đặt dữ kiện cạnh nhau, tìm điểm trùng khớp và ghi lại điều chưa có lời giải thích.</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 font-mono text-xs tracking-[0.15em] text-brass uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              03 · Trả lời có căn cứ
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">Mỗi kết luận đều cần bằng chứng; chỉ có lập luận vững mới mở được hồ sơ tiếp theo.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
