import ts from 'typescript';

/**
 * Strict Player Module Boundary Analyzer — Deny by Default (Task A6.1 R6).
 *
 * Architecture (PA3):
 * - Primary security boundary: Exact Player module allowlist (`PLAYER_ALLOWED_MODULES`)
 *   with deny-by-default semantics. Any module outside the allowlist (including all
 *   Owner/System/Admin modules AND any newly added unapproved module) is blocked
 *   immediately at the dependency edge.
 * - Uses TypeScript Compiler API (`ts.createSourceFile`) to inspect the relevant Vite 6
 *   dependency-loading surface:
 *   - Static ES imports (`import`, `import type`, named, namespace, default, side-effect)
 *   - Re-exports (`export ... from`, `export * from`, `export * as ns from`)
 *   - Dynamic `import('...')` (static resolved) and `import(expr)` (fail-closed)
 *   - TypeScript `import('...').Type` nodes (`ts.ImportTypeNode`) & `import = require(...)`
 *   - `import.meta.glob(...)` / `import.meta.globEager(...)` (eager/lazy rejected explicitly)
 *   - `new Worker(...)` & `new SharedWorker(...)` (static `new URL('...', import.meta.url)`
 *     checked against allowlist/Owner rules; non-static/unresolvable forms fail closed)
 *   - Standalone `new URL('...', import.meta.url)` asset/module URL references
 *   - `import.meta.hot.accept(...)`, `require(...)`, `importScripts(...)` (rejected explicitly)
 * - Zero manual JS alias/scope/closure/hoisting tracking.
 * - Defense-in-depth Provider Export Invariant (`FORBIDDEN_PROVIDER_EXPORT`).
 * - Fail-closed on unresolved/unsupported local specifiers.
 *
 * Note: Frontend static boundary guard only. Does NOT replace Phase B server-side
 */

export const PLAYER_ENTRY_POINTS: readonly string[] = ['src/main.tsx'];

export type EntryPointAudience = 'player' | 'owner';

export interface RegisteredModuleEntry {
  readonly modulePath: string;
  readonly audience: EntryPointAudience;
  readonly htmlDocuments: readonly string[];
}

export interface EntryPointRegistry {
  readonly htmlInputs: Readonly<Record<string, EntryPointAudience>>;
  readonly moduleEntries: Readonly<Record<string, RegisteredModuleEntry>>;
}

/**
 * Authoritative Build Entry-Point Registry (Task A6.1 R7).
 *
 * Current architecture:
 * - Single website & domain; Player application is the only implemented runtime.
 * - `index.html` -> `src/main.tsx` is the sole approved Player entry.
 * - No fake or premature Owner/Admin build entry is registered here.
 * - Future `/admin` routes inside React Router are routes, not Vite build entries;
 *   if a separate build entry is ever added, it MUST be explicitly registered and
 *   classified here with dedicated security review.
 */
export const AUTHORITATIVE_ENTRY_POINT_REGISTRY: EntryPointRegistry = {
  htmlInputs: {
    'index.html': 'player',
  },
  moduleEntries: {
    'src/main.tsx': {
      modulePath: 'src/main.tsx',
      audience: 'player',
      htmlDocuments: ['index.html'],
    },
  },
};

/**
 * Authoritative declared runtime dependencies from package.json `dependencies`.
 * Dev/test/build-only packages (`devDependencies`) and pnpm transitive packages
 * are intentionally excluded and rejected if imported by Player source modules.
 */
export const DEFAULT_DECLARED_RUNTIME_DEPENDENCIES: ReadonlySet<string> = new Set([
  'lucide-react',
  'react',
  'react-dom',
  'react-router-dom',
]);

export const DEFAULT_KNOWN_DEV_DEPENDENCIES: ReadonlySet<string> = new Set([
  '@tailwindcss/vite',
  '@types/react',
  '@types/react-dom',
  '@vitejs/plugin-react',
  'tailwindcss',
  'typescript',
  'vite',
  'vitest',
]);

/**
 * Authoritative exact allowlist of Player-safe modules.
 * Deny-by-default: any new file not explicitly reviewed and added here is blocked
 * from entering the Player dependency graph.
 */
export const PLAYER_ALLOWED_MODULES: ReadonlySet<string> = new Set([
  // Entry, routing & layout
  'src/main.tsx',
  'src/App.tsx',
  'src/routes/AppRouter.tsx',
  'src/layouts/SiteLayout.tsx',
  'src/components/RouteErrorBoundary.tsx',

  // Pages
  'src/pages/HomePage.tsx',
  'src/pages/CataloguePage.tsx',
  'src/pages/CaseDetailPage.tsx',
  'src/pages/RoomPreviewPage.tsx',
  'src/pages/RoomPreviewRedirect.tsx',
  'src/pages/NotFoundPage.tsx',

  // Shared UI & layout components
  'src/components/layout/Header.tsx',
  'src/components/layout/Footer.tsx',
  'src/components/brand/CipherLogo.tsx',
  'src/components/ui/AssetImage.tsx',
  'src/components/ui/Button.tsx',
  'src/components/ui/buttonClasses.ts',
  'src/components/ui/Card.tsx',
  'src/components/ui/Dialog.tsx',
  'src/components/ui/ConfirmDialog.tsx',
  'src/components/ui/CaseCover.tsx',
  'src/components/ui/SectionHeader.tsx',
  'src/components/ui/SidePanel.tsx',
  'src/components/ui/UndoToast.tsx',
  'src/components/ui/StatusBadge.tsx',

  // Player features (enumerated explicitly — never a broad directory wildcard)
  'src/features/home/HomeStage.tsx',
  'src/features/home/openings/opening.tsx',
  'src/features/home/openings/homeSound.ts',
  'src/features/home/openings/pond.ts',
  'src/features/home/openings/MayCuOpening.tsx',
  'src/features/home/openings/ConCuaMeOpening.tsx',
  'src/features/home/openings/DemMuaOpening.tsx',
  'src/features/home/openings/VangMotOpening.tsx',
  'src/features/home/openings/GioOpening.tsx',
  'src/features/home/openings/PlainOpening.tsx',
  'src/features/home/openings/PausedStamp.tsx',
  'src/features/home/HowToPlaySection.tsx',
  'src/features/catalogue/CaseCard.tsx',
  'src/features/catalogue/CaseFilterBar.tsx',
  'src/features/case-detail/CaseDetailHero.tsx',
  'src/features/case-detail/CaseBriefSection.tsx',
  'src/features/case-detail/InvestigationStartPanel.tsx',
  'src/features/room-preview/AnswerFeedbackStamp.tsx',
  'src/features/room-preview/AnswerPanel.tsx',
  'src/features/room-preview/EnvelopeUnsealModal.tsx',
  'src/features/room-preview/paperTear.ts',
  'src/features/room-preview/EvidenceSeal.tsx',
  'src/features/room-preview/NewFilesDialog.tsx',
  'src/features/room-preview/SealedEnvelopeDock.tsx',
  'src/features/room-preview/SuspectCardGrid.tsx',
  'src/features/room-preview/mission-views/ExcerptPinBoard.tsx',
  'src/features/room-preview/mission-views/LaptopAnswerSheet.tsx',
  'src/features/room-preview/mission-views/LaptopAnswerViews.tsx',
  'src/features/room-preview/mission-views/MissionReferenceDrawer.tsx',
  'src/features/room-preview/mission-views/TimelineSlotBoard.tsx',
  'src/features/room-preview/mission-views/VerdictStampSheet.tsx',
  'src/features/room-preview/mission-views/VerificationFormSheet.tsx',
  'src/features/room-preview/BasicOperationsPanel.tsx',
  'src/features/room-preview/BoardEvidenceCard.tsx',
  'src/features/room-preview/CommandBar.tsx',
  'src/features/room-preview/ConnectionEditorModal.tsx',
  'src/features/room-preview/DetectiveNotebookModal.tsx',
  'src/features/room-preview/DocumentViewerModal.tsx',
  'src/features/room-preview/EndingSequence.tsx',
  'src/features/room-preview/EpilogueReader.tsx',
  'src/features/room-preview/StageReview.tsx',
  'src/features/room-preview/DocumentPreview.tsx',
  'src/features/room-preview/EvidenceTemplateDocument.tsx',
  'src/features/room-preview/evidence-templates/DocTable.tsx',
  'src/features/room-preview/evidence-templates/FloorPlan.tsx',
  'src/features/room-preview/evidence-templates/HandwrittenNotes.tsx',
  'src/features/room-preview/evidence-templates/Media.tsx',
  'src/features/room-preview/evidence-templates/PhotoInspector.tsx',
  'src/features/room-preview/evidence-templates/Messages.tsx',
  'src/features/room-preview/evidence-templates/Newspaper.tsx',
  'src/features/room-preview/evidence-templates/PagedDocument.tsx',
  'src/features/room-preview/evidence-templates/Records.tsx',
  'src/features/room-preview/evidence-templates/Spreadsheet.tsx',
  'src/features/room-preview/evidence-templates/Testimony.tsx',
  'src/features/room-preview/evidence-templates/highlight.tsx',
  'src/features/room-preview/evidence-templates/paper.tsx',
  'src/features/room-preview/evidence-templates/phoneDates.ts',
  'src/features/room-preview/evidence-templates/planLabels.ts',
  'src/features/room-preview/EvidenceThumb.tsx',
  'src/features/room-preview/EvidenceBoard.tsx',
  'src/features/room-preview/EvidenceLibraryPanel.tsx',
  'src/features/room-preview/ExitSessionDialog.tsx',
  'src/features/room-preview/GameStartMenu.tsx',
  'src/features/room-preview/GuidedTour.tsx',
  'src/features/room-preview/ChestLock.tsx',
  'src/features/room-preview/LockedChestBoardCard.tsx',
  'src/features/room-preview/LockedPhoneDialog.tsx',
  'src/features/room-preview/LockedPasswordDialog.tsx',
  'src/features/room-preview/MissionPanel.tsx',
  'src/features/room-preview/NarrativeOverlay.tsx',
  'src/features/room-preview/PasswordDigitRoller.tsx',
  'src/features/room-preview/PhonePasscodeInput.tsx',
  'src/features/room-preview/RoomMobileNav.tsx',
  'src/features/room-preview/SettingsPopover.tsx',
  'src/features/room-preview/StoryFrame.tsx',
  'src/features/room-preview/TaskHintSection.tsx',
  'src/features/room-preview/detectiveWorkspaceUtils.ts',
  'src/features/room-preview/devices/BankApp.tsx',
  'src/features/room-preview/devices/BankStatement.tsx',
  'src/features/room-preview/devices/LaptopIntro.tsx',
  'src/features/room-preview/devices/LeaveFilm.tsx',
  'src/features/room-preview/devices/NightMap.tsx',
  'src/features/room-preview/devices/nightMapPath.ts',
  'src/features/room-preview/devices/NightTimes.tsx',
  'src/features/room-preview/StoryShots.tsx',
  'src/features/room-preview/devices/RoomCamera.tsx',
  'src/features/room-preview/devices/roomPath.ts',
  'src/features/room-preview/devices/useFrames.ts',
  'src/features/room-preview/devices/ChapterFilm.tsx',
  'src/features/room-preview/devices/FilmDesktop.tsx',
  'src/features/room-preview/devices/FilmExtras.tsx',
  'src/features/room-preview/devices/passwordMail.ts',
  'src/features/room-preview/devices/FilmReview.tsx',
  'src/features/room-preview/devices/FilmScene.tsx',
  'src/features/room-preview/devices/FlipClock.tsx',
  'src/features/room-preview/devices/NewsPage.tsx',
  'src/features/room-preview/devices/filmTimeline.ts',
  'src/features/room-preview/devices/portraits.ts',
  'src/features/room-preview/devices/BrowserStart.tsx',
  'src/features/room-preview/devices/browserTabs.ts',
  'src/features/room-preview/devices/ContactsApp.tsx',
  'src/features/room-preview/devices/HandPaper.tsx',
  'src/features/room-preview/devices/TypedLine.tsx',
  'src/features/room-preview/devices/TalkBox.tsx',
  'src/features/room-preview/devices/MissingPersonPage.tsx',
  'src/features/room-preview/devices/WindowsApps.tsx',
  'src/features/room-preview/devices/WindowsNotes.tsx',
  'src/features/room-preview/devices/WindowsFiles.tsx',
  'src/features/room-preview/devices/laptopFiles.ts',
  'src/features/room-preview/devices/WindowsDesktop.tsx',
  'src/features/room-preview/devices/BrowserApp.tsx',
  'src/features/room-preview/devices/ChatWindow.tsx',
  'src/features/room-preview/devices/DesktopMenu.tsx',
  'src/features/room-preview/devices/DesktopNotices.tsx',
  'src/features/room-preview/devices/FileExplorer.tsx',
  'src/features/room-preview/devices/LaptopWindow.tsx',
  'src/features/room-preview/devices/MediaPlayer.tsx',
  'src/features/room-preview/devices/ResumeLock.tsx',
  'src/features/room-preview/devices/StartMenu.tsx',
  'src/features/room-preview/devices/Taskbar.tsx',
  'src/features/room-preview/devices/WindowsLock.tsx',
  'src/features/room-preview/devices/WindowsPhotos.tsx',
  'src/features/room-preview/devices/WindowsSettings.tsx',
  'src/features/room-preview/devices/conversations.ts',
  'src/features/room-preview/devices/fileSize.ts',
  'src/features/room-preview/devices/laptopClock.ts',
  'src/features/room-preview/devices/laptopSearch.ts',
  'src/features/room-preview/devices/windowManager.ts',
  'src/features/room-preview/devices/windowsRegistry.ts',
  'src/features/room-preview/devices/windowsIcons.tsx',
  'src/features/room-preview/devices/CameraArchive.tsx',
  'src/features/room-preview/devices/LaptopCamera.tsx',
  'src/features/room-preview/devices/ChatDesktopApp.tsx',
  'src/features/room-preview/devices/ComputerScreen.tsx',
  'src/features/room-preview/devices/DeviceDock.tsx',
  'src/features/room-preview/devices/DeviceModal.tsx',
  'src/features/room-preview/devices/KeyboardApp.tsx',
  'src/features/room-preview/devices/MailApp.tsx',
  'src/features/room-preview/devices/PhoneBody.tsx',
  'src/features/room-preview/devices/PhoneLockScreen.tsx',
  'src/features/room-preview/devices/PhotosApp.tsx',
  'src/features/room-preview/devices/SettingsApp.tsx',
  'src/features/room-preview/devices/SocialApp.tsx',
  'src/features/room-preview/devices/deviceData.ts',
  'src/features/room-preview/devices/deviceIcons.ts',

  // Hooks, constants & public preview data
  'src/hooks/useAsyncQuery.ts',
  'src/hooks/useDialogFocus.ts',
  'src/constants/caseEntry.ts',
  'src/constants/evidenceCategories.ts',
  'src/data/howToPlay.ts',
  'src/data/mockCases.ts',
  'src/data/roomPreviewMock.ts',

  // Player services & async boundary
  'src/services/asyncTypes.ts',
  'src/services/caseRepository.ts',
  'src/services/gameApi.ts',
  'src/services/lastPlayedCase.ts',
  'src/services/playerSessionRepository.ts',
  'src/services/roomAudio.ts',

  // Player-safe domain & UI types (zero Owner-only symbols)
  'src/types/case.ts',
  'src/types/roomPreview.ts',
  'src/types/domain/index.ts',
  'src/types/domain/asset.ts',
  'src/types/domain/case.ts',
  'src/types/domain/character.ts',
  'src/types/domain/classification.ts',
  'src/types/domain/evidence.ts',
  'src/types/domain/mission.ts',
  'src/types/domain/session.ts',

  // Player-safe runtime validation
  'src/validation/primitives.ts',
  'src/validation/validationTypes.ts',
  'src/validation/playerAssetValidator.ts',
  'src/validation/playerDtoValidator.ts',
]);

