import { HelpCircle, Keyboard, MousePointerClick, X } from 'lucide-react';

interface BasicOperationsPanelProps {
  onClose: () => void;
}

const OPERATIONS_GUIDE = [
  {
    operation: 'Tạo liên kết',
    interaction: 'Giữ Shift và nhấp lần lượt vào hai thẻ chứng cứ. Trên điện thoại: chạm nút Nối dây ở góc dưới rồi chạm lần lượt hai thẻ',
    shortcut: 'Shift + Click / Nối dây',
  },
  {
    operation: 'Mở chứng cứ',
    interaction: 'Nhấp vào thẻ chứng cứ (hoặc bấm nút Xem tài liệu trong thư viện)',
    shortcut: 'Click',
  },
  {
    operation: 'Di chuyển chứng cứ',
    interaction: 'Nhấn giữ và kéo thả thẻ chứng cứ đến vị trí mong muốn',
    shortcut: 'Drag Card',
  },
  {
    operation: 'Chỉnh sửa liên kết',
    interaction: 'Nhấp vào đường dây hoặc nhãn liên kết đang có trên bảng',
    shortcut: 'Click Link',
  },
  {
    operation: 'Xóa liên kết',
    interaction: 'Mở bảng chỉnh sửa liên kết (hoặc menu ngữ cảnh) và chọn Xóa',
    shortcut: 'Edit → Delete',
  },
];

export function BasicOperationsPanel({ onClose }: BasicOperationsPanelProps) {
  return (
    <aside
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-hairline-strong bg-charcoal/98 shadow-2xl backdrop-blur-md"
      aria-label="Thao tác cơ bản"
    >
      <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
            Hướng dẫn phòng chơi
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink-primary">
            Thao tác cơ bản
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hairline-strong bg-obsidian p-1.5 text-ink-secondary transition-colors hover:border-brass/60 hover:text-ink-primary"
          aria-label="Đóng bảng thao tác cơ bản"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <div className="rounded-md border border-brass/30 bg-obsidian/80 p-4 text-xs leading-relaxed text-ink-secondary">
          <div className="flex items-start gap-2.5">
            <MousePointerClick className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
            <p>
              Bảng chứng cứ hoạt động như mặt bàn điều tra độc lập. Sử dụng các thao tác chuẩn dưới
              đây để sắp xếp hồ sơ, mở tài liệu và nối dây suy luận.
            </p>
          </div>
        </div>

        <section>
          <h3 className="font-mono text-xs font-semibold tracking-[0.15em] text-brass uppercase">
            Thao tác với chứng cứ & liên kết
          </h3>
          <div className="mt-3 overflow-hidden rounded-md border border-hairline-strong bg-obsidian/80">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-charcoal/80 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                  <th className="px-3.5 py-2.5">Thao tác</th>
                  <th className="px-3.5 py-2.5">Cách thực hiện</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {OPERATIONS_GUIDE.map((row) => (
                  <tr key={row.operation} className="align-top">
                    <td className="px-3.5 py-3 font-semibold text-ink-primary whitespace-nowrap">
                      <div>{row.operation}</div>
                      <span className="mt-1 inline-block rounded border border-hairline-strong bg-charcoal px-1.5 py-0.5 font-mono text-[10px] font-medium text-brass-soft">
                        {row.shortcut}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 leading-relaxed text-ink-secondary">
                      {row.interaction}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.15em] text-brass uppercase">
            <Keyboard className="h-3.5 w-3.5" />
            Điều hướng bảng & góc nhìn
          </h3>
          <ul className="mt-3 space-y-2.5 rounded-md border border-hairline bg-obsidian/70 p-4 text-xs leading-relaxed text-ink-secondary">
            <li>
              <strong className="text-ink-primary">Phóng to / Thu nhỏ bảng:</strong> Cuộn chuột trực
              tiếp trên bảng (hoặc giữ <kbd className="rounded border border-hairline-strong bg-charcoal px-1.5 py-0.5 font-mono text-[10px] text-brass-soft">Ctrl</kbd> + cuộn chuột). Chỉ bảng điều tra thay đổi tỷ lệ, không phóng to trang web.
            </li>
            <li>
              <strong className="text-ink-primary">Di chuyển khung nhìn (Pan):</strong> Nhấn giữ và
              kéo trên vùng nền trống của bảng.
            </li>
            <li>
              <strong className="text-ink-primary">Đặt lại góc nhìn:</strong> Nhấp chuột phải vào
              vùng trống trên bảng hoặc mở mục <em>Cài đặt</em> ở góc trên bên phải.
            </li>
            <li className="pointer-coarse:hidden">
              <strong className="text-ink-primary">Toàn màn hình:</strong> Nhấn phím{' '}
              <kbd className="rounded border border-hairline-strong bg-charcoal px-1.5 py-0.5 font-mono text-[10px] text-brass-soft">
                F11
              </kbd>{' '}
              để bật/tắt chế độ toàn màn hình trình duyệt.
            </li>
          </ul>
        </section>

        <div className="flex items-start gap-2 rounded border border-hairline bg-obsidian/60 p-3.5 text-[11px] leading-relaxed text-ink-muted">
          <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass/80" />
          <span>
            Trên thiết bị cảm ứng (không có phím Shift và con lăn chuột), dùng các nút Nối dây và
            phóng to, thu nhỏ ở góc dưới bên trái của bảng.
          </span>
        </div>
      </div>
    </aside>
  );
}
