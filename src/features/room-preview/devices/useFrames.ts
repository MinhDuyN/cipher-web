import { useEffect, useRef } from 'react';

/** Gọi `draw` mỗi khung hình với số mili giây đã chạy. Vẽ thẳng lên phần tử, không qua React, để máy yếu vẫn mượt. */
export function useFrames(draw: (ms: number) => void, paused = false): void {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });
  const timeRef = useRef(0);
  useEffect(() => {
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      // Máy khựng một nhịp thì phim đi tiếp từ chỗ đó, không nhảy cóc.
      if (!paused) timeRef.current += Math.min(100, Math.max(0, now - last));
      last = now;
      drawRef.current(timeRef.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused]);
}
