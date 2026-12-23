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
    id: 'case-002-con-cua-me',
    slug: 'case-002-con-cua-me',
    code: 'CASE_002',
    title: 'Con của mẹ',
    subtitle: 'ĐÔI DÉP TRÊN BẬC GẠCH',
    version: '1.0',
    status: 'available',
    difficulty: 'standard',
    locationLabel: 'Ninh Bình · Việt Nam (xã hư cấu)',
    eraLabel: 'Làng quê hiện đại · 2026',
    teaser: 'Một cụ bà được phát hiện dưới cầu ao ngay trước buổi họp gia đình bàn chuyện đất.',
    coverCaption: 'Hồ sơ tại thôn Đông Trại, xã Vân Lãng',
    coverAssetHint: 'Ảnh bìa hồ sơ · 16:9',
    featured: false,
    tags: ['Chơi đơn', 'Suy luận chứng cứ', 'Hồ sơ hư cấu'],
    metrics: {
      characterCount: 7,
      missionCount: 3,
      evidenceCount: 25,
      estimatedDuration: '35–50 phút',
    },
    publicBriefing: [
      '05:15 sáng 23/11/2026, người hàng xóm sang rủ bà Đỗ Thị Tần (72 tuổi) đi tập dưỡng sinh thì thấy bà nằm dưới cầu ao sau nhà. Đôi dép còn trên bậc gạch. Chiếc đài trong buồng vẫn đang bật.',
      'Đúng 08:00 hôm đó, gia đình định họp bàn bán đất. Cả nhà nói bà ra ao rửa chân rồi trượt ngã. Ai cũng kể được tối qua mình ở đâu.',
      'Trước khi ký vào hai chữ “tai nạn”, hãy trả lời: đêm ấy bà Tần có thật sự ở ngoài cầu ao một mình?',
    ],
    investigationScope: [
      '3 chặng điều tra nối tiếp.',
      '7 nhân vật liên quan cần đối chiếu.',
    ],
    publicCharacters: [
      {
        id: 'nv01',
        code: 'NV01',
        displayName: 'Đỗ Thị Tần',
        publicRole: 'Nạn nhân · Chủ nhà',
        publicNote: '72 tuổi',
        assetNote: 'Chân dung Đỗ Thị Tần',
        isCanonPendingSync: false,
      },
      {
        id: 'nv02',
        code: 'NV02',
        displayName: 'Nguyễn Thị Liên',
        publicRole: 'Con dâu trưởng · Làm ruộng, nấu cỗ thuê',
        publicNote: '40 tuổi',
        assetNote: 'Chân dung Nguyễn Thị Liên',
        isCanonPendingSync: false,
      },
      {
        id: 'nv03',
        code: 'NV03',
        displayName: 'Trần Văn Dũng',
        publicRole: 'Con trai trưởng · Thợ xây',
        publicNote: '48 tuổi',
        assetNote: 'Chân dung Trần Văn Dũng',
        isCanonPendingSync: false,
      },
      {
        id: 'nv04',
        code: 'NV04',
        displayName: 'Trần Thị Hoa',
        publicRole: 'Con gái · Bán hàng online',
        publicNote: '38 tuổi',
        assetNote: 'Chân dung Trần Thị Hoa',
        isCanonPendingSync: false,
      },
      {
        id: 'nv05',
        code: 'NV05',
        displayName: 'Trần Văn Khang',
        publicRole: 'Con trai út · Công nhân ở Bắc Ninh',
        publicNote: '32 tuổi',
        assetNote: 'Chân dung Trần Văn Khang',
        isCanonPendingSync: false,
      },
      {
        id: 'nv06',
        code: 'NV06',
        displayName: 'Lê Bảo An',
        publicRole: 'Cháu ngoại · Bé Bi',
        publicNote: '8 tuổi',
        assetNote: 'Chân dung Lê Bảo An',
        isCanonPendingSync: false,
      },
      {
        id: 'nv07',
        code: 'NV07',
        displayName: 'Phạm Thị Nhài',
        publicRole: 'Hàng xóm, bạn thân của cụ Tần',
        publicNote: '70 tuổi',
        assetNote: 'Chân dung Phạm Thị Nhài',
        isCanonPendingSync: false,
      },
    ],
    playModesNotice: {
      supportedNow: 'Có thể chơi ngay · Chơi đơn',
      guestNote: 'Không cần đăng ký; tiến trình lưu theo phiên trình duyệt.',
      accountNote: 'Hỗ trợ lưu tiến trình trên thiết bị hiện tại.',
    },
    canonNotice: 'Toàn bộ nhân vật, tổ chức và địa danh cấp thôn, xã trong hồ sơ này đều hư cấu.',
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
