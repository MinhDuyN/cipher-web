import { Maximize2, Minimize2 } from 'lucide-react';
import { useContext, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { ht } from './highlight';
import { PreviewContext } from './paper';
import { LINE_HEIGHT, placeLabels, type Box, type LabelRequest } from './planLabels';

const LAYERS = [
  ['cameras', 'Vùng camera'],
  ['furniture', 'Nội thất'],
  ['paths', 'Lối đi'],
  ['details', 'Cửa và chú thích'],
] as const;
type LayerKey = (typeof LAYERS)[number][0];

const DOOR_STATE: Record<string, string> = { open: 'mở', closed: 'đóng', locked: 'khóa' };

/** Bề ngang nhỏ nhất (px) để chữ trên sơ đồ còn cỡ 13 px. */
const READABLE_WIDTH = 660;
const LABEL_PX = 13;

const point = (value: any): [number, number] =>
  Array.isArray(value) ? [Number(value[0]) || 0, Number(value[1]) || 0] : [0, 0];

function cameraSector(camera: any, limit: number): string {
  const [x, y] = point(camera.at);
  const angle = Number(camera.angle ?? 0);
  const fov = Math.min(150, Math.max(10, Number(camera.fov ?? 50)));
  const range = Math.min(limit, Number(camera.range ?? 3));
  const samples = Array.from({ length: 13 }, (_, index) => {
    const current = ((angle - fov / 2 + (fov * index) / 12) * Math.PI) / 180;
    return `${x + Math.cos(current) * range},${y + Math.sin(current) * range}`;
  });
  return `${x},${y} ${samples.join(' ')}`;
}

function LegendItem({ mark, children }: { mark: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="flex h-[26px] w-7 shrink-0 items-center justify-center">{mark}</span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

const LINE_MARK = 'block w-6 rounded-full';

export function FloorPlan({ data, docCode }: { data: any; docCode?: string }) {
  const plan = data?.plan ?? data;
  const [hidden, setHidden] = useState<readonly LayerKey[]>([]);
  const [fitted, setFitted] = useState(false);
  const isPreview = useContext(PreviewContext);

  const width = Number(plan?.size?.[0]) || 12;
  const height = Number(plan?.size?.[1]) || 9;
  const unit = (width + 1) / READABLE_WIDTH; // một px ở bề ngang đọc được
  const font = LABEL_PX * unit;
  const list = (key: string): any[] => (Array.isArray(plan?.[key]) ? plan[key] : []);
  const isOn = (key: LayerKey) => !hidden.includes(key);
  const when = (key: LayerKey, items: any[]) => (isOn(key) ? items : []);

  const rooms = list('rooms');
  const walls = list('walls');
  const doors = list('doors');
  const windows = list('windows');
  const furniture = list('furniture');
  const cameras = list('cameras');
  const sensors = list('sensors');
  const paths = list('paths');
  const measures = list('measures');
  const annotations = list('annotations');
  const notes = list('notes');

  const available: Record<LayerKey, boolean> = {
    cameras: cameras.length > 0,
    furniture: furniture.length > 0,
    paths: paths.length > 0,
    details: doors.length + windows.length + sensors.length + annotations.length > 0,
  };

  const segment = (item: any, className: string, thickness: number) => {
    const [x1, y1] = point(item.from);
    const [x2, y2] = point(item.to);
    return (
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={thickness * unit} className={className} />
    );
  };
  const middle = (item: any): [number, number] => {
    const [x1, y1] = point(item.from);
    const [x2, y2] = point(item.to);
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };

  // Bốn phía quanh một điểm: trên, dưới, phải, trái.
  const around =
    ([x, y]: [number, number], gap: number): LabelRequest['spots'] =>
    ({ w, h }) => [
      [x, y - gap - h / 2],
      [x, y + gap + h / 2],
      [x + gap + w / 2, y],
      [x - gap - w / 2, y],
    ];
  // Trong một phòng: giữa phòng trước, rồi dịch dần lên, xuống, sang hai bên.
  const inside =
    (room: any): LabelRequest['spots'] =>
    ({ w, h }) => {
      const cx = room.x + room.w / 2;
      const cy = room.y + room.h / 2;
      const freeX = Math.max(0, (room.w - w) / 2);
      const freeY = Math.max(0, (room.h - h) / 2);
      const steps = [0, 0.35, -0.35, 0.7, -0.7, 0.95, -0.95];
      return steps
        .flatMap((dx) => steps.map((dy) => [cx + dx * freeX, cy + dy * freeY] as const))
        .sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    };
  const dot = ([x, y]: [number, number], radius: number): Box => ({
    x: x - radius,
    y: y - radius,
    w: radius * 2,
    h: radius * 2,
  });
  const shownFurniture = when('furniture', furniture);
  const shownDoors = when('details', [...windows, ...doors]);
  const shownCameras = when('cameras', cameras);
  const shownSensors = when('details', sensors);
  const shownPaths = when('paths', paths);

  const labels = placeLabels(
    [
      ...shownFurniture.map((item, index) => ({
        key: `furniture-${index}`,
        text: String(item.name ?? ''),
        maxWidth: Math.max(item.w, 70 * unit),
        spots: () => [[item.x + item.w / 2, item.y + item.h / 2]] as const,
      })),
      ...shownCameras.map((camera, index) => ({
        key: `camera-${index}`,
        text: String(camera.id ?? ''),
        bold: true,
        spots: around(point(camera.at), 8 * unit),
      })),
      ...shownSensors.map((sensor, index) => ({
        key: `sensor-${index}`,
        text: String(sensor.id ?? ''),
        bold: true,
        spots: around(point(sensor.at), 7 * unit),
      })),
      ...when('details', annotations).map((item, index) => ({
        key: `annotation-${index}`,
        text: String(item.text ?? ''),
        // Tọa độ ghi chú là mép trái của chữ.
        spots: ({ w, h }: { w: number; h: number }) => {
          const [x, y] = point(item.at);
          return [0, -h, h, -2 * h, 2 * h].map((dy) => [x + w / 2, y + dy] as const);
        },
      })),
      ...shownDoors.map((item, index) => ({
        key: `door-${index}`,
        text: String(item.id ?? ''),
        maxWidth: 90 * unit,
        spots: around(middle(item), 5 * unit),
      })),
      ...measures.map((measure, index) => ({
        key: `measure-${index}`,
        text: String(measure.label ?? ''),
        spots: around(middle(measure), 3 * unit),
      })),
      ...rooms.map((room, index) => ({
        key: `room-${index}`,
        text: String(room.name ?? ''),
        bold: true,
        maxWidth: room.w,
        spots: inside(room),
      })),
    ],
    {
      font,
      bounds: { x: 0, y: 0, w: width, h: height },
      obstacles: [
        ...shownPaths.map((path) => dot(point(path.points?.[0]), 10 * unit)),
        ...shownCameras.map((camera) => dot(point(camera.at), 6 * unit)),
        ...shownSensors.map((sensor) => dot(point(sensor.at), 5 * unit)),
      ],
    },
  );

  return (
    <section
      className="rounded-[2px] bg-paper-white p-3 font-sans text-base leading-[26px] text-paper-ink shadow-paper sm:p-6"
      aria-label="Sơ đồ mặt bằng"
    >
      <header className="border-b-2 border-paper-ink pb-3">
        <h2 className="text-lg leading-[26px] font-bold">{ht(plan?.title ?? 'Sơ đồ mặt bằng')}</h2>
        <p className="text-sm leading-[22px] text-paper-ink-soft">
          {ht([plan?.code, plan?.by, plan?.date].filter(Boolean).join(' · '))}
        </p>
      </header>

      {!isPreview && (
        <div className="flex flex-wrap items-center gap-x-5 py-1 text-sm">
          {LAYERS.filter(([key]) => available[key]).map(([key, text]) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 scheme-light accent-paper-pen"
                checked={isOn(key)}
                onChange={() =>
                  setHidden((current) =>
                    current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
                  )
                }
              />
              {text}
            </label>
          ))}
          <Button
            variant="secondary"
            className="ml-auto border-paper-ink/50! text-paper-ink! hover:bg-kraft/50!"
            onClick={() => setFitted(!fitted)}
          >
            {fitted ? (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            )}
            {fitted ? 'Cỡ dễ đọc' : 'Vừa khung'}
          </Button>
        </div>
      )}

      <div className="overflow-x-auto border border-paper-ink/30 bg-white">
        <svg
          viewBox={`-0.5 -0.5 ${width + 1} ${height + 1}`}
          className="block h-auto w-full"
          style={fitted ? undefined : { minWidth: READABLE_WIDTH }}
          role="img"
          aria-label={plan?.title ?? 'Sơ đồ mặt bằng'}
        >
          <defs>
            <marker id="floorplan-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0L10 5L0 10z" className="fill-paper-pen" />
            </marker>
          </defs>
          {rooms.map((room, index) => (
            <rect
              key={index}
              x={room.x}
              y={room.y}
              width={room.w}
              height={room.h}
              strokeWidth={unit}
              className="fill-paper stroke-paper-ink/40"
              style={room.fill ? { fill: room.fill } : undefined}
            />
          ))}
          {shownCameras.map((camera, index) => (
            <polygon
              key={index}
              points={cameraSector(camera, Math.max(width, height) * 1.4)}
              strokeWidth={unit}
              className="fill-accent/25 stroke-accent-muted"
            />
          ))}
          {shownFurniture.map((item, index) => (
            <rect
              key={index}
              x={item.x}
              y={item.y}
              width={item.w}
              height={item.h}
              strokeWidth={unit}
              className="fill-kraft stroke-paper-ink-soft"
            />
          ))}
          {walls.map((wall, index) => (
            <g key={index}>{segment(wall, 'stroke-paper-ink', wall.type === 'partition' ? 2.5 : 5)}</g>
          ))}
          {when('details', windows).map((item, index) => (
            <g key={index}>{segment(item, 'stroke-paper-pen', 5)}</g>
          ))}
          {when('details', doors).map((item, index) => (
            <g key={index}>{segment(item, 'stroke-paper-stamp', item.kind === 'main' ? 7 : 5)}</g>
          ))}
          {shownPaths.map((path, index) => (
            <polyline
              key={index}
              points={(path.points ?? []).map((item: any) => point(item).join(',')).join(' ')}
              fill="none"
              strokeWidth={2 * unit}
              strokeDasharray={`${7 * unit} ${4 * unit}`}
              markerEnd="url(#floorplan-arrow)"
              className="stroke-paper-pen"
            />
          ))}
          {measures.map((measure, index) => (
            <g key={index}>{segment(measure, 'stroke-paper-ink', 1)}</g>
          ))}

          {shownSensors.map((sensor, index) => {
            const [x, y] = point(sensor.at);
            return (
              <rect
                key={index}
                x={x - 5 * unit}
                y={y - 5 * unit}
                width={10 * unit}
                height={10 * unit}
                className="fill-paper-ink"
              />
            );
          })}
          {shownCameras.map((camera, index) => {
            const [x, y] = point(camera.at);
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r={6 * unit}
                strokeWidth={unit}
                className="fill-accent-muted stroke-paper-ink"
              />
            );
          })}
          {/* Chữ vẽ sau cùng để nét vẽ không đè lên. */}
          {labels.map(({ key, lines, box, bold }) => (
            <text
              key={key}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={font}
              strokeWidth={font * 0.25}
              className={`fill-paper-ink stroke-paper-white [paint-order:stroke] ${bold ? 'font-semibold' : ''}`}
            >
              {lines.map((line, index) => (
                <tspan key={index} x={box.x + box.w / 2} y={box.y + (index + 0.5) * font * LINE_HEIGHT}>
                  {line}
                </tspan>
              ))}
            </text>
          ))}
          {shownPaths.map((path, index) => {
            const [x, y] = point(path.points?.[0]);
            return (
              <g key={index}>
                <circle cx={x} cy={y} r={10 * unit} className="fill-paper-pen" />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={font} className="fill-white font-bold">
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {!fitted && (
        <p className="mt-1.5 text-xs text-paper-ink-soft select-none sm:hidden">
          Vuốt ngang để xem hết sơ đồ.
        </p>
      )}

      <ul className="mt-4 grid gap-x-8 gap-y-1 sm:grid-cols-2" aria-label="Chú giải">
        {paths.map((path, index) => (
          <LegendItem
            key={`path-${index}`}
            mark={
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-paper-pen font-mono text-xs font-bold text-white">
                {index + 1}
              </span>
            }
          >
            {ht(path.label ?? 'Lối đi')}
          </LegendItem>
        ))}
        {doors.map((door, index) => (
          <LegendItem
            key={`door-${index}`}
            mark={<span className={`${LINE_MARK} bg-paper-stamp ${door.kind === 'main' ? 'h-[7px]' : 'h-1'}`} />}
          >
            {ht([door.id, DOOR_STATE[door.state] ?? door.state].filter(Boolean).join(': '))}
          </LegendItem>
        ))}
        {windows.map((item, index) => (
          <LegendItem key={`window-${index}`} mark={<span className={`${LINE_MARK} h-1 bg-paper-pen`} />}>
            {ht([item.id, item.state].filter(Boolean).join(': '))}
          </LegendItem>
        ))}
        {sensors.map((sensor, index) => (
          <LegendItem key={`sensor-${index}`} mark={<span className="h-3 w-3 bg-paper-ink" />}>
            {ht([sensor.id, sensor.label].filter(Boolean).join(': '))}
          </LegendItem>
        ))}
        {cameras.length > 0 && (
          <LegendItem mark={<span className="h-3.5 w-3.5 rounded-full border border-paper-ink bg-accent-muted" />}>
            {ht('Camera và vùng quay')}
          </LegendItem>
        )}
        {walls.length > 0 && (
          <LegendItem mark={<span className={`${LINE_MARK} h-[5px] bg-paper-ink`} />}>{ht('Tường')}</LegendItem>
        )}
      </ul>

      {notes.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-paper-ink/25 pt-3">
          {notes.map((note, index) => (
            <li key={index}>{ht(note)}</li>
          ))}
        </ul>
      )}
      <footer className="mt-4 flex flex-wrap justify-between gap-x-4 border-t border-paper-ink/25 pt-3 text-xs text-paper-ink-soft">
        <span>{(docCode ?? plan?.code) ? `Hồ sơ lưu trữ · ${docCode ?? plan.code}` : 'Hồ sơ điều tra lưu trữ'}</span>
        <span>Sơ đồ phác họa · Không theo tỷ lệ</span>
      </footer>
    </section>
  );
}