/**
 * Explicitly classified Owner/System-only modules (used for clearer diagnostics;
 * note that ALL modules outside PLAYER_ALLOWED_MODULES are denied by default).
 */
export const OWNER_ONLY_MODULES: readonly string[] = [
  'src/types/domain/owner.ts',
  'src/types/domain/ownerContracts.ts',
  'src/types/domain/ownerScript.ts',
  'src/types/domain/unlockRule.ts',
  'src/types/domain/versioning.ts',
  'src/types/domain/snapshot.ts',
  'src/types/domain/publicationValidation.ts',
  'src/validation/owner.ts',
  'src/validation/assetValidator.ts',
  'src/validation/ownerDtoProjection.ts',
  'src/validation/publicationValidator.ts',
  'src/validation/unlockRuleValidator.ts',
];

export const OWNER_ONLY_PREFIXES: readonly string[] = [
  'src/features/admin/',
  'src/services/admin/',
  'src/security/',
];

/**
 * Supplemental Provider Export Invariant symbol list.
 * Not the primary security boundary (exact module allowlist + deny-by-default is);
 * catches accidental re-introduction of known Owner-only symbols into Player modules.
 */
export const FORBIDDEN_OWNER_SYMBOLS: ReadonlySet<string> = new Set([
  'OwnerCharacterProfile',
  'CharacterAuthoringRecord',
  'OwnerMissionAnswerKey',
  'MissionDefinition',
  'EvidenceDefinition',
  'AssetRecord',
  'CaseRecord',
  'CaseVersionSummary',
  'OwnerMasterScript',
  'UnlockRuleDefinition',
  'UnlockCondition',
  'PublishedServerRuntimeSnapshot',
  'PublishedSnapshotEnvelope',
  'DATA_CLASSIFICATION_MATRIX',
  'OWNER_FORBIDDEN_FIELDS',
  'projectPublishedCaseDetail',
  'projectPublishedCharacterProfile',
  'projectPublishedPublicSnapshot',
  'validatePublishedPublicSnapshot',
  'validateAssetRecord',
  'isAssetApproved',
  'isAssetReady',
  'validateVisibilityStorageCompatibility',
  'validateUnlockCondition',
  'validateUnlockRulesForCaseVersion',
  'validateCaseVersionForPublish',
  'validateVersionTransition',
  'validateCloneToDraftInvariants',
]);

export type ImportEdgeKind =
  | 'static_import'
  | 'side_effect_import'
  | 'export_from'
  | 'dynamic_import'
  | 'import_type_node'
  | 'worker_import'
  | 'shared_worker_import'
  | 'url_asset_import';

export interface ImportedSymbolBinding {
  readonly exportedName: string;
  readonly localName: string;
  readonly isTypeOnly: boolean;
}

export interface ParsedImportEdge {
  readonly kind: ImportEdgeKind;
  readonly specifier: string;
  readonly isTypeOnly: boolean;
  readonly importedSymbols: readonly ImportedSymbolBinding[];
  readonly namespaceBinding: string | null;
  readonly isStarReexport: boolean;
}

export interface ComputedDynamicImport {
  readonly expressionText: string;
  readonly line: number;
}

export interface UnsupportedViteConstruct {
  readonly constructKind:
    | 'import_meta_glob'
    | 'worker_construction'
    | 'shared_worker_construction'
    | 'url_import_meta_url'
    | 'import_meta_hot'
    | 'commonjs_require'
    | 'import_equals'
    | 'import_scripts';
  readonly expressionText: string;
  readonly line: number;
  readonly reason: string;
}

export interface ParsedModuleImports {
  readonly edges: readonly ParsedImportEdge[];
  readonly computedDynamicImports: readonly ComputedDynamicImport[];
  readonly unsupportedConstructs: readonly UnsupportedViteConstruct[];
  readonly exportedSymbols: readonly string[];
}

export type ImportBoundaryViolationType =
  | 'FORBIDDEN_MODULE_IMPORT'
  | 'UNAPPROVED_MODULE_IMPORT'
  | 'FORBIDDEN_PROVIDER_EXPORT'
  | 'UNRESOLVED_MODULE_SPECIFIER'
  | 'UNSUPPORTED_MODULE_SPECIFIER'
  | 'COMPUTED_DYNAMIC_IMPORT'
  | 'FORBIDDEN_VITE_GLOB_IMPORT'
  | 'UNSUPPORTED_VITE_DEPENDENCY_LOAD'
  | 'UNDECLARED_EXTERNAL_PACKAGE'
  | 'UNREGISTERED_HTML_INPUT'
  | 'UNREGISTERED_MODULE_ENTRY'
  | 'MISSING_REGISTERED_ENTRY'
  | 'MISSING_HTML_MODULE_ENTRY'
  | 'UNSUPPORTED_HTML_ENTRY'
  | 'UNSUPPORTED_VITE_BUILD_INPUT'
  | 'ENTRY_AUDIENCE_MISMATCH';

export type ImportSpecifierKind =
  | 'alias'
  | 'relative'
  | 'root_relative'
  | 'base_url_local'
  | 'external_package'
  | 'static_asset'
  | 'unsupported';

export interface ClassifiedSpecifier {
  readonly kind: ImportSpecifierKind;
  readonly rawSpecifier: string;
  readonly normalizedPath: string | null;
  readonly reason?: string;
}

export interface ImportBoundaryViolation {
  readonly violationType: ImportBoundaryViolationType;
  readonly sourceFile: string;
  readonly importedModule: string;
  readonly symbol: string | null;
  readonly chain: readonly string[];
  readonly message: string;
}

export interface EntryImportBoundaryReport {
  readonly entryPoint: string;
  readonly passed: boolean;
  readonly scannedFileCount: number;
  readonly violations: readonly ImportBoundaryViolation[];
}

export interface ImportBoundaryReport {
  readonly passed: boolean;
  readonly scannedFileCount: number;
  readonly entryPoints: readonly string[];
  readonly violations: readonly ImportBoundaryViolation[];
  readonly entryReports?: readonly EntryImportBoundaryReport[];
}

export interface AnalyzeImportBoundaryOptions {
  readonly allowedModules?: ReadonlySet<string> | readonly string[];
  readonly extraForbiddenModules?: readonly string[];
  readonly extraForbiddenSymbols?: readonly string[];
  readonly declaredRuntimeDependencies?: ReadonlySet<string> | readonly string[];
  readonly knownDevDependencies?: ReadonlySet<string> | readonly string[];
}

