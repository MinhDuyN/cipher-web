import { useEffect, useMemo, useRef, useState } from 'react';
import { BasicOperationsPanel } from '@/features/room-preview/BasicOperationsPanel';
import { CommandBar } from '@/features/room-preview/CommandBar';
import { ConnectionEditorModal } from '@/features/room-preview/ConnectionEditorModal';
import { DocumentViewerModal } from '@/features/room-preview/DocumentViewerModal';
import { EvidenceBoard } from '@/features/room-preview/EvidenceBoard';
import { EvidenceLibraryPanel } from '@/features/room-preview/EvidenceLibraryPanel';
import { FullscreenOnboardingBanner } from '@/features/room-preview/FullscreenOnboardingBanner';
import { MissionPanel } from '@/features/room-preview/MissionPanel';
import { SubmitInvestigationModal } from '@/features/room-preview/SubmitInvestigationModal';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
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

export function RoomPreviewPage() {
  const { state: roomState, retry } = useAsyncQuery(
    (signal) =>
      playerSessionRepository.startOrLoadPreviewSession('case-001', { signal }),
    [],
    {
      errorMessage:
        'Không thể khởi tạo phòng điều tra xem trước lúc này. Vui lòng thử lại.',
    },
  );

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
          Chưa có dữ liệu cho phòng điều tra xem trước.
        </p>
      </div>
    );
  }

  return <RoomPreviewWorkspace initialBundle={roomState.data} />;
}

function RoomPreviewWorkspace({
  initialBundle,
}: {
  initialBundle: PlayerSessionBundle;
}) {
  const { session, caseHeader, missions, evidenceItems } = initialBundle;

  // Session runtime state kept strictly in memory (no localStorage persistence).
  const [boardState, setBoardState] = useState<SessionBoardState>(
    () => initialBundle.boardState,
  );
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    () => evidenceItems.find(isUnlockedEvidence)?.id ?? null,
  );
  const [activePanel, setActivePanel] = useState<ActiveRoomPanel>(null);
  const [viewerEvidenceId, setViewerEvidenceId] = useState<string | null>(null);
  const [editingConnectionId, setEditingConnectionId] = useState<string | null>(
    null,
  );
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [showFullscreenGuide, setShowFullscreenGuide] = useState<boolean>(true);
  const [boardSyncWarning, setBoardSyncWarning] = useState<string | null>(null);
  const [settings, setSettings] = useState<RoomSettings>({
    showGrid: true,
    showConnections: true,
    showPinRotation: true,
  });

  const isMountedRef = useRef(true);
  const boardOpSeqRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setBoardState(initialBundle.boardState);
    setSelectedEvidenceId(
      initialBundle.evidenceItems.find(isUnlockedEvidence)?.id ?? null,
    );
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

  const unlockedEvidence = useMemo(
    () => evidenceItems.filter(isUnlockedEvidence),
    [evidenceItems],
  );

  const pinnedItems = useMemo(
    () =>
      unlockedEvidence.filter(
        (item) =>
          (boardState.evidenceStates[item.id]?.status ?? item.status) ===
          'PINNED',
      ),
    [unlockedEvidence, boardState.evidenceStates],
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
    () => unlockedEvidence.find((item) => item.id === viewerEvidenceId) ?? null,
    [unlockedEvidence, viewerEvidenceId],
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

  const handleOpenViewer = (id: string) => {
    const target = unlockedEvidence.find((item) => item.id === id);
    if (!target) return;

    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status !== 'NEW') return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        updatedAt: now,
        evidenceStates: {
          ...prev.evidenceStates,
          [id]: {
            ...current,
            status: 'VIEWED',
            viewedAt: now,
          },
        },
      };
    });
    setSelectedEvidenceId(id);
    setViewerEvidenceId(id);
  };

  const handleTogglePin = (id: string) => {
    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status === 'LOCKED') return prev;
      const now = new Date().toISOString();
      const nextStatus = current.status === 'PINNED' ? 'VIEWED' : 'PINNED';
      return {
        ...prev,
        updatedAt: now,
        evidenceStates: {
          ...prev.evidenceStates,
          [id]: {
            ...current,
            status: nextStatus,
            viewedAt: current.viewedAt ?? now,
            pinnedAt: nextStatus === 'PINNED' ? now : null,
          },
        },
      };
    });
  };

  const handleUnpin = (id: string) => {
    commitBoardState((prev) => {
      const current = prev.evidenceStates[id];
      if (!current || current.status !== 'PINNED') return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        updatedAt: now,
        evidenceStates: {
          ...prev.evidenceStates,
          [id]: {
            ...current,
            status: 'VIEWED',
            pinnedAt: null,
          },
        },
      };
    });
    if (selectedEvidenceId === id) {
      setSelectedEvidenceId(null);
    }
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

    const fromCode = evidenceItems.find((i) => i.id === fromId)?.code ?? 'EV';
    const toCode = evidenceItems.find((i) => i.id === toId)?.code ?? 'EV';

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
        setBoardState(freshState);
        setSelectedEvidenceId(unlockedEvidence[0]?.id ?? null);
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
          setSubmitModalOpen(true);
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
          onUnpinEvidence={handleUnpin}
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
          labelPresets={initialBundle.connectionLabelPresets}
          onSaveLabel={handleSaveConnectionLabel}
          onDelete={handleDeleteConnection}
          onClose={() => setEditingConnectionId(null)}
        />
      )}

      {submitModalOpen && (
        <SubmitInvestigationModal
          sessionId={session.id}
          caseVersionId={session.caseVersionId}
          missionId={session.currentMissionId ?? 'm-02'}
          unlockedEvidence={unlockedEvidence}
          evidenceStates={boardState.evidenceStates}
          suspectOptions={initialBundle.suspectOptions}
          conclusionOptions={initialBundle.conclusionOptions}
          onSubmitInvestigation={(request, signal) =>
            playerSessionRepository.submitMissionAttempt(request, { signal })
          }
          onClose={() => setSubmitModalOpen(false)}
        />
      )}
    </div>
  );
}
