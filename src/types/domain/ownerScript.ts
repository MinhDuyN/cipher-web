/**
 * Owner Master Script Domain Contract (Task A1).
 *
 * Classification: OWNER_ONLY.
 * Strictly forbidden in frontend bundles, public assets, and Player API responses.
 */
export interface OwnerMasterScript {
  caseVersionId: string;
  title: string;
  masterScriptMarkdown: string;
  timelineTruthMarkdown: string;
  endingLogicSummary: string;
  internalNotes: string;
  updatedAt: string;
}
