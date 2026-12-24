import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { DetectiveNoteEntry } from './detectiveWorkspaceUtils';

interface DetectiveNotebookModalProps {
  caseTitle: string;
  caseCode: string;
  notes: readonly DetectiveNoteEntry[];
  unlockedEvidence: readonly UnlockedPlayerEvidenceDTO[];
  onAddNote: (draft: {
    evidenceId?: string;
    evidenceCode?: string;
    evidenceTitle?: string;
    quote?: string;
    content: string;
  }) => void;
  onUpdateNote: (
    noteId: string,
    patch: { content: string; quote?: string },
  ) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenEvidence?: (evidenceId: string) => void;
  onClose: () => void;
}

const NOTES_PER_PAGE = 3;
const PAGES_PER_SPREAD = 2;
const NOTES_PER_SPREAD = NOTES_PER_PAGE * PAGES_PER_SPREAD;

function formatNoteTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function DetectiveNotebookModal({
  caseTitle,
  caseCode,
  notes,
  unlockedEvidence,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onOpenEvidence,
  onClose,
}: DetectiveNotebookModalProps) {
  const totalSpreads = Math.max(1, Math.ceil(Math.max(notes.length, 1) / NOTES_PER_SPREAD));
  const [spreadIndex, setSpreadIndex] = useState<number>(() =>
    Math.max(0, Math.ceil(Math.max(notes.length, 1) / NOTES_PER_SPREAD) - 1),
  );
  const [composerOpen, setComposerOpen] = useState<boolean>(notes.length === 0);
  const [newContent, setNewContent] = useState('');
  const [newEvidenceId, setNewEvidenceId] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editQuote, setEditQuote] = useState('');

  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const editedNote = notes.find((note) => note.id === editingId);
  const hasUnsavedText =
    (composerOpen && newContent.trim() !== '') ||
    (editedNote !== undefined &&
      (editContent !== editedNote.content || editQuote !== (editedNote.quote ?? '')));
  const requestClose = () => {
    if (hasUnsavedText) setConfirmingDiscard(true);
    else onClose();
  };

  const selectableEvidence = useMemo(
    () => unlockedEvidence.filter((ev) => ev.category !== 'character'),
    [unlockedEvidence],
  );

  useEffect(() => {
    if (spreadIndex >= totalSpreads) {
      setSpreadIndex(Math.max(0, totalSpreads - 1));
    }
  }, [spreadIndex, totalSpreads]);

  const dialogRef = useDialogFocus<HTMLDivElement>(() => {
    if (editingId && !hasUnsavedText) setEditingId(null);
    else requestClose();
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (isInput) return;
      if (event.key === 'ArrowLeft') {
        setSpreadIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === 'ArrowRight') {
        setSpreadIndex((prev) => Math.min(totalSpreads - 1, prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingId, onClose, totalSpreads]);

  const leftPageNotes = notes.slice(
    spreadIndex * NOTES_PER_SPREAD,
    spreadIndex * NOTES_PER_SPREAD + NOTES_PER_PAGE,
  );
  const rightPageNotes = notes.slice(
    spreadIndex * NOTES_PER_SPREAD + NOTES_PER_PAGE,
    spreadIndex * NOTES_PER_SPREAD + NOTES_PER_SPREAD,
  );

  const leftPageNumber = spreadIndex * 2 + 1;
  const rightPageNumber = spreadIndex * 2 + 2;
  const totalPages = totalSpreads * 2;

  const handleCreateNote = () => {
    const trimmed = newContent.trim();
    if (!trimmed) return;
    const taggedEv = selectableEvidence.find((ev) => ev.id === newEvidenceId);
    onAddNote({
      evidenceId: taggedEv?.id,
      evidenceCode: taggedEv?.code,
      evidenceTitle: taggedEv?.title,
      content: trimmed,
    });
    setNewContent('');
    setNewEvidenceId('');
    setComposerOpen(false);
    const nextTotalSpreads = Math.max(
      1,
      Math.ceil((notes.length + 1) / NOTES_PER_SPREAD),
    );
    setSpreadIndex(nextTotalSpreads - 1);
  };

  const startEditing = (note: DetectiveNoteEntry) => {
    setEditingId(note.id);
    setEditContent(note.content);
    setEditQuote(note.quote ?? '');
  };

  const commitEdit = (noteId: string) => {
    const trimmed = editContent.trim();
    if (!trimmed) return;
    onUpdateNote(noteId, {
      content: trimmed,
      quote: editQuote.trim() || undefined,
    });
    setEditingId(null);
  };

  const renderNoteItem = (note: DetectiveNoteEntry, idxOnPage: number) => {
    const isEditing = editingId === note.id;

    return (
      <article
        key={note.id}
        className="group relative border-b border-dashed border-[#c7bea9] pb-3.5 last:border-b-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              style={{ fontFamily: 'var(--font-handwriting)' }}
              className="text-[16px] font-bold text-[#7c2d12]"
            >
              #{spreadIndex * NOTES_PER_SPREAD + idxOnPage + 1}
            </span>
            {note.evidenceCode && (
              <button
                type="button"
                onClick={() => {
                  if (note.evidenceId && onOpenEvidence) {
                    onClose();
                    onOpenEvidence(note.evidenceId);
                  }
                }}
                title={
                  note.evidenceTitle
                    ? `Mở ${note.evidenceCode}: ${note.evidenceTitle}`
                    : `Mở ${note.evidenceCode}`
                }
                className="inline-flex items-center gap-1 rounded-[2px] border border-[#9e2a2b]/45 bg-[#9e2a2b]/10 px-1.5 py-0.5 font-mono text-xs font-bold text-[#9e2a2b] transition-colors hover:bg-[#9e2a2b] hover:text-white"
              >
                <span>[{note.evidenceCode}]</span>
                {note.evidenceTitle && (
                  <span className="max-w-[175px] truncate font-sans font-medium">
                    {note.evidenceTitle}
                  </span>
                )}
                {note.evidenceId && onOpenEvidence && (
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                )}
              </button>
            )}
            {note.createdAt && (
              <span className="font-mono text-xs text-[#7c7567]">
                {formatNoteTime(note.createdAt)}
              </span>
            )}
          </div>

          {!isEditing && (
            <div className="flex items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => startEditing(note)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-sans text-xs font-medium text-[#3b4d6b] hover:bg-[#e8e0cf] hover:text-[#111827]"
                title="Sửa ghi chú"
              >
                <Pencil className="h-3 w-3" />
                Sửa
              </button>
              <button
                type="button"
                onClick={() => onDeleteNote(note.id)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-sans text-xs font-medium text-[#9e2a2b] hover:bg-[#f5dcd9]"
                title="Xoá ghi chú"
              >
                <Trash2 className="h-3 w-3" />
                Xoá
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="mt-2 space-y-2">
            {note.quote !== undefined && (
              <input
                type="text"
                value={editQuote}
                onChange={(e) => setEditQuote(e.target.value)}
                placeholder="Trích dẫn từ tài liệu (tuỳ chọn)..."
                className="w-full rounded border border-[#cbbba0] bg-[#fff9db] px-2.5 py-1 text-xs italic text-[#332e26] focus:border-[#8c6239] focus:outline-none"
              />
            )}
            <textarea
              rows={3}
              autoFocus
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              style={{ fontFamily: 'var(--font-handwriting)' }}
              className="w-full rounded border border-[#a99b84] bg-white/85 px-2.5 py-1.5 text-[19px] leading-[1.45] text-[#1a3152] focus:border-[#1a3152] focus:outline-none"
            />
            <div className="flex justify-end gap-1.5 font-sans text-xs">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded border border-[#bfb5a2] px-2.5 py-1 text-[#524c42] hover:bg-[#ebe4d5]"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={() => commitEdit(note.id)}
                className="inline-flex items-center gap-1 rounded bg-[#1a3152] px-3 py-1 font-semibold text-white hover:bg-[#254470]"
              >
                <Check className="h-3.5 w-3.5" />
                Lưu lại
              </button>
            </div>
          </div>
        ) : (
          <>
            {note.quote && (
              <blockquote className="mt-1.5 rounded-[2px] border-l-[3px] border-[#eab308] bg-[#fef08a]/65 px-2.5 py-1 font-dossier text-xs italic leading-relaxed text-[#24211c]">
                “{note.quote}”
              </blockquote>
            )}
            <p
              style={{ fontFamily: 'var(--font-handwriting)' }}
              className="mt-1.5 whitespace-pre-line text-[20px] leading-[32px] text-[#183054]"
            >
              {note.content}
            </p>
          </>
        )}
      </article>
    );
  };

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-[65] flex outline-none items-center justify-center bg-[#05070A]/85 p-2 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Sổ tay thám tử"
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[93vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-[#543d2b] bg-[#231912] p-2.5 shadow-[0_32px_96px_rgba(0,0,0,0.88)] sm:p-4"
      >
        {/* Leather Cover Top Header */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-2 text-[#f4ead8]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#c9a36a]/50 bg-[#38271b] text-[#e6c387]">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-dossier text-base font-bold tracking-wide text-[#f6efe2] sm:text-lg">
                SỔ TAY THÁM TỬ · {caseTitle}
              </h2>
              <p className="font-mono text-xs tracking-wide text-[#bfa888] uppercase">
                {caseCode} · {notes.length} ghi chép đã lưu · Dùng phím ← / → để lật trang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#d6b176] bg-[#c9a36a] px-3 py-1.5 text-xs font-bold text-[#1a130d] shadow transition-colors hover:bg-[#dfc397]"
            >
              <Plus className="h-3.5 w-3.5" />
              {composerOpen ? 'Đóng khung viết' : 'Viết ghi chú mới'}
            </button>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Đóng sổ tay thám tử"
              className="rounded-md border border-[#5c4534] bg-[#332419] p-1.5 text-[#d7c6ae] transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Inline Handwritten Note Composer Drawer */}
        {composerOpen && (
          <div className="mb-3 rounded-lg border border-[#cbbba0] bg-[#fbf7ec] p-3.5 text-[#1b2430] shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <span
                style={{ fontFamily: 'var(--font-handwriting)' }}
                className="text-[19px] font-bold text-[#7c2d12]"
              >
                ✍️ Ghi thêm suy luận mới vào sổ tay
              </span>
              <select
                value={newEvidenceId}
                onChange={(e) => setNewEvidenceId(e.target.value)}
                className="max-w-xs rounded border border-[#bfb5a2] bg-white px-2.5 py-1 text-xs text-[#24211c] focus:border-[#7c2d12] focus:outline-none"
              >
                <option value="">— Đính kèm mã chứng cứ (tuỳ chọn) —</option>
                {selectableEvidence.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} · {ev.title}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              autoFocus
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  handleCreateNote();
                }
              }}
              placeholder="Ghi lại mốc thời gian, mâu thuẫn lời khai, công thức mật khẩu..."
              style={{ fontFamily: 'var(--font-handwriting)' }}
              className="notebook-ruled-page w-full rounded border border-[#c7bea9] px-3 py-2 text-[20px] leading-[32px] text-[#183054] placeholder:text-[#888071] focus:border-[#183054] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6e6659]">
                Mẹo: Khi đọc tài liệu, bạn cũng có thể bôi đen bất kỳ đoạn văn nào để bấm “Ghi chú”.
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="rounded border border-[#bfb5a2] px-3 py-1 text-[#524c42] hover:bg-[#ebe4d5]"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={!newContent.trim()}
                  onClick={handleCreateNote}
                  className="rounded bg-[#183054] px-3.5 py-1 font-semibold text-white hover:bg-[#234373] disabled:opacity-45"
                >
                  Ghi vào trang sổ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Open 2-Page Ruled Notebook Spread */}
        <div
          key={spreadIndex}
          className="relative grid flex-1 grid-cols-1 overflow-auto rounded-lg border border-[#3c2b1e] bg-[#e6decb] shadow-2xl md:grid-cols-2"
        >
          {/* Center Spiral / Stitched Spine Divider on Desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-20 hidden w-6 -translate-x-1/2 flex-col items-center justify-evenly py-4 md:flex"
            style={{
              background:
                'linear-gradient(90deg, rgba(60,45,30,0.18) 0%, rgba(28,20,14,0.42) 50%, rgba(60,45,30,0.18) 100%)',
            }}
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <span
                key={idx}
                className="h-2.5 w-4 rounded-full border border-[#524b44] bg-gradient-to-b from-[#d5d3ce] to-[#7c7870] shadow"
              />
            ))}
          </div>

          {/* Left Page */}
          <section className="notebook-ruled-page relative flex min-h-[410px] flex-col justify-between border-b border-[#cfc6b2] py-5 pr-6 pl-11 md:border-r md:border-b-0 md:pr-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-8 w-[1.5px] bg-[#df7a7a]/65"
            />
            <div>
              <header className="mb-3 flex items-center justify-between border-b border-[#cfc6b2] pb-1.5">
                <span
                  style={{ fontFamily: 'var(--font-handwriting)' }}
                  className="text-[17px] tracking-wide text-[#6b5e4c]"
                >
                  Ghi chép hiện trường & lời khai
                </span>
                <span className="font-mono text-xs text-[#7c7465]">
                  Trang {leftPageNumber}
                </span>
              </header>

              {leftPageNotes.length > 0 ? (
                <div className="space-y-4">
                  {leftPageNotes.map((note, idx) => renderNoteItem(note, idx))}
                </div>
              ) : (
                <div className="py-14 text-center">
                  <p
                    style={{ fontFamily: 'var(--font-handwriting)' }}
                    className="text-[22px] text-[#7c7364]"
                  >
                    Chưa có ghi chép nào trên trang này.
                  </p>
                  <p
                    style={{ fontFamily: 'var(--font-handwriting)' }}
                    className="mt-1 text-[18px] text-[#928877]"
                  >
                    Bấm “Viết ghi chú mới” hoặc bôi đen chữ trong tài liệu để lưu nhanh!
                  </p>
                </div>
              )}
            </div>

            <footer className="mt-4 pt-2 text-left font-mono text-xs text-[#857d6e]">
              Trang {leftPageNumber} / {totalPages}
            </footer>
          </section>

          {/* Right Page */}
          <section className="notebook-ruled-page relative flex min-h-[410px] flex-col justify-between py-5 pr-6 pl-11 md:pl-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-8 w-[1.5px] bg-[#df7a7a]/65 md:left-9"
            />
            <div>
              <header className="mb-3 flex items-center justify-between border-b border-[#cfc6b2] pb-1.5">
                <span
                  style={{ fontFamily: 'var(--font-handwriting)' }}
                  className="text-[17px] tracking-wide text-[#6b5e4c]"
                >
                  Đối chiếu mâu thuẫn & suy luận
                </span>
                <span className="font-mono text-xs text-[#7c7465]">
                  Trang {rightPageNumber}
                </span>
              </header>

              {rightPageNotes.length > 0 ? (
                <div className="space-y-4">
                  {rightPageNotes.map((note, idx) =>
                    renderNoteItem(note, NOTES_PER_PAGE + idx),
                  )}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-14 text-center">
                  <p
                    style={{ fontFamily: 'var(--font-handwriting)' }}
                    className="text-[20px] text-[#8b8272]"
                  >
                    (Trang giấy trống sẵn sàng ghi tiếp...)
                  </p>
                  {!composerOpen && (
                    <button
                      type="button"
                      onClick={() => setComposerOpen(true)}
                      style={{ fontFamily: 'var(--font-handwriting)' }}
                      className="mt-3 rounded border border-dashed border-[#8f7e66] px-4 py-1.5 text-[19px] text-[#183054] transition-colors hover:bg-[#efe8d8]"
                    >
                      + Đặt bút viết thêm vào trang này
                    </button>
                  )}
                </div>
              )}
            </div>

            <footer className="mt-4 pt-2 text-right font-mono text-xs text-[#857d6e]">
              Trang {rightPageNumber} / {totalPages}
            </footer>
          </section>
        </div>

        {/* Bottom Page-Flip Controls */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#e3d5c0]">
          <button
            type="button"
            disabled={spreadIndex <= 0}
            onClick={() => setSpreadIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#614835] bg-[#36261a] px-3 py-1.5 font-medium text-[#f2e6d4] transition-colors hover:border-[#c9a36a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Lật trang trước
          </button>

          <span className="font-mono text-xs text-[#d6c2a3]">
            Trang {leftPageNumber}–{rightPageNumber} / {totalPages}
          </span>

          <button
            type="button"
            disabled={spreadIndex >= totalSpreads - 1}
            onClick={() =>
              setSpreadIndex((prev) => Math.min(totalSpreads - 1, prev + 1))
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-[#614835] bg-[#36261a] px-3 py-1.5 font-medium text-[#f2e6d4] transition-colors hover:border-[#c9a36a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Lật trang sau
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      {confirmingDiscard && (
        <ConfirmDialog
          title="Bỏ phần đang viết?"
          confirmLabel="Bỏ và đóng sổ"
          cancelLabel="Viết tiếp"
          onConfirm={onClose}
          onCancel={() => setConfirmingDiscard(false)}
        >
          <p>Ghi chú bạn đang viết chưa được lưu vào Sổ tay.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