const STATIC_ASSET_EXTENSION_PATTERN =
  /\.(css|scss|sass|less|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|eot|mp3|wav|ogg)$/i;

const SUPPORTED_SCRIPT_EXTENSION_PATTERN = /\.(ts|tsx|mts|js|jsx)$/i;

const URL_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const WINDOWS_DRIVE_PATTERN = /^[a-zA-Z]:/;
const VALID_NPM_PACKAGE_PATTERN =
  /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*(?:\/[A-Za-z0-9._-]+)*$/;

const NON_PACKAGE_REPO_ROOT_PREFIXES: readonly string[] = [
  'private/',
  'scripts/',
  'public/',
  'docs/',
  'assets/',
  'content/',
];

export function isOwnerOnlyModule(
  normalizedPath: string,
  extraForbiddenModules: readonly string[] = [],
): boolean {
  if (OWNER_ONLY_MODULES.includes(normalizedPath)) {
    return true;
  }
  if (extraForbiddenModules.includes(normalizedPath)) {
    return true;
  }
  return OWNER_ONLY_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix));
}

const VITE_WORKER_QUERY_PATTERN = /(?:^|[?&])(?:worker|sharedworker)(?:[=&]|$)/i;

function hasViteWorkerQuery(specifier: string, barePathLength: number): boolean {
  if (barePathLength >= specifier.length) return false;
  return VITE_WORKER_QUERY_PATTERN.test(specifier.slice(barePathLength));
}

/**
 * Normalizes POSIX path segments relative to baseParts.
 * Returns null if `..` traversal escapes above repository root.
 */
function normalizePosixSegments(
  baseParts: readonly string[],
  rawPath: string,
): string | null {
  const stack = [...baseParts];
  const segments = rawPath.split('/');
  for (const seg of segments) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (stack.length === 0) {
        return null; // escaped repository root
      }
      stack.pop();
    } else {
      stack.push(seg);
    }
  }
  return stack.join('/');
}

function isInsideSrcRoot(normalizedPath: string): boolean {
  return normalizedPath.startsWith('src/') && normalizedPath.length > 4;
}

/**
 * Classifies and normalizes an import specifier according to Cipher's actual
 * Vite (`alias: { '@': '/src' }`, root-relative `/src/...`) and TypeScript
 * (`baseUrl: "."`, `paths: { "@/*": ["./src/*"] }`) resolver configuration.
 *
 * Never defaults unrecognized/malformed/out-of-src specifiers to external packages:
 * anything ambiguous or unsupported returns `kind: 'unsupported'` (fail closed).
 */
export function classifyImportSpecifier(
  fromFile: string,
  specifier: string,
): ClassifiedSpecifier {
  if (specifier.length === 0 || specifier.trim() !== specifier) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Empty or whitespace-padded module specifier.',
    };
  }

  if (specifier.includes('\\')) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Backslashes are forbidden in module specifiers.',
    };
  }

  if (/[\x00-\x1f]/.test(specifier)) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Control characters are forbidden in module specifiers.',
    };
  }

  if (WINDOWS_DRIVE_PATTERN.test(specifier) || URL_SCHEME_PATTERN.test(specifier)) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'URL schemes and filesystem drive paths are forbidden in Player imports.',
    };
  }

  if (
    specifier.startsWith('/@fs/') ||
    specifier.startsWith('/@id/') ||
    specifier.startsWith('/@vite/')
  ) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Vite internal /@fs, /@id, or /@vite specifiers are forbidden.',
    };
  }

  const qIdx = specifier.indexOf('?');
  const hIdx = specifier.indexOf('#');
  let cut = specifier.length;
  if (qIdx !== -1 && qIdx < cut) cut = qIdx;
  if (hIdx !== -1 && hIdx < cut) cut = hIdx;
  const barePath = specifier.slice(0, cut);
  const isWorkerQuery = hasViteWorkerQuery(specifier, barePath.length);
  if (barePath.length === 0) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Specifier contains no module path before query/hash.',
    };
  }

  // 1. Project alias: @/...
  if (barePath.startsWith('@/')) {
    const normalized = normalizePosixSegments(['src'], barePath.slice(2));
    if (!normalized || !isInsideSrcRoot(normalized)) {
      return {
        kind: 'unsupported',
        rawSpecifier: specifier,
        normalizedPath: normalized,
        reason: 'Alias specifier escapes src/ root.',
      };
    }
    if (!isWorkerQuery && STATIC_ASSET_EXTENSION_PATTERN.test(normalized)) {
      return { kind: 'static_asset', rawSpecifier: specifier, normalizedPath: normalized };
    }
    return { kind: 'alias', rawSpecifier: specifier, normalizedPath: normalized };
  }

  // 2. Relative: ./... or ../...
  if (barePath.startsWith('./') || barePath.startsWith('../') || barePath === '.' || barePath === '..') {
    const fromParts = fromFile.split('/');
    fromParts.pop();
    const normalized = normalizePosixSegments(fromParts, barePath);
    if (!normalized || !isInsideSrcRoot(normalized)) {
      return {
        kind: 'unsupported',
        rawSpecifier: specifier,
        normalizedPath: normalized,
        reason: 'Relative specifier escapes src/ root.',
      };
    }
    if (!isWorkerQuery && STATIC_ASSET_EXTENSION_PATTERN.test(normalized)) {
      return { kind: 'static_asset', rawSpecifier: specifier, normalizedPath: normalized };
    }
    return { kind: 'relative', rawSpecifier: specifier, normalizedPath: normalized };
  }

  // 3. Root-relative: /... (Vite resolves /src/... from project root)
  if (barePath.startsWith('/')) {
    const normalized = normalizePosixSegments([], barePath.slice(1));
    if (!normalized || !isInsideSrcRoot(normalized)) {
      return {
        kind: 'unsupported',
        rawSpecifier: specifier,
        normalizedPath: normalized,
        reason: 'Root-relative specifier targets a path outside src/.',
      };
    }
    if (!isWorkerQuery && STATIC_ASSET_EXTENSION_PATTERN.test(normalized)) {
      return { kind: 'static_asset', rawSpecifier: specifier, normalizedPath: normalized };
    }
    return { kind: 'root_relative', rawSpecifier: specifier, normalizedPath: normalized };
  }

  // 4. TypeScript baseUrl "." local path: src/...
  if (barePath === 'src' || barePath.startsWith('src/')) {
    const normalized = normalizePosixSegments([], barePath);
    if (!normalized || !isInsideSrcRoot(normalized)) {
      return {
        kind: 'unsupported',
        rawSpecifier: specifier,
        normalizedPath: normalized,
        reason: 'baseUrl src/ specifier escapes src/ root.',
      };
    }
    if (!isWorkerQuery && STATIC_ASSET_EXTENSION_PATTERN.test(normalized)) {
      return { kind: 'static_asset', rawSpecifier: specifier, normalizedPath: normalized };
    }
    return { kind: 'base_url_local', rawSpecifier: specifier, normalizedPath: normalized };
  }

  // 5. Reject known non-package repo-root prefixes before npm package check
  if (NON_PACKAGE_REPO_ROOT_PREFIXES.some((prefix) => barePath.startsWith(prefix))) {
    return {
      kind: 'unsupported',
      rawSpecifier: specifier,
      normalizedPath: null,
      reason: 'Repository-root path outside src/ is forbidden in Player imports.',
    };
  }

  // 6. Strict external npm package specifier (no query/hash, no traversal segments)
  if (
    barePath === specifier &&
    !barePath.split('/').some((seg) => seg === '.' || seg === '..') &&
    VALID_NPM_PACKAGE_PATTERN.test(barePath)
  ) {
    return {
      kind: 'external_package',
      rawSpecifier: specifier,
      normalizedPath: null,
    };
  }

  return {
    kind: 'unsupported',
    rawSpecifier: specifier,
    normalizedPath: null,
    reason: `Unrecognized or unsupported module specifier "${specifier}".`,
  };
}

export function isLocalModuleSpecifier(specifier: string, fromFile = 'src/main.tsx'): boolean {
  const { kind } = classifyImportSpecifier(fromFile, specifier);
  return (
    kind === 'alias' ||
    kind === 'relative' ||
    kind === 'root_relative' ||
    kind === 'base_url_local'
  );
}

export function isStaticAssetSpecifier(specifier: string, fromFile = 'src/main.tsx'): boolean {
  return classifyImportSpecifier(fromFile, specifier).kind === 'static_asset';
}

function getScriptKind(filePath: string): ts.ScriptKind {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.tsx')) return ts.ScriptKind.TSX;
  if (lower.endsWith('.jsx')) return ts.ScriptKind.JSX;
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.cjs')) {
    return ts.ScriptKind.JS;
  }
  return ts.ScriptKind.TS;
}

function getStaticStringLiteralText(node: ts.Expression): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return null;
}

function unwrapParens(node: ts.Expression): ts.Expression {
  let current = node;
  while (ts.isParenthesizedExpression(current)) {
    current = current.expression;
  }
  return current;
}

function isImportMetaExpression(node: ts.Expression): boolean {
  const expr = unwrapParens(node);
  return (
    ts.isMetaProperty(expr) &&
    expr.keywordToken === ts.SyntaxKind.ImportKeyword &&
    expr.name.text === 'meta'
  );
}

function getImportMetaMemberName(node: ts.Expression): string | null {
  const expr = unwrapParens(node);
  if (ts.isPropertyAccessExpression(expr) && isImportMetaExpression(expr.expression)) {
    return expr.name.text;
  }
  if (ts.isElementAccessExpression(expr) && isImportMetaExpression(expr.expression)) {
    return getStaticStringLiteralText(expr.argumentExpression);
  }
  return null;
}

function isImportMetaUrl(node: ts.Expression): boolean {
  return getImportMetaMemberName(node) === 'url';
}

function getGlobalConstructName(
  node: ts.Expression,
  allowedNames: readonly string[],
): string | null {
  const expr = unwrapParens(node);
  if (ts.isIdentifier(expr) && allowedNames.includes(expr.text)) {
    return expr.text;
  }
  if (
    ts.isPropertyAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    (expr.expression.text === 'window' ||
      expr.expression.text === 'globalThis' ||
      expr.expression.text === 'self') &&
    allowedNames.includes(expr.name.text)
  ) {
    return expr.name.text;
  }
  return null;
}

function hasExportModifier(node: ts.Node): boolean {
  if (!ts.canHaveModifiers(node)) return false;
  const modifiers = ts.getModifiers(node);
  return modifiers ? modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) : false;
}

/**
 * Parses a TypeScript/JavaScript source file using the TypeScript Compiler API.
 * Extracts dependency edges (static imports, import type, side-effect imports,
 * re-exports, static dynamic imports, inline import() type nodes, static Worker/
 * SharedWorker entries, static new URL(..., import.meta.url)), computed dynamic imports,
 * unsupported Vite constructs (import.meta.glob, dynamic Worker, require, etc.),
 * and exported symbols.
 */
