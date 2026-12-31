import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { UndoToast } from '@/components/ui/UndoToast';
import { BasicOperationsPanel } from '@/features/room-preview/BasicOperationsPanel';
import { CommandBar } from '@/features/room-preview/CommandBar';
import { ChapterFilm } from '@/features/room-preview/devices/ChapterFilm';
import { laptopNow } from '@/features/room-preview/devices/laptopClock';
import { PasswordMailContext, readPasswordMails, savePasswordMails } from '@/features/room-preview/devices/passwordMail';
import { LeaveFilm } from '@/features/room-preview/devices/LeaveFilm';
import { NightMap } from '@/features/room-preview/devices/NightMap';
import { roomLayersOf } from '@/features/room-preview/devices/RoomCamera';
import { WindowsDesktop } from '@/features/room-preview/devices/WindowsDesktop';
import { FilmReviewMenu } from '@/features/room-preview/devices/FilmReview';
import { DeviceDock } from '@/features/room-preview/devices/DeviceDock';
import { DeviceModal } from '@/features/room-preview/devices/DeviceModal';
import { PhotographedPapers } from '@/features/room-preview/devices/HandPaper';
import { readPapers } from '@/features/room-preview/devices/WindowsFiles';
import { LaptopIntro, isCinematicIntro } from '@/features/room-preview/devices/LaptopIntro';
import { WindowsLock } from '@/features/room-preview/devices/WindowsLock';
import { ConnectionEditorModal } from '@/features/room-preview/ConnectionEditorModal';
import { DetectiveNotebookModal } from '@/features/room-preview/DetectiveNotebookModal';
import { DocumentViewerModal } from '@/features/room-preview/DocumentViewerModal';
import {
  findSiblingEvidenceGroup,
  isUnread,
  addHighlights,
  loadCaseHighlightsMap,
  removeHighlight,
  type HighlightEntry,
  loadDetectiveNotebook,
  saveCaseHighlightsMap,
  saveDetectiveNotebook,
  type DetectiveNoteEntry,
} from '@/features/room-preview/detectiveWorkspaceUtils';
import { ExitSessionDialog } from '@/features/room-preview/ExitSessionDialog';
import { EvidenceBoard, arrangePinnedByCategory } from '@/features/room-preview/EvidenceBoard';
import { EnvelopeUnsealModal } from '@/features/room-preview/EnvelopeUnsealModal';
import { SealedEnvelopeDock } from '@/features/room-preview/SealedEnvelopeDock';
import { RoomMobileNav } from '@/features/room-preview/RoomMobileNav';
import { PhonePasscodeInput } from '@/features/room-preview/PhonePasscodeInput';
import { ChestLock } from '@/features/room-preview/ChestLock';
import { LockedPhoneDialog } from '@/features/room-preview/LockedPhoneDialog';
import { LockedPasswordDialog } from '@/features/room-preview/LockedPasswordDialog';
import { PhoneLockScreen } from '@/features/room-preview/devices/PhoneLockScreen';
import {
  BOARD_CARD_HEIGHT,
  BOARD_CARD_WIDTH,
} from '@/features/room-preview/BoardEvidenceCard';
import { EvidenceLibraryPanel } from '@/features/room-preview/EvidenceLibraryPanel';
import {
  AnswerPanel,
  requiredEvidenceCount,
  EMPTY_ANSWER_DRAFT,
  type AnswerDraft,
  type AnswerOutcome,
} from '@/features/room-preview/AnswerPanel';
import { EvidencePickBar, placeInSlot, type SealTarget } from '@/features/room-preview/EvidenceSeal';
import { NewFilesDialog } from '@/features/room-preview/NewFilesDialog';
import { MissionPanel } from '@/features/room-preview/MissionPanel';
import { NarrativeOverlay } from '@/features/room-preview/NarrativeOverlay';
import { StageReviewButton } from '@/features/room-preview/StageReview';
import { EndingSequence } from '@/features/room-preview/EndingSequence';
import { GameStartMenu } from '@/features/room-preview/GameStartMenu';
import {
  GuidedTour,
  hasOpenedMission,
  hasSeenRoomTour,
  markMissionOpened,
  markRoomTourSeen,
} from '@/features/room-preview/GuidedTour';
import type { RoomEntryState } from '@/constants/caseEntry';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { rememberLastPlayedCaseSlug } from '@/services/lastPlayedCase';
import {
  earliestAssetExpiry,
  withRefreshedAssets,
  type PlayerSessionBundle,
} from '@/services/playerSessionRepository';
import { playerSessionRepository } from '@/services/playerSessionRepository';
import {
  loadBgmVolume,
  playPaperSound,
  playClickSound,
  playUnlockSound,
  resumeBgmIfBlocked,
  saveBgmVolume,
  setBgmVolume,
  startBgm,
  stopBgm,
} from '@/services/roomAudio';
import type {
  PlayerDevice,
  PlayerEvidenceDTO,
  SessionBoardState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import type { ActiveRoomPanel, RoomSettings } from '@/types/roomPreview';

/** Đủ cho nắp tráp mở hoặc màn khóa trượt lên. */
const UNLOCK_SCENE_MS = 1100;
/** Ô khóa trong laptop: xoay một vòng cho ra dáng đang kiểm tra, rồi hiện dấu tích. */
const CHECK_SPIN_MS = 1000;
const SEND_HINT_MS = 1500;
const CHECK_DONE_MS = 1050;
const ASSET_CHECK_INTERVAL_MS = 60_000;
/** Còn ít hơn chừng này thì xin địa chỉ ảnh mới. */
const ASSET_REFRESH_MARGIN_MS = 5 * 60_000;

function isUnlockedEvidence(
  item: PlayerEvidenceDTO,
): item is UnlockedPlayerEvidenceDTO {
  return item.status !== 'LOCKED';
}

type BoardDisplayEvidence = UnlockedPlayerEvidenceDTO & {
  parentEvidenceId?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function createConversationEvidence(
  item: UnlockedPlayerEvidenceDTO,
): BoardDisplayEvidence[] {
  const templateData = asRecord(item.templateData);
  if (!Array.isArray(templateData?.parts)) return [];

  let photoAssetIndex = 0;
  return templateData.parts.flatMap((rawPart, index) => {
    const part = asRecord(rawPart);
    if (!part) return [];
    const partData = asRecord(part.data);
    const chat =
      asRecord(partData?.chat) ??
      (Array.isArray(partData?.blocks) ? partData : null);
    const phone = asRecord(partData?.d);
    const statement = asRecord(partData?.st);
    const mailContainer = asRecord(partData?.m);
    const firstMail = Array.isArray(mailContainer?.mails) ? asRecord(mailContainer.mails[0]) : null;
    const label = typeof part.label === 'string' ? part.label : '';
    const rawChatTitle = typeof chat?.title === 'string' ? chat.title : '';
    const rawChatMe = typeof chat?.me === 'string' ? chat.me.replace(/\s*\([^)]*\)\s*$/, '').trim() : '';
    const formattedChatTitle =
      rawChatTitle && rawChatMe && !rawChatTitle.toLowerCase().includes(rawChatMe.toLowerCase())
        ? `${rawChatTitle} (chụp từ máy ${rawChatMe})`
        : rawChatTitle;
    const title =
      formattedChatTitle ||
      (typeof phone?.title === 'string' && phone.title) ||
      (typeof statement?.title === 'string' && statement.title) ||
      (typeof firstMail?.subject === 'string' && firstMail.subject) ||
      label ||
      item.title;
    const template = typeof part.mau === 'string' ? part.mau : item.template;
    const partAssets =
      template === 'mau-anh-hien-truong'
        ? item.assets[photoAssetIndex]
          ? [item.assets[photoAssetIndex++]]
          : []
        : item.assets;
    const codePart = /(?:phần|part)\s+([A-Z0-9]+)/i.exec(label)?.[1] ?? String(index + 1);
    const blocks = Array.isArray(chat?.blocks) ? chat.blocks : [];
    const content = blocks.flatMap((rawBlock) => {
      const block = asRecord(rawBlock);
      if (!block) return [];
      const text = typeof block.text === 'string' ? block.text : '';
      const time = typeof block.time === 'string' ? block.time : '';
      return [time ? `${time} ${text}` : text].filter(Boolean);
    });

    return [{
      ...item,
      id: `${item.id}::part-${index}`,
      parentEvidenceId: item.id,
      code: `${item.code}-${codePart}`,
      title,
      summary:
        (typeof chat?.sub === 'string' && chat.sub) ||
        (typeof phone?.sec === 'string' && phone.sec) ||
        (typeof statement?.sub === 'string' && statement.sub) ||
        (typeof mailContainer?.app === 'string' && mailContainer.app) ||
        label ||
        item.summary,
      documentTypeLabel: label || item.documentTypeLabel,
      contentMarkdown: content.join('\n'),
      template,
      templateData: partData ?? undefined,
      assets: partAssets,
      boardPosition: {
        ...item.boardPosition,
        x: item.boardPosition.x + index * (BOARD_CARD_WIDTH + 24),
      },
    }];
  });
}

function initializeStartingBoardCards(
  bundle: PlayerSessionBundle,
  boardState: SessionBoardState,
): SessionBoardState {
  const now = new Date().toISOString();
  const evidenceStates = { ...boardState.evidenceStates };
  const unlocked = bundle.evidenceItems.filter(isUnlockedEvidence);
  const characters = unlocked.filter((item) => item.category === 'character');
  characters.forEach((item, index) => {
    const current = evidenceStates[item.id];
    if (!current || current.status !== 'NEW') return;
    evidenceStates[item.id] = {
      ...current,
      status: 'PINNED',
      boardPosition: {
        x: 120 + index * (BOARD_CARD_WIDTH + 24),
        y: 120,
        rotation: 0,
      },
      pinnedAt: current.pinnedAt ?? now,
    };
  });

  unlocked.forEach((item) => {
    const parentState = evidenceStates[item.id];
    if (parentState?.status !== 'PINNED') return;
    createConversationEvidence(item).forEach((part, index) => {
      if (evidenceStates[part.id]) return;
      evidenceStates[part.id] = {
        sessionId: parentState.sessionId,
        evidenceId: part.id,
        status: 'PINNED',
        boardPosition: {
          x: parentState.boardPosition.x + index * (BOARD_CARD_WIDTH + 24),
          y: parentState.boardPosition.y,
          rotation: 0,
        },
        unlockedAt: parentState.unlockedAt,
        viewedAt: parentState.viewedAt,
        pinnedAt: parentState.pinnedAt ?? now,
      };
    });
  });

  return { ...boardState, evidenceStates, updatedAt: now };
}

export function RoomPreviewPage() {
  const { caseSlug } = useParams<{ caseSlug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (caseSlug) rememberLastPlayedCaseSlug(caseSlug);
  }, [caseSlug]);
  const forceNewRef = useRef(new URLSearchParams(location.search).get('new') === '1');
  const { state: roomState, retry } = useAsyncQuery(
    async (signal) => {
      let requestedCaseSlug = caseSlug;
      if (!requestedCaseSlug) {
        const featuredCase = await caseRepository.getFeaturedCase({ signal });
        if (!featuredCase) throw new Error('Không có hồ sơ nào sẵn sàng để điều tra.');
        requestedCaseSlug = featuredCase.slug;
      }
      return playerSessionRepository.startOrLoadPreviewSession(requestedCaseSlug, {
        signal,
        forceNew: forceNewRef.current,
      });
    },
    [caseSlug],
    {
      errorMessage:
        'Không thể khởi tạo phòng điều tra lúc này. Vui lòng thử lại.',
    },
  );

  useEffect(() => {
    if (roomState.status !== 'success' || !forceNewRef.current) return;
    forceNewRef.current = false;
    navigate(location.pathname, { replace: true });
  }, [roomState.status, navigate, location.pathname]);

  if (roomState.status === 'loading') {
    return (
      <div
        className="flex h-screen w-screen items-center justify-center bg-obsidian text-ink-primary"
        aria-live="polite"
      >
        <p className="text-base text-ink-secondary">Đang mở hồ sơ…</p>
      </div>
    );
  }

  if (roomState.status === 'error') {
    return (
      <div
        className="flex h-screen w-screen flex-col items-center justify-center bg-obsidian px-4 text-center text-ink-primary"
        role="alert"
      >
        <p className="text-sm text-ink-secondary">{roomState.error.userMessage}</p>
        {roomState.error.code === 'CASE_PAUSED' ? (
          <Button onClick={() => navigate('/cases')} className="mt-5">
            Chọn vụ khác
          </Button>
        ) : (
          <Button onClick={retry} className="mt-5">
            Thử lại
          </Button>
        )}
      </div>
    );
  }

  if (roomState.status === 'empty') {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-obsidian px-4 text-center text-ink-primary">
        <p className="text-sm text-ink-secondary">
          Chưa có dữ liệu cho phòng điều tra.
        </p>
      </div>
    );
  }

  return <RoomPreviewWorkspace initialBundle={roomState.data} />;
}

