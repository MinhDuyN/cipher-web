import type {
  EvidenceConnection,
  PreviewConclusionOption,
  PreviewEvidenceItem,
  PreviewMission,
  PreviewSuspectOption,
} from '@/types/roomPreview';

/**
 * Independent UI preview mock data for /room-preview (Build 02.1).
 *
 * Canon & Security boundary:
 * - Strictly placeholder preview records for UX validation.
 * - Contains ZERO CASE_001 canon plot facts, character names, culprit identities,
 *   answer keys, future mission titles, or Owner Master Script content.
 */

export { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';

export const CONNECTION_LABEL_PRESETS: string[] = [
  'Khớp mốc thời gian',
  'Mâu thuẫn dữ kiện',
  'Cùng địa điểm',
  'Liên quan trực tiếp',
];

export const PREVIEW_CASE_HEADER = {
  caseCode: 'CASE_PREVIEW',
  caseTitle: 'HỒ SƠ MẪU PHÒNG ĐIỀU TRA',
  badge: 'STUDIO PREVIEW · MOCK DATA',
  currentStageLabel: 'Chặng 2 / 4',
  currentMissionTitle: 'Đối chiếu mốc thời gian tiếp cận khu vực hành lang (Mẫu xem trước)',
};

export const INITIAL_PREVIEW_MISSIONS: PreviewMission[] = [
  {
    id: 'm-01',
    stageNumber: 1,
    stageLabel: 'Chặng 1',
    status: 'completed',
    title: 'Tiếp nhận hồ sơ mở đầu (Mẫu xem trước)',
    objective:
      'Đọc biên bản ghi nhận ban đầu và kiểm tra ảnh tư liệu lối vào trong bộ dữ liệu mẫu.',
    completedNote: 'Đã xác nhận hoàn thành trong phiên Preview.',
    checklist: [
      { id: 'c-1a', label: 'Đọc biên bản ghi nhận ban đầu (PREV-01)', done: true },
      { id: 'c-1b', label: 'Kiểm tra ảnh hiện trường lối vào (PREV-02)', done: true },
    ],
  },
  {
    id: 'm-02',
    stageNumber: 2,
    stageLabel: 'Chặng 2 · Nhiệm vụ hiện tại',
    status: 'current',
    title: 'Đối chiếu mốc thời gian tiếp cận khu vực hành lang (Mẫu xem trước)',
    objective:
      'Ghim các chứng cứ liên quan lên bảng, tạo liên kết giữa nhật ký thời gian và tài liệu mẫu để kiểm chứng giả thuyết.',
    checklist: [
      { id: 'c-2a', label: 'Xem nhật ký thẻ từ tầng 04 (PREV-03)', done: true },
      { id: 'c-2b', label: 'Kiểm tra chứng cứ mới mở khóa (PREV-04 & PREV-05)', done: false },
      { id: 'c-2c', label: 'Tạo liên kết giữa các chứng cứ bằng Shift + Nhấp chuột', done: false },
    ],
  },
  {
    id: 'm-03',
    stageNumber: 3,
    status: 'locked',
    genericNotice: 'Chặng tiếp theo chưa được mở khóa',
  },
  {
    id: 'm-04',
    stageNumber: 4,
    status: 'locked',
    genericNotice: 'Chặng tiếp theo chưa được mở khóa',
  },
];

export const INITIAL_PREVIEW_EVIDENCE: PreviewEvidenceItem[] = [
  {
    id: 'prev-01',
    code: 'PREV-01',
    title: 'Biên bản ghi nhận ban đầu (Mẫu xem trước)',
    category: 'documents_records',
    status: 'PINNED',
    summary:
      'Tài liệu mẫu mô phỏng biên bản ghi nhận trạng thái cửa ra vào không có dấu vết cạy phá.',
    documentTypeLabel: 'Giấy tờ & biên bản · Mẫu xem trước',
    timestampLabel: '21:15 · Dữ liệu mẫu',
    visualHint: 'TÀI LIỆU LƯU TRỮ — MẪU PREVIEW (DOCUMENTARY SCAN)',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NỘI DUNG CANON CHÍNH THỨC]',
      'Ghi nhận ban đầu tại hiện trường mô phỏng: chốt khóa cửa chính ở trạng thái mở từ bên trong, bề mặt khung cửa không có vết trầy xước bất thường.',
      'Tài liệu này dùng để kiểm thử khả năng đọc văn bản, phóng to và ghim tài liệu trên Evidence Board Studio.',
    ],
    boardPosition: { x: 96, y: 92, rotation: -1.1 },
  },
  {
    id: 'prev-02',
    code: 'PREV-02',
    title: 'Ảnh hiện trường lối vào hành lang (Mẫu xem trước)',
    category: 'scene_photos',
    status: 'PINNED',
    summary:
      'Khung ảnh tư liệu mẫu minh họa góc chụp hiện trường theo phong cách Documentary Crime Photography.',
    documentTypeLabel: 'Hình ảnh hiện trường · Mẫu xem trước',
    timestampLabel: '21:28 · Dữ liệu mẫu',
    visualHint: 'ẢNH HIỆN TRƯỜNG MẪU — CHỜ ASSETS CHÍNH THỨC',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NỘI DUNG CANON CHÍNH THỨC]',
      'Ảnh tư liệu góc rộng ghi nhận khu vực hành lang và vị trí cánh cửa chính trong điều kiện ánh sáng tự nhiên.',
      'Khi bộ ảnh đã duyệt được tích hợp, khung này sẽ hiển thị ảnh tư liệu thực tế có hỗ trợ zoom.',
    ],
    boardPosition: { x: 452, y: 74, rotation: 1.0 },
  },
  {
    id: 'prev-03',
    code: 'PREV-03',
    title: 'Nhật ký truy cập thẻ từ tầng 04 (Mẫu xem trước)',
    category: 'logs_timeline',
    status: 'PINNED',
    summary:
      'Bảng trích xuất mốc thời gian mẫu ghi nhận lượt quẹt thẻ trong khung giờ buổi tối.',
    documentTypeLabel: 'Nhật ký & dữ liệu thời gian · Mẫu xem trước',
    timestampLabel: '20:40 – 21:20 · Dữ liệu mẫu',
    visualHint: 'TRÍCH XUẤT NHẬT KÝ THỜI GIAN — MẪU PREVIEW',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NỘI DUNG CANON CHÍNH THỨC]',
      '20:42:11 — Mã thẻ #A-04 — Trạng thái: Hợp lệ (Cửa hành lang)',
      '20:58:03 — Mã thẻ #B-02 — Trạng thái: Hợp lệ (Thang máy tầng 4)',
      '21:09:47 — Ghi nhận mở cửa thủ công từ phía trong — Không có tín hiệu thẻ.',
    ],
    boardPosition: { x: 274, y: 368, rotation: -0.6 },
  },
  {
    id: 'prev-04',
    code: 'PREV-04',
    title: 'Hồ sơ đối tượng thử nghiệm 01 (Mẫu xem trước)',
    category: 'character',
    status: 'NEW',
    summary:
      'Hồ sơ nhân vật thử nghiệm mới mở khóa để kiểm thử nhãn MỚI, danh mục mở rộng và thao tác ghim.',
    documentTypeLabel: 'Hồ sơ nhân vật · Mẫu xem trước',
    timestampLabel: 'Vừa mở khóa · Dữ liệu mẫu',
    visualHint: 'CHÂN DUNG TƯ LIỆU MẪU — ĐỐI TƯỢNG THỬ NGHIỆM 01',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NHÂN VẬT CANON CASE_001]',
      'Mã hồ sơ thử nghiệm: ĐT-MẪU-01.',
      'Ghi chú công khai mô phỏng: Có mặt trong khu vực lân cận khung giờ 20:45 và cung cấp lời khai ban đầu cần đối chiếu với nhật ký thời gian.',
    ],
    boardPosition: { x: 780, y: 112, rotation: 0.8 },
  },
  {
    id: 'prev-05',
    code: 'PREV-05',
    title: 'Ghi chú vật chứng thu giữ tại quầy (Mẫu xem trước)',
    category: 'other',
    status: 'NEW',
    summary:
      'Phiếu niêm phong vật chứng mẫu vừa mở khóa, sẵn sàng để xem trong Document Viewer hoặc ghim lên bảng.',
    documentTypeLabel: 'Khác · Mẫu xem trước',
    timestampLabel: 'Vừa mở khóa · Dữ liệu mẫu',
    visualHint: 'PHIẾU NIÊM PHONG VẬT CHỨNG — MẪU PREVIEW',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NỘI DUNG CANON CHÍNH THỨC]',
      'Mô tả vật chứng mẫu: Một mẩu giấy ghi chú thời gian giao nhận tài liệu có dấu mực mờ ở góc phải.',
      'Nhấn "Ghim lên bảng" để đưa thẻ này lên Evidence Board và thử nối liên kết bằng Shift + Nhấp chuột.',
    ],
    boardPosition: { x: 660, y: 365, rotation: -1.2 },
  },
  {
    id: 'prev-06',
    code: 'PREV-06',
    title: 'Hồ sơ đối tượng thử nghiệm 02 (Mẫu xem trước)',
    category: 'character',
    status: 'VIEWED',
    summary:
      'Hồ sơ nhân vật mẫu ở trạng thái đã xem (chưa ghim lên bảng) để kiểm thử trạng thái ĐÃ XEM.',
    documentTypeLabel: 'Hồ sơ nhân vật · Mẫu xem trước',
    timestampLabel: 'Đã xem · Dữ liệu mẫu',
    visualHint: 'CHÂN DUNG TƯ LIỆU MẪU — ĐỐI TƯỢNG THỬ NGHIỆM 02',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NHÂN VẬT CANON CASE_001]',
      'Mã hồ sơ thử nghiệm: ĐT-MẪU-02.',
      'Trạng thái mẫu: Đã đọc tài liệu gốc, có thể ghim lên bảng bất cứ lúc nào từ Thư viện chứng cứ.',
    ],
    boardPosition: { x: 960, y: 260, rotation: 0.5 },
  },
  {
    id: 'prev-07',
    code: 'PREV-07',
    title: 'Bản vẽ sơ đồ khóa cửa cơ học (Mẫu xem trước)',
    category: 'technical_docs',
    status: 'VIEWED',
    summary:
      'Tài liệu kỹ thuật mẫu mô tả nguyên lý hoạt động của chốt khóa cơ học trong hệ thống cửa.',
    documentTypeLabel: 'Tài liệu kỹ thuật · Mẫu xem trước',
    timestampLabel: 'Đã xem · Dữ liệu mẫu',
    visualHint: 'SƠ ĐỒ KỸ THUẬT MẪU — CHỜ TÀI LIỆU CHÍNH THỨC',
    previewContent: [
      '[DỮ LIỆU MẪU PREVIEW — KHÔNG PHẢI NỘI DUNG CANON CHÍNH THỨC]',
      'Tài liệu kỹ thuật minh họa cách chốt khóa bên trong hoạt động độc lập với bộ đọc thẻ từ bên ngoài.',
    ],
    boardPosition: { x: 820, y: 410, rotation: 0.4 },
  },
  {
    id: 'prev-08',
    code: 'PREV-08',
    title: 'Biên bản khám nghiệm mẫu (Chưa mở khóa)',
    category: 'forensic_exam',
    status: 'LOCKED',
    summary: 'Tài liệu chưa được mở khóa ở chặng hiện tại.',
    documentTypeLabel: 'Hồ sơ khám nghiệm · Chưa mở khóa',
    timestampLabel: 'Chưa mở khóa',
    visualHint: 'CHỨNG CỨ CHƯA ĐƯỢC MỞ KHÓA',
    previewContent: [],
    boardPosition: { x: 0, y: 0, rotation: 0 },
  },
  {
    id: 'prev-09',
    code: 'PREV-09',
    title: 'Dữ liệu kỹ thuật bổ sung (Chưa mở khóa)',
    category: 'technical_docs',
    status: 'LOCKED',
    summary: 'Tài liệu chưa được mở khóa ở chặng hiện tại.',
    documentTypeLabel: 'Tài liệu kỹ thuật · Chưa mở khóa',
    timestampLabel: 'Chưa mở khóa',
    visualHint: 'CHỨNG CỨ CHƯA ĐƯỢC MỞ KHÓA',
    previewContent: [],
    boardPosition: { x: 0, y: 0, rotation: 0 },
  },
];

