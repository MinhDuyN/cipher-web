import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CipherLogo } from '@/components/brand/CipherLogo';
import { isPlayable, RESUME_ENTRY, roomPath } from '@/constants/caseEntry';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseSummary } from '@/types/case';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ConCuaMeOpening } from './openings/ConCuaMeOpening';
import { DemMuaOpening } from './openings/DemMuaOpening';
import { GioOpening } from './openings/GioOpening';
import { HomeSound } from './openings/homeSound';
import { MayCuOpening } from './openings/MayCuOpening';
import type { OpeningProps } from './openings/opening';
import { PausedStamp } from './openings/PausedStamp';
import { PlainOpening } from './openings/PlainOpening';
import { VangMotOpening } from './openings/VangMotOpening';

/** Thêm vụ mới: viết cách mở riêng rồi ghi vào đây. Chưa có thì dùng `PlainOpening`. */
const OPENINGS: Record<string, ComponentType<OpeningProps>> = {
  'case-005-may-cu': MayCuOpening,
  'case-002-con-cua-me': ConCuaMeOpening,
  'case-001-dem-mua-ben-co-chin': DemMuaOpening,
  'case-003-vang-mot': VangMotOpening,
  'case-004-22-gio-22-phut': GioOpening,
};

const FADE_OUT_MS = 850;

const coverOf = (item: CaseSummary): string | undefined =>
  (item.coverAsset ? getValidatedAssetDeliveryUrl(item.coverAsset) : null) ?? item.coverAssetUrl;

export function HomeStage({ cases, progress }: {
  /** Vụ đứng đầu hiện trước. */
  cases: readonly CaseSummary[];
  /** Các vụ đang chơi dở. */
  progress: readonly SavedCaseProgress[];
}) {
  const navigate = useNavigate();
  const stageRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  /** Tăng lên để diễn lại đoạn mở từ đầu. */
  const [run, setRun] = useState(0);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<'open' | 'leaving' | 'paused'>('open');
  const [leftCover, setLeftCover] = useState<string>();
  const [sound, setSound] = useState<HomeSound | null>(null);
  const [muted, setMuted] = useState(false);
  const current = cases[active] as CaseSummary;
  const saved = progress.find((entry) => entry.caseSlug === current.slug) ?? null;

  useEffect(() => {
    if (typeof AudioContext === 'undefined') return;
    const created = new HomeSound();
    setSound(created);
    setMuted(created.muted);
    return () => created.dispose();
  }, []);

  // Đang diễn thì trang đứng yên, xong mới cuộn xuống được.
  const locked = busy || phase !== 'open';
  useEffect(() => {
    if (!locked) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [locked]);

  const show = (index: number) => {
    if (phase === 'open') setLeftCover(coverOf(current));
    setActive(index);
    setRun((value) => value + 1);
    setBusy(false);
    setPhase('open');
  };

  const done = useCallback(() => {
    sound?.hush(1.4);
    if (isPlayable(current.status)) {
      setBusy(true);
      setPhase('leaving');
      return;
    }
    setBusy(false);
    setPhase('paused');
  }, [sound, current]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = window.setTimeout(() => navigate(roomPath(current.slug), { state: saved ? RESUME_ENTRY : null }), FADE_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, navigate, current.slug, saved]);

  // Tiếng bấm chuột: nhấn một tiếng, nhả một tiếng. Bấm bằng bàn phím thì hai tiếng liền nhau.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !sound) return;
    const press = (event: PointerEvent) => event.button === 0 && sound.press(event.target);
    const release = (event: PointerEvent) => event.button === 0 && sound.release();
    const click = (event: MouseEvent) => event.detail === 0 && event.isTrusted && sound.click(event.target);
    stage.addEventListener('pointerdown', press, true);
    stage.addEventListener('pointerup', release, true);
    stage.addEventListener('click', click, true);
    return () => {
      stage.removeEventListener('pointerdown', press, true);
      stage.removeEventListener('pointerup', release, true);
      stage.removeEventListener('click', click, true);
    };
  }, [sound]);

  const Opening = OPENINGS[current.id] ?? PlainOpening;
  const cover = coverOf(current);
  return (
    <section ref={stageRef} aria-label="Các vụ án" className={`home-stage ${busy ? 'busy' : ''}`}>
      {leftCover && <img key={`left-${run}`} src={leftCover} alt="" className="home-cover home-left" />}
      {phase !== 'paused' && (
        <div key={`${current.id}-${run}`} className="home-case">
          <Opening item={current} cover={cover} progress={saved} sound={sound} setBusy={setBusy} onDone={done} />
        </div>
      )}
      {phase === 'paused' && (
        <PausedStamp
          item={current}
          cover={cover}
          playable={cases.find((item) => isPlayable(item.status))}
          onReplay={() => show(active)}
          onPick={(item) => show(cases.indexOf(item))}
        />
      )}
      <header className="home-bar">
        <Link to="/" aria-label="Cipher, về trang chủ" onClick={() => show(0)}>
          <CipherLogo />
        </Link>
        <nav aria-label="Điều hướng chính" className="home-links">
          <Link to="/cases">Danh mục vụ án</Link>
          <Link to="/#how-to-play">Cách chơi</Link>
        </nav>
        <nav aria-label="Chọn vụ" className="home-tabs">
          {cases.map((item, index) => (
            <button key={item.id} type="button" aria-pressed={index === active} onClick={() => show(index)}>
              {item.title}
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="home-sound"
          aria-pressed={!muted}
          aria-label="Tiếng"
          title={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          onClick={() => {
            sound?.setMuted(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
        </button>
      </header>
      <div className={`home-black ${phase === 'leaving' ? 'on' : ''}`} />
    </section>
  );
}
