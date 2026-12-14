import type { HowToPlayStep } from '@/types/case';

export const HOW_TO_PLAY_STEPS: HowToPlayStep[] = [
  {
    stepNumber: '01',
    title: 'Tiếp nhận hồ sơ vụ án',
    description:
      'Chọn vụ án đang mở trong danh mục, đọc bản tóm tắt công khai và nắm bối cảnh ban đầu cùng danh sách nhân vật liên quan.',
    detail: 'Mỗi vụ án là một hồ sơ độc lập, có nhịp điều tra và hệ thống tài liệu riêng.',
  },
  {
    stepNumber: '02',
    title: 'Kiểm tra & đối chiếu chứng cứ',
    description:
      'Đọc kỹ từng biên bản, ảnh hiện trường, nhật ký và lời khai được mở khóa ở giai đoạn hiện tại để tìm ra điểm bất nhất.',
    detail: 'Chứng cứ được mở dần theo tiến độ thực tế — không lộ trước nội dung các vòng sau.',
  },
  {
    stepNumber: '03',
    title: 'Lập luận & nộp kết quả nhiệm vụ',
    description:
      'Kết nối dữ kiện đã xác minh để trả lời yêu cầu của từng nhiệm vụ. Hệ thống kiểm định lập luận trực tiếp phía máy chủ.',
    detail: 'Đề cao suy luận dựa trên bằng chứng, hạn chế đoán mò ngẫu nhiên.',
  },
  {
    stepNumber: '04',
    title: 'Mở khóa lớp hồ sơ tiếp theo & khép án',
    description:
      'Hoàn thành toàn bộ nhiệm vụ để mở khóa hồ sơ cuối cùng, đối chiếu kết luận chính thức và lưu lại kết quả điều tra.',
    detail: 'Hỗ trợ chơi nhanh dạng Khách hoặc lưu lịch sử bền vững với Tài khoản ở các bản tới.',
  },
];
