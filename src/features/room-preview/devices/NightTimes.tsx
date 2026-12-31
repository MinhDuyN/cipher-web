import type { NightEvent } from '@/services/gameApi';
import { minutesOf } from './nightMapPath';

/** Các mốc trong đêm: mốc đã qua để lại dòng chữ, để người xem không phải nhớ. */
export function NightTimes({ events, minute, current }: { events: readonly NightEvent[]; minute: number; current: number }) {
  return (
    <ol className="mt-6 space-y-2.5 max-md:hidden">
      {events.map((event, order) => {
        const past = minute >= minutesOf(event.time);
        return (
          <li key={event.time} className={`night-time ${past ? 'night-time-past' : ''} ${order === current ? 'night-time-now' : ''}`}>
            <span className="font-semibold tabular-nums">{event.time}</span>
            {past && order !== current && <span className="film-rise block max-w-[230px] text-[15px] leading-5 text-white/80">{event.label}</span>}
          </li>
        );
      })}
    </ol>
  );
}