export function parseModuleImports(
  sourceCode: string,
  filePath = 'virtual.ts',
): ParsedModuleImports {
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
    getScriptKind(filePath),
  );

  const edges: ParsedImportEdge[] = [];
  const computedDynamicImports: ComputedDynamicImport[] = [];
  const unsupportedConstructs: UnsupportedViteConstruct[] = [];
  const exportedSymbols = new Set<string>();
  const handledUrlNodes = new Set<ts.Node>();
  const handledMetaMemberNodes = new Set<ts.Node>();

  const lineOf = (node: ts.Node): number =>
    sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;

  function visit(node: ts.Node): void {
    // 1. import declarations
    if (ts.isImportDeclaration(node)) {
      const specifier = getStaticStringLiteralText(node.moduleSpecifier);
      if (specifier !== null) {
        const clause = node.importClause;
        if (!clause) {
          edges.push({
            kind: 'side_effect_import',
            specifier,
            isTypeOnly: false,
            importedSymbols: [],
            namespaceBinding: null,
            isStarReexport: false,
          });
        } else {
          const importedSymbols: ImportedSymbolBinding[] = [];
          let namespaceBinding: string | null = null;
          const clauseTypeOnly = clause.isTypeOnly;

          if (clause.name) {
            importedSymbols.push({
              exportedName: 'default',
              localName: clause.name.text,
              isTypeOnly: clauseTypeOnly,
            });
          }

          if (clause.namedBindings) {
            if (ts.isNamespaceImport(clause.namedBindings)) {
              namespaceBinding = clause.namedBindings.name.text;
            } else if (ts.isNamedImports(clause.namedBindings)) {
              for (const elem of clause.namedBindings.elements) {
                const exportedName = elem.propertyName
                  ? elem.propertyName.text
                  : elem.name.text;
                importedSymbols.push({
                  exportedName,
                  localName: elem.name.text,
                  isTypeOnly: clauseTypeOnly || elem.isTypeOnly,
                });
              }
            }
          }

          edges.push({
            kind: 'static_import',
            specifier,
            isTypeOnly: clauseTypeOnly,
            importedSymbols,
            namespaceBinding,
            isStarReexport: false,
          });
        }
      }
    }

    // 1b. TypeScript `import x = require('...')`
    if (ts.isImportEqualsDeclaration(node)) {
      if (ts.isExternalModuleReference(node.moduleReference)) {
        const staticSpec = getStaticStringLiteralText(node.moduleReference.expression);
        if (staticSpec !== null) {
          edges.push({
            kind: 'static_import',
            specifier: staticSpec,
            isTypeOnly: node.isTypeOnly,
            importedSymbols: [],
            namespaceBinding: null,
            isStarReexport: false,
          });
        }
        unsupportedConstructs.push({
          constructKind: 'import_equals',
          expressionText: node.getText(sourceFile),
          line: lineOf(node),
          reason: `CommonJS import-equals syntax "${node.getText(sourceFile)}" is forbidden in Player ESM runtime.`,
        });
      }
    }

    // 1c. Inline TypeScript `import('...').Type`
    if (ts.isImportTypeNode(node)) {
      if (
        ts.isLiteralTypeNode(node.argument) &&
        ts.isStringLiteral(node.argument.literal)
      ) {
        edges.push({
          kind: 'import_type_node',
          specifier: node.argument.literal.text,
          isTypeOnly: true,
          importedSymbols: [],
          namespaceBinding: null,
          isStarReexport: false,
        });
      } else {
        computedDynamicImports.push({
          expressionText: node.argument.getText(sourceFile),
          line: lineOf(node),
        });
      }
    }

    // 2. export ... from '...' and local export { ... }
    if (ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier
        ? getStaticStringLiteralText(node.moduleSpecifier)
        : null;

      if (specifier !== null) {
        const importedSymbols: ImportedSymbolBinding[] = [];
        let namespaceBinding: string | null = null;
        let isStarReexport = false;

        if (!node.exportClause) {
          isStarReexport = true;
        } else if (ts.isNamespaceExport(node.exportClause)) {
          namespaceBinding = node.exportClause.name.text;
          exportedSymbols.add(node.exportClause.name.text);
        } else if (ts.isNamedExports(node.exportClause)) {
          for (const elem of node.exportClause.elements) {
            const exportedName = elem.propertyName
              ? elem.propertyName.text
              : elem.name.text;
            const localName = elem.name.text;
            importedSymbols.push({
              exportedName,
              localName,
              isTypeOnly: node.isTypeOnly || elem.isTypeOnly,
            });
            exportedSymbols.add(exportedName);
            exportedSymbols.add(localName);
          }
        }

        edges.push({
          kind: 'export_from',
          specifier,
          isTypeOnly: node.isTypeOnly,
          importedSymbols,
          namespaceBinding,
          isStarReexport,
        });
      } else if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const elem of node.exportClause.elements) {
          if (elem.propertyName) {
            exportedSymbols.add(elem.propertyName.text);
          }
          exportedSymbols.add(elem.name.text);
        }
      }
    }

    // 3. Call expressions: dynamic import(...), import.meta.glob(...), require(...), importScripts(...)
    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const arg = node.arguments[0];
        if (arg) {
          const staticSpec = getStaticStringLiteralText(arg);
          if (staticSpec !== null) {
            edges.push({
              kind: 'dynamic_import',
              specifier: staticSpec,
              isTypeOnly: false,
              importedSymbols: [],
              namespaceBinding: null,
              isStarReexport: false,
            });
          } else {
            computedDynamicImports.push({
              expressionText: arg.getText(sourceFile),
              line: lineOf(node),
            });
          }
        } else {
          computedDynamicImports.push({
            expressionText: '<empty>',
            line: lineOf(node),
          });
        }
      } else {
        const callee = unwrapParens(node.expression);
        const metaMember = getImportMetaMemberName(callee);
        if (metaMember === 'glob' || metaMember === 'globEager') {
          handledMetaMemberNodes.add(callee);
          unsupportedConstructs.push({
            constructKind: 'import_meta_glob',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `Vite import.meta.${metaMember}(...) is forbidden in Player runtime code (deny-by-default blocks bulk/wildcard bundling).`,
          });
        } else if (metaMember === 'hot') {
          handledMetaMemberNodes.add(callee);
          unsupportedConstructs.push({
            constructKind: 'import_meta_hot',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `Vite import.meta.hot dependency API is forbidden in Player runtime code.`,
          });
        } else if (
          ts.isIdentifier(callee) &&
          callee.text === 'require'
        ) {
          unsupportedConstructs.push({
            constructKind: 'commonjs_require',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `CommonJS require(...) is forbidden in Player runtime code.`,
          });
        } else if (
          ts.isPropertyAccessExpression(callee) &&
          ts.isIdentifier(callee.expression) &&
          callee.expression.text === 'require' &&
          callee.name.text === 'resolve'
        ) {
          unsupportedConstructs.push({
            constructKind: 'commonjs_require',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `CommonJS require.resolve(...) is forbidden in Player runtime code.`,
          });
        } else if (
          ts.isIdentifier(callee) &&
          callee.text === 'importScripts'
        ) {
          unsupportedConstructs.push({
            constructKind: 'import_scripts',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `Worker importScripts(...) is forbidden in Player runtime code.`,
          });
        }
      }
    }

    // 4. Non-call property/element accesses on import.meta.glob / import.meta.globEager / import.meta.hot / computed import.meta[expr]
    if (
      (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) &&
      !handledMetaMemberNodes.has(node)
    ) {
      const metaMember = getImportMetaMemberName(node);
      if (metaMember === 'glob' || metaMember === 'globEager') {
        unsupportedConstructs.push({
          constructKind: 'import_meta_glob',
          expressionText: node.getText(sourceFile),
          line: lineOf(node),
          reason: `Vite import.meta.${metaMember} reference is forbidden in Player runtime code (deny-by-default blocks bulk/wildcard bundling).`,
        });
      } else if (metaMember === 'hot') {
        unsupportedConstructs.push({
          constructKind: 'import_meta_hot',
          expressionText: node.getText(sourceFile),
          line: lineOf(node),
          reason: `Vite import.meta.hot API is forbidden in Player runtime code.`,
        });
      } else if (
        ts.isElementAccessExpression(node) &&
        isImportMetaExpression(node.expression) &&
        getStaticStringLiteralText(node.argumentExpression) === null
      ) {
        unsupportedConstructs.push({
          constructKind: 'import_meta_glob',
          expressionText: node.getText(sourceFile),
          line: lineOf(node),
          reason: `Computed access on import.meta (${node.getText(sourceFile)}) cannot be statically verified (fail closed).`,
        });
      }
    }

    // 5. Vite Worker / SharedWorker / new URL(..., import.meta.url) dependency loading
    if (ts.isNewExpression(node)) {
      const workerCtor = getGlobalConstructName(node.expression, ['Worker', 'SharedWorker']);
      if (workerCtor) {
        const constructKind =
          workerCtor === 'Worker' ? 'worker_construction' : 'shared_worker_construction';
        const edgeKind: ImportEdgeKind =
          workerCtor === 'Worker' ? 'worker_import' : 'shared_worker_import';
        const arg0 = node.arguments?.[0] ? unwrapParens(node.arguments[0]) : undefined;

        if (
          arg0 &&
          ts.isNewExpression(arg0) &&
          getGlobalConstructName(arg0.expression, ['URL']) === 'URL' &&
          arg0.arguments &&
          arg0.arguments.length >= 2 &&
          isImportMetaUrl(arg0.arguments[1]!)
        ) {
          handledUrlNodes.add(arg0);
          const staticUrlSpec = getStaticStringLiteralText(unwrapParens(arg0.arguments[0]!));
          if (staticUrlSpec !== null) {
            edges.push({
              kind: edgeKind,
              specifier: staticUrlSpec,
              isTypeOnly: false,
              importedSymbols: [],
              namespaceBinding: null,
              isStarReexport: false,
            });
          } else {
            unsupportedConstructs.push({
              constructKind,
              expressionText: node.getText(sourceFile),
              line: lineOf(node),
              reason: `Dynamic URL inside new ${workerCtor}(new URL(...), ...) cannot be statically verified (fail closed).`,
            });
          }
        } else {
          unsupportedConstructs.push({
            constructKind,
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `new ${workerCtor}(...) without static new URL('<specifier>', import.meta.url) cannot be statically verified (fail closed).`,
          });
        }
      } else if (
        getGlobalConstructName(node.expression, ['URL']) === 'URL' &&
        !handledUrlNodes.has(node) &&
        node.arguments &&
        node.arguments.length >= 2 &&
        isImportMetaUrl(node.arguments[1]!)
      ) {
        const staticSpec = getStaticStringLiteralText(unwrapParens(node.arguments[0]!));
        if (staticSpec !== null) {
          edges.push({
            kind: 'url_asset_import',
            specifier: staticSpec,
            isTypeOnly: false,
            importedSymbols: [],
            namespaceBinding: null,
            isStarReexport: false,
          });
        } else {
          unsupportedConstructs.push({
            constructKind: 'url_import_meta_url',
            expressionText: node.getText(sourceFile),
            line: lineOf(node),
            reason: `Dynamic new URL(expr, import.meta.url) cannot be statically verified (fail closed).`,
          });
        }
      }
    }

    // 6. Collect locally declared exported symbols (for Provider Export Invariant)
    if (hasExportModifier(node)) {
      if (
        (ts.isInterfaceDeclaration(node) ||
          ts.isTypeAliasDeclaration(node) ||
          ts.isFunctionDeclaration(node) ||
          ts.isClassDeclaration(node) ||
          ts.isEnumDeclaration(node)) &&
        node.name
      ) {
        exportedSymbols.add(node.name.text);
      } else if (ts.isVariableStatement(node)) {
        for (const decl of node.declarationList.declarations) {
          if (ts.isIdentifier(decl.name)) {
            exportedSymbols.add(decl.name.text);
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  return {
    edges,
    computedDynamicImports,
    unsupportedConstructs,
    exportedSymbols: [...exportedSymbols],
  };
}

/**
 * Convenience helper returning deduplicated module specifiers extracted via TypeScript AST.
 */
export function extractImportSpecifiers(
  sourceCode: string,
  filePath = 'virtual.ts',
): string[] {
  const parsed = parseModuleImports(sourceCode, filePath);
  return [...new Set(parsed.edges.map((e) => e.specifier))];
}

/**
 * Resolves a project-local specifier (@/..., ./..., ../..., /src/..., src/...)
 * against a known set of POSIX file paths.
 * External package specifiers (e.g., 'react', 'lucide-react') return null.
 */
export function resolveModuleSpecifier(
  fromFile: string,
  specifier: string,
  knownFiles: ReadonlySet<string>,
): string | null {
  const classified = classifyImportSpecifier(fromFile, specifier);
  if (
    classified.kind !== 'alias' &&
    classified.kind !== 'relative' &&
    classified.kind !== 'root_relative' &&
    classified.kind !== 'base_url_local'
  ) {
    return null;
  }

  const candidateBase = classified.normalizedPath;
  if (!candidateBase) return null;

  // If specifier explicitly includes a supported script extension, match exact file only
  if (SUPPORTED_SCRIPT_EXTENSION_PATTERN.test(candidateBase)) {
    return knownFiles.has(candidateBase) ? candidateBase : null;
  }

  const candidates = [
    candidateBase,
    `${candidateBase}.ts`,
    `${candidateBase}.tsx`,
    `${candidateBase}.mts`,
    `${candidateBase}.js`,
    `${candidateBase}.jsx`,
    `${candidateBase}/index.ts`,
    `${candidateBase}/index.tsx`,
  ];

  for (const candidate of candidates) {
    if (knownFiles.has(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Extracts the canonical npm package name from a validated bare package specifier:
 * - `'react'` -> `'react'`
 * - `'react-dom/client'` -> `'react-dom'`
 * - `'@vitejs/plugin-react'` -> `'@vitejs/plugin-react'`
 * - `'@cipher/ui/button'` -> `'@cipher/ui'`
 * Returns null if the specifier is malformed or ambiguous.
 */
export function extractNpmPackageName(specifier: string): string | null {
  if (
    specifier.length === 0 ||
    specifier.includes('\\') ||
    specifier.includes('?') ||
    specifier.includes('#') ||
    !VALID_NPM_PACKAGE_PATTERN.test(specifier)
  ) {
    return null;
  }
  const parts = specifier.split('/');
  if (parts.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    return null;
  }
  if (specifier.startsWith('@')) {
    if (parts.length < 2 || !parts[0] || !parts[1]) {
      return null;
    }
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0] ?? null;
}

/**
 * Strict Deny-by-Default BFS analysis from Player entry points.
 *
 * Enforces:
 * 1. Independent analysis per Player entry point so each entry reports its own dependency chain.
 * 2. Exact Player allowlist (`PLAYER_ALLOWED_MODULES` by default).
 * 3. Declared runtime external package policy (`DEFAULT_DECLARED_RUNTIME_DEPENDENCIES` by default).
 * 4. Owner/System modules and unapproved local modules blocked at the dependency edge.
 * 5. Provider Export Invariant (`FORBIDDEN_PROVIDER_EXPORT`).
 * 6. Fail-closed on unresolved/unsupported specifiers, computed `import(expr)`, and Vite constructs.
 */
export function analyzeProjectImportBoundary(
  entryPoints: readonly string[],
  sourceFiles: ReadonlyMap<string, string>,
  options: AnalyzeImportBoundaryOptions = {},
): ImportBoundaryReport {
  const allowedSet: ReadonlySet<string> = options.allowedModules
    ? options.allowedModules instanceof Set
      ? options.allowedModules
      : new Set(options.allowedModules)
    : PLAYER_ALLOWED_MODULES;

  const declaredRuntimeSet: ReadonlySet<string> = options.declaredRuntimeDependencies
    ? options.declaredRuntimeDependencies instanceof Set
      ? options.declaredRuntimeDependencies
      : new Set(options.declaredRuntimeDependencies)
    : DEFAULT_DECLARED_RUNTIME_DEPENDENCIES;

  const knownDevSet: ReadonlySet<string> = options.knownDevDependencies
    ? options.knownDevDependencies instanceof Set
      ? options.knownDevDependencies
      : new Set(options.knownDevDependencies)
    : DEFAULT_KNOWN_DEV_DEPENDENCIES;

  const extraForbiddenModules = options.extraForbiddenModules ?? [];
  const extraForbiddenSymbols = options.extraForbiddenSymbols ?? [];

  const isForbiddenSymbol = (sym: string): boolean =>
    FORBIDDEN_OWNER_SYMBOLS.has(sym) || extraForbiddenSymbols.includes(sym);

  const knownFiles = new Set<string>(sourceFiles.keys());
  const parsedCache = new Map<string, ParsedModuleImports>();

  const getParsed = (filePath: string): ParsedModuleImports => {
    let cached = parsedCache.get(filePath);
    if (!cached) {
      const content = sourceFiles.get(filePath) ?? '';
      cached = parseModuleImports(content, filePath);
      parsedCache.set(filePath, cached);
    }
    return cached;
  };

  const allViolations: ImportBoundaryViolation[] = [];
  const globalVisited = new Set<string>();
  const entryReports: EntryImportBoundaryReport[] = [];

  for (const entry of entryPoints) {
    const entryViolations: ImportBoundaryViolation[] = [];
    const reportedKeys = new Set<string>();
    const visited = new Set<string>();

    const addViolation = (v: ImportBoundaryViolation) => {
      const key = `${v.violationType}|${v.sourceFile}|${v.importedModule}|${v.symbol ?? ''}|${v.chain.join('>')}`;
      if (!reportedKeys.has(key)) {
        reportedKeys.add(key);
        entryViolations.push(v);
        allViolations.push(v);
      }
    };

    const queue: Array<{ file: string; chain: string[] }> = [];

    if (!knownFiles.has(entry)) {
      addViolation({
        violationType: 'UNRESOLVED_MODULE_SPECIFIER',
        sourceFile: entry,
        importedModule: entry,
        symbol: null,
        chain: [entry],
        message: `Entry point "${entry}" does not exist in source files.`,
      });
    } else if (isOwnerOnlyModule(entry, extraForbiddenModules)) {
      addViolation({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        sourceFile: entry,
        importedModule: entry,
        symbol: null,
        chain: [entry],
        message: `Entry point "${entry}" is classified as an Owner-only module.`,
      });
    } else if (!allowedSet.has(entry)) {
      addViolation({
        violationType: 'UNAPPROVED_MODULE_IMPORT',
        sourceFile: entry,
        importedModule: entry,
        symbol: null,
        chain: [entry],
        message: `Entry point "${entry}" is not in the Player module allowlist (deny-by-default).`,
      });
    } else {
      visited.add(entry);
      globalVisited.add(entry);
      queue.push({ file: entry, chain: [entry] });
    }

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) break;

      const parsed = getParsed(current.file);

      // 1. Provider Export Invariant: no Player-reachable module may export known Owner-only symbols
      for (const exportedSym of parsed.exportedSymbols) {
        if (isForbiddenSymbol(exportedSym)) {
          addViolation({
            violationType: 'FORBIDDEN_PROVIDER_EXPORT',
            sourceFile: current.file,
            importedModule: current.file,
            symbol: exportedSym,
            chain: current.chain,
            message: `Player-reachable module "${current.file}" exports Owner-only symbol "${exportedSym}".`,
          });
        }
      }

      // 2. Fail closed on computed dynamic imports
      for (const dyn of parsed.computedDynamicImports) {
        addViolation({
          violationType: 'COMPUTED_DYNAMIC_IMPORT',
          sourceFile: current.file,
          importedModule: `import(${dyn.expressionText})`,
          symbol: null,
          chain: current.chain,
          message: `Computed dynamic import(${dyn.expressionText}) at line ${dyn.line} cannot be statically verified and is forbidden in Player runtime code.`,
        });
      }

      // 2b. Fail closed on forbidden / unsupported Vite or CJS constructs
      for (const construct of parsed.unsupportedConstructs) {
        const violationType: ImportBoundaryViolationType =
          construct.constructKind === 'import_meta_glob'
            ? 'FORBIDDEN_VITE_GLOB_IMPORT'
            : 'UNSUPPORTED_VITE_DEPENDENCY_LOAD';
        addViolation({
          violationType,
          sourceFile: current.file,
          importedModule: construct.expressionText,
          symbol: null,
          chain: current.chain,
          message: `${construct.reason} (line ${construct.line})`,
        });
      }

      // 3. Inspect every dependency edge
      for (const edge of parsed.edges) {
        const isWorkerEdge =
          edge.kind === 'worker_import' || edge.kind === 'shared_worker_import';
        const classified = classifyImportSpecifier(current.file, edge.specifier);

        if (classified.kind === 'external_package') {
          if (isWorkerEdge) {
            addViolation({
              violationType: 'UNSUPPORTED_VITE_DEPENDENCY_LOAD',
              sourceFile: current.file,
              importedModule: edge.specifier,
              symbol: null,
              chain: [...current.chain, edge.specifier],
              message: `Worker entry "${edge.specifier}" in "${current.file}" does not resolve to an allowlisted local module.`,
            });
            continue;
          }

          const packageName = extractNpmPackageName(edge.specifier);
          if (!packageName) {
            addViolation({
              violationType: 'UNSUPPORTED_MODULE_SPECIFIER',
              sourceFile: current.file,
              importedModule: edge.specifier,
              symbol: null,
              chain: [...current.chain, edge.specifier],
              message: `Ambiguous external package specifier "${edge.specifier}" imported by "${current.file}".`,
            });
            continue;
          }

          if (!declaredRuntimeSet.has(packageName)) {
            const devNote = knownDevSet.has(packageName)
              ? ` ("${packageName}" is a dev/test/build-only dependency, not an approved Player runtime dependency)`
              : '';
            addViolation({
              violationType: 'UNDECLARED_EXTERNAL_PACKAGE',
              sourceFile: current.file,
              importedModule: edge.specifier,
              symbol: packageName,
              chain: [...current.chain, edge.specifier],
              message: `Player-reachable module "${current.file}" imports undeclared external package "${packageName}" via "${edge.specifier}"${devNote}.`,
            });
          }
          continue;
        }
        if (classified.kind === 'static_asset') {
          if (isWorkerEdge) {
            addViolation({
              violationType: 'UNSUPPORTED_VITE_DEPENDENCY_LOAD',
              sourceFile: current.file,
              importedModule: edge.specifier,
              symbol: null,
              chain: [...current.chain, edge.specifier],
              message: `Worker entry "${edge.specifier}" in "${current.file}" cannot be skipped as a static asset.`,
            });
          }
          continue; // verified static asset inside src/ (e.g. '@/index.css', '/src/index.css')
        }
        if (classified.kind === 'unsupported') {
          addViolation({
            violationType: 'UNSUPPORTED_MODULE_SPECIFIER',
            sourceFile: current.file,
            importedModule: edge.specifier,
            symbol: null,
            chain: [...current.chain, edge.specifier],
            message: `Unsupported or unsafe module specifier "${edge.specifier}" imported by "${current.file}": ${classified.reason ?? 'disallowed specifier format'}`,
          });
          continue;
        }

        const resolved = resolveModuleSpecifier(
          current.file,
          edge.specifier,
          knownFiles,
        );

        if (!resolved) {
          addViolation({
            violationType: 'UNRESOLVED_MODULE_SPECIFIER',
            sourceFile: current.file,
            importedModule: edge.specifier,
            symbol: null,
            chain: [...current.chain, edge.specifier],
            message: `Unresolved local module specifier "${edge.specifier}" imported by "${current.file}".`,
          });
          continue;
        }

        const nextChain = [...current.chain, resolved];
        const symSummary =
          edge.importedSymbols.length > 0
            ? edge.importedSymbols.map((s) => s.exportedName).join(', ')
            : edge.namespaceBinding
              ? `* as ${edge.namespaceBinding}`
              : edge.isStarReexport
                ? '*'
                : null;

        // 3a. Explicitly classified Owner/System module
        if (isOwnerOnlyModule(resolved, extraForbiddenModules)) {
          addViolation({
            violationType: 'FORBIDDEN_MODULE_IMPORT',
            sourceFile: current.file,
            importedModule: resolved,
            symbol: symSummary,
            chain: nextChain,
            message: `Player-reachable module "${current.file}" imports Owner-only module "${resolved}".`,
          });
          continue;
        }

        // 3b. Deny-by-default: any module not explicitly in PLAYER_ALLOWED_MODULES
        if (!allowedSet.has(resolved)) {
          addViolation({
            violationType: 'UNAPPROVED_MODULE_IMPORT',
            sourceFile: current.file,
            importedModule: resolved,
            symbol: symSummary,
            chain: nextChain,
            message: `Player-reachable module "${current.file}" imports unapproved module "${resolved}" not listed in PLAYER_ALLOWED_MODULES (deny-by-default).`,
          });
          continue;
        }

        if (!visited.has(resolved)) {
          visited.add(resolved);
          globalVisited.add(resolved);
          queue.push({ file: resolved, chain: nextChain });
        }
      }
    }

    entryReports.push({
      entryPoint: entry,
      passed: entryViolations.length === 0,
      scannedFileCount: visited.size,
      violations: entryViolations,
    });
  }

  return {
    passed: allViolations.length === 0,
    scannedFileCount: globalVisited.size,
    entryPoints,
    violations: allViolations,
    entryReports,
  };
}

// ============================================================================
// HTML5 State-Machine Entry Discovery & Vite Build Input Closure (Task A6.1 R7)
// ============================================================================

export interface ParsedHtmlAttribute {
  readonly name: string;
  readonly value: string;
}

export interface ParsedHtmlTag {
  readonly tagName: string;
  readonly attributes: readonly ParsedHtmlAttribute[];
  readonly bodyText: string;
  readonly selfClosing: boolean;
}

export interface HtmlTokenizeResult {
  readonly tags: readonly ParsedHtmlTag[];
  readonly malformedReason: string | null;
}

const RAW_TEXT_HTML_TAGS: ReadonlySet<string> = new Set([
  'script',
  'style',
  'title',
  'textarea',
  'xmp',
  'noembed',
  'noframes',
]);

/**
 * Lexical HTML5 state-machine tokenizer (WHATWG-aligned tag/comment/rawtext states).
 * Avoids fragile regex HTML parsing: properly skips `<!-- ... -->` comments,
 * `<title>/<textarea>/<style>` raw text bodies, `>` inside quoted attributes,
 * and extracts full `<script>...</script>` bodies and `<link>` attributes.
 * Fails closed (`malformedReason !== null`) on unclosed comments, unclosed quotes,
 * or unclosed raw-text/script tags.
 */
export function tokenizeHtmlDocument(html: string): HtmlTokenizeResult {
  const tags: ParsedHtmlTag[] = [];
  const len = html.length;
  let i = 0;

  const isAsciiWhitespace = (ch: string): boolean =>
    ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f';

  const isAsciiAlpha = (ch: string): boolean =>
    (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');

  while (i < len) {
    const lt = html.indexOf('<', i);
    if (lt === -1) break;
    i = lt;

    // 1. HTML Comment: <!-- ... -->
    if (html.startsWith('<!--', i)) {
      const endComment = html.indexOf('-->', i + 4);
      if (endComment === -1) {
        return { tags, malformedReason: 'Unclosed HTML comment.' };
      }
      i = endComment + 3;
      continue;
    }

    // 2. DOCTYPE or bogus declaration: <! ... >
    if (html.startsWith('<!', i) || html.startsWith('<?', i)) {
      const gt = html.indexOf('>', i + 2);
      if (gt === -1) {
        return { tags, malformedReason: 'Unclosed HTML declaration.' };
      }
      i = gt + 1;
      continue;
    }

    // 3. Closing tag: </tag>
    if (html.startsWith('</', i)) {
      const gt = html.indexOf('>', i + 2);
      if (gt === -1) {
        return { tags, malformedReason: 'Unclosed HTML end tag.' };
      }
      i = gt + 1;
      continue;
    }

    // 4. Start tag: <tagName ...>
    const firstChar = html[i + 1] ?? '';
    if (!isAsciiAlpha(firstChar)) {
      i += 1;
      continue;
    }

    let cursor = i + 1;
    let rawTagName = '';
    while (cursor < len) {
      const ch = html[cursor]!;
      if (isAsciiWhitespace(ch) || ch === '/' || ch === '>') break;
      rawTagName += ch;
      cursor += 1;
    }
    const tagName = rawTagName.toLowerCase();
    const attributes: ParsedHtmlAttribute[] = [];
    let selfClosing = false;
    let closedStartTag = false;

    while (cursor < len) {
      while (cursor < len && isAsciiWhitespace(html[cursor]!)) {
        cursor += 1;
      }
      if (cursor >= len) break;

      const ch = html[cursor]!;
      if (ch === '>') {
        cursor += 1;
        closedStartTag = true;
        break;
      }
      if (ch === '/') {
        if (html[cursor + 1] === '>') {
          selfClosing = true;
          cursor += 2;
          closedStartTag = true;
          break;
        }
        cursor += 1;
        continue;
      }

      // Attribute name
      let attrName = '';
      while (cursor < len) {
        const c = html[cursor]!;
        if (isAsciiWhitespace(c) || c === '=' || c === '>' || c === '/') break;
        attrName += c;
        cursor += 1;
      }
      attrName = attrName.toLowerCase();

      while (cursor < len && isAsciiWhitespace(html[cursor]!)) {
        cursor += 1;
      }

      let attrValue = '';
      if (cursor < len && html[cursor] === '=') {
        cursor += 1; // skip '='
        while (cursor < len && isAsciiWhitespace(html[cursor]!)) {
          cursor += 1;
        }
        if (cursor >= len) {
          return {
            tags,
            malformedReason: `Unfinished attribute "${attrName}" in <${tagName}>.`,
          };
        }
        const quote = html[cursor]!;
        if (quote === '"' || quote === "'") {
          cursor += 1;
          const endQuote = html.indexOf(quote, cursor);
          if (endQuote === -1) {
            return {
              tags,
              malformedReason: `Unclosed quoted attribute "${attrName}" in <${tagName}>.`,
            };
          }
          attrValue = html.slice(cursor, endQuote);
          cursor = endQuote + 1;
        } else {
          while (cursor < len) {
            const c = html[cursor]!;
            if (isAsciiWhitespace(c) || c === '>') break;
            if (c === '"' || c === "'" || c === '<' || c === '=') {
              return {
                tags,
                malformedReason: `Ambiguous unquoted attribute character "${c}" in <${tagName}>.`,
              };
            }
            attrValue += c;
            cursor += 1;
          }
        }
      }

      if (attrName.length > 0) {
        attributes.push({ name: attrName, value: attrValue });
      }
    }

    if (!closedStartTag) {
      return { tags, malformedReason: `Unclosed start tag <${tagName}>.` };
    }

    let bodyText = '';
    if (!selfClosing && RAW_TEXT_HTML_TAGS.has(tagName)) {
      // Find matching </tagName> followed by whitespace, '/', or '>'
      let searchFrom = cursor;
      let closeStart = -1;
      let closeAfterGt = -1;
      const needle = `</${tagName}`;
      while (searchFrom < len) {
        const idx = html.toLowerCase().indexOf(needle, searchFrom);
        if (idx === -1) break;
        const nextCh = html[idx + needle.length] ?? '';
        if (nextCh === '>' || nextCh === '/' || isAsciiWhitespace(nextCh)) {
          const gt = html.indexOf('>', idx + needle.length);
          if (gt === -1) {
            return {
              tags,
              malformedReason: `Unclosed </${tagName}> end tag.`,
            };
          }
          closeStart = idx;
          closeAfterGt = gt + 1;
          break;
        }
        searchFrom = idx + needle.length;
      }
      if (closeStart === -1 || closeAfterGt === -1) {
        return {
          tags,
          malformedReason: `Missing closing </${tagName}> tag.`,
        };
      }
      bodyText = html.slice(cursor, closeStart);
      cursor = closeAfterGt;
    }

    tags.push({ tagName, attributes, bodyText, selfClosing });
    i = cursor;
  }

  return { tags, malformedReason: null };
}

export interface HtmlEntryDiscoveryResult {
  readonly htmlFile: string;
  readonly moduleEntrySpecifiers: readonly string[];
  readonly modulePreloadSpecifiers: readonly string[];
  readonly violations: readonly ImportBoundaryViolation[];
}

/**
 * Discovers module script entry points in a source HTML build input.
 * Rejects inline scripts, classic scripts, importmaps, duplicate attributes,
 * malformed HTML, and HTML documents with zero module entries.
 */
export function discoverHtmlEntryPoints(
  htmlFile: string,
  htmlContent: string,
): HtmlEntryDiscoveryResult {
  const violations: ImportBoundaryViolation[] = [];
  const moduleEntrySpecifiers: string[] = [];
  const modulePreloadSpecifiers: string[] = [];

  const tokenized = tokenizeHtmlDocument(htmlContent);
  if (tokenized.malformedReason) {
    violations.push({
      violationType: 'UNSUPPORTED_HTML_ENTRY',
      sourceFile: htmlFile,
      importedModule: htmlFile,
      symbol: null,
      chain: [htmlFile],
      message: `Malformed HTML in "${htmlFile}": ${tokenized.malformedReason}`,
    });
    return { htmlFile, moduleEntrySpecifiers, modulePreloadSpecifiers, violations };
  }

  for (const tag of tokenized.tags) {
    if (tag.tagName === 'script') {
      const typeAttrs = tag.attributes.filter((a) => a.name === 'type');
      const srcAttrs = tag.attributes.filter((a) => a.name === 'src');

      if (typeAttrs.length > 1 || srcAttrs.length > 1) {
        violations.push({
          violationType: 'UNSUPPORTED_HTML_ENTRY',
          sourceFile: htmlFile,
          importedModule: htmlFile,
          symbol: null,
          chain: [htmlFile],
          message: `Ambiguous duplicate type/src attributes on <script> in "${htmlFile}".`,
        });
        continue;
      }

      const scriptType = (typeAttrs[0]?.value ?? '').trim().toLowerCase();
      const scriptSrc = srcAttrs[0]?.value;

      if (scriptType !== 'module') {
        violations.push({
          violationType: 'UNSUPPORTED_HTML_ENTRY',
          sourceFile: htmlFile,
          importedModule: scriptSrc ?? `<script type="${scriptType || 'classic'}">`,
          symbol: null,
          chain: [htmlFile],
          message: `Unsupported <script> type "${scriptType || 'classic'}" in "${htmlFile}"; only external <script type="module" src="..."> entries are permitted.`,
        });
        continue;
      }

      if (scriptSrc === undefined || scriptSrc.trim().length === 0) {
        violations.push({
          violationType: 'UNSUPPORTED_HTML_ENTRY',
          sourceFile: htmlFile,
          importedModule: '<inline module script>',
          symbol: null,
          chain: [htmlFile],
          message: `Inline <script type="module"> in "${htmlFile}" is forbidden; entry code must reside in a registered src/ module.`,
        });
        continue;
      }

      if (tag.bodyText.trim().length > 0) {
        violations.push({
          violationType: 'UNSUPPORTED_HTML_ENTRY',
          sourceFile: htmlFile,
          importedModule: scriptSrc,
          symbol: null,
          chain: [htmlFile, scriptSrc],
          message: `<script type="module" src="${scriptSrc}"> in "${htmlFile}" must not also contain inline script content.`,
        });
        continue;
      }

      moduleEntrySpecifiers.push(scriptSrc);
    } else if (tag.tagName === 'link') {
      const relAttr = tag.attributes.find((a) => a.name === 'rel')?.value ?? '';
      const relTokens = relAttr.toLowerCase().split(/\s+/).filter(Boolean);
      if (relTokens.includes('modulepreload')) {
        const href = tag.attributes.find((a) => a.name === 'href')?.value;
        if (!href || href.trim().length === 0) {
          violations.push({
            violationType: 'UNSUPPORTED_HTML_ENTRY',
            sourceFile: htmlFile,
            importedModule: '<link rel="modulepreload">',
            symbol: null,
            chain: [htmlFile],
            message: `<link rel="modulepreload"> in "${htmlFile}" is missing a valid href.`,
          });
        } else {
          modulePreloadSpecifiers.push(href);
        }
      }
    }
  }

  if (moduleEntrySpecifiers.length === 0 && violations.length === 0) {
    violations.push({
      violationType: 'MISSING_HTML_MODULE_ENTRY',
      sourceFile: htmlFile,
      importedModule: htmlFile,
      symbol: null,
      chain: [htmlFile],
      message: `HTML build input "${htmlFile}" does not declare any <script type="module" src="..."> entry.`,
    });
  }

  return {
    htmlFile,
    moduleEntrySpecifiers,
    modulePreloadSpecifiers,
    violations,
  };
}

/**
 * Resolves a local script specifier inside a source HTML file (e.g. `/src/main.tsx`,
 * `./src/main.tsx`, `src/main.tsx`) against `knownSourceFiles`.
 */
export function resolveHtmlModuleSpecifier(
  htmlFile: string,
  rawSrc: string,
  knownSourceFiles: ReadonlySet<string>,
): { resolved: string | null; unsupportedReason: string | null } {
  if (
    rawSrc.length === 0 ||
    rawSrc.trim() !== rawSrc ||
    rawSrc.includes('\\') ||
    rawSrc.includes('?') ||
    rawSrc.includes('#') ||
    rawSrc.startsWith('//') ||
    WINDOWS_DRIVE_PATTERN.test(rawSrc) ||
    URL_SCHEME_PATTERN.test(rawSrc) ||
    rawSrc.startsWith('/@fs/') ||
    rawSrc.startsWith('/@id/') ||
    rawSrc.startsWith('/@vite/')
  ) {
    return {
      resolved: null,
      unsupportedReason: `Unsupported or external HTML module entry specifier "${rawSrc}".`,
    };
  }

  let normalized: string | null = null;
  if (rawSrc.startsWith('/')) {
    normalized = normalizePosixSegments([], rawSrc.slice(1));
  } else {
    const htmlDir = htmlFile.split('/');
    htmlDir.pop();
    normalized = normalizePosixSegments(htmlDir, rawSrc);
  }

  if (!normalized || !isInsideSrcRoot(normalized)) {
    return {
      resolved: null,
      unsupportedReason: `HTML module entry "${rawSrc}" in "${htmlFile}" does not resolve inside src/.`,
    };
  }

  if (STATIC_ASSET_EXTENSION_PATTERN.test(normalized)) {
    return {
      resolved: null,
      unsupportedReason: `HTML module entry "${rawSrc}" cannot target a static asset.`,
    };
  }

  if (SUPPORTED_SCRIPT_EXTENSION_PATTERN.test(normalized)) {
    return {
      resolved: knownSourceFiles.has(normalized) ? normalized : null,
      unsupportedReason: null,
    };
  }

  for (const ext of ['.ts', '.tsx', '.mts', '.js', '.jsx', '/index.ts', '/index.tsx']) {
    const candidate = `${normalized}${ext}`;
    if (knownSourceFiles.has(candidate)) {
      return { resolved: candidate, unsupportedReason: null };
    }
  }

  return { resolved: null, unsupportedReason: null };
}

export interface ViteEffectiveBuildConfig {
  /** Normalized repo-relative Vite root; defaults to '' (repository root). */
  readonly root?: string;
  /** True if Vite `build.lib` is configured. */
  readonly buildLib?: boolean;
  /** True or string path if Vite `build.ssr` is configured. */
  readonly buildSsr?: boolean | string;
  /** Effective `build.rollupOptions.input` value (undefined/null when using default `index.html`). */
  readonly rollupInput?: unknown;
}

export interface ValidateBuildEntryPointsInput {
  readonly htmlFiles: ReadonlyMap<string, string>;
  readonly sourceFiles: ReadonlyMap<string, string>;
  readonly viteConfig?: ViteEffectiveBuildConfig;
  readonly registry?: EntryPointRegistry;
  readonly boundaryOptions?: AnalyzeImportBoundaryOptions;
}

export interface BuildEntryBoundaryReport {
  readonly passed: boolean;
  readonly configuredHtmlInputs: readonly string[];
  readonly configuredDirectModuleInputs: readonly string[];
  readonly discoveredPlayerEntries: readonly string[];
  readonly discoveredOwnerEntries: readonly string[];
  readonly entryViolations: readonly ImportBoundaryViolation[];
  readonly playerBoundaryReport: ImportBoundaryReport;
  readonly violations: readonly ImportBoundaryViolation[];
}

function normalizeBuildInputPath(rawInput: string): string | null {
  if (
    rawInput.length === 0 ||
    rawInput.trim() !== rawInput ||
    rawInput.includes('\\') ||
    rawInput.includes('?') ||
    rawInput.includes('#') ||
    rawInput.includes('*') ||
    WINDOWS_DRIVE_PATTERN.test(rawInput) ||
    URL_SCHEME_PATTERN.test(rawInput)
  ) {
    return null;
  }
  const stripped = rawInput.startsWith('/') ? rawInput.slice(1) : rawInput;
  return normalizePosixSegments([], stripped);
}

/**
 * Full R7 Entry-Point, Vite Build Input & Player Dependency Closure Validator.
 *
 * 1. Validates effective Vite build configuration (`rollupOptions.input`, `build.lib`, `build.ssr`, `root`).
 * 2. Verifies all workspace `.html` files and configured build inputs against `AUTHORITATIVE_ENTRY_POINT_REGISTRY`.
 * 3. Parses HTML module scripts via `discoverHtmlEntryPoints` (HTML5 state-machine tokenizer).
 * 4. Separates `'player'` vs future `'owner'` entries (never treating an Owner entry as Player).
 * 5. Analyzes every discovered `'player'` entry independently with PA3 exact allowlist + declared runtime packages.
 */
export function validateBuildEntryPoints(
  input: ValidateBuildEntryPointsInput,
): BuildEntryBoundaryReport {
  const registry = input.registry ?? AUTHORITATIVE_ENTRY_POINT_REGISTRY;
  const viteConfig = input.viteConfig ?? {};
  const knownSourceFiles = new Set<string>(input.sourceFiles.keys());

  const entryViolations: ImportBoundaryViolation[] = [];
  const reportedKeys = new Set<string>();
  const addEntryViolation = (v: ImportBoundaryViolation) => {
    const key = `${v.violationType}|${v.sourceFile}|${v.importedModule}|${v.symbol ?? ''}`;
    if (!reportedKeys.has(key)) {
      reportedKeys.add(key);
      entryViolations.push(v);
    }
  };

  // 1. Validate Vite mode flags
  if (
    viteConfig.root !== undefined &&
    viteConfig.root !== '' &&
    viteConfig.root !== '.'
  ) {
    addEntryViolation({
      violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
      sourceFile: 'vite.config.ts',
      importedModule: String(viteConfig.root),
      symbol: null,
      chain: ['vite.config.ts'],
      message: `Custom Vite root "${viteConfig.root}" outside repository root is unsupported.`,
    });
  }
  if (viteConfig.buildLib) {
    addEntryViolation({
      violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
      sourceFile: 'vite.config.ts',
      importedModule: 'build.lib',
      symbol: null,
      chain: ['vite.config.ts'],
      message: 'Vite library mode (build.lib) is unsupported for the Cipher Player security boundary.',
    });
  }
  if (viteConfig.buildSsr) {
    addEntryViolation({
      violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
      sourceFile: 'vite.config.ts',
      importedModule: 'build.ssr',
      symbol: null,
      chain: ['vite.config.ts'],
      message: 'Vite SSR mode (build.ssr) is unsupported without explicit security classification.',
    });
  }

  // 2. Extract raw build inputs from rollupOptions.input (defaults to ['index.html'])
  const rawInputs: string[] = [];
  const rollupInput = viteConfig.rollupInput;
  if (rollupInput === undefined || rollupInput === null) {
    rawInputs.push('index.html');
  } else if (typeof rollupInput === 'string') {
    rawInputs.push(rollupInput);
  } else if (Array.isArray(rollupInput)) {
    if (rollupInput.length === 0) {
      addEntryViolation({
        violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
        sourceFile: 'vite.config.ts',
        importedModule: 'rollupOptions.input=[]',
        symbol: null,
        chain: ['vite.config.ts'],
        message: 'build.rollupOptions.input array must not be empty.',
      });
    }
    for (const item of rollupInput) {
      if (typeof item !== 'string') {
        addEntryViolation({
          violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
          sourceFile: 'vite.config.ts',
          importedModule: String(item),
          symbol: null,
          chain: ['vite.config.ts'],
          message: 'build.rollupOptions.input array contains a non-string entry.',
        });
      } else {
        rawInputs.push(item);
      }
    }
  } else if (typeof rollupInput === 'object') {
    const entries = Object.entries(rollupInput as Record<string, unknown>);
    if (entries.length === 0) {
      addEntryViolation({
        violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
        sourceFile: 'vite.config.ts',
        importedModule: 'rollupOptions.input={}',
        symbol: null,
        chain: ['vite.config.ts'],
        message: 'build.rollupOptions.input object must not be empty.',
      });
    }
    for (const [key, val] of entries) {
      if (typeof val !== 'string') {
        addEntryViolation({
          violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
          sourceFile: 'vite.config.ts',
          importedModule: `rollupOptions.input.${key}`,
          symbol: null,
          chain: ['vite.config.ts'],
          message: `build.rollupOptions.input["${key}"] must be a string path.`,
        });
      } else {
        rawInputs.push(val);
      }
    }
  } else {
    addEntryViolation({
      violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
      sourceFile: 'vite.config.ts',
      importedModule: typeof rollupInput,
      symbol: null,
      chain: ['vite.config.ts'],
      message: `Unsupported build.rollupOptions.input type "${typeof rollupInput}".`,
    });
  }

  const configuredHtmlInputs: string[] = [];
  const configuredDirectModuleInputs: string[] = [];

  for (const raw of rawInputs) {
    const normalized = normalizeBuildInputPath(raw);
    if (!normalized) {
      addEntryViolation({
        violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
        sourceFile: 'vite.config.ts',
        importedModule: raw,
        symbol: null,
        chain: ['vite.config.ts', raw],
        message: `Unsupported or unsafe Vite build input path "${raw}".`,
      });
      continue;
    }

    if (normalized.toLowerCase().endsWith('.html')) {
      if (!configuredHtmlInputs.includes(normalized)) {
        configuredHtmlInputs.push(normalized);
      }
    } else if (isInsideSrcRoot(normalized)) {
      const resolved = SUPPORTED_SCRIPT_EXTENSION_PATTERN.test(normalized)
        ? knownSourceFiles.has(normalized)
          ? normalized
          : null
        : resolveModuleSpecifier('src/main.tsx', `/${normalized}`, knownSourceFiles);

      const effectivePath = resolved ?? normalized;
      if (!configuredDirectModuleInputs.includes(effectivePath)) {
        configuredDirectModuleInputs.push(effectivePath);
      }
    } else {
      addEntryViolation({
        violationType: 'UNSUPPORTED_VITE_BUILD_INPUT',
        sourceFile: 'vite.config.ts',
        importedModule: raw,
        symbol: null,
        chain: ['vite.config.ts', raw],
        message: `Vite build input "${raw}" is neither an HTML document nor a module inside src/.`,
      });
    }
  }

  // 3. Reject any unregistered HTML files discovered in the workspace
  for (const discoveredHtml of input.htmlFiles.keys()) {
    // Tài liệu cho người viết case, mở trực tiếp từ đĩa, không nằm trong bản build.
    if (/^(?:content\/mau|docs)\//.test(discoveredHtml)) continue;
    if (!(discoveredHtml in registry.htmlInputs)) {
      addEntryViolation({
        violationType: 'UNREGISTERED_HTML_INPUT',
        sourceFile: discoveredHtml,
        importedModule: discoveredHtml,
        symbol: null,
        chain: [discoveredHtml],
        message: `HTML file "${discoveredHtml}" is not registered in AUTHORITATIVE_ENTRY_POINT_REGISTRY.`,
      });
    }
  }

  // 4. Verify registered HTML files exist
  for (const registeredHtml of Object.keys(registry.htmlInputs)) {
    if (!input.htmlFiles.has(registeredHtml)) {
      addEntryViolation({
        violationType: 'MISSING_REGISTERED_ENTRY',
        sourceFile: registeredHtml,
        importedModule: registeredHtml,
        symbol: null,
        chain: [registeredHtml],
        message: `Registered HTML entry "${registeredHtml}" is missing from workspace HTML files.`,
      });
    }
  }

  // 5. Verify registered module entries exist in sourceFiles
  for (const regEntry of Object.values(registry.moduleEntries)) {
    if (!knownSourceFiles.has(regEntry.modulePath)) {
      addEntryViolation({
        violationType: 'MISSING_REGISTERED_ENTRY',
        sourceFile: regEntry.modulePath,
        importedModule: regEntry.modulePath,
        symbol: null,
        chain: [regEntry.modulePath],
        message: `Registered ${regEntry.audience} module entry "${regEntry.modulePath}" is missing from source files.`,
      });
    }
  }

  const discoveredPlayerEntries: string[] = [];
  const discoveredOwnerEntries: string[] = [];

  const recordDiscoveredEntry = (modulePath: string, audience: EntryPointAudience) => {
    if (audience === 'player') {
      if (!discoveredPlayerEntries.includes(modulePath)) {
        discoveredPlayerEntries.push(modulePath);
      }
    } else if (!discoveredOwnerEntries.includes(modulePath)) {
      discoveredOwnerEntries.push(modulePath);
    }
  };

  // 6. Inspect each configured HTML build input
  for (const htmlFile of configuredHtmlInputs) {
    const htmlAudience = registry.htmlInputs[htmlFile];
    if (!htmlAudience) {
      addEntryViolation({
        violationType: 'UNREGISTERED_HTML_INPUT',
        sourceFile: 'vite.config.ts',
        importedModule: htmlFile,
        symbol: null,
        chain: ['vite.config.ts', htmlFile],
        message: `Configured Vite HTML build input "${htmlFile}" is not registered in AUTHORITATIVE_ENTRY_POINT_REGISTRY.`,
      });
    }

    const htmlContent = input.htmlFiles.get(htmlFile);
    if (htmlContent === undefined) {
      addEntryViolation({
        violationType: 'MISSING_REGISTERED_ENTRY',
        sourceFile: 'vite.config.ts',
        importedModule: htmlFile,
        symbol: null,
        chain: ['vite.config.ts', htmlFile],
        message: `Configured Vite HTML build input "${htmlFile}" does not exist.`,
      });
      continue;
    }

    const discovery = discoverHtmlEntryPoints(htmlFile, htmlContent);
    for (const v of discovery.violations) {
      addEntryViolation(v);
    }

    const allHtmlRefs = [
      ...discovery.moduleEntrySpecifiers.map((spec) => ({ spec, isPreload: false })),
      ...discovery.modulePreloadSpecifiers.map((spec) => ({ spec, isPreload: true })),
    ];

    for (const { spec, isPreload } of allHtmlRefs) {
      const { resolved, unsupportedReason } = resolveHtmlModuleSpecifier(
        htmlFile,
        spec,
        knownSourceFiles,
      );

      if (unsupportedReason) {
        addEntryViolation({
          violationType: 'UNSUPPORTED_HTML_ENTRY',
          sourceFile: htmlFile,
          importedModule: spec,
          symbol: null,
          chain: [htmlFile, spec],
          message: unsupportedReason,
        });
        continue;
      }

      if (!resolved) {
        addEntryViolation({
          violationType: 'UNRESOLVED_MODULE_SPECIFIER',
          sourceFile: htmlFile,
          importedModule: spec,
          symbol: null,
          chain: [htmlFile, spec],
          message: `HTML ${isPreload ? 'modulepreload' : 'module script'} "${spec}" in "${htmlFile}" could not be resolved in src/.`,
        });
        continue;
      }

      if (htmlAudience !== 'owner' && isOwnerOnlyModule(resolved, input.boundaryOptions?.extraForbiddenModules)) {
        addEntryViolation({
          violationType: 'FORBIDDEN_MODULE_IMPORT',
          sourceFile: htmlFile,
          importedModule: resolved,
          symbol: null,
          chain: [htmlFile, resolved],
          message: `Player/unclassified HTML "${htmlFile}" directly references Owner-only module "${resolved}".`,
        });
      }

      const regModule = registry.moduleEntries[resolved];
      if (!regModule) {
        addEntryViolation({
          violationType: 'UNREGISTERED_MODULE_ENTRY',
          sourceFile: htmlFile,
          importedModule: resolved,
          symbol: null,
          chain: [htmlFile, resolved],
          message: `HTML "${htmlFile}" references unregistered module entry "${resolved}".`,
        });
        continue;
      }

      if (htmlAudience && regModule.audience !== htmlAudience) {
        addEntryViolation({
          violationType: 'ENTRY_AUDIENCE_MISMATCH',
          sourceFile: htmlFile,
          importedModule: resolved,
          symbol: `${htmlAudience}->${regModule.audience}`,
          chain: [htmlFile, resolved],
          message: `HTML "${htmlFile}" (${htmlAudience}) cannot load "${resolved}" classified as "${regModule.audience}".`,
        });
        continue;
      }

      recordDiscoveredEntry(resolved, regModule.audience);
    }
  }

  // 7. Inspect direct module inputs from rollupOptions.input
  for (const modPath of configuredDirectModuleInputs) {
    if (!knownSourceFiles.has(modPath)) {
      addEntryViolation({
        violationType: 'UNRESOLVED_MODULE_SPECIFIER',
        sourceFile: 'vite.config.ts',
        importedModule: modPath,
        symbol: null,
        chain: ['vite.config.ts', modPath],
        message: `Vite rollupOptions.input module "${modPath}" does not exist in src/.`,
      });
      continue;
    }

    const regModule = registry.moduleEntries[modPath];
    if (!regModule) {
      addEntryViolation({
        violationType: 'UNREGISTERED_MODULE_ENTRY',
        sourceFile: 'vite.config.ts',
        importedModule: modPath,
        symbol: null,
        chain: ['vite.config.ts', modPath],
        message: `Vite rollupOptions.input module "${modPath}" is not registered in AUTHORITATIVE_ENTRY_POINT_REGISTRY.`,
      });
      continue;
    }

    recordDiscoveredEntry(modPath, regModule.audience);
  }

  // 8. Analyze every discovered Player entry independently with PA3 exact allowlist
  const playerBoundaryReport = analyzeProjectImportBoundary(
    discoveredPlayerEntries,
    input.sourceFiles,
    input.boundaryOptions,
  );

  const violations = [...entryViolations, ...playerBoundaryReport.violations];

  return {
    passed: violations.length === 0,
    configuredHtmlInputs,
    configuredDirectModuleInputs,
    discoveredPlayerEntries,
    discoveredOwnerEntries,
    entryViolations,
    playerBoundaryReport,
    violations,
  };
}