export const INITIAL_PREVIEW_CONNECTIONS: EvidenceConnection[] = [
  {
    id: 'conn-1',
    fromId: 'prev-01',
    toId: 'prev-03',
    label: 'Khớp mốc thời gian',
  },
  {
    id: 'conn-2',
    fromId: 'prev-02',
    toId: 'prev-03',
    label: 'Cùng địa điểm',
  },
];

export const PREVIEW_SUSPECT_OPTIONS: PreviewSuspectOption[] = [
  {
    id: 'suspect-preview-1',
    code: 'ĐT-MẪU-01',
    label: 'Đối tượng thử nghiệm 01 (Xem trước)',
    roleNote: 'Lựa chọn mẫu kiểm thử giao diện kết luận',
  },
  {
    id: 'suspect-preview-2',
    code: 'ĐT-MẪU-02',
    label: 'Đối tượng thử nghiệm 02 (Xem trước)',
    roleNote: 'Lựa chọn mẫu kiểm thử giao diện kết luận',
  },
  {
    id: 'suspect-preview-3',
    code: 'ĐT-MẪU-03',
    label: 'Đối tượng thử nghiệm 03 (Xem trước)',
    roleNote: 'Lựa chọn mẫu kiểm thử giao diện kết luận',
  },
];

export const PREVIEW_CONCLUSION_OPTIONS: PreviewConclusionOption[] = [
  {
    id: 'concl-preview-1',
    code: 'KL-MẪU-A',
    label: 'Mâu thuẫn mốc thời gian tiếp cận (Mẫu xem trước)',
    description: 'Đối chiếu dữ liệu thời gian cho thấy có sự sai lệch so với lời khai mẫu.',
  },
  {
    id: 'concl-preview-2',
    code: 'KL-MẪU-B',
    label: 'Liên hệ với cơ chế mở cửa từ bên trong (Mẫu xem trước)',
    description: 'Chứng cứ mẫu gợi ý cửa được mở thủ công mà không dùng thẻ từ.',
  },
  {
    id: 'concl-preview-3',
    code: 'KL-MẪU-C',
    label: 'Trùng khớp vị trí xuất hiện tại khu vực hành lang (Mẫu xem trước)',
    description: 'Nhiều nguồn tư liệu mẫu cùng ghi nhận sự hiện diện tại một khung giờ.',
  },
];