type ActiveStory =
  | { kind: 'intro' }
  | { kind: 'transition'; stage: number }
  | { kind: 'ending' }
  | null;

function getInitialStory(bundle: PlayerSessionBundle): ActiveStory {
  const flow = bundle.gameFlow;
  if (!flow) return null;
  if (flow.lost) return null;
  if (flow.done || flow.resume.pendingTransitionStage === 'ending') return { kind: 'ending' };
  if (!flow.resume.introSeen) return { kind: 'intro' };
  if (typeof flow.resume.pendingTransitionStage === 'number') {
    return { kind: 'transition', stage: flow.resume.pendingTransitionStage };
  }
  return null;
}

/** Đã qua lời dẫn đầu tức là có thứ để chơi tiếp. Lần chơi đầu thì chưa, nên không cần menu. */
const hasProgress = ({ gameFlow }: PlayerSessionBundle): boolean =>
  Boolean(gameFlow?.resume.introSeen || gameFlow?.resume.pendingTransitionStage != null);

/** Trình duyệt không cho thì vẫn chơi trong khung như thường. */
function enterFullscreen() {
  if (document.fullscreenElement) return;
  void document.documentElement.requestFullscreen?.()?.catch(() => {});
}

function RoomPreviewWorkspace({
  initialBundle,
}: {
  initialBundle: PlayerSessionBundle;
}) {
  const [bundle, setBundle] = useState(initialBundle);
  const { session, caseHeader, missions, evidenceItems } = bundle;
  const navigate = useNavigate();
  const location = useLocation();
  const [entry] = useState(() => (location.state ?? {}) as RoomEntryState);
  // Chỉ dùng một lần: tải lại trang thì vẫn gặp menu như thường.
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true });
  }, [location.state, location.pathname, navigate]);

  const [boardState, setBoardState] = useState<SessionBoardState>(
    () => initializeStartingBoardCards(initialBundle, initialBundle.boardState),
  );
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    () =>
      evidenceItems.find(
        (item) => isUnlockedEvidence(item) && item.category === 'character',
      )?.id ??
      evidenceItems.find(isUnlockedEvidence)?.id ??
      null,
  );
  const [activePanel, setActivePanel] = useState<ActiveRoomPanel>(null);
  const [viewerEvidenceId, setViewerEvidenceId] = useState<string | null>(null);
  const [editingConnectionId, setEditingConnectionId] = useState<string | null>(
    null,
  );
  const [answerPanelOpen, setAnswerPanelOpen] = useState(false);
  /** Tài liệu vừa mở ra, đang chờ báo cho người chơi. */
  const [newFileIds, setNewFileIds] = useState<readonly string[]>([]);
  const [libraryAttention, setLibraryAttention] = useState(false);
  /** Tài liệu đã báo rồi, theo từng phiên. */
  const announcedFilesRef = useRef(new Set<string>());
  /** Ô chứng cứ đang đi tìm. Kèm taskKey để sang câu khác thì tự hết hiệu lực. */
  const [evidencePick, setEvidencePick] = useState<{ taskKey: string; slot: number } | null>(null);
  const [answerDraft, setAnswerDraft] = useState<{ taskKey: string; value: AnswerDraft } | null>(
    null,
  );
  const [confirming, setConfirming] = useState<'new-game' | 'reset-board' | null>(() =>
    entry.confirmNew && hasProgress(initialBundle) ? 'new-game' : null,
  );
  const [undo, setUndo] = useState<{ id: number; message: string; restore: () => void } | null>(
    null,
  );
  const [missionUnopened, setMissionUnopened] = useState(() => !hasOpenedMission());
  const [tourPending, setTourPending] = useState(() => !hasSeenRoomTour());
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  /** Đang mở lại một đoạn dẫn chuyện đã xem: 'intro' hoặc số chặng. */
  const [replay, setReplay] = useState<string | null>(null);
  /** Đang chiếu sa bàn đêm vỡ đê ngay sau câu xếp giờ. */
  const [showNight, setShowNight] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [activeStory, setActiveStory] = useState<ActiveStory>(() => getInitialStory(initialBundle));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [boardSyncWarning, setBoardSyncWarning] = useState<string | null>(null);
  const [showGameStartMenu, setShowGameStartMenu] = useState(
    () => Boolean(initialBundle.gameFlow?.lost) || (hasProgress(initialBundle) && !entry.resume),
  );
  const [gameLost, setGameLost] = useState(Boolean(initialBundle.gameFlow?.lost));
  const [activePasswordFolderId, setActivePasswordFolderId] = useState<string | null>(null);
  const [activeEnvelopeId, setActiveEnvelopeId] = useState<string | null>(null);
  const [isOpeningEnvelope, setIsOpeningEnvelope] = useState(false);
  const [envelopeError, setEnvelopeError] = useState<string | null>(null);
  const [newPasswordFolderIds, setNewPasswordFolderIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const observedPasswordFolderIdsRef = useRef(new Set<string>());
  const [folderPassword, setFolderPassword] = useState('');
  const [folderPasswordError, setFolderPasswordError] = useState<string | null>(null);
  const [isUnlockingFolder, setIsUnlockingFolder] = useState(false);
  /** Vừa mở đúng mã, đang diễn cảnh nắp tráp hoặc màn khóa mở ra. */
  const [openedFolderId, setOpenedFolderId] = useState<string | null>(null);
  /** Mục trong máy vừa mở khóa, đợi tài liệu bên trong về tới nơi thì mở cái đầu tiên. */
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [detectiveNotes, setDetectiveNotes] = useState<DetectiveNoteEntry[]>(() =>
    loadDetectiveNotebook(initialBundle.session.caseId),
  );
  const [highlightsByEvidence, setHighlightsByEvidence] = useState<
    Record<string, HighlightEntry[]>
  >(() => loadCaseHighlightsMap(initialBundle.session.caseId));
  const [settings, setSettings] = useState<RoomSettings>(() => ({
    showGrid: true,
    showConnections: true,
    showPinRotation: true,
    bgmVolume: loadBgmVolume(),
  }));

  const isMountedRef = useRef(true);
  const boardOpSeqRef = useRef(0);
  const pendingCorrectRef = useRef<{
    bundle: PlayerSessionBundle;
    done: boolean;
    stageCleared?: number;
  } | null>(null);
  const boardStateRef = useRef(boardState);
  useEffect(() => {
    boardStateRef.current = boardState;
  }, [boardState]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const bundleRef = useRef(bundle);
  useEffect(() => {
    bundleRef.current = bundle;
  }, [bundle]);

  // Tab có thể mở qua đêm. Hỏi giờ đều đặn thay vì hẹn một lần dài, vì máy ngủ làm hẹn bị lệch.
  useEffect(() => {
    const controller = new AbortController();
    let isRefreshing = false;
    const refreshExpiringAssets = async () => {
      const current = bundleRef.current;
      if (isRefreshing || !playerSessionRepository.refreshAssets) return;
      if (earliestAssetExpiry(current) - Date.now() >= ASSET_REFRESH_MARGIN_MS) return;
      isRefreshing = true;
      try {
        const fresh = await playerSessionRepository.refreshAssets(current.session.id, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setBundle((prev) => withRefreshedAssets(prev, fresh));
        const pending = pendingCorrectRef.current;
        if (pending) {
          pendingCorrectRef.current = {
            ...pending,
            bundle: withRefreshedAssets(pending.bundle, fresh),
          };
        }
      } catch {
        // Im lặng: lượt sau thử lại.
      } finally {
        isRefreshing = false;
      }
    };
    const timer = window.setInterval(() => void refreshExpiringAssets(), ASSET_CHECK_INTERVAL_MS);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void refreshExpiringAssets();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    startBgm(settings.bgmVolume);
    const handleFirstGesture = () => {
      resumeBgmIfBlocked();
    };
    window.addEventListener('pointerdown', handleFirstGesture);
    window.addEventListener('keydown', handleFirstGesture);
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      stopBgm();
    };
    // Start/stop BGM once per room mount; volume updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setBgmVolume(settings.bgmVolume);
    saveBgmVolume(settings.bgmVolume);
  }, [settings.bgmVolume]);

  useEffect(() => {
    observedPasswordFolderIdsRef.current.clear();
    setNewPasswordFolderIds(new Set());
  }, [session.id]);

  useEffect(() => {
    const newlyAvailableIds = bundle.passwordFolders
      .map((folder) => folder.id)
      .filter((id) => !observedPasswordFolderIdsRef.current.has(id));

    for (const folder of bundle.passwordFolders) {
      observedPasswordFolderIdsRef.current.add(folder.id);
    }

    if (newlyAvailableIds.length > 0) {
      setNewPasswordFolderIds((current) => new Set([...current, ...newlyAvailableIds]));
    }
  }, [bundle.passwordFolders]);

  useEffect(() => {
    // Vào lại phiên cũ thì không báo lại. Còn lời dẫn chưa xem thì chỉ bỏ qua tài liệu đã đọc.
    const storyPending = getInitialStory(initialBundle) !== null;
    for (const item of initialBundle.evidenceItems) {
      if (!isUnlockedEvidence(item)) continue;
      if (storyPending && isUnread(item, initialBundle.boardState.evidenceStates[item.id])) continue;
      announcedFilesRef.current.add(`${initialBundle.session.id}:${item.id}`);
    }
    setBundle(initialBundle);
    const initializedBoard = initializeStartingBoardCards(initialBundle, initialBundle.boardState);
    setBoardState(initializedBoard);
    setSelectedEvidenceId(
      initialBundle.evidenceItems.find(
        (item) => isUnlockedEvidence(item) && item.category === 'character',
      )?.id ??
        initialBundle.evidenceItems.find(isUnlockedEvidence)?.id ??
        null,
    );
    setActiveStory(getInitialStory(initialBundle));
    if (initialBundle.gameFlow && !initialBundle.gameFlow.resume.boardInitialized) {
      void playerSessionRepository
        .updateSessionBoardState(initialBundle.session.id, initializedBoard)
        .then(() => {
          playerSessionRepository.saveSessionProgress?.(
            initialBundle.session.caseId,
            initialBundle.session.id,
            { boardInitialized: true },
          );
        })
        .catch((error: unknown) => {
          if (!isMountedRef.current) return;
          setBoardSyncWarning(
            error instanceof Error
              ? error.message
              : 'Không thể lưu trạng thái ban đầu của bảng chứng cứ.',
          );
        });
    }
  }, [initialBundle]);

  useEffect(() => {
    if (!boardSyncWarning) return;
    const timer = window.setTimeout(() => {
      if (isMountedRef.current) {
        setBoardSyncWarning(null);
      }
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [boardSyncWarning]);

  const commitBoardState = (
    updater: (prev: SessionBoardState) => SessionBoardState,
  ) => {
    setBoardState((prev) => {
      const next = updater(prev);
      if (next === prev) {
        return prev;
      }
      const opSeq = ++boardOpSeqRef.current;
      void playerSessionRepository
        .updateSessionBoardState(session.id, next)
        .then(() => {
          if (isMountedRef.current && opSeq === boardOpSeqRef.current) {
            setBoardSyncWarning(null);
          }
        })
        .catch(() => {
          if (isMountedRef.current && opSeq === boardOpSeqRef.current) {
            setBoardSyncWarning(
              'Không thể đồng bộ thay đổi bảng chứng cứ trong phiên hiện tại.',
            );
          }
        });
      return next;
    });
  };

  const applyUpdatedBundle = (updatedBundle: PlayerSessionBundle) => {
    // Bảng vẫn dùng được khi khung trả lời mở, nên bản đang có trên màn hình là bản mới nhất.
    const local = boardStateRef.current;
    const latestBoard =
      updatedBundle.session.id === session.id
        ? {
            ...updatedBundle.boardState,
            evidenceStates: { ...updatedBundle.boardState.evidenceStates, ...local.evidenceStates },
            connections: local.connections,
          }
        : updatedBundle.boardState;
    const initializedBoard = initializeStartingBoardCards(updatedBundle, latestBoard);
    setBundle(updatedBundle);
    if (updatedBundle.gameFlow?.lost) {
      setGameLost(true);
      setShowGameStartMenu(true);
      setAnswerPanelOpen(false);
      setActiveStory(null);
    }
    setBoardState(initializedBoard);
    setSelectedEvidenceId((current) =>
      updatedBundle.evidenceItems.some((item) => item.id === current && isUnlockedEvidence(item))
        ? current
        : updatedBundle.evidenceItems.find(
              (item) => isUnlockedEvidence(item) && item.category === 'character',
            )?.id ??
            updatedBundle.evidenceItems.find(isUnlockedEvidence)?.id ??
            null,
    );
    void playerSessionRepository
      .updateSessionBoardState(updatedBundle.session.id, initializedBoard)
      .then(() => {
        playerSessionRepository.saveSessionProgress?.(
          updatedBundle.session.caseId,
          updatedBundle.session.id,
          { boardInitialized: true },
        );
      })
      .catch((error: unknown) => {
        if (!isMountedRef.current) return;
        setBoardSyncWarning(
          error instanceof Error
            ? error.message
            : 'Không thể lưu bảng chứng cứ của phiên hiện tại.',
        );
      });
  };

  const handleSubmitAnswer = async (draft: AnswerDraft): Promise<AnswerOutcome> => {
    const task = bundle.gameFlow?.task;
    if (!task) throw new Error('Nhiệm vụ hiện tại chưa sẵn sàng để gửi.');

    let updatedBundle: PlayerSessionBundle;
    if (task.requiresEvidence) {
      const submission = await playerSessionRepository.submitMissionAttempt({
        clientRequestId: `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        sessionId: session.id,
        caseVersionId: session.caseVersionId,
        missionId: task.id,
        suspectId: draft.suspectId,
        conclusionId: draft.choice,
        evidenceIds: draft.evidenceIds,
        optionalNote: draft.note,
        ...(draft.confirmFinal ? { confirmFinal: true } : {}),
      });
      updatedBundle = submission.bundle;
    } else {
      if (!playerSessionRepository.answerCurrentTask) {
        throw new Error('Nhiệm vụ hiện tại chưa sẵn sàng để gửi.');
      }
      updatedBundle = await playerSessionRepository.answerCurrentTask(
        session.id,
        task.id,
        draft.choice,
        task.type === 'confront' ? draft.evidenceIds : undefined,
        {
          statement: task.statement?.index,
          ...(task.type === 'verdict' ? { verdicts: draft.verdicts } : {}),
          ...(task.type === 'timeline' ? { placements: draft.placements } : {}),
          ...(task.type === 'fill' ? { fields: draft.fields } : {}),
        },
      );
    }

    const result = updatedBundle.gameFlow?.result;
    if (!result?.correct) {
      applyUpdatedBundle(updatedBundle);
      return { correct: false, wrongMessage: result?.wrongMessage };
    }
    const done = Boolean(updatedBundle.gameFlow?.done);
    pendingCorrectRef.current = {
      bundle: updatedBundle,
      done,
      stageCleared: result.stageCleared,
    };
    return {
      correct: true,
      explain: result.explain,
      stageCleared: result.stageCleared,
      done,
    };
  };

  const handleUnsealFolder = async (folderId: string) => {
    if (!playerSessionRepository.openFolder || isOpeningEnvelope) return;
    setIsOpeningEnvelope(true);
    setEnvelopeError(null);
    try {
      const updatedBundle = await playerSessionRepository.openFolder(session.id, folderId);
      setActiveEnvelopeId(null);
      applyUpdatedBundle(updatedBundle);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể bóc túi hồ sơ lúc này.';
      setEnvelopeError(message);
      throw error;
    } finally {
      setIsOpeningEnvelope(false);
    }
  };

  const handleAnswerContinue = () => {
    const pending = pendingCorrectRef.current;
    pendingCorrectRef.current = null;
    if (!pending) return;
    if (pending.bundle.gameFlow?.nightMap && !bundle.gameFlow?.nightMap) setShowNight(true);
    applyUpdatedBundle(pending.bundle);
    setAnswerPanelOpen(false);
    setAnswerDraft(null);
    if (pending.done) {
      setActiveStory({ kind: 'ending' });
    } else if (pending.stageCleared !== undefined) {
      setActiveStory({ kind: 'transition', stage: pending.stageCleared + 1 });
    }
  };

  const handleTaskPasswordUnlock = async (password: string) => {
    const task = bundle.gameFlow?.task;
    if (!task) throw new Error('Nhiệm vụ hiện tại chưa sẵn sàng để mở khóa.');
    const updatedBundle = await playerSessionRepository.unlockPassword(
      session.id,
      password,
    );
    if (task.type === 'password' && updatedBundle.gameFlow?.result?.correct) {
      const result = updatedBundle.gameFlow.result;
      pendingCorrectRef.current = {
        bundle: updatedBundle,
        done: Boolean(updatedBundle.gameFlow.done),
        stageCleared: result.stageCleared,
      };
    } else {
      applyUpdatedBundle(updatedBundle);
    }
  };

  const devices = useMemo(() => bundle.devices ?? [], [bundle.devices]);
  const deviceIds = useMemo(() => new Set(devices.map((device) => device.id)), [devices]);
  /** Mục nằm trong máy khác thì mở bằng chính máy đó. */
  const hostIdOf = useMemo(() => {
    const hosts = new Map(devices.map((device) => [device.id, device.within ?? device.id]));
    return (deviceId: string | undefined) => (deviceId ? hosts.get(deviceId) : undefined);
  }, [devices]);
  /** Vụ có máy Windows thì chơi trọn trong máy: không có bảng, thanh trên và hồ sơ bên cạnh. */
  const laptop = devices.find((device) => device.desktop) ?? null;
  const [openDeviceState, setOpenDeviceState] = useState<{ id: string; evidenceId: string | null } | null>(null);
  const activePasswordFolder = useMemo(
    () =>
      activePasswordFolderId
        ? bundle.passwordFolders.find((f) => f.id === activePasswordFolderId) ?? null
        : null,
    [activePasswordFolderId, bundle.passwordFolders],
  );
  const passwordDigitLength = activePasswordFolder?.passwordLength ?? 6;
  const usesDialLock = activePasswordFolder?.lock === 'dial';
  const usesPasswordLock = activePasswordFolder?.lock === 'password';

  const handleClosePasswordModal = () => {
    if (openedFolderId) return;
    setActivePasswordFolderId(null);
    setFolderPassword('');
    setFolderPasswordError(null);
  };

  const handleOpenPasswordFolder = (folderId: string) => {
    playPaperSound();
    const folder = bundle.passwordFolders.find((item) => item.id === folderId);
    setFolderPassword(folder?.lock === 'dial' ? '0000' : '');
    setFolderPasswordError(null);
    setActivePasswordFolderId(folderId);
    setNewPasswordFolderIds((current) => new Set([...current].filter((id) => id !== folderId)));
  };

  const [passwordMails, setPasswordMails] = useState(() => readPasswordMails(session.id));
  const [sendingHintId, setSendingHintId] = useState<string | null>(null);
  const [shownHintId, setShownHintId] = useState<string | null>(null);
  const mailNotices = useMemo(
    () => passwordMails.map(({ at, app }) => ({ stage: 0, app: 'mail' as const, at, title: app, text: 'Gợi ý mật khẩu của bạn' })),
    [passwordMails],
  );
  /** Bấm "Quên mật khẩu": câu gợi ý bay vào hộp thư. Khóa của chính hộp thư thì hiện câu gợi ý tại chỗ. */
  const handleForgotPassword = async (folder: PlayerDevice) => {
    if (sendingHintId) return;
    playClickSound();
    setSendingHintId(folder.id);
    await new Promise((resolve) => window.setTimeout(resolve, SEND_HINT_MS));
    setSendingHintId(null);
    if (folder.app === 'mail') return setShownHintId(folder.id);
    const next = [
      ...passwordMails.filter((mail) => mail.folderId !== folder.id),
      {
        folderId: folder.id,
        app: folder.title,
        at: laptopNow(session.id, bundle.gameFlow?.stage ?? 0, laptop?.desktop?.clock ?? ''),
        hint: bundle.passwordFolders.find((entry) => entry.id === folder.id)?.passwordHint ?? '',
      },
    ];
    savePasswordMails(session.id, next);
    setPasswordMails(next);
  };

  const handleFolderPasswordUnlock = async (code = folderPassword) => {
    const folder = activePasswordFolder;
    if (!folder || !code.trim() || isUnlockingFolder) return;
    const inLaptop = Boolean(devices.find((device) => device.id === folder.id)?.within);
    const spin = inLaptop ? new Promise((resolve) => window.setTimeout(resolve, CHECK_SPIN_MS)) : null;
    setIsUnlockingFolder(true);
    setFolderPasswordError(null);
    try {
      const updatedBundle = await playerSessionRepository.unlockPassword(
        session.id,
        code,
        { folderId: folder.id },
      );
      if (!deviceIds.has(folder.id) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setOpenedFolderId(folder.id);
        await new Promise((resolve) => window.setTimeout(resolve, UNLOCK_SCENE_MS));
      }
      if (inLaptop) {
        await spin;
        setOpenedFolderId(folder.id);
        playUnlockSound(true);
        await new Promise((resolve) => window.setTimeout(resolve, CHECK_DONE_MS));
      }
      setFolderPassword('');
      setActivePasswordFolderId(null);
      applyUpdatedBundle(updatedBundle);
      // Mở khóa hộp thư hay thư mục trong máy thì vào thẳng tài liệu đầu tiên bên trong.
      if (devices.find((device) => device.id === folder.id)?.within) setJustUnlockedId(folder.id);
    } catch (error) {
      if (inLaptop) {
        await spin;
        playUnlockSound(false);
      }
      if (!usesDialLock) setFolderPassword('');
      setFolderPasswordError(
        error instanceof Error ? error.message : 'Không thể xác thực mật khẩu.',
      );
    } finally {
      setOpenedFolderId(null);
      setIsUnlockingFolder(false);
    }
  };

  const handlePasscodeChange = (value: string) => {
    setFolderPassword(value);
    setFolderPasswordError(null);
    if (value.length === passwordDigitLength) void handleFolderPasswordUnlock(value);
  };

  const handleStartNew = async () => {
    setConfirming(null);
    setExitDialogOpen(false);
    try {
      const freshBundle = await playerSessionRepository.startOrLoadPreviewSession(
        session.caseSlug,
        { forceNew: true },
      );
      // Kết quả đang chờ là của ván cũ.
      pendingCorrectRef.current = null;
      applyUpdatedBundle(freshBundle);
      setGameLost(false);
      setShowGameStartMenu(false);
      setAnswerPanelOpen(false);
      setAnswerDraft(null);
      setUndo(null);
      setActiveStory({ kind: 'intro' });
      setViewerEvidenceId(null);
      setOpenDeviceState(null);
      setActivePanel(null);
    } catch (error) {
      setBoardSyncWarning(
        error instanceof Error ? error.message : 'Không thể tạo phiên điều tra mới.',
      );
    }
  };

  const handleRequestHint = async () => {
    if (!playerSessionRepository.requestTaskHint) {
      throw new Error('Gợi ý không khả dụng trong phiên xem trước.');
    }
    const updatedBundle = await playerSessionRepository.requestTaskHint(session.id);
    applyUpdatedBundle(updatedBundle);
  };

  const handleAskAround = async (ask: { person: string; text: string } | { query: string }) => {
    if (!playerSessionRepository.askAround) throw new Error('Phiên xem trước không nhắn tin được.');
    applyUpdatedBundle(await playerSessionRepository.askAround(session.id, ask));
  };

  const hasOpeningTransition = Boolean(bundle.gameFlow?.uiAssets.transitions[0]);

  const handleContinueStory = () => {
    playPaperSound();
    if (laptop) setOpenDeviceState(null);
    try {
      if (activeStory?.kind === 'intro') {
        playerSessionRepository.saveSessionProgress?.(
          session.caseId,
          session.id,
          {
            introSeen: true,
            pendingTransitionStage: hasOpeningTransition ? 0 : null,
          },
        );
        if (hasOpeningTransition) {
          setActiveStory({ kind: 'transition', stage: 0 });
          return;
        }
      } else if (activeStory?.kind === 'transition') {
        playerSessionRepository.saveSessionProgress?.(
          session.caseId,
          session.id,
          { pendingTransitionStage: null },
        );
      }
      setActiveStory(null);
    } catch (error) {
      setBoardSyncWarning(
        error instanceof Error ? error.message : 'Không thể lưu trạng thái câu chuyện.',
      );
      setActiveStory(null);
    }
  };

  /** Bỏ qua cả lời dẫn mở đầu lẫn trang chặng 1. */
  const handleSkipIntro = () => {
    playPaperSound();
    try {
      playerSessionRepository.saveSessionProgress?.(session.caseId, session.id, {
        introSeen: true,
        pendingTransitionStage: null,
      });
    } catch (error) {
      setBoardSyncWarning(
        error instanceof Error ? error.message : 'Không thể lưu trạng thái câu chuyện.',
      );
    }
    setActiveStory(null);
  };

  const handleOpenExit = () => {
    try {
      playerSessionRepository.saveSessionProgress?.(session.caseId, session.id, {});
    } catch (error) {
      setBoardSyncWarning(
        error instanceof Error ? error.message : 'Không thể cập nhật thời gian lưu phiên.',
      );
    }
    setExitDialogOpen(true);
  };

  const unlockedEvidence = useMemo(
    () => evidenceItems.filter(isUnlockedEvidence),
    [evidenceItems],
  );

  const epilogueItems = useMemo(
    () => unlockedEvidence.filter((item) => item.epilogue),
    [unlockedEvidence],
  );

  const answerEvidence = useMemo(
    () => unlockedEvidence.filter((item) => item.category !== 'character'),
    [unlockedEvidence],
  );

  // Đợi lời dẫn và menu đóng lại mới báo, để người chơi đang nhìn vào bảng.
  const boardVisible = !activeStory && !showGameStartMenu;
  // Chỉ cho người mới ở câu đầu tiên; ai đang chơi dở thì đã biết các nút.
  const tourOpen =
    tourPending &&
    !laptop &&
    boardVisible &&
    !confirming &&
    bundle.gameFlow?.stage === 0 &&
    bundle.gameFlow.task?.index === 1;
  // Hướng dẫn xong mới báo tài liệu mới, để hai khung không chồng nhau.
  const canAnnounceFiles = boardVisible && !tourOpen;
  useEffect(() => {
    if (!canAnnounceFiles) return;
    const fresh = answerEvidence.filter(
      (item) => !announcedFilesRef.current.has(`${session.id}:${item.id}`),
    );
    for (const item of fresh) announcedFilesRef.current.add(`${session.id}:${item.id}`);
    // Trong laptop, chấm đỏ và thông báo của máy đã báo rồi.
    if (laptop) return;
    // Vừa mở khóa một thiết bị thì đồ bên trong hiện ngay trên màn hình của nó, khỏi báo thêm.
    const outside = fresh.filter((item) => !item.deviceId || hostIdOf(item.deviceId) !== openDeviceState?.id);
    // Máy Windows tự báo bằng thông báo của nó, nên mở máy lên thay cho khung báo tài liệu mới.
    const desktop = devices.find((device) => device.desktop && outside.some((item) => hostIdOf(item.deviceId) === device.id));
    if (desktop) setOpenDeviceState({ id: desktop.id, evidenceId: null });
    const toAnnounce = outside.filter((item) => !desktop || hostIdOf(item.deviceId) !== desktop.id);
    if (toAnnounce.length === 0) return;
    setNewFileIds(toAnnounce.map((item) => item.id));
    setLibraryAttention(true);
    playPaperSound();
  }, [answerEvidence, canAnnounceFiles, devices, hostIdOf, laptop, openDeviceState?.id, session.id]);

  useEffect(() => {
    if (activePanel === 'library') setLibraryAttention(false);
  }, [activePanel]);

  const conversationEvidenceByParent = useMemo(
    () =>
      new Map(
        unlockedEvidence
          .map((item) => [item.id, createConversationEvidence(item)] as const)
          .filter(([, parts]) => parts.length > 0),
      ),
    [unlockedEvidence],
  );
  const conversationEvidenceById = useMemo(
    () =>
      new Map(
        [...conversationEvidenceByParent.values()]
          .flat()
          .map((item) => [item.id, item] as const),
      ),
    [conversationEvidenceByParent],
  );
  const displayEvidenceItems = useMemo<BoardDisplayEvidence[]>(
    () => [...unlockedEvidence, ...conversationEvidenceById.values()],
    [unlockedEvidence, conversationEvidenceById],
  );

  const pinnedItems = useMemo(
    () => unlockedEvidence.flatMap((item) => {
      const state = boardState.evidenceStates[item.id];
      if ((state?.status ?? item.status) !== 'PINNED') return [];
      const parts = conversationEvidenceByParent.get(item.id);
      if (!parts) return [item];
      return parts.flatMap((part) => {
        const partState = boardState.evidenceStates[part.id];
        if (partState && partState.status !== 'PINNED') return [];
        return [{
          ...part,
          status: 'PINNED' as const,
          boardPosition: partState?.boardPosition ?? part.boardPosition,
        }];
      });
    }),
    [unlockedEvidence, boardState.evidenceStates, conversationEvidenceByParent],
  );

  /** Tài liệu nhiều phần chỉ tính là ở trên bảng khi mọi phần đều đang ghim. */
  const isOnBoard = (states: SessionBoardState['evidenceStates'], id: string): boolean =>
    states[id]?.status === 'PINNED' &&
    (conversationEvidenceByParent.get(id) ?? []).every(
      (part) => (states[part.id]?.status ?? 'PINNED') === 'PINNED',
    );

  const onBoardIds = unlockedEvidence
    .filter((item) => isOnBoard(boardState.evidenceStates, item.id))
    .map((item) => item.id);
  // Thẻ nhân vật tự ghim khi chưa đọc, nên chỉ đếm tài liệu chưa ở trên bảng.
  const newEvidenceCount = unlockedEvidence.filter(
    (item) =>
      !onBoardIds.includes(item.id) && isUnread(item, boardState.evidenceStates[item.id]),
  ).length;

  useEffect(() => {
    setDetectiveNotes(loadDetectiveNotebook(session.caseId));
    setHighlightsByEvidence(loadCaseHighlightsMap(session.caseId));
  }, [session.caseId]);

  const handleAddHighlights = (evidenceId: string, entries: readonly HighlightEntry[]) => {
    setHighlightsByEvidence((prev) => {
      const next = { ...prev, [evidenceId]: addHighlights(prev[evidenceId] ?? [], entries) };
      saveCaseHighlightsMap(session.caseId, next);
      return next;
    });
  };

  const handleRemoveHighlight = (evidenceId: string, entry: HighlightEntry) => {
    setHighlightsByEvidence((prev) => {
      const next = { ...prev, [evidenceId]: removeHighlight(prev[evidenceId] ?? [], entry) };
      saveCaseHighlightsMap(session.caseId, next);
      return next;
    });
  };

  const offerUndo = (message: string, restore: () => void) =>
    setUndo({ id: Date.now(), message, restore });

  const handleClearHighlights = (evidenceId: string) => {
    const removed = highlightsByEvidence[evidenceId] ?? [];
    offerUndo(`Đã xóa ${removed.length} đoạn tô sáng.`, () =>
      handleAddHighlights(evidenceId, removed),
    );
    setHighlightsByEvidence((prev) => {
      const next = { ...prev, [evidenceId]: [] };
      saveCaseHighlightsMap(session.caseId, next);
      return next;
    });
  };

  const handleAddDetectiveNote = (draft: {
    evidenceId?: string;
    evidenceCode?: string;
    evidenceTitle?: string;
    quote?: string;
    content: string;
  }) => {
    const now = new Date().toISOString();
    const entry: DetectiveNoteEntry = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      evidenceId: draft.evidenceId,
      evidenceCode: draft.evidenceCode,
      evidenceTitle: draft.evidenceTitle,
      quote: draft.quote,
      content: draft.content,
      createdAt: now,
      updatedAt: now,
    };
    setDetectiveNotes((prev) => {
      const next = [...prev, entry];
      saveDetectiveNotebook(session.caseId, next);
      return next;
    });
  };

  const handleUpdateDetectiveNote = (
    noteId: string,
    patch: { content: string; quote?: string },
  ) => {
    const now = new Date().toISOString();
    setDetectiveNotes((prev) => {
      const next = prev.map((note) =>
        note.id === noteId
          ? {
              ...note,
              content: patch.content,
              quote: patch.quote,
              updatedAt: now,
            }
          : note,
      );
      saveDetectiveNotebook(session.caseId, next);
      return next;
    });
  };

  const handleDeleteDetectiveNote = (noteId: string) => {
    const index = detectiveNotes.findIndex((note) => note.id === noteId);
    const removed = detectiveNotes[index];
    if (removed) {
      offerUndo('Đã xóa ghi chú.', () =>
        setDetectiveNotes((prev) => {
          const next = [...prev.slice(0, index), removed, ...prev.slice(index)];
          saveDetectiveNotebook(session.caseId, next);
          return next;
        }),
      );
    }
    setDetectiveNotes((prev) => {
      const next = prev.filter((note) => note.id !== noteId);
      saveDetectiveNotebook(session.caseId, next);
      return next;
    });
  };

  const viewerItem = useMemo(
    () => displayEvidenceItems.find((item) => item.id === viewerEvidenceId) ?? null,
    [displayEvidenceItems, viewerEvidenceId],
  );

  const viewerSiblings = useMemo(
    () =>
      viewerItem ? findSiblingEvidenceGroup(viewerItem, displayEvidenceItems) : [],
    [viewerItem, displayEvidenceItems],
  );

  // Tài liệu liền kề theo thứ tự hồ sơ, bỏ qua các mục cùng nhóm vì trình đọc tự chuyển.
  const viewerNeighbors = useMemo(() => {
    if (!viewerItem) return { previous: null, next: null };
    const isCharacter = viewerItem.category === 'character';
    const sequence = unlockedEvidence.filter(
      (item) => (item.category === 'character') === isCharacter,
    );
    const groupIds = new Set(
      [viewerItem, ...viewerSiblings].map((item) => item.parentEvidenceId ?? item.id),
    );
    const positions = sequence.flatMap((item, index) => (groupIds.has(item.id) ? [index] : []));
    return {
      previous: sequence[Math.min(...positions) - 1] ?? null,
      next: sequence[Math.max(...positions) + 1] ?? null,
    };
  }, [viewerItem, viewerSiblings, unlockedEvidence]);

  const editingConnection = useMemo(
    () =>
      boardState.connections.find((c) => c.id === editingConnectionId) ?? null,
    [boardState.connections, editingConnectionId],
  );

  const stopMissionReminder = () => {
    if (!missionUnopened) return;
    markMissionOpened();
    setMissionUnopened(false);
  };

  const handleTogglePanel = (panel: Exclude<ActiveRoomPanel, null>) => {
    if (panel === 'mission') stopMissionReminder();
    setSettingsOpen(false);
    if (activePanel !== panel) {
      playPaperSound();
    }
    // Lựa chọn đang dở vẫn được giữ trong answerDraft.
    if (answerPanelOpen) handleCloseAnswer();
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const handleMoveEvidence = (id: string, x: number, y: number) => {
    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status === 'LOCKED') return prev;
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        evidenceStates: {
          ...prev.evidenceStates,
          [id]: {
            ...current,
            boardPosition: { ...current.boardPosition, x, y },
          },
        },
      };
    });
  };

  const countVisiblePinnedCards = (state: SessionBoardState) =>
    unlockedEvidence.reduce((count, item) => {
      if (state.evidenceStates[item.id]?.status !== 'PINNED') return count;
      const parts = conversationEvidenceByParent.get(item.id);
      if (!parts) return count + 1;
      return count + parts.filter(
        (part) => state.evidenceStates[part.id]?.status !== 'VIEWED',
      ).length;
    }, 0);

  const getPinPositions = (
    state: SessionBoardState,
    itemCount: number,
  ) => {
    const pinnedCharacterCount = unlockedEvidence.filter(
      (item) =>
        item.category === 'character' &&
        state.evidenceStates[item.id]?.status === 'PINNED',
    ).length;
    let start = Math.max(
      0,
      countVisiblePinnedCards(state) - pinnedCharacterCount,
    );
    if (itemCount > 1 && (start % 6) + itemCount > 6) {
      start += 6 - (start % 6);
    }

    return Array.from({ length: itemCount }, (_, index) => {
      const slot = start + index;
      return {
        x: 120 + (slot % 6) * (BOARD_CARD_WIDTH + 24),
        y: 440 + Math.floor(slot / 6) * (BOARD_CARD_HEIGHT + 24),
        rotation: 0,
      };
    });
  };

  const updateBoardEvidenceStatus = (
    state: SessionBoardState,
    id: string,
    status: 'VIEWED' | 'PINNED',
    now: string,
    /** Đã mở ra đọc. Ghim hoặc gỡ ghim thôi thì tài liệu vẫn là "MỚI". */
    opened = false,
  ): SessionBoardState => {
    const viewedAt = (previous: string | null | undefined) =>
      previous ?? (opened ? now : null);
    const child = conversationEvidenceById.get(id);
    const evidenceStates = { ...state.evidenceStates };

    if (child?.parentEvidenceId) {
      const parentId = child.parentEvidenceId;
      const parent = evidenceStates[parentId];
      const current = evidenceStates[id];
      if (!parent || !current || current.status === 'LOCKED') return state;

      evidenceStates[id] = {
        ...current,
        status,
        viewedAt: viewedAt(current.viewedAt),
        pinnedAt: status === 'PINNED' ? current.pinnedAt ?? now : null,
      };

      const siblings = conversationEvidenceByParent.get(parentId) ?? [];
      const anyPinned = siblings.some((part) => {
        const partState = evidenceStates[part.id];
        return part.id === id
          ? status === 'PINNED'
          : partState
            ? partState.status === 'PINNED'
            : parent.status === 'PINNED';
      });
      evidenceStates[parentId] = {
        ...parent,
        status: anyPinned ? 'PINNED' : 'VIEWED',
        viewedAt: viewedAt(parent.viewedAt),
        pinnedAt: anyPinned ? parent.pinnedAt ?? now : null,
      };
      return { ...state, updatedAt: now, evidenceStates };
    }

    const item = unlockedEvidence.find((entry) => entry.id === id);
    const current = evidenceStates[id];
    if (!item || !current || current.status === 'LOCKED') return state;
    const parts = conversationEvidenceByParent.get(id);

    if (parts && parts.length > 0) {
      const positions = status === 'PINNED' && current.status !== 'PINNED'
        ? getPinPositions(state, parts.length)
        : [];
      evidenceStates[id] = {
        ...current,
        status,
        viewedAt: viewedAt(current.viewedAt),
        pinnedAt: status === 'PINNED' ? current.pinnedAt ?? now : null,
      };
      parts.forEach((part, index) => {
        const partState = evidenceStates[part.id];
        evidenceStates[part.id] = {
          sessionId: session.id,
          evidenceId: part.id,
          status,
          boardPosition:
            status === 'PINNED'
              ? positions[index] ?? partState?.boardPosition ?? part.boardPosition
              : partState?.boardPosition ?? part.boardPosition,
          unlockedAt: current.unlockedAt,
          viewedAt: viewedAt(partState?.viewedAt),
          pinnedAt: status === 'PINNED' ? partState?.pinnedAt ?? now : null,
        };
      });
    } else {
      const position =
        status === 'PINNED' && current.status !== 'PINNED'
          ? getPinPositions(state, 1)[0]
          : current.boardPosition;
      evidenceStates[id] = {
        ...current,
        status,
        boardPosition: position,
        viewedAt: viewedAt(current.viewedAt),
        pinnedAt: status === 'PINNED' ? current.pinnedAt ?? now : null,
      };
    }

    return { ...state, updatedAt: now, evidenceStates };
  };

  const handleOpenViewer = (id: string) => {
    const target = displayEvidenceItems.find((item) => item.id === id);
    if (!target) return;

    playPaperSound();
    // Mở từ đâu cũng tự ghim lên bảng và hết "MỚI".
    commitBoardState((prev) =>
      updateBoardEvidenceStatus(prev, id, 'PINNED', new Date().toISOString(), true),
    );
    setSelectedEvidenceId(id);
    setViewerEvidenceId(id);
  };

  /** Mở ứng dụng trong thiết bị là đã đọc, nhưng chưa ghim lên bảng. */
  const markEvidenceSeen = (id: string) => {
    commitBoardState((prev) =>
      updateBoardEvidenceStatus(
        prev,
        id,
        isOnBoard(prev.evidenceStates, id) ? 'PINNED' : 'VIEWED',
        new Date().toISOString(),
        true,
      ),
    );
  };

  const handleOpenDeviceItem = (id: string | null) => {
    setOpenDeviceState((current) => (laptop ? { id: laptop.id, evidenceId: id } : current && { ...current, evidenceId: id }));
    if (id) markEvidenceSeen(id);
  };

  useEffect(() => {
    if (!justUnlockedId) return;
    setJustUnlockedId(null);
    const first = unlockedEvidence.find((item) => item.deviceId === justUnlockedId);
    if (first) handleOpenDeviceItem(first.id);
  }, [justUnlockedId, unlockedEvidence]);

  /** Trong laptop, thẻ nhân vật nằm ở Danh bạ. */
  const laptopItems = useMemo(
    () =>
      laptop
        ? unlockedEvidence.flatMap((item) =>
            item.category === 'character'
              ? [{ ...item, app: 'people' as const, deviceId: laptop.id }]
              : hostIdOf(item.deviceId) === laptop.id
                ? [item]
                : [],
          )
        : [],
    [laptop, unlockedEvidence, hostIdOf],
  );

  const handleOpenDevice = (deviceId: string, evidenceId?: string) => {
    const device = devices.find((item) => item.id === deviceId);
    if (!device) return;
    if (device.locked) handleOpenPasswordFolder(deviceId);
    else playPaperSound();
    const inside = unlockedEvidence.filter((item) => hostIdOf(item.deviceId) === deviceId);
    const target = evidenceId ?? (inside.length === 1 && !device.desktop ? inside[0]?.id : undefined);
    setOpenDeviceState({ id: deviceId, evidenceId: null });
    if (target) handleOpenDeviceItem(target);
  };

  const handleCloseDevice = () => {
    setOpenDeviceState(null);
    handleClosePasswordModal();
  };

  /** Tài liệu trong thiết bị thì mở bằng thiết bị; giấy tờ thì mở trình đọc. */
  const handleReadDocument = (id: string) => {
    const inLaptop = laptopItems.some((entry) => entry.id === id);
    const item = unlockedEvidence.find((entry) => entry.id === id);
    const hostId = inLaptop ? laptop?.id : hostIdOf(item?.deviceId);
    if (hostId) handleOpenDevice(hostId, id);
    else handleOpenViewer(id);
  };

  const handleTogglePin = (id: string) => {
    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status === 'LOCKED') return prev;
      const targetStatus = isOnBoard(prev.evidenceStates, id) ? 'VIEWED' : 'PINNED';
      return updateBoardEvidenceStatus(
        prev,
        id,
        targetStatus,
        new Date().toISOString(),
      );
    });
  };

  const handleAddConnection = (
    fromId: string,
    toId: string,
  ): 'created' | 'duplicate' | 'self' => {
    if (fromId === toId) return 'self';

    const exists = boardState.connections.some(
      (c) =>
        (c.fromEvidenceId === fromId && c.toEvidenceId === toId) ||
        (c.fromEvidenceId === toId && c.toEvidenceId === fromId),
    );
    if (exists) return 'duplicate';

    const fromCode =
      displayEvidenceItems.find((i) => i.id === fromId)?.code ?? 'EV';
    const toCode =
      displayEvidenceItems.find((i) => i.id === toId)?.code ?? 'EV';

    commitBoardState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      connections: [
        ...prev.connections,
        {
          id: `conn-${Date.now()}`,
          fromEvidenceId: fromId,
          toEvidenceId: toId,
          label: `Liên kết · ${fromCode} ↔ ${toCode}`,
        },
      ],
    }));
    return 'created';
  };

  const handleSaveConnectionLabel = (connectionId: string, label: string) => {
    commitBoardState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      connections: prev.connections.map((c) =>
        c.id === connectionId ? { ...c, label } : c,
      ),
    }));
  };

  const handleDeleteConnection = (connectionId: string) => {
    const removed = boardState.connections.find((c) => c.id === connectionId);
    if (removed) {
      offerUndo('Đã xóa dây nối.', () =>
        commitBoardState((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          connections: [...prev.connections, removed],
        })),
      );
    }
    commitBoardState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      connections: prev.connections.filter((c) => c.id !== connectionId),
    }));
  };

  const handleResetBoard = () => {
    setConfirming(null);
    setUndo(null);
    const opSeq = ++boardOpSeqRef.current;
    void playerSessionRepository
      .resetPreviewSessionBoard(session.id)
      .then((freshState) => {
        if (!isMountedRef.current || opSeq !== boardOpSeqRef.current) {
          return;
        }
        setBoardSyncWarning(null);
        const initializedState = initializeStartingBoardCards(bundle, freshState);
        setBoardState(initializedState);
        void playerSessionRepository
          .updateSessionBoardState(session.id, initializedState)
          .catch(() => {
            if (isMountedRef.current) {
              setBoardSyncWarning('Không thể lưu trạng thái bảng sau khi đặt lại.');
            }
          });
        setSelectedEvidenceId(
          unlockedEvidence.find((item) => item.category === 'character')?.id ??
            unlockedEvidence[0]?.id ??
            null,
        );
        setResetViewSignal((prev) => prev + 1);
      })
      .catch(() => {
        if (!isMountedRef.current || opSeq !== boardOpSeqRef.current) {
          return;
        }
        setBoardSyncWarning(
          'Không thể đặt lại bảng chứng cứ lúc này. Vui lòng thử lại.',
        );
      });
  };

  const submissionRequired = Boolean(
    bundle.gameFlow?.task?.requiresEvidence &&
    (!bundle.gameFlow.task.requiresPassword || bundle.gameFlow.task.passwordUnlocked),
  );

  const handleOpenSubmit = () => {
    stopMissionReminder();
    setSettingsOpen(false);
    playPaperSound();
    setActivePanel(null);
    setAnswerPanelOpen(true);
  };

  // Còn câu cần chứng cứ thì về bảng vẫn đóng dấu được, khỏi phải quay lại khung trả lời.
  const handleCloseAnswer = () => {
    // Đã trả lời đúng thì đóng khung cũng là đi tiếp, nếu không sẽ kẹt ở câu cũ.
    if (pendingCorrectRef.current) {
      handleAnswerContinue();
      return;
    }
    setAnswerPanelOpen(false);
    if (!currentTask || evidenceNeeded === 0) return;
    const filled = currentDraft.evidenceIds.length;
    setEvidencePick((previous) => ({
      taskKey: currentTaskKey,
      slot:
        filled < evidenceNeeded
          ? filled
          : previous?.taskKey === currentTaskKey
            ? previous.slot
            : evidenceNeeded - 1,
    }));
  };

  const handleToggleSettings = () => setSettingsOpen((prev) => !prev);

  const handleToggleNotebook = () => {
    setSettingsOpen(false);
    if (!notebookOpen) playPaperSound();
    setNotebookOpen((prev) => !prev);
  };

  const currentTask = bundle.gameFlow?.task ?? null;
  const currentTaskKey = currentTask
    ? `${session.id}:${currentTask.id}:${currentTask.statement?.index ?? 0}`
    : '';
  const currentDraft =
    answerDraft?.taskKey === currentTaskKey ? answerDraft.value : EMPTY_ANSWER_DRAFT;
  const evidenceNeeded =
    currentTask && (!currentTask.requiresPassword || currentTask.passwordUnlocked)
      ? requiredEvidenceCount(currentTask)
      : 0;
  const openDevice = laptop ?? devices.find((device) => device.id === openDeviceState?.id) ?? null;
  const openDeviceItem = openDevice && !openDevice.locked
    ? (laptop ? laptopItems : unlockedEvidence).find((item) => item.id === openDeviceState?.evidenceId) ?? null
    : null;

  const openNested = devices.find((device) => device.within && device.id === activePasswordFolder?.id);

  const passwordForm = activePasswordFolder && (
    <form
      id="folder-password-form"
      onSubmit={(event) => {
        event.preventDefault();
        void handleFolderPasswordUnlock();
      }}
    >
      {activePasswordFolder.description && (
        <p className="text-base leading-[26px] text-ink-secondary">
          {activePasswordFolder.description}
        </p>
      )}
      {activePasswordFolder.passwordHint && (
        <p className="mt-3 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-sm leading-[22px] text-accent-soft">
          {activePasswordFolder.passwordHint}
        </p>
      )}
      {usesDialLock ? (
        <>
          <ChestLock
            value={folderPassword}
            hasError={Boolean(folderPasswordError)}
            opened={openedFolderId === activePasswordFolder.id}
            disabled={isUnlockingFolder}
            onChange={(value) => {
              setFolderPassword(value);
              setFolderPasswordError(null);
            }}
          />
          {/* Một chỗ cho cả hướng dẫn và báo lỗi, để tráp không nhảy khi nhập sai. */}
          <p
            role={folderPasswordError ? 'alert' : undefined}
            className={`mt-2 text-center text-sm leading-[22px] ${folderPasswordError ? 'font-semibold text-danger' : 'text-ink-secondary'}`}
          >
            {folderPasswordError ?? 'Kéo từng vòng số hoặc bấm mũi tên. Nhập sai không bị trừ điểm.'}
          </p>
        </>
      ) : (
        <>
          {folderPasswordError && (
            <p role="alert" className="mt-3 text-center text-sm text-danger">
              {folderPasswordError}
            </p>
          )}
          <label htmlFor="folder-password" className="mt-4 block text-center text-sm text-ink-secondary">
            Nhập mã khóa. Nhập sai không bị trừ điểm.
          </label>
          <PhonePasscodeInput
            value={folderPassword}
            onChange={(value) => {
              setFolderPassword(value);
              if (folderPasswordError) setFolderPasswordError(null);
            }}
            length={passwordDigitLength}
            hasError={Boolean(folderPasswordError)}
          />
        </>
      )}
    </form>
  );

  const activePick =
    !answerPanelOpen && evidenceNeeded > 0 && evidencePick?.taskKey === currentTaskKey
      ? {
          slot: evidencePick.slot,
          count: evidenceNeeded,
          filled: evidencePick.slot < currentDraft.evidenceIds.length,
        }
      : null;
  // Kèm cả các phần của cuộc trò chuyện, vì trên bảng mỗi phần là một thẻ riêng.
  const pickedIds = activePick
    ? displayEvidenceItems
        .filter((item) => currentDraft.evidenceIds.includes(item.parentEvidenceId ?? item.id))
        .map((item) => item.id)
    : null;

  const handlePickEvidence = (slot: number) => {
    setAnswerPanelOpen(false);
    setEvidencePick({ taskKey: currentTaskKey, slot });
  };

  // Phần của một cuộc trò chuyện nhiều đoạn thì nộp cả tài liệu gốc.
  const viewerEvidenceRootId = viewerItem ? viewerItem.parentEvidenceId ?? viewerItem.id : null;
  const sealTargetFor = (evidenceId: string | null): SealTarget | null => {
    if (!activePick) return null;
    const usedSlot = evidenceId ? currentDraft.evidenceIds.indexOf(evidenceId) : -1;
    return { ...activePick, usedSlot: usedSlot === -1 ? null : usedSlot };
  };

  const handleSealEvidence = (evidenceId: string | null) => {
    if (!activePick || !evidenceId) return;
    const evidenceIds = placeInSlot(currentDraft.evidenceIds, activePick.slot, evidenceId);
    setAnswerDraft({ taskKey: currentTaskKey, value: { ...currentDraft, evidenceIds } });
    playPaperSound();
    setViewerEvidenceId(null);
    setOpenDeviceState(null);
    if (evidenceIds.length < activePick.count) {
      setEvidencePick({ taskKey: currentTaskKey, slot: evidenceIds.length });
      return;
    }
    handleOpenSubmit();
  };

  const handleRemoveSeal = (slot: number) => {
    const evidenceIds = currentDraft.evidenceIds.filter((_, index) => index !== slot);
    setAnswerDraft({ taskKey: currentTaskKey, value: { ...currentDraft, evidenceIds } });
    setEvidencePick({ taskKey: currentTaskKey, slot: evidenceIds.length });
  };

  const activeEnvelope = activeEnvelopeId
    ? bundle.sealedFolders.find((folder) => folder.id === activeEnvelopeId) ?? null
    : null;

  const handleOpenEnvelope = (folderId: string) => {
    setEnvelopeError(null);
    setActiveEnvelopeId(folderId);
  };

  const handleArrangeByCategory = () => {
    if (pinnedItems.length <= 1) return;
    const previous = boardStateRef.current;
    playPaperSound();
    commitBoardState((prev) => ({
      ...prev,
      evidenceStates: arrangePinnedByCategory(pinnedItems, prev.evidenceStates),
      updatedAt: new Date().toISOString(),
    }));
    setResetViewSignal((prev) => prev + 1);
    offerUndo('Đã xếp lại thẻ theo nhóm.', () => {
      commitBoardState(() => previous);
    });
  };

  /** Khung trả lời nằm đè lên máy, nên đọc lại chứng cứ thì cất khung đi trước. */
  const handleReadInLaptop = (id: string) => {
    handleCloseAnswer();
    handleReadDocument(id);
  };

  const answerPanel = answerPanelOpen && currentTask && (
      <AnswerPanel
        key={currentTaskKey}
        task={currentTask}
        score={bundle.gameFlow?.score ?? 0}
        evidence={answerEvidence}
        referenceEvidence={unlockedEvidence}
        sealedFoldersCount={bundle.sealedFolders.length}
        suspectOptions={bundle.suspectOptions}
        draft={currentDraft}
        onDraftChange={(value) => setAnswerDraft({ taskKey: currentTaskKey, value })}
        onUnlockPassword={handleTaskPasswordUnlock}
        onSubmit={handleSubmitAnswer}
        onRequestHint={handleRequestHint}
        onReadEvidence={laptop ? handleReadInLaptop : handleOpenViewer}
        onPickEvidence={handlePickEvidence}
        onContinue={handleAnswerContinue}
        onClose={handleCloseAnswer}
        backLabel={laptop ? 'Xem lại máy' : undefined}
        inLaptop={Boolean(laptop)}
      />
    );

  // Rời phòng chơi thì trả trình duyệt về như cũ.
  useEffect(() => () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);

  const enterLabel = laptop ? 'Quay lại máy' : 'Vào bảng chứng cứ';
  const stageFilm = laptop?.desktop && activeStory?.kind === 'transition' && activeStory.stage > 0 ? bundle.gameFlow?.stageFilm : undefined;
  const films = bundle.gameFlow?.films ?? [];
  const replayFilm = films.find((film) => String(film.stage) === replay);
  const openReplay = (key: string) => {
    if (key === 'ending') setActiveStory({ kind: 'ending' });
    else setReplay(key);
  };
  const leaveLayers = useMemo(() => roomLayersOf(bundle.gameFlow?.uiAssets.intro), [bundle.gameFlow?.uiAssets.intro]);
  const useFilmIntro = Boolean(laptop?.desktop && bundle.gameFlow && isCinematicIntro(bundle.gameFlow.intro));

  return (
    <div className="room-preview-theme flex h-dvh w-screen flex-col overflow-hidden bg-obsidian text-ink-primary">
      {!laptop && (
        <>
          <CommandBar
            caseHeader={caseHeader}
            task={bundle.gameFlow?.task ?? null}
            newEvidenceCount={newEvidenceCount}
            libraryAttention={libraryAttention}
            missionAttention={missionUnopened && canAnnounceFiles && Boolean(bundle.gameFlow?.task)}
            activePanel={activePanel}
            settingsOpen={settingsOpen}
            settings={settings}
            onTogglePanel={handleTogglePanel}
            onToggleSettings={handleToggleSettings}
            onSettingsChange={setSettings}
            onResetView={() => setResetViewSignal((prev) => prev + 1)}
            onResetBoard={() => setConfirming('reset-board')}
            onOpenSubmit={handleOpenSubmit}
            onOpenExit={handleOpenExit}
            submissionRequired={submissionRequired}
            score={bundle.gameFlow?.score ?? 1000}
            progress={bundle.gameFlow?.progress}
            notebookOpen={notebookOpen}
            notebookCount={detectiveNotes.length}
            onToggleNotebook={handleToggleNotebook}
          />

          <main className="relative flex min-h-0 flex-1 overflow-hidden">
            {boardSyncWarning && (
              <div
                role="alert"
                className="pointer-events-none absolute top-14 left-1/2 z-40 max-w-md -translate-x-1/2 rounded-md border border-danger/70 bg-charcoal px-4 py-2 text-center text-sm text-danger shadow-dialog"
              >
                {boardSyncWarning}
              </div>
            )}
            <EvidenceBoard
              sessionId={session.id}
              pinnedItems={pinnedItems}
              lockedFolders={
                !activeStory
                  ? bundle.passwordFolders.filter((folder) => !deviceIds.has(folder.id)).map((folder) => ({
                      ...folder,
                      isNew: newPasswordFolderIds.has(folder.id),
                    }))
                  : []
              }
              evidenceStates={boardState.evidenceStates}
              connections={boardState.connections}
              selectedEvidenceId={selectedEvidenceId}
              settings={settings}
              resetViewSignal={resetViewSignal}
              pickedIds={pickedIds}
              onSelectEvidence={setSelectedEvidenceId}
              onMoveEvidence={handleMoveEvidence}
              onOpenViewer={handleOpenViewer}
              onOpenLockedFolder={handleOpenPasswordFolder}
              onAddConnection={handleAddConnection}
              onEditConnection={setEditingConnectionId}
              onArrangeByCategory={handleArrangeByCategory}
            />

            {!activeStory && !showGameStartMenu && !activePick && bundle.sealedFolders.length > 0 && (
              <SealedEnvelopeDock
                folders={bundle.sealedFolders}
                onSelect={handleOpenEnvelope}
              />
            )}

            {!activeStory && (
              <DeviceDock
                devices={devices.filter((device) => !device.within).map((device) => ({
                  ...device,
                  unread: unlockedEvidence.filter(
                    (item) => hostIdOf(item.deviceId) === device.id && isUnread(item, boardState.evidenceStates[item.id]),
                  ).length,
                  isNew: device.locked && newPasswordFolderIds.has(device.id),
                }))}
                onOpen={handleOpenDevice}
              />
            )}

            {activePick && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_0_3px_var(--color-seal),inset_0_0_60px_rgb(166_43_34/0.35)]"
              />
            )}
            {activePick && (
              <EvidencePickBar
                slot={activePick.slot}
                count={activePick.count}
                filled={activePick.filled}
                statement={currentTask?.statement?.text}
                onOpenLibrary={() => setActivePanel('library')}
                onBack={handleOpenSubmit}
                onExit={() => setEvidencePick(null)}
              />
            )}

            {activePanel === 'mission' && (
              <MissionPanel
                missions={missions}
                task={bundle.gameFlow?.task ?? null}
                submissionRequired={submissionRequired}
                onOpenSubmit={handleOpenSubmit}
                onClose={() => setActivePanel(null)}
              />
            )}

            {activePanel === 'library' && (
              <EvidenceLibraryPanel
                evidenceItems={evidenceItems}
                pickedIds={pickedIds}
                onBoardIds={onBoardIds}
                evidenceStates={boardState.evidenceStates}
                progress={bundle.gameFlow?.progress}
                sealedFolders={bundle.sealedFolders}
                onOpenSealedFolder={handleOpenEnvelope}
                onOpenViewer={handleReadDocument}
                onTogglePin={handleTogglePin}
                onClose={() => setActivePanel(null)}
              />
            )}

            {activePanel === 'operations' && (
              <BasicOperationsPanel onClose={() => setActivePanel(null)} />
            )}

            {answerPanel}
          </main>

          <RoomMobileNav
            caseTitle={caseHeader.caseTitle}
            caseCode={caseHeader.caseCode}
            activePanel={activePanel}
            newEvidenceCount={newEvidenceCount}
            libraryAttention={libraryAttention}
            notebookOpen={notebookOpen}
            notebookCount={detectiveNotes.length}
            taskAvailable={Boolean(bundle.gameFlow?.task)}
            submissionRequired={submissionRequired}
            onTogglePanel={handleTogglePanel}
            onToggleNotebook={handleToggleNotebook}
            onToggleSettings={handleToggleSettings}
            onOpenSubmit={handleOpenSubmit}
            onOpenExit={handleOpenExit}
          />
        </>
      )}

      {/* Đứng trước trình đọc, để bản in mở từ thiết bị nằm đè lên trên. */}
      {!activeStory && openDevice && !(laptop && showGameStartMenu) && (
        <PasswordMailContext value={passwordMails}>
        <DeviceModal
          key={openDevice.id}
          sessionId={session.id}
          device={openDevice}
          items={laptop ? laptopItems : unlockedEvidence.filter((item) => hostIdOf(item.deviceId) === openDevice.id)}
          nested={devices.filter((device) => device.within === openDevice.id)}
          activeLockId={activePasswordFolder && openDevice.id !== activePasswordFolder.id ? activePasswordFolder.id : null}
          onOpenLock={handleOpenPasswordFolder}
          onCloseLock={handleClosePasswordModal}
          shell={
            laptop
              ? {
                  talk: bundle.gameFlow?.talk ?? [],
                  search: bundle.gameFlow?.search,
                  leads: bundle.gameFlow?.leads,
                  onSendMessage: (person, text) => handleAskAround({ person, text }),
                  onSearchWeb: (query) => handleAskAround({ query }),
                  mails: mailNotices,
                  asleep: exitDialogOpen,
                  volume: settings.bgmVolume,
                  onVolumeChange: (bgmVolume) => setSettings((current) => ({ ...current, bgmVolume })),
                  task: activePick
                    ? {
                        label: `${activePick.filled ? 'Đổi' : 'Chọn'} tài liệu ${activePick.slot + 1}/${activePick.count}`,
                        question: currentTask?.statement
                          ? `Mở thứ nói khác với câu “${currentTask.statement.text}”, rồi nhấn giữ nút chọn.`
                          : 'Mở tài liệu bạn muốn đưa ra, rồi nhấn giữ nút chọn.',
                        action: 'Về câu hỏi',
                        onAction: handleOpenSubmit,
                      }
                    : currentTask
                      ? {
                          label: `Câu ${currentTask.index}/${currentTask.count}`,
                          question: currentTask.statement ? `“${currentTask.statement.text}” ${currentTask.question}` : currentTask.question,
                          action: 'Trả lời',
                          onAction: handleOpenSubmit,
                        }
                      : null,
                }
              : undefined
          }
          mission={
            openDevice.desktop && currentTask
              ? {
                  label: `Câu ${currentTask.index}/${currentTask.count}`,
                  question: currentTask.statement ? `${currentTask.question} “${currentTask.statement.text}”` : currentTask.question,
                  onAnswer: () => {
                    handleCloseDevice();
                    handleOpenSubmit();
                  },
                }
              : null
          }
          openItem={openDeviceItem}
          isUnread={(item) => isUnread(item, boardState.evidenceStates[item.id])}
          isPinned={(id) => isOnBoard(boardState.evidenceStates, id)}
          lockScreen={openDevice.desktop ? (
            openNested && (
              <WindowsLock
                folder={openNested}
                length={usesPasswordLock ? undefined : passwordDigitLength}
                hint={openNested.app === 'mail' ? activePasswordFolder?.passwordHint : undefined}
                forgot={sendingHintId === openNested.id ? 'sending' : shownHintId === openNested.id || passwordMails.some((mail) => mail.folderId === openNested.id) ? 'sent' : 'idle'}
                onForgot={() => void handleForgotPassword(openNested)}
                value={folderPassword}
                error={folderPasswordError}
                busy={isUnlockingFolder}
                opened={openedFolderId === openNested.id}
                onChange={(value) => {
                  setFolderPassword(value);
                  setFolderPasswordError(null);
                }}
                onSubmit={() => void handleFolderPasswordUnlock()}
              />
            )
          ) : openDevice.device === 'phone' ? (
            <PhoneLockScreen
              value={folderPassword}
              length={passwordDigitLength}
              hint={activePasswordFolder?.passwordHint}
              error={folderPasswordError}
              busy={isUnlockingFolder}
              onChange={handlePasscodeChange}
              onCancel={handleCloseDevice}
            />
          ) : (
            <>
              {passwordForm}
              <Button
                type="submit"
                form="folder-password-form"
                className="mt-5 w-full"
                disabled={folderPassword.length < passwordDigitLength || isUnlockingFolder}
              >
                {isUnlockingFolder ? 'Đang xác thực…' : 'Mở khóa'}
              </Button>
            </>
          )}
          onOpenItem={handleOpenDeviceItem}
          onSeenItem={markEvidenceSeen}
          onTogglePin={handleTogglePin}
          onReadPrinted={handleOpenViewer}
          onClose={laptop ? handleOpenExit : handleCloseDevice}
          sealTarget={sealTargetFor(openDeviceItem?.id ?? null)}
          sealTargetFor={sealTargetFor}
          onSeal={handleSealEvidence}
          onRemoveSeal={handleRemoveSeal}
        />
        </PasswordMailContext>
      )}

      {laptop && !activeStory && !showGameStartMenu && (
        <div className="laptop-theme">
          {answerPanel}
          {useFilmIntro && !answerPanelOpen && (
            <FilmReviewMenu
              films={[{ key: 'intro', title: 'Mở đầu' }, ...films.map((film) => ({ key: String(film.stage), title: `Vào chặng ${film.stage + 1}: ${film.title}` })), ...(bundle.gameFlow?.nightMap ? [{ key: 'night', title: 'Đêm vỡ đê' }] : []), ...(bundle.gameFlow?.done ? [{ key: 'ending', title: 'Màn kết' }] : [])]}
              onOpen={openReplay}
            />
          )}
          {boardSyncWarning && (
            <p role="alert" className="fixed top-4 left-1/2 z-[60] max-w-md -translate-x-1/2 rounded-md border border-danger bg-obsidian px-4 py-2 text-center text-sm text-danger shadow-dialog">
              {boardSyncWarning}
            </p>
          )}
        </div>
      )}

      {viewerItem && (
        <DocumentViewerModal
          item={viewerItem}
          isPinned={isOnBoard(boardState.evidenceStates, viewerItem.id)}
          onTogglePin={handleTogglePin}
          onClose={() => setViewerEvidenceId(null)}
          siblingItems={viewerSiblings}
          previousDocument={viewerNeighbors.previous}
          nextDocument={viewerNeighbors.next}
          onSelectDocument={handleOpenViewer}
          highlightsByEvidence={highlightsByEvidence}
          onAddHighlights={handleAddHighlights}
          onRemoveHighlight={handleRemoveHighlight}
          onClearHighlights={handleClearHighlights}
          onSaveQuickNote={handleAddDetectiveNote}
          onOpenNotebook={() => setNotebookOpen(true)}
          sealTarget={sealTargetFor(viewerEvidenceRootId)}
          onSeal={() => handleSealEvidence(viewerEvidenceRootId)}
          onRemoveSeal={handleRemoveSeal}
        />
      )}

      {notebookOpen && (
        <DetectiveNotebookModal
          caseTitle={caseHeader.caseTitle}
          caseCode={caseHeader.caseCode}
          notes={detectiveNotes}
          unlockedEvidence={displayEvidenceItems}
          onAddNote={handleAddDetectiveNote}
          onUpdateNote={handleUpdateDetectiveNote}
          onDeleteNote={handleDeleteDetectiveNote}
          onOpenEvidence={(evidenceId) => handleOpenViewer(evidenceId)}
          onClose={() => setNotebookOpen(false)}
        />
      )}

      {editingConnection && (
        <ConnectionEditorModal
          connection={editingConnection}
          fromCode={
            displayEvidenceItems.find((i) => i.id === editingConnection.fromEvidenceId)
              ?.code ?? ''
          }
          toCode={
            displayEvidenceItems.find((i) => i.id === editingConnection.toEvidenceId)
              ?.code ?? ''
          }
          labelPresets={bundle.connectionLabelPresets}
          onSaveLabel={handleSaveConnectionLabel}
          onDelete={handleDeleteConnection}
          onClose={() => setEditingConnectionId(null)}
        />
      )}

      {showGameStartMenu && bundle.gameFlow && (
        <GameStartMenu
          title={caseHeader.caseTitle}
          asset={
            bundle.gameFlow.uiAssets.cover?.[0] ??
            bundle.gameFlow.uiAssets.intro[0] ??
            bundle.gameFlow.uiAssets.transitions[0]
          }
          status={gameLost ? 'lost' : bundle.gameFlow.done ? 'solved' : 'playing'}
          stageLabel={caseHeader.currentStageLabel}
          score={bundle.gameFlow.score}
          notice={bundle.gameFlow.fictionNotice}
          inLaptop={Boolean(laptop)}
          onNew={() => {
            if (gameLost) void handleStartNew();
            else setConfirming('new-game');
          }}
          onContinue={() => {
            if (laptop) enterFullscreen();
            setShowGameStartMenu(false);
            setActiveStory(getInitialStory(bundle));
          }}
          onExit={() => navigate('/cases')}
        />
      )}

      {!activeStory && activePasswordFolder && !deviceIds.has(activePasswordFolder.id) && !usesDialLock && !usesPasswordLock && (
        <LockedPhoneDialog
          code={activePasswordFolder.code}
          title={activePasswordFolder.title}
          description={activePasswordFolder.description}
          hint={activePasswordFolder.passwordHint}
          value={folderPassword}
          length={passwordDigitLength}
          error={folderPasswordError}
          busy={isUnlockingFolder}
          opened={openedFolderId === activePasswordFolder.id}
          onChange={handlePasscodeChange}
          onClose={handleClosePasswordModal}
        />
      )}

      {!activeStory && activePasswordFolder && !deviceIds.has(activePasswordFolder.id) && usesPasswordLock && (
        <LockedPasswordDialog
          code={activePasswordFolder.code}
          title={activePasswordFolder.title}
          description={activePasswordFolder.description}
          hint={activePasswordFolder.passwordHint}
          value={folderPassword}
          error={folderPasswordError}
          busy={isUnlockingFolder}
          opened={openedFolderId === activePasswordFolder.id}
          onChange={(val) => {
            setFolderPassword(val);
            if (folderPasswordError) setFolderPasswordError(null);
          }}
          onSubmit={(pw) => {
            void handleFolderPasswordUnlock(pw);
          }}
          onClose={handleClosePasswordModal}
        />
      )}

      {!activeStory && activePasswordFolder && !deviceIds.has(activePasswordFolder.id) && usesDialLock && (
        <Dialog
          eyebrow={`Hồ sơ bị khóa · ${activePasswordFolder.code}`}
          title={activePasswordFolder.title}
          closeLabel="Đóng hộp thoại mật khẩu để xem lại hồ sơ"
          onClose={handleClosePasswordModal}
          footer={
            <>
              <Button variant="ghost" onClick={handleClosePasswordModal}>
                Để sau
              </Button>
              <Button
                type="submit"
                form="folder-password-form"
                disabled={folderPassword.length < passwordDigitLength || isUnlockingFolder}
              >
                {openedFolderId === activePasswordFolder.id ? 'Đã mở' : isUnlockingFolder ? 'Đang thử mã…' : 'Mở khóa'}
              </Button>
            </>
          }
        >
          {passwordForm}
        </Dialog>
      )}

      {!showGameStartMenu && !activeStory && activeEnvelope && (
        <EnvelopeUnsealModal
          folder={activeEnvelope}
          isOpening={isOpeningEnvelope}
          error={envelopeError}
          onUnseal={handleUnsealFolder}
          onClose={() => {
            setActiveEnvelopeId(null);
            setEnvelopeError(null);
          }}
        />
      )}

      <div className={laptop && !showGameStartMenu ? 'laptop-theme' : 'contents'}>
        {exitDialogOpen && (
          <ExitSessionDialog
            inLaptop={Boolean(laptop)}
            onContinue={() => setExitDialogOpen(false)}
            onStartNew={() => setConfirming('new-game')}
            onGoHome={() => navigate('/')}
          />
        )}
      </div>

      {!showGameStartMenu && (activeStory?.kind === 'intro' || replay === 'intro') && useFilmIntro && bundle.gameFlow && laptop?.desktop && (
        <LaptopIntro
          sessionId={session.id}
          title={caseHeader.caseTitle}
          lines={bundle.gameFlow.intro}
          audio={bundle.gameFlow.uiAssets.introAudio}
          roomAsset={bundle.gameFlow.uiAssets.intro[0]}
          roomAssets={bundle.gameFlow.uiAssets.intro}
          desktop={laptop.desktop}
          items={laptopItems}
          locks={devices.filter((device) => device.within === laptop.id && device.locked)}
          characters={laptopItems.filter((item) => item.app === 'people')}
          notice={bundle.gameFlow.fictionNotice}
          onStart={enterFullscreen}
          onDone={replay ? () => setReplay(null) : handleSkipIntro}
        />
      )}

      {!showGameStartMenu && activeStory?.kind === 'intro' && !useFilmIntro && bundle.gameFlow && (
        <NarrativeOverlay
          key="intro"
          eyebrow="Tiếp nhận vụ án"
          title={caseHeader.caseTitle}
          entries={bundle.gameFlow.intro}
          asset={bundle.gameFlow.uiAssets.intro[0] ?? bundle.gameFlow.uiAssets.cover?.[0]}
          audioAsset={bundle.gameFlow.uiAssets.introAudio?.[0]}
          continueLabel={hasOpeningTransition ? 'Tiếp tục' : enterLabel}
          onContinue={handleContinueStory}
          onSkip={hasOpeningTransition ? handleSkipIntro : undefined}
        />
      )}

      {!showGameStartMenu && activeStory?.kind === 'transition' && stageFilm && bundle.gameFlow && laptop?.desktop && (
        <ChapterFilm
          key={`film-${activeStory.stage}`}
          sessionId={session.id}
          title={bundle.gameFlow.stageTitle}
          chapter={activeStory.stage + 1}
          lines={stageFilm}
          audio={bundle.gameFlow.uiAssets.stageAudio}
          roomAsset={bundle.gameFlow.uiAssets.transitions[activeStory.stage - 1]}
          places={bundle.gameFlow.uiAssets.transitions}
          desktop={laptop.desktop}
          items={laptopItems}
          locks={devices.filter((device) => device.within === laptop.id && device.locked)}
          onDone={handleContinueStory}
        />
      )}

      {!showGameStartMenu && !activeStory && replayFilm && bundle.gameFlow && laptop?.desktop && (
        <ChapterFilm
          // Lúc phim diễn ra thì các mục riêng còn khóa, dù giờ người chơi đã mở được.
          key={`replay-${replayFilm.stage}`}
          sessionId={session.id}
          title={replayFilm.title}
          chapter={replayFilm.stage + 1}
          lines={replayFilm.lines}
          audio={bundle.gameFlow.uiAssets.stageAudio}
          roomAsset={bundle.gameFlow.uiAssets.transitions[replayFilm.stage - 1]}
          places={bundle.gameFlow.uiAssets.transitions}
          desktop={laptop.desktop}
          items={laptopItems.filter((item) => item.deviceId === laptop.id || !devices.some((device) => device.id === item.deviceId))}
          locks={devices.filter((device) => device.within === laptop.id).map((device) => ({ ...device, locked: true }))}
          onDone={() => setReplay(null)}
        />
      )}

      {!showGameStartMenu && !activeStory && (showNight || replay === 'night') && bundle.gameFlow?.nightMap && (
        <NightMap
          art={bundle.gameFlow.uiAssets.night}
          events={bundle.gameFlow.nightMap.events}
          date={bundle.gameFlow.nightMap.title}
          onDone={() => {
            setShowNight(false);
            setReplay(null);
          }}
        />
      )}

      {leaving && leaveLayers && laptop?.desktop && (
        <LeaveFilm
          layers={leaveLayers}
          title={caseHeader.caseTitle}
          screen={
            <WindowsDesktop
              fullBleed
              sessionId={session.id}
              setup={{ ...laptop.desktop, goals: [], notices: [] }}
              items={laptopItems}
              locks={[]}
              openItem={null}
              activeLockId={null}
              lockForm={null}
              isUnread={() => false}
              onOpenItem={() => {}}
              onOpenLock={() => {}}
              onCloseLock={() => {}}
              onShutDown={() => {}}
            />
          }
          onDone={() => navigate('/cases')}
        />
      )}

      {!showGameStartMenu && activeStory?.kind === 'transition' && !stageFilm && bundle.gameFlow && (
        <NarrativeOverlay
          key={`transition-${activeStory.stage}`}
          eyebrow={activeStory.stage === 0 ? 'Bắt đầu điều tra' : 'Sang chặng mới'}
          stampLabel={activeStory.stage > 0 ? `CHẶNG ${String(activeStory.stage + 1).padStart(2, '0')}` : undefined}
          title={
            bundle.gameFlow.stageLeadIn
              ? bundle.gameFlow.stageTitle
              : bundle.gameFlow.recaps[activeStory.stage - 1]?.title ??
                bundle.gameFlow.stageTitle
          }
          entries={[
            ...(activeStory.stage === 0
              ? [
                  {
                    text:
                      bundle.gameFlow.stageLeadIn ??
                      bundle.gameFlow.task?.question ??
                      '',
                  },
                ]
              : [
                  {
                    text:
                      bundle.gameFlow.recaps[activeStory.stage - 1]?.outro ?? '',
                  },
                  {
                    text:
                      bundle.gameFlow.recaps[activeStory.stage - 1]?.explain ?? '',
                  },
                  ...(bundle.gameFlow.stageLeadIn
                    ? [{ text: bundle.gameFlow.stageLeadIn }]
                    : []),
                ]),
          ].filter((entry) => Boolean(entry.text))}
          asset={
            bundle.gameFlow.uiAssets.transitions[activeStory.stage]
          }
          continueLabel={enterLabel}
          onContinue={handleContinueStory}
          extraAction={
            <StageReviewButton
              recaps={bundle.gameFlow.recaps.slice(activeStory.stage - 1, activeStory.stage)}
              label="Xem giải thích"
            />
          }
        />
      )}

      {!showGameStartMenu && activeStory?.kind === 'ending' && bundle.gameFlow && (
        <EndingSequence
          entries={bundle.gameFlow.ending ?? []}
          endingMeta={bundle.gameFlow.endingMeta}
          audio={bundle.gameFlow.uiAssets.endingAudio}
          asset={bundle.gameFlow.uiAssets.ending[0] ?? bundle.gameFlow.uiAssets.cover?.[0]}
          score={bundle.gameFlow.score}
          stats={bundle.gameFlow.stats}
          topRankTitle={bundle.gameFlow.topRankTitle}
          recaps={bundle.gameFlow.recaps}
          assets={[...bundle.gameFlow.uiAssets.ending, ...bundle.gameFlow.uiAssets.transitions]}
          epilogueItems={epilogueItems}
          renderEpilogue={laptop?.desktop ? (evidenceId) => {
            const item = epilogueItems.find((entry) => entry.id === evidenceId);
            const papers = item && readPapers(item);
            return papers ? <PhotographedPapers template={item.template} pages={papers.map((sheet) => sheet.blocks)} photos={item.assets} /> : null;
          } : undefined}
          onEpilogueOpened={markEvidenceSeen}
          onReadEpilogue={(evidenceId) => {
            handleContinueStory();
            handleReadDocument(evidenceId);
          }}
          onFinish={handleContinueStory}
          onExit={() => (leaveLayers && laptop?.desktop ? setLeaving(true) : navigate('/cases'))}
          finishLabel={laptop ? 'Xem lại máy' : undefined}
          inLaptop={Boolean(laptop)}
        />
      )}

      {confirming === 'new-game' && (
        <ConfirmDialog
          title="Chơi mới từ đầu?"
          confirmLabel="Xóa phiên và chơi mới"
          onConfirm={() => void handleStartNew()}
          onCancel={() => setConfirming(null)}
        >
          <p>
            Bạn sẽ mất phiên đang chơi: {caseHeader.currentStageLabel},{' '}
            {(bundle.gameFlow?.score ?? 0).toLocaleString('vi-VN')} điểm{laptop ? '' : ', cùng thẻ đã ghim và dây nối'}.
          </p>
          <p>Ghi chú trong Sổ tay và đoạn tô sáng được giữ lại.</p>
        </ConfirmDialog>
      )}

      {confirming === 'reset-board' && (
        <ConfirmDialog
          title="Xếp lại bảng từ đầu?"
          confirmLabel="Xếp lại bảng"
          onConfirm={handleResetBoard}
          onCancel={() => setConfirming(null)}
        >
          <p>
            Bạn sẽ mất mọi tài liệu đã ghim, vị trí thẻ và dây nối
            {boardState.connections.length > 0 && ` (đang có ${boardState.connections.length})`}.{' '}
            Tài liệu đã đọc trở lại thành chưa đọc.
          </p>
          <p>Điểm, chặng, ghi chú và đoạn tô sáng không đổi.</p>
        </ConfirmDialog>
      )}

      {tourOpen && (
        <GuidedTour
          onFinish={() => {
            markRoomTourSeen();
            setTourPending(false);
          }}
        />
      )}

      {canAnnounceFiles && newFileIds.length > 0 && (
        <NewFilesDialog
          items={answerEvidence.filter((item) => newFileIds.includes(item.id))}
          lockedCount={[...newPasswordFolderIds].filter((id) => !deviceIds.has(id)).length}
          lockedDeviceCount={[...newPasswordFolderIds].filter((id) => deviceIds.has(id)).length}
          onRead={(id) => {
            setNewFileIds([]);
            handleReadDocument(id);
          }}
          onOpenLibrary={() => {
            setNewFileIds([]);
            setAnswerPanelOpen(false);
            setActivePanel('library');
          }}
          onClose={() => setNewFileIds([])}
        />
      )}

      {undo && (
        <UndoToast
          key={undo.id}
          message={undo.message}
          onUndo={() => {
            undo.restore();
            setUndo(null);
          }}
          onDismiss={() => setUndo(null)}
        />
      )}
    </div>
  );
}
