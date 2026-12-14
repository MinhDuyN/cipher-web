import type { EvidenceCategory } from '@/types/domain/evidence';

export interface EvidenceCategoryMeta {
  readonly key: EvidenceCategory;
  readonly label: string;
}

/**
 * Shared Vietnamese display labels for the 7 canonical EvidenceCategory values.
 */
export const EVIDENCE_CATEGORY_META: readonly EvidenceCategoryMeta[] = [
  { key: 'character', label: 'Hồ sơ nhân vật' },
  { key: 'documents_records', label: 'Giấy tờ & biên bản' },
  { key: 'forensic_exam', label: 'Hồ sơ khám nghiệm' },
  { key: 'logs_timeline', label: 'Nhật ký & dữ liệu thời gian' },
  { key: 'scene_photos', label: 'Hình ảnh hiện trường' },
  { key: 'technical_docs', label: 'Tài liệu kỹ thuật' },
  { key: 'other', label: 'Khác' },
];
