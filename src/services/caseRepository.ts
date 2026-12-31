import { isPlayable } from '@/constants/caseEntry';
import { HOW_TO_PLAY_STEPS } from '@/data/howToPlay';
import { MOCK_CASE_DETAILS, MOCK_CASE_SUMMARIES } from '@/data/mockCases';
import { assertNotAborted, type RequestOptions } from '@/services/asyncTypes';
import type {
  CaseDetail,
  CaseStatus,
  CaseSummary,
  HowToPlayStep,
} from '@/types/case';

/**
 * Player-facing Public Case Repository boundary (Task A3).
 *
 * Security rule:
 * - Only exposes PUBLIC, non-spoiler catalogue and case introduction DTOs.
 * - Mock implementation conforms to the async contract so UI components
 *   remain decoupled when the redesigned backend adapter is introduced.
 */
export interface CaseRepository {
  listCases(
    filter?: CaseStatus | 'all',
    options?: RequestOptions,
  ): Promise<CaseSummary[]>;
  getFeaturedCase(options?: RequestOptions): Promise<CaseSummary | null>;
  getCaseBySlug(
    slug: string,
    options?: RequestOptions,
  ): Promise<CaseDetail | null>;
  getHowToPlaySteps(options?: RequestOptions): Promise<HowToPlayStep[]>;
}

export const mockCaseRepository: CaseRepository = {
  async listCases(filter = 'all', options) {
    assertNotAborted(options?.signal);
    const items =
      filter === 'all'
        ? MOCK_CASE_SUMMARIES
        : MOCK_CASE_SUMMARIES.filter((item) => item.status === filter);
    return items.map((item) => ({
      ...item,
      tags: [...item.tags],
      metrics: { ...item.metrics },
    }));
  },

  async getFeaturedCase(options) {
    assertNotAborted(options?.signal);
    const found =
      MOCK_CASE_SUMMARIES.find((item) => item.featured) ??
      MOCK_CASE_SUMMARIES[0] ??
      null;
    if (!found) return null;
    return {
      ...found,
      tags: [...found.tags],
      metrics: { ...found.metrics },
    };
  },

  async getCaseBySlug(slug, options) {
    assertNotAborted(options?.signal);
    if (typeof slug !== 'string' || slug.trim().length === 0) {
      return null;
    }
    const normalizedSlug = slug.trim().toLowerCase();
    const found =
      MOCK_CASE_DETAILS.find(
        (item) => item.slug.toLowerCase() === normalizedSlug,
      ) ?? null;
    if (!found) return null;
    return {
      ...found,
      tags: [...found.tags],
      metrics: { ...found.metrics },
      publicBriefing: [...found.publicBriefing],
      investigationScope: [...found.investigationScope],
      publicCharacters: found.publicCharacters.map((c) => ({ ...c })),
      playModesNotice: { ...found.playModesNotice },
    };
  },

  async getHowToPlaySteps(options) {
    assertNotAborted(options?.signal);
    return HOW_TO_PLAY_STEPS.map((step) => ({ ...step }));
  },
};

const apiCase = async (url: string, signal?: AbortSignal): Promise<CaseDetail[]> => {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Không thể tải hồ sơ vụ án.');
  return await response.json() as CaseDetail[];
};

export const caseRepository: CaseRepository = {
  async listCases(filter = 'all', options) {
    assertNotAborted(options?.signal);
    const items = await apiCase('/api/cases', options?.signal);
    return filter === 'all' ? items : items.filter(item => item.status === filter);
  },
  async getFeaturedCase(options) {
    const items = (await apiCase('/api/cases', options?.signal)).filter(item => isPlayable(item.status));
    return items.find(item => item.featured) ?? items[0] ?? null;
  },
  async getCaseBySlug(slug, options) {
    if (!slug?.trim()) return null;
    const response = await fetch(`/api/cases/${encodeURIComponent(slug.trim().toLowerCase())}`, { signal: options?.signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Không thể tải hồ sơ vụ án.');
    return await response.json() as CaseDetail;
  },
  async getHowToPlaySteps(options) {
    assertNotAborted(options?.signal);
    return HOW_TO_PLAY_STEPS.map(step => ({ ...step }));
  },
};
