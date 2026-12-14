import type { CaseDetail, CaseSummary } from '@/types/case';

/**
 * Build 01 mock catalogue data.
 *
 * Security & Canon rules:
 * - Public, non-spoiler metadata only.
 * - Never place Owner Master Script, answer keys, hidden motives,
 *   culprit identities, or locked evidence content in frontend data.
 * - CASE_001 canon: v2.2 Final Production Lock (6 characters, 4 missions, 13 evidence items).
 *   Character slots remain placeholders until approved public profiles are synced.
 */
export const MOCK_CASE_DETAILS: CaseDetail[] = [
  {
    id: 'case-001',
    slug: 'case-001',
    code: 'CASE_001',
    title: 'Hồ sơ P.1204',
    subtitle: 'THE UNLOCKED DOOR',
    version: 'v2.2 — Final Production Lock',
    status: 'preview',
    difficulty: 'standard',
    locationLabel: 'Hồ sơ lưu trữ đô thị — Việt Nam',
    eraLabel: 'Điều tra tài liệu thực tế',
    teaser:
      'Một cánh cửa không có dấu vết cạy phá. Sáu con người nằm trong vòng đối chiếu. Từng lớp tài liệu và chứng cứ sẽ chỉ được mở ra khi lập luận của bạn đứng vững.',
    coverCaption: 'Hồ sơ vụ án đầu tiên thuộc hệ thống Cipher',
    coverAssetHint:
      'Ảnh bìa hồ sơ đang được hoàn thiện theo chuẩn Documentary Photography (16:10)',
    featured: true,
    tags: ['Hồ sơ mở đầu', 'Suy luận chứng cứ', 'Chơi đơn'],
    metrics: {
      characterCount: 6,
      missionCount: 4,
      evidenceCount: 13,
      estimatedDuration: '45–75 phút',
    },
    publicBriefing: [
      'Hồ sơ P.1204 là một cuộc điều tra nhiều tầng, nơi mọi kết luận đều phải dựa trên dữ kiện xác thực thay vì phỏng đoán cảm tính.',
      'Trong quá trình điều tra, bạn sẽ tiếp cận hồ sơ công khai ban đầu, phân tích lời khai, đối chiếu các chi tiết kỹ thuật và hoàn thành từng nhiệm vụ để mở khóa các lớp tài liệu tiếp theo.',
      'Toàn bộ chứng cứ bị khóa, đáp án và diễn biến về sau đều được bảo vệ phía máy chủ và chỉ mở ra theo đúng tiến trình điều tra hợp lệ.',
    ],
    investigationScope: [
      '4 nhiệm vụ điều tra nối tiếp theo tiến trình mở khóa từng bước.',
      '13 mục chứng cứ lưu trữ (EV001–EV013) được giải mã và đối chiếu dần theo từng giai đoạn.',
      '6 hồ sơ nhân vật liên quan cần được kiểm chứng lời khai và mối liên hệ.',
      'Hệ thống đánh giá suy luận dựa trên bằng chứng — không dựa vào đoán ngẫu nhiên.',
    ],
    publicCharacters: [
      {
        id: 'char-01',
        code: 'NV-01',
        displayName: 'Hồ sơ nhân vật 01',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
      {
        id: 'char-02',
        code: 'NV-02',
        displayName: 'Hồ sơ nhân vật 02',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
      {
        id: 'char-03',
        code: 'NV-03',
        displayName: 'Hồ sơ nhân vật 03',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
      {
        id: 'char-04',
        code: 'NV-04',
        displayName: 'Hồ sơ nhân vật 04',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
      {
        id: 'char-05',
        code: 'NV-05',
        displayName: 'Hồ sơ nhân vật 05',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
      {
        id: 'char-06',
        code: 'NV-06',
        displayName: 'Hồ sơ nhân vật 06',
        publicRole: 'Hồ sơ đang hoàn thiện',
        publicNote:
          'Thông tin giới thiệu công khai của nhân vật này đang được hoàn thiện và sẽ được cập nhật trước khi mở điều tra.',
        assetNote: 'Chân dung sẽ được cập nhật (3:4)',
        isCanonPendingSync: true,
      },
    ],
    playModesNotice: {
      supportedNow: 'Chế độ xem trước (Preview) — Gameplay điều tra đang được phát triển.',
      guestNote:
        'Chế độ Khách (Guest Solo): Bắt đầu nhanh không cần đăng ký; tiến trình tạm thời gắn với phiên trình duyệt.',
      accountNote:
        'Chế độ Tài khoản (Account Solo): Lưu lịch sử điều tra bền vững, thời gian hoàn thành và xem lại hồ sơ đã khép.',
    },
    canonNotice:
      'Tuân thủ nghiêm ngặt CASE_001 v2.2 — Final Production Lock. Trang này chỉ hiển thị thông tin công khai không chứa spoiler.',
  },
  {
    id: 'case-002',
    slug: 'case-002',
    code: 'CASE_002',
    title: 'HỒ SƠ ĐANG PHÁT TRIỂN #02',
    subtitle: 'HỒ SƠ MẬT',
    status: 'coming_soon',
    difficulty: 'challenging',
    locationLabel: 'Kho lưu trữ Cipher',
    eraLabel: 'Lộ trình danh mục 5–10 vụ án',
    teaser:
      'Hồ sơ điều tra tiếp theo đang trong giai đoạn biên tập kịch bản và kiểm định hệ thống chứng cứ độc lập.',
    coverCaption: 'Chưa công bố nội dung',
    coverAssetHint: 'HỒ SƠ ĐANG NIÊM PHONG — CHƯA PHÁT HÀNH (16:10)',
    tags: ['Sắp ra mắt', 'Chơi đơn'],
    metrics: {
      estimatedDuration: 'Đang cập nhật',
    },
    publicBriefing: [
      'Hồ sơ này thuộc lộ trình phát hành 5–10 vụ án độc lập trên cùng một nền tảng điều tra dùng chung của Cipher.',
    ],
    investigationScope: ['Nội dung và phạm vi điều tra sẽ được công bố sau khi hoàn tất thẩm định.'],
    publicCharacters: [],
    playModesNotice: {
      supportedNow: 'Chưa mở điều tra',
      guestNote: 'Hỗ trợ Guest Solo khi phát hành.',
      accountNote: 'Hỗ trợ Account Solo và lưu lịch sử khi phát hành.',
    },
  },
  {
    id: 'case-003',
    slug: 'case-003',
    code: 'CASE_003',
    title: 'HỒ SƠ ĐANG PHÁT TRIỂN #03',
    subtitle: 'HỒ SƠ MẬT',
    status: 'coming_soon',
    difficulty: 'challenging',
    locationLabel: 'Kho lưu trữ Cipher',
    eraLabel: 'Lộ trình danh mục 5–10 vụ án',
    teaser:
      'Vụ án mới tập trung vào đối chiếu mốc thời gian và hồ sơ kỹ thuật nhiều lớp. Đang hoàn thiện thiết kế tài liệu.',
    coverCaption: 'Chưa công bố nội dung',
    coverAssetHint: 'HỒ SƠ ĐANG NIÊM PHONG — CHƯA PHÁT HÀNH (16:10)',
    tags: ['Sắp ra mắt', 'Đối chiếu mốc thời gian'],
    metrics: {
      estimatedDuration: 'Đang cập nhật',
    },
    publicBriefing: [
      'Hồ sơ này đang trong giai đoạn chuẩn bị kịch bản và hệ thống chứng cứ.',
    ],
    investigationScope: ['Nội dung sẽ được công bố khi hồ sơ hoàn tất thẩm định.'],
    publicCharacters: [],
    playModesNotice: {
      supportedNow: 'Chưa mở điều tra',
      guestNote: 'Hỗ trợ Guest Solo khi phát hành.',
      accountNote: 'Hỗ trợ Account Solo và lưu lịch sử khi phát hành.',
    },
  },
  {
    id: 'case-004',
    slug: 'case-004',
    code: 'CASE_004',
    title: 'HỒ SƠ ĐANG PHÁT TRIỂN #04',
    subtitle: 'HỒ SƠ MẬT',
    status: 'coming_soon',
    difficulty: 'advanced',
    locationLabel: 'Kho lưu trữ Cipher',
    eraLabel: 'Lộ trình danh mục 5–10 vụ án',
    teaser:
      'Hồ sơ điều tra nâng cao với nhiều tuyến tài liệu đan xen, được thiết kế cho người chơi đã quen phương pháp phân tích của Cipher.',
    coverCaption: 'Chưa công bố nội dung',
    coverAssetHint: 'HỒ SƠ ĐANG NIÊM PHONG — CHƯA PHÁT HÀNH (16:10)',
    tags: ['Sắp ra mắt', 'Nâng cao'],
    metrics: {
      estimatedDuration: 'Đang cập nhật',
    },
    publicBriefing: [
      'Hồ sơ điều tra nâng cao đang trong giai đoạn nghiên cứu và biên soạn.',
    ],
    investigationScope: ['Nội dung sẽ được công bố khi hồ sơ hoàn tất thẩm định.'],
    publicCharacters: [],
    playModesNotice: {
      supportedNow: 'Chưa mở điều tra',
      guestNote: 'Hỗ trợ Guest Solo khi phát hành.',
      accountNote: 'Hỗ trợ Account Solo và lưu lịch sử khi phát hành.',
    },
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
