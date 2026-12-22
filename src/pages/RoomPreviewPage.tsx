import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BasicOperationsPanel } from '@/features/room-preview/BasicOperationsPanel';
import { CommandBar } from '@/features/room-preview/CommandBar';
import { ConnectionEditorModal } from '@/features/room-preview/ConnectionEditorModal';
import { DetectiveNotebookModal } from '@/features/room-preview/DetectiveNotebookModal';
import { DocumentViewerModal } from '@/features/room-preview/DocumentViewerModal';
import {
  findSiblingEvidenceGroup,
  loadCaseHighlightsMap,
  loadDetectiveNotebook,
  saveCaseHighlightsMap,
  saveDetectiveNotebook,
  type DetectiveNoteEntry,
} from '@/features/room-preview/detectiveWorkspaceUtils';
import { ExitSessionDialog } from '@/features/room-preview/ExitSessionDialog';
import { EvidenceBoard } from '@/features/room-preview/EvidenceBoard';
import { PasswordDigitRoller } from '@/features/room-preview/PasswordDigitRoller';
import {
  BOARD_CARD_HEIGHT,
  BOARD_CARD_WIDTH,
} from '@/features/room-preview/BoardEvidenceCard';
import { EvidenceLibraryPanel } from '@/features/room-preview/EvidenceLibraryPanel';
import { FullscreenOnboardingBanner } from '@/features/room-preview/FullscreenOnboardingBanner';
import { MissionAnswerModal } from '@/features/room-preview/MissionAnswerModal';
import { SubmitInvestigationModal } from '@/features/room-preview/SubmitInvestigationModal';
import { AnswerFeedbackStamp } from '@/features/room-preview/AnswerFeedbackStamp';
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
  MissionSubmissionRequest,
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
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [correctFeedbackVisible, setCorrectFeedbackVisible] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<ActiveStory>(() => getInitialStory(initialBundle));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [showFullscreenGuide, setShowFullscreenGuide] = useState<boolean>(true);
  const [boardSyncWarning, setBoardSyncWarning] = useState<string | null>(null);
  const [showGameStartMenu, setShowGameStartMenu] = useState(true);
  const [gameLost, setGameLost] = useState(Boolean(initialBundle.gameFlow?.lost));
  const [activePasswordFolderId, setActivePasswordFolderId] = useState<string | null>(null);
  const [newPasswordFolderIds, setNewPasswordFolderIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const observedPasswordFolderIdsRef = useRef(new Set<string>());
  const [folderPassword, setFolderPassword] = useState('');
  const [folderPasswordError, setFolderPasswordError] = useState<string | null>(null);
  const [isUnlockingFolder, setIsUnlockingFolder] = useState(false);
  const isConCuaMeCase = session.caseSlug === 'case-002-con-cua-me';
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [detectiveNotes, setDetectiveNotes] = useState<DetectiveNoteEntry[]>(() =>
    loadDetectiveNotebook(initialBundle.session.caseId),
  );
  const [highlightsByEvidence, setHighlightsByEvidence] = useState<
    Record<string, string[]>
  >(() => loadCaseHighlightsMap(initialBundle.session.caseId));
  const [settings, setSettings] = useState<RoomSettings>({
    showGrid: true,
    showConnections: true,
    showPinRotation: true,
  });

  const isMountedRef = useRef(true);
  const boardOpSeqRef = useRef(0);
  const pendingCorrectRef = useRef<{
    bundle: PlayerSessionBundle;
    done: boolean;
    stageCleared?: number;
  } | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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

  useEffect(() => {
    if (!correctFeedbackVisible) return;
    const timer = window.setTimeout(() => setCorrectFeedbackVisible(false), 3600);
    return () => window.clearTimeout(timer);
  }, [correctFeedbackVisible]);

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
      setSubmitModalOpen(false);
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
  ): Promise<{ correct: boolean; wrongMessage?: string; explain?: string }> => {
    const task = bundle.gameFlow?.task;
    if (!task || !playerSessionRepository.answerCurrentTask) {
      throw new Error('Nhiệm vụ hiện tại chưa sẵn sàng để gửi.');
    }
    const updatedBundle = await playerSessionRepository.answerCurrentTask(
      session.id,
      task.id,
      choice,
      task.requiresEvidence || task.type === 'confront' ? evidenceIds : undefined,
      { statement: task.statement?.index },
    );
    const result = updatedBundle.gameFlow?.result;
    if (!result?.correct) {
      applyUpdatedBundle(updatedBundle);
      if (result?.lost) {
        setGameLost(true);
        setShowGameStartMenu(true);
        setTaskModalOpen(false);
        setActiveStory(null);
      }
      return { correct: false, wrongMessage: result?.wrongMessage };
    }
    pendingCorrectRef.current = {
      bundle: updatedBundle,
      done: Boolean(updatedBundle.gameFlow?.done),
      stageCleared: result.stageCleared,
    };
    const midStageExplain =
      result.stageCleared === undefined && !updatedBundle.gameFlow?.done
        ? result.explain
        : undefined;
    return { correct: true, explain: midStageExplain };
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

  const handleSubmitInvestigation = async (
    request: MissionSubmissionRequest,
    signal: AbortSignal,
  ) => {
    const result = await playerSessionRepository.submitMissionAttempt(
      request,
      { signal },
    );
    if (!result.correct) applyUpdatedBundle(result.bundle);
    return result;
  };

  const handleFinalSubmissionComplete = (updatedBundle: PlayerSessionBundle) => {
    applyUpdatedBundle(updatedBundle);
    setSubmitModalOpen(false);
    setTaskModalOpen(false);
    const result = updatedBundle.gameFlow?.result;
    if (updatedBundle.gameFlow?.done) {
      setActiveStory({ kind: 'ending' });
    } else if (result?.stageCleared !== undefined) {
      setActiveStory({ kind: 'transition', stage: result.stageCleared + 1 });
    }
  };

  const activePasswordFolder = useMemo(
    () =>
      activePasswordFolderId
        ? bundle.passwordFolders.find((f) => f.id === activePasswordFolderId) ?? null
        : null,
    [activePasswordFolderId, bundle.passwordFolders],
  );
  const usesRotatingChestLock = isConCuaMeCase && activePasswordFolder?.code === 'HS-04';

  const handleClosePasswordModal = () => {
    setActivePasswordFolderId(null);
    setFolderPassword('');
    setFolderPasswordError(null);
  };

  const handleOpenPasswordFolder = (folderId: string) => {
    const folder = bundle.passwordFolders.find((item) => item.id === folderId);
    setFolderPassword(
      isConCuaMeCase && folder?.code === 'HS-04' ? '0000' : '',
    );
    setFolderPasswordError(null);
    setActivePasswordFolderId(folderId);
  };

  const handleFolderPasswordUnlock = async () => {
    const folder = activePasswordFolder;
    if (!folder || !folderPassword.trim() || isUnlockingFolder) return;
    setIsUnlockingFolder(true);
    setFolderPasswordError(null);
    try {
      const updatedBundle = await playerSessionRepository.unlockPassword(
        session.id,
        folderPassword,
        { folderId: folder.id },
      );
      setFolderPassword('');
      setActivePasswordFolderId(null);
      applyUpdatedBundle(updatedBundle);
    } catch (error) {
      setFolderPasswordError(
        error instanceof Error ? error.message : 'Không thể xác thực mật khẩu.',
      );
    } finally {
      setIsUnlockingFolder(false);
    }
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
      setSubmitModalOpen(false);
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

  useEffect(() => {
    setDetectiveNotes(loadDetectiveNotebook(session.caseId));
    setHighlightsByEvidence(loadCaseHighlightsMap(session.caseId));
  }, [session.caseId]);

  const handleAddHighlights = (evidenceId: string, phrases: readonly string[]) => {
    setHighlightsByEvidence((prev) => {
      const existing = prev[evidenceId] ?? [];
      const merged = Array.from(new Set([...existing, ...phrases]));
      const next = { ...prev, [evidenceId]: merged };
      saveCaseHighlightsMap(session.caseId, next);
      return next;
    });
  };

  const handleRemoveHighlight = (evidenceId: string, phrase: string) => {
    setHighlightsByEvidence((prev) => {
      const filtered = (prev[evidenceId] ?? []).filter(
        (entry) => entry.toLowerCase() !== phrase.toLowerCase(),
      );
      const next = { ...prev, [evidenceId]: filtered };
      saveCaseHighlightsMap(session.caseId, next);
      return next;
    });
  };

  const handleClearHighlights = (evidenceId: string) => {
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
    <div className="room-preview-theme flex h-screen w-screen flex-col overflow-hidden bg-obsidian text-ink-primary">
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
          const task = bundle.gameFlow?.task;
          if (task?.requiresPassword && !task.passwordUnlocked) {
            setTaskModalOpen(true);
          } else if (task?.requiresEvidence) {
            setSubmitModalOpen(true);
          } else {
            setTaskModalOpen(true);
          }
        }}
        onOpenExit={handleOpenExit}
        taskAvailable={Boolean(bundle.gameFlow?.task)}
        submissionRequired={Boolean(
          bundle.gameFlow?.task?.requiresEvidence &&
          (!bundle.gameFlow.task.requiresPassword || bundle.gameFlow.task.passwordUnlocked),
        )}
        score={bundle.gameFlow?.score ?? 1000}
        notebookOpen={notebookOpen}
        notebookCount={detectiveNotes.length}
        onToggleNotebook={() => {
          setSettingsOpen(false);
          setNotebookOpen((prev) => !prev);
        }}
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
        {!activeStory && !isConCuaMeCase && bundle.passwordFolders.length > 0 && (
          <div className="absolute top-4 left-4 z-30 flex flex-col gap-2">
            {bundle.passwordFolders.map((folder) => {
              const isNew = newPasswordFolderIds.has(folder.id);
              return (
                <button
                  key={folder.id}
                  type="button"
                  aria-label={`${isNew ? 'Hồ sơ khóa mới xuất hiện. ' : ''}${folder.code}, ${folder.title}. Nhấn để nhập mật khẩu.`}
                  onClick={() => {
                    handleOpenPasswordFolder(folder.id);
                  }}
                  className={`group relative flex max-w-xs items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left shadow-xl backdrop-blur-md transition-[background-color,border-color,box-shadow,transform] hover:-translate-y-0.5 hover:bg-slate-panel ${
                    isNew
                      ? 'border-amber-300 bg-[#3B2B12]/95 ring-2 ring-amber-300/80 shadow-[0_0_28px_rgba(251,191,36,0.48)] animate-pulse'
                      : 'border-brass/70 bg-charcoal/95 hover:border-brass'
                  }`}
                >
                  <span className="mt-0.5 text-sm leading-none" aria-hidden="true">
                    🔒
                  </span>
                  <span className="min-w-0">
                    <span className={`block font-mono text-[10px] font-semibold tracking-wider uppercase ${isNew ? 'text-amber-200' : 'text-brass-soft'}`}>
                      {isNew ? `${folder.code} · MỚI · HỒ SƠ KHÓA` : `${folder.code} · Hồ sơ khóa mật khẩu`}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-ink-primary">
                      {folder.title}
                    </span>
                    <span className={`mt-1 block text-[11px] ${isNew ? 'font-semibold text-amber-100' : 'text-ink-muted group-hover:text-ink-secondary'}`}>
                      {isNew
                        ? 'Hồ sơ mới có thể mở. Hãy suy luận mật khẩu từ chứng cứ, rồi nhấn vào đây.'
                        : 'Nhấn để nhập mật khẩu khi đã tìm ra.'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <EvidenceBoard
          sessionId={session.id}
          pinnedItems={pinnedItems}
          lockedFolders={isConCuaMeCase && !activeStory ? bundle.passwordFolders : []}
          evidenceStates={boardState.evidenceStates}
          connections={boardState.connections}
          selectedEvidenceId={selectedEvidenceId}
          settings={settings}
          resetViewSignal={resetViewSignal}
          onSelectEvidence={setSelectedEvidenceId}
          onMoveEvidence={handleMoveEvidence}
          onOpenViewer={handleOpenViewer}
          onOpenLockedFolder={handleOpenPasswordFolder}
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
          siblingItems={viewerSiblings}
          onSelectSibling={(siblingId) => handleOpenViewer(siblingId)}
          highlightsByEvidence={highlightsByEvidence}
          onAddHighlights={handleAddHighlights}
          onRemoveHighlight={handleRemoveHighlight}
          onClearHighlights={handleClearHighlights}
          onSaveQuickNote={handleAddDetectiveNote}
          onOpenNotebook={() => setNotebookOpen(true)}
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
          onUnlockPassword={handleTaskPasswordUnlock}
          onPasswordUnlocked={() => {
            setTaskModalOpen(false);
            setSubmitModalOpen(true);
          }}
          onSubmit={handleTaskSubmit}
          onRequestHint={handleRequestHint}
          score={bundle.gameFlow.score}
          onCorrectComplete={() => {
            const pending = pendingCorrectRef.current;
            pendingCorrectRef.current = null;
            if (!pending) return;
            applyUpdatedBundle(pending.bundle);
            setCorrectFeedbackVisible(true);
            setTaskModalOpen(false);
            if (pending?.done) {
              setActiveStory({ kind: 'ending' });
            } else if (pending?.stageCleared !== undefined) {
              setActiveStory({ kind: 'transition', stage: pending.stageCleared + 1 });
            }
          }}
          onClose={() => setTaskModalOpen(false)}
        />
      )}

      {submitModalOpen && bundle.gameFlow?.task?.requiresEvidence && (
        <SubmitInvestigationModal
          sessionId={session.id}
          caseVersionId={session.caseVersionId}
          missionId={bundle.gameFlow.task.id}
          unlockedEvidence={unlockedEvidence}
          evidenceStates={boardState.evidenceStates}
          suspectOptions={bundle.suspectOptions}
          conclusionOptions={bundle.conclusionOptions}
          minEvidence={bundle.gameFlow.task.minEvidence}
          onSubmitInvestigation={handleSubmitInvestigation}
          onCorrectComplete={handleFinalSubmissionComplete}
          onClose={() => setSubmitModalOpen(false)}
        />
      )}

      {!activeStory && !taskModalOpen && !submitModalOpen && activePasswordFolder && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="folder-password-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) handleClosePasswordModal();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') handleClosePasswordModal();
          }}
        >
          <form
            className="relative w-full max-w-md rounded-lg border border-hairline-strong bg-charcoal p-5 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              void handleFolderPasswordUnlock();
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-wider text-brass-soft uppercase">
                  Hồ sơ được bảo vệ · {activePasswordFolder.code}
                </p>
                <h2 id="folder-password-title" className="mt-1 font-serif text-lg font-semibold text-ink-primary">
                  {activePasswordFolder.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClosePasswordModal}
                aria-label="Đóng hộp thoại mật khẩu để xem lại hồ sơ"
                className="rounded border border-hairline px-2 py-1 text-xs text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink-primary"
              >
                ✕
              </button>
            </div>
            {activePasswordFolder.description && (
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                {activePasswordFolder.description}
              </p>
            )}
            {activePasswordFolder.passwordHint && (
              <p className="mt-2.5 rounded border border-brass/30 bg-brass/10 px-3 py-2 text-xs leading-relaxed text-brass-soft">
                {activePasswordFolder.passwordHint}
              </p>
            )}
            <label htmlFor={usesRotatingChestLock ? undefined : 'folder-password'} className="mt-4 block text-center text-xs text-ink-secondary">
              {usesRotatingChestLock ? 'Xoay từng vòng số để đặt mã mở tráp' : 'Nhập mật khẩu để mở khóa'}
            </label>
            {usesRotatingChestLock ? (
              <PasswordDigitRoller value={folderPassword} onChange={setFolderPassword} />
            ) : (
              <input
                id="folder-password"
                type="password"
                autoComplete="off"
                autoFocus
                value={folderPassword}
                onChange={(event) => setFolderPassword(event.target.value)}
                className="mt-2 w-full rounded border border-hairline-strong bg-obsidian px-3 py-2 text-sm text-ink-primary focus:border-brass focus:outline-none"
              />
            )}
            {folderPasswordError && (
              <p role="alert" className="mt-2 text-xs text-[#F4B4B4]">
                {folderPasswordError}
              </p>
            )}
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={handleClosePasswordModal}
                className="flex-1 rounded border border-hairline-strong bg-obsidian px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-brass/60 hover:text-ink-primary"
              >
                Để sau · Xem lại tài liệu
              </button>
              <button
                type="submit"
                disabled={!folderPassword.trim() || isUnlockingFolder}
                className="flex-1 rounded border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUnlockingFolder ? 'Đang xác thực…' : 'Mở hồ sơ'}
              </button>
            </div>
          </form>
        </div>
      )}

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
      {correctFeedbackVisible && <AnswerFeedbackStamp tone="correct" />}
    </div>
  );
}
