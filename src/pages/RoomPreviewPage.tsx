import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BasicOperationsPanel } from '@/features/room-preview/BasicOperationsPanel';
import { CommandBar } from '@/features/room-preview/CommandBar';
import { ConnectionEditorModal } from '@/features/room-preview/ConnectionEditorModal';
import { DocumentViewerModal } from '@/features/room-preview/DocumentViewerModal';
import { ExitSessionDialog } from '@/features/room-preview/ExitSessionDialog';
import { EvidenceBoard } from '@/features/room-preview/EvidenceBoard';
import {
  BOARD_CARD_HEIGHT,
  BOARD_CARD_WIDTH,
} from '@/features/room-preview/BoardEvidenceCard';
import { EvidenceLibraryPanel } from '@/features/room-preview/EvidenceLibraryPanel';
import { FullscreenOnboardingBanner } from '@/features/room-preview/FullscreenOnboardingBanner';
import { MissionAnswerModal } from '@/features/room-preview/MissionAnswerModal';
import { VerdictStamp, type VerdictKind } from '@/features/room-preview/VerdictStamp';
import { MissionPanel } from '@/features/room-preview/MissionPanel';
import { NarrativeOverlay } from '@/features/room-preview/NarrativeOverlay';
import { GameStartMenu } from '@/features/room-preview/GameStartMenu';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { rememberLastPlayedCaseSlug } from '@/services/lastPlayedCase';
import {
  type PlayerSessionBundle,
} from '@/services/playerSessionRepository';
import { playerSessionRepository } from '@/services/playerSessionRepository';
import type {
  PlayerEvidenceDTO,
  SessionBoardState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import type { ActiveRoomPanel, RoomSettings } from '@/types/roomPreview';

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
    const chat = asRecord(partData?.chat);
    const phone = asRecord(partData?.d);
    const statement = asRecord(partData?.st);
    const mailContainer = asRecord(partData?.m);
    const firstMail = Array.isArray(mailContainer?.mails) ? asRecord(mailContainer.mails[0]) : null;
    const label = typeof part.label === 'string' ? part.label : '';
    const title =
      (typeof chat?.title === 'string' && chat.title) ||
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
        viewedAt: parentState.viewedAt ?? now,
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
        <p className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
          Đang tải phòng điều tra...
        </p>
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
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded border border-brass bg-brass px-5 py-2 text-xs font-semibold text-obsidian hover:bg-brass-soft"
        >
          Thử lại
        </button>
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

function RoomPreviewWorkspace({
  initialBundle,
}: {
  initialBundle: PlayerSessionBundle;
}) {
  const [bundle, setBundle] = useState(initialBundle);
  const { session, caseHeader, missions, evidenceItems } = bundle;
  const navigate = useNavigate();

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
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<ActiveStory>(() => getInitialStory(initialBundle));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [showFullscreenGuide, setShowFullscreenGuide] = useState<boolean>(true);
  const [boardSyncWarning, setBoardSyncWarning] = useState<string | null>(null);
  const [showGameStartMenu, setShowGameStartMenu] = useState(true);
  const [gameLost, setGameLost] = useState(Boolean(initialBundle.gameFlow?.lost));
  const [settings, setSettings] = useState<RoomSettings>({
    showGrid: true,
    showConnections: true,
    showPinRotation: true,
  });

  const isMountedRef = useRef(true);
  const boardOpSeqRef = useRef(0);
  const pendingCorrectRef = useRef<{ done: boolean; stageCleared?: number } | null>(null);
  const [verdict, setVerdict] = useState<VerdictKind | null>(null);
  const handleVerdictDone = useCallback(() => {
    if (verdict === 'correct') {
      const pending = pendingCorrectRef.current;
      pendingCorrectRef.current = null;
      if (pending?.done) {
        setActiveStory({ kind: 'ending' });
      } else if (pending?.stageCleared !== undefined) {
        setActiveStory({ kind: 'transition', stage: pending.stageCleared + 1 });
      }
    }
    setVerdict(null);
  }, [verdict]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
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
    const initializedBoard = initializeStartingBoardCards(
      updatedBundle,
      updatedBundle.boardState,
    );
    setBundle(updatedBundle);
    if (updatedBundle.gameFlow?.lost) {
      setGameLost(true);
      setShowGameStartMenu(true);
      setTaskModalOpen(false);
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

  const handleTaskSubmit = async (
    choice: string,
    evidenceIds: readonly string[],
  ): Promise<{ correct: boolean; wrongMessage?: string }> => {
    const task = bundle.gameFlow?.task;
    if (!task || !playerSessionRepository.answerCurrentTask) {
      throw new Error('Nhiệm vụ hiện tại chưa sẵn sàng để gửi.');
    }
    const updatedBundle = await playerSessionRepository.answerCurrentTask(
      session.id,
      task.id,
      choice,
      task.requiresEvidence ? evidenceIds : undefined,
    );
    applyUpdatedBundle(updatedBundle);
    const result = updatedBundle.gameFlow?.result;
    if (!result?.correct) {
      if (result?.lost) {
        setGameLost(true);
        setShowGameStartMenu(true);
        setTaskModalOpen(false);
        setActiveStory(null);
      }
      if (!result?.lost) setVerdict('wrong');
      return { correct: false, wrongMessage: result?.wrongMessage };
    }
    pendingCorrectRef.current = {
      done: Boolean(updatedBundle.gameFlow?.done),
      stageCleared: result.stageCleared,
    };
    // Close the answer form right away so the next question never shows; the
    // stamp then hands off to the narrative screen.
    setTaskModalOpen(false);
    setVerdict('correct');
    return { correct: true };
  };

  const handleStartNew = async () => {
    setExitDialogOpen(false);
    try {
      const freshBundle = await playerSessionRepository.startOrLoadPreviewSession(
        session.caseSlug,
        { forceNew: true },
      );
      applyUpdatedBundle(freshBundle);
      setGameLost(false);
      setShowGameStartMenu(false);
      setActiveStory({ kind: 'intro' });
      setTaskModalOpen(false);
      setViewerEvidenceId(null);
      setActivePanel(null);
      setShowFullscreenGuide(true);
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

  const handleContinueStory = () => {
    try {
      if (activeStory?.kind === 'intro') {
        const hasOpeningTransition = Boolean(
          bundle.gameFlow?.uiAssets.transitions[0],
        );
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
  const displayEvidenceItems = useMemo(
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

  const newEvidenceCount = useMemo(
    () =>
      unlockedEvidence.filter(
        (item) =>
          (boardState.evidenceStates[item.id]?.status ?? item.status) === 'NEW',
      ).length,
    [unlockedEvidence, boardState.evidenceStates],
  );

  const completedMissionsCount = useMemo(
    () => missions.filter((m) => m.status === 'completed').length,
    [missions],
  );

  const viewerItem = useMemo(
    () => displayEvidenceItems.find((item) => item.id === viewerEvidenceId) ?? null,
    [displayEvidenceItems, viewerEvidenceId],
  );

  const editingConnection = useMemo(
    () =>
      boardState.connections.find((c) => c.id === editingConnectionId) ?? null,
    [boardState.connections, editingConnectionId],
  );

  const handleTogglePanel = (panel: Exclude<ActiveRoomPanel, null>) => {
    setSettingsOpen(false);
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
  ): SessionBoardState => {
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
        viewedAt: current.viewedAt ?? now,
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
        viewedAt: parent.viewedAt ?? now,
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
        viewedAt: current.viewedAt ?? now,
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
          viewedAt: partState?.viewedAt ?? now,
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
        viewedAt: current.viewedAt ?? now,
        pinnedAt: status === 'PINNED' ? current.pinnedAt ?? now : null,
      };
    }

    return { ...state, updatedAt: now, evidenceStates };
  };

  const handleOpenViewer = (id: string) => {
    const target = displayEvidenceItems.find((item) => item.id === id);
    if (!target) return;

    commitBoardState((prev) =>
      updateBoardEvidenceStatus(prev, id, 'PINNED', new Date().toISOString()),
    );
    setSelectedEvidenceId(id);
    setViewerEvidenceId(id);
  };

  const handleTogglePin = (id: string) => {
    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status === 'LOCKED') return prev;
      const targetStatus = current.status === 'PINNED' ? 'VIEWED' : 'PINNED';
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
    commitBoardState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      connections: prev.connections.filter((c) => c.id !== connectionId),
    }));
  };

  const handleResetBoard = () => {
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

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-obsidian text-ink-primary">
      <CommandBar
        caseHeader={caseHeader}
        completedMissionsCount={completedMissionsCount}
        totalMissionsCount={missions.length}
        newEvidenceCount={newEvidenceCount}
        activePanel={activePanel}
        settingsOpen={settingsOpen}
        settings={settings}
        onTogglePanel={handleTogglePanel}
        onToggleSettings={() => setSettingsOpen((prev) => !prev)}
        onSettingsChange={setSettings}
        onResetView={() => setResetViewSignal((prev) => prev + 1)}
        onResetBoard={handleResetBoard}
        onReopenFullscreenGuide={() => setShowFullscreenGuide(true)}
        onOpenSubmit={() => {
          setSettingsOpen(false);
          setTaskModalOpen(true);
        }}
        onOpenExit={handleOpenExit}
        taskAvailable={Boolean(bundle.gameFlow?.task)}
        score={bundle.gameFlow?.score ?? 1000}
      />

      <main className="relative flex flex-1 overflow-hidden">
        {boardSyncWarning && (
          <div
            role="alert"
            className="pointer-events-none absolute top-14 left-1/2 z-40 max-w-md -translate-x-1/2 rounded border border-[#C85454]/70 bg-charcoal/95 px-4 py-2 text-center text-xs text-[#F4B4B4] shadow-xl backdrop-blur-md"
          >
            {boardSyncWarning}
          </div>
        )}
        <EvidenceBoard
          pinnedItems={pinnedItems}
          evidenceStates={boardState.evidenceStates}
          connections={boardState.connections}
          selectedEvidenceId={selectedEvidenceId}
          settings={settings}
          resetViewSignal={resetViewSignal}
          onSelectEvidence={setSelectedEvidenceId}
          onMoveEvidence={handleMoveEvidence}
          onOpenViewer={handleOpenViewer}
          onAddConnection={handleAddConnection}
          onEditConnection={setEditingConnectionId}
        />

        {activePanel === 'mission' && (
          <MissionPanel
            missions={missions}
            onClose={() => setActivePanel(null)}
          />
        )}

        {activePanel === 'library' && (
          <EvidenceLibraryPanel
            evidenceItems={evidenceItems}
            evidenceStates={boardState.evidenceStates}
            onOpenViewer={handleOpenViewer}
            onTogglePin={handleTogglePin}
            onClose={() => setActivePanel(null)}
          />
        )}

        {activePanel === 'operations' && (
          <BasicOperationsPanel onClose={() => setActivePanel(null)} />
        )}
      </main>

      {showFullscreenGuide && (
        <FullscreenOnboardingBanner
          onDismiss={() => setShowFullscreenGuide(false)}
        />
      )}

      {viewerItem && (
        <DocumentViewerModal
          item={viewerItem}
          isPinned={
            (boardState.evidenceStates[viewerItem.id]?.status ??
              viewerItem.status) === 'PINNED'
          }
          onTogglePin={handleTogglePin}
          onClose={() => setViewerEvidenceId(null)}
        />
      )}

      {editingConnection && (
        <ConnectionEditorModal
          connection={editingConnection}
          fromCode={
            evidenceItems.find((i) => i.id === editingConnection.fromEvidenceId)
              ?.code ?? ''
          }
          toCode={
            evidenceItems.find((i) => i.id === editingConnection.toEvidenceId)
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
            bundle.gameFlow.uiAssets.transitions[0] ??
            bundle.gameFlow.uiAssets.ending[0]
          }
          canContinue={
            bundle.gameFlow.resume.wasResumed ||
            bundle.gameFlow.resume.introSeen ||
            bundle.gameFlow.resume.pendingTransitionStage !== null
          }
          lost={gameLost}
          onNew={() => void handleStartNew()}
          onContinue={() => {
            setShowGameStartMenu(false);
            setActiveStory(getInitialStory(bundle));
          }}
          onExit={() => navigate('/cases')}
        />
      )}

      {taskModalOpen && bundle.gameFlow?.task && (
        <MissionAnswerModal
          task={bundle.gameFlow.task}
          evidenceItems={evidenceItems}
          onSubmit={handleTaskSubmit}
          onRequestHint={handleRequestHint}
          score={bundle.gameFlow.score}
          onClose={() => setTaskModalOpen(false)}
        />
      )}

      {verdict && <VerdictStamp kind={verdict} onDone={handleVerdictDone} />}

      {exitDialogOpen && (
        <ExitSessionDialog
          onContinue={() => setExitDialogOpen(false)}
          onStartNew={() => void handleStartNew()}
          onGoHome={() => navigate('/')}
        />
      )}

      {activeStory?.kind === 'intro' && bundle.gameFlow && (
        <NarrativeOverlay
          eyebrow="Hồ sơ mới · Tiếp nhận vụ án"
          title={caseHeader.caseTitle}
          entries={bundle.gameFlow.intro}
          asset={bundle.gameFlow.uiAssets.intro[0]}
          onContinue={handleContinueStory}
        />
      )}

      {activeStory?.kind === 'transition' && bundle.gameFlow && (
        <NarrativeOverlay
          eyebrow={activeStory.stage === 0 ? 'Bắt đầu điều tra' : 'Chuyển chặng điều tra'}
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
          asset={bundle.gameFlow.uiAssets.transitions[activeStory.stage]}
          onContinue={handleContinueStory}
        />
      )}

      {activeStory?.kind === 'ending' && bundle.gameFlow && (
        <NarrativeOverlay
          eyebrow="Điều tra đã hoàn tất"
          title={bundle.gameFlow.ending?.[0]?.title ?? 'Kết thúc vụ án'}
          entries={(bundle.gameFlow.ending ?? []).map((entry) => ({ text: entry.text }))}
          asset={bundle.gameFlow.uiAssets.ending[0]}
          continueLabel="Nhấn bất cứ đâu để đóng phần kết"
          onContinue={handleContinueStory}
        />
      )}
    </div>
  );
}
