import { useEffect, useRef, useState } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Các hộp thoại đang mở, hộp trên cùng nằm cuối. Chỉ hộp đó nhận phím. */
const openDialogs: HTMLElement[] = [];

/**
 * Hành vi bàn phím chung của hộp thoại: đưa tiêu điểm vào trong, giữ Tab trong hộp,
 * Escape chỉ đóng hộp trên cùng, khi đóng thì trả tiêu điểm về chỗ cũ,
 * hoặc về hộp bên dưới nếu nút đã mở không còn (tài liệu vừa rời Hồ sơ ra bảng).
 * Gắn ref vào phần tử có `tabIndex={-1}`. Ngăn không chặn phần còn lại thì tắt `trapFocus`.
 */
export function useDialogFocus<T extends HTMLElement>(
  onEscape?: () => void,
  { trapFocus = true }: { trapFocus?: boolean } = {},
) {
  const containerRef = useRef<T>(null);
  const onEscapeRef = useRef(onEscape);
  // Lấy lúc render đầu: tới lúc chạy effect thì autoFocus bên trong đã đổi tiêu điểm.
  const [opener] = useState(() =>
    typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null),
  );

  useEffect(() => {
    onEscapeRef.current = onEscape;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    openDialogs.push(container);
    if (!container.contains(document.activeElement)) container.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openDialogs.at(-1) !== container) return;
      if (event.key === 'Escape') {
        // Bộ gõ tiếng Việt dùng Escape để hủy từ đang gõ.
        if (event.isComposing) return;
        // Chặn để hộp bên dưới, vừa thành hộp trên cùng, không xử lý tiếp cùng phím này.
        event.stopImmediatePropagation();
        onEscapeRef.current?.();
        return;
      }
      if (event.key !== 'Tab' || !trapFocus) return;
      const items = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (element) => element.getClientRects().length > 0,
      );
      const active = document.activeElement;
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) {
        event.preventDefault();
        container.focus();
      } else if (!container.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && (active === first || active === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      openDialogs.splice(openDialogs.indexOf(container), 1);
      const target = opener?.isConnected ? opener : openDialogs.at(-1);
      target?.focus({ preventScroll: true });
    };
  }, [opener, trapFocus]);

  return containerRef;
}
