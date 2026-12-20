import type { CaseDetail, CaseSummary } from '@/types/case';

/**
 * Offline / unit-test fallback catalogue metadata.
 *
 * Security & Canon rules:
 * - Public, non-spoiler metadata only.
 * - Live runtime catalogue always loads from `/api/cases` via `caseRepository`.
 */
export const MOCK_CASE_DETAILS: CaseDetail[] = [
  {
    id: 'case-002-chuyen-tau-dem',
    slug: 'case-002-chuyen-tau-dem',
    code: 'CASE_002_CHUYEN_TAU_DEM',
    title: 'Chuyến Tàu Đêm TN19',
    subtitle: 'ÁN MẠNG TRONG KHOANG GIƯỜNG NẰM VIP TOA 04',
    version: '1.0 · Đã phát hành',
    status: 'available',
    difficulty: 'challenging',
    locationLabel: 'Tuyến đường sắt Đồng Hới – Huế – Đà Nẵng',
    eraLabel: 'Điều tra tài liệu hiện đại',
    teaser:
      '04:21 rạng sáng tại Ga Đà Nẵng, Trưởng ban Kiểm soát Nội bộ Trần Quốc Bách được phát hiện tử vong trong Khoang 03 khóa thẻ từ tự động. Cú phanh khẩn cấp trên đèo Hải Vân lúc 02:18 chỉ là lớp vỏ cho một cuộc ra tay lạnh lùng.',
    coverCaption: 'Đoàn tàu đêm TN19 dừng tại Đường ray số 3 Ga Đà Nẵng rạng sáng 15/11/2026',
    coverAssetHint: 'Ảnh bìa hồ sơ · 16:9',
    featured: true,
    tags: ['Chơi đơn', 'Đối chiếu lời khai', ' Lệch đồng hồ hệ thống', 'Hồ sơ hư cấu'],
    metrics: {
      characterCount: 9,
      missionCount: 4,
      evidenceCount: 30,
      estimatedDuration: '60–90 phút',
    },
    publicBriefing: [
      'Rạng sáng 15/11/2026, đoàn tàu khách chất lượng cao TN19 hành trình Đồng Hới – Đà Nẵng cập Ga Đà Nẵng. Khi đi gõ cửa báo khách xuống ga cuối lúc 04:21, tiếp viên phụ trách Toa VIP 04 phát hiện hành khách Khoang 03 là ông Trần Quốc Bách đã tử vong dưới sàn khoang.',
      'Hiện trường ban đầu mang dáng dấp một vụ trượt ngã đập đầu vào gờ bàn gập khi đoàn tàu phanh khẩn cấp giữa sương mù đèo Hải Vân lúc 02:18. Tuy nhiên, tập phụ lục kiểm toán quan trọng trong cặp nạn nhân đã biến mất.',
    ],
    investigationScope: [
      '4 chặng điều tra nối tiếp với nhiều màn đối chất trực diện.',
      '9 nhân vật có mặt trên Toa VIP 04 và Toa Căng-tin 03.',
      '21 hồ sơ tài liệu, nhật ký kỹ thuật, camera và giám định pháp y.',
    ],
    publicCharacters: [],
    playModesNotice: {
      supportedNow: 'Có thể chơi ngay · Chơi đơn',
      guestNote: 'Không cần đăng ký; tiến trình gắn với phiên trình duyệt trên thiết bị này.',
      accountNote: 'Hỗ trợ lưu trạng thái bảng chứng cứ và sổ tay thám tử theo vụ án.',
    },
    canonNotice:
      'Mọi nhân vật, doanh nghiệp, đơn vị vận hành và mã hiệu chuyến tàu trong hồ sơ này đều hoàn toàn hư cấu.',
  },
];

export const MOCK_CASE_SUMMARIES: CaseSummary[] = MOCK_CASE_DETAILS.map(
  ({
    publicBriefing: _publicBriefing,
    investigationScope: _investigationScope,
    publicCharacters: _publicCharacters,
    playModesNotice: _playModesNotice,
    canonNotice: _canonNotice,
    ...summary
  }) => summary,
);
