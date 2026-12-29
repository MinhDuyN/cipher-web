import { SidePanel } from '@/components/ui/SidePanel';

interface BasicOperationsPanelProps {
  onClose: () => void;
}

const EVIDENCE_OPERATIONS = [
  {
    name: 'Mở tài liệu',
    mouse: 'Nhấp vào thẻ trên bảng, hoặc bấm tên tài liệu trong Hồ sơ.',
    touch: 'Chạm vào thẻ trên bảng, hoặc bấm tên tài liệu trong Hồ sơ.',
  },
  {
    name: 'Ghim, bỏ ghim',
    mouse: 'Tài liệu ghim ra bảng vẫn có trong Hồ sơ, ở nhóm “Trên bảng”. Mở ra rồi bấm “Bỏ ghim” để gỡ khỏi bảng.',
    touch: 'Tài liệu ghim ra bảng vẫn có trong Hồ sơ, ở nhóm “Trên bảng”. Mở ra rồi bấm “Bỏ ghim” để gỡ khỏi bảng.',
  },
  {
    name: 'Nộp chứng cứ',
    mouse: 'Bấm ô trống trong khung trả lời, ra bảng mở tài liệu bạn chọn, rồi nhấn giữ nút con dấu đang nháy ở chân tài liệu. Chọn nhầm thì bấm “Xóa” hoặc “Đổi”.',
    touch: 'Bấm ô trống trong khung trả lời, ra bảng mở tài liệu bạn chọn, rồi chạm giữ nút con dấu đang nháy ở chân tài liệu. Chọn nhầm thì bấm “Xóa” hoặc “Đổi”.',
  },
  {
    name: 'Tô sáng, ghi chú',
    mouse: 'Bôi đen một đoạn chữ khi đang đọc tài liệu.',
    touch: 'Chạm giữ để chọn một đoạn chữ khi đang đọc tài liệu.',
  },
  {
    name: 'Di chuyển thẻ',
    mouse: 'Nhấn giữ thẻ rồi kéo tới chỗ mới.',
    touch: 'Chạm giữ thẻ rồi kéo tới chỗ mới.',
  },
  {
    name: 'Nối hai thẻ',
    mouse: 'Bấm “Nối dây” ở góc dưới bảng rồi nhấp lần lượt hai thẻ. Có thể giữ phím Shift và nhấp thay cho nút.',
    touch: 'Bấm “Nối dây” ở góc dưới bảng, rồi chạm lần lượt hai thẻ.',
  },
  {
    name: 'Sửa hoặc xóa dây nối',
    mouse: 'Nhấp vào dây hoặc nhãn của dây.',
    touch: 'Chạm vào dây hoặc nhãn của dây.',
  },
];

const VIEW_OPERATIONS = [
  {
    name: 'Phóng to, thu nhỏ',
    mouse: 'Cuộn chuột trên bảng, hoặc dùng nút − và + ở góc dưới.',
    touch: 'Chụm hoặc mở hai ngón tay, hoặc dùng nút − và + ở góc dưới bảng.',
  },
  {
    name: 'Xem phần khác của bảng',
    mouse: 'Nhấn giữ chỗ trống rồi kéo.',
    touch: 'Chạm giữ chỗ trống rồi kéo.',
  },
  {
    name: 'Về góc nhìn ban đầu',
    mouse: 'Nhấp chuột phải vào chỗ trống, hoặc mở Cài đặt.',
    touch: 'Mở Thêm, chọn Cài đặt.',
  },
];

function OperationList({ title, items }: { title: string; items: typeof EVIDENCE_OPERATIONS }) {
  return (
    <section>
      <h3 className="font-display text-lg leading-[26px] font-semibold text-ink-primary">{title}</h3>
      <dl className="mt-3 divide-y divide-hairline rounded-[10px] border border-hairline bg-obsidian px-4">
        {items.map((item) => (
          <div key={item.name} className="py-3">
            <dt className="text-base font-semibold text-ink-primary">{item.name}</dt>
            <dd className="mt-0.5 text-sm leading-[22px] text-ink-secondary">
              <span className="pointer-coarse:hidden">{item.mouse}</span>
              <span className="hidden pointer-coarse:inline">{item.touch}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function BasicOperationsPanel({ onClose }: BasicOperationsPanelProps) {
  return (
    <SidePanel
      side="right"
      title="Hướng dẫn thao tác"
      closeLabel="Đóng hướng dẫn thao tác"
      onClose={onClose}
    >
      <div className="space-y-6">
        <OperationList title="Tài liệu, thẻ và dây nối" items={EVIDENCE_OPERATIONS} />
        <OperationList title="Góc nhìn bảng" items={VIEW_OPERATIONS} />
        <p className="pointer-coarse:hidden text-sm leading-[22px] text-ink-muted">
          Nhấn F11 để bật hoặc tắt toàn màn hình.
        </p>
      </div>
    </SidePanel>
  );
}
