import { useEffect, useRef, type CSSProperties } from 'react';
import { playFlipSound, playTickSound } from '@/services/roomAudio';
import { CLOCK_HOLD_MS, digitAt, elapsedText, flipPlan, momentText } from './filmTimeline';

/** Một lá số: nửa trên cũ gập xuống, nửa dưới mới đập vào. `turn` đổi là lật một lần. */
function FlipCard({ from, to, turn, ms, hot }: { from: string; to: string; turn: number; ms: number; hot: boolean }) {
  const half = (text: string, part: 'top' | 'bottom', extra = '') => (
    <span className={`flip-half flip-${part} ${extra}`}><span className="flip-face">{text}</span></span>
  );
  return (
    <span className={`flip-card ${hot ? 'flip-hot' : ''}`} style={{ '--flip-ms': `${ms}ms` } as CSSProperties}>
      {half(to, 'top')}
      {half(turn > 0 ? from : to, 'bottom')}
      {turn > 0 && (
        <span key={turn}>
          {half(from, 'top', 'flip-fall')}
          {half(to, 'bottom', 'flip-land')}
        </span>
      )}
    </span>
  );
}

/** Các mốc của đoạn phim trên một đường thẳng. Vệt đỏ chạy từ mốc trước tới mốc này; mốc chưa tới chỉ là chấm mờ. */
function TimeTrack({ stops, current, k }: { stops: readonly string[]; current: number; k: number }) {
  const spot = (order: number) => (stops.length < 2 ? 50 : (Math.max(0, order) / (stops.length - 1)) * 100);
  const from = spot(current - 1);
  const head = from + (spot(current) - from) * (1 - (1 - k) ** 3);
  return (
    <div className="flip-track">
      <span className="flip-rail" />
      <span className="flip-rail flip-rail-past" style={{ width: `${from}%` }} />
      <span className="flip-rail flip-rail-now" style={{ left: `${from}%`, width: `${head - from}%` }} />
      {stops.map((stop, order) => {
        const reached = order < current || (order === current && k === 1);
        const newDay = stops[order - 1]?.slice(0, 5) !== stop.slice(0, 5);
        return (
          <span key={stop} className={`flip-stop ${reached ? 'flip-stop-past' : ''} ${reached && order === current ? 'flip-stop-now' : ''}`} style={{ left: `${spot(order)}%` }}>
            {reached && <><b>{stop.slice(11)}</b>{(newDay || order === current) && <i>{stop.slice(0, 5)}</i>}</>}
          </span>
        );
      })}
      <span className="flip-head" style={{ left: `${head}%` }} />
    </div>
  );
}

/** Đồng hồ lật số giữa hai cảnh: lật thật nhanh, đập đỏ, rồi đứng im cho người xem nhớ mốc giờ. `ms` là thời gian đã trôi. */
export function FlipClock({ from, to, stops, ms, lead }: { from: string | undefined; to: string; stops: readonly string[]; ms: number; lead: number }) {
  const plan = flipPlan(from, to);
  const digits = plan.digits.map((digit) => ({ ...digit, ...digitAt(digit, ms) }));
  const turns = digits.reduce((sum, digit) => sum + digit.turn, 0);
  const heardRef = useRef(0);
  const settled = ms >= plan.settle;
  const newDay = from?.slice(0, 10) !== to.slice(0, 10);
  useEffect(() => {
    if (turns > heardRef.current) playFlipSound(turns === plan.turns);
    heardRef.current = turns;
  }, [turns]);
  // Số đứng rồi thì mỗi giây một nhịp tích tắc.
  const beat = settled ? Math.min(Math.floor(CLOCK_HOLD_MS / 1000), Math.floor((ms - plan.settle) / 1000)) : 0;
  useEffect(() => {
    if (beat > 0) playTickSound(beat % 2 === 0);
  }, [beat]);
  const card = (index: number) => {
    const digit = digits[index]!;
    return <FlipCard key={index} from={String(digit.before)} to={String(digit.now)} turn={digit.turn} ms={Math.min(300, digit.stepMs)} hot={settled && (index > 1 || newDay)} />;
  };
  const since = from && elapsedText(from, to);
  return (
    <div role="img" aria-label={`${momentText(to)}, ${to.slice(11)}`} className={`flip-stage ${settled ? 'flip-stage-still' : ''} ${ms >= lead - 380 ? 'flip-stage-out' : ''}`}>
      <span className="flip-rays" aria-hidden="true" />
      {settled && <span className="flip-shock" aria-hidden="true" />}
      <div className={`flip-board ${settled ? 'flip-slam' : ''}`} aria-hidden="true">
        <div className="flip-clock">
          <span className="flip-pair">{card(2)}{card(3)}</span>
          <span className={`flip-colon ${settled ? 'flip-colon-hot' : ''}`} />
          <span className="flip-pair">{card(4)}{card(5)}</span>
          <span className="flip-date">
            <span className="flip-pair">{card(0)}{card(1)}</span>
            <span className={`flip-month ${settled && newDay ? 'flip-month-hot' : ''}`}>Tháng {Number(to.slice(3, 5))}</span>
          </span>
        </div>
        <p className="film-font flip-caption">
          {settled ? <>{momentText(to)}{since && <span>{since} sau</span>}</> : '\u00a0'}
        </p>
        <TimeTrack stops={stops} current={stops.indexOf(to)} k={Math.min(1, ms / plan.settle)} />
      </div>
    </div>
  );
}
