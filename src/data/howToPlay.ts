import type { HowToPlayStep } from '@/types/case';

export const HOW_TO_PLAY_STEPS: HowToPlayStep[] = [
  {
    stepNumber: '01',
    title: 'Khởi đầu từ dữ kiện công khai',
    description:
      'Chọn một vụ án đang mở, đọc bản tin nhanh và xác định ba điều: nơi sự việc xảy ra, ai có mặt, và điều gì đã thay đổi.',
    detail: 'Mỗi hồ sơ đi theo một mạch điều tra riêng, với nhân vật và tài liệu được mở theo từng chặng.',
  },
  {
    stepNumber: '02',
    title: 'Đọc chậm để phát hiện khoảng trống',
    description:
      'Đối chiếu thời gian, địa điểm, lời khai và hiện trạng vật chứng. Ghi lại điều không khớp thay vì vội kết luận.',
    detail: 'Mục tiêu của chặng này là tìm câu chưa được trả lời, không phải khoanh khu vực nghi phạm.',
  },
  {
    stepNumber: '03',
    title: 'Ghép bằng chứng thành lập luận',
    description:
      'Nối ít nhất hai dữ kiện độc lập để trả lời câu hỏi của nhiệm vụ. Chọn bằng chứng chỉ khi hồ sơ thực sự hỗ trợ lập luận.',
    detail: 'Hệ thống kiểm tra kết quả và lý do nộp, nên một câu đúng không phải lúc nào cũng đủ.',
  },
  {
    stepNumber: '04',
    title: 'Thu hẹp nghi phạm & hoàn tất vụ án',
    description:
      'Mỗi lần trả lời có căn cứ sẽ mở thêm một lát cắt mới. Tiếp tục loại trừ các giả thuyết mâu thuẫn cho đến khi chốt lời giải cuối.',
    detail: 'Mỗi lớp mới được mở từ tiến trình của bạn; kết quả điều tra được lưu lại để xem lại.',
  },
];
