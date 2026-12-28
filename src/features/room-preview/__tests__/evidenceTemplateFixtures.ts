/** Dữ liệu bịa cho năm mẫu chưa vụ nào dùng, theo dạng `data.pages`. */
export const UNUSED_TEMPLATE_FIXTURES: Record<string, unknown> = {
  'mau-hoa-don-dien-nuoc': {
    data: {
      pages: [[
        { t: 'title', text: 'Công ty Điện lực Mẫu', sub: 'Hóa đơn tiền điện · Kỳ 11/2026 · Mã KH PA0900' },
        { t: 'table', rows: [['Khách hàng', 'Nguyễn Văn A'], ['Địa chỉ', 'Căn 12, Khu Mẫu'], ['Số công tơ', 'CT-88213']] },
        { t: 'h', text: 'Chi tiết tiêu thụ' },
        { t: 'table', rows: [
          ['Bậc', 'Chỉ số cũ', 'Chỉ số mới', 'Sản lượng', 'Thành tiền'],
          ['Bậc 1', '1.204', '1.254', '50 kWh', '94.650đ'],
          ['Bậc 2', '1.254', '1.311', '57 kWh', '111.150đ'],
          ['Tổng cộng', '', '', '107 kWh', '205.800đ'],
        ] },
        { t: 'p', text: 'Sản lượng tăng 62% so với kỳ trước.' },
      ]],
    },
  },
  'mau-ve-dat-cho': {
    data: {
      pages: [[
        { t: 'title', text: 'Vé xe khách Sông Hương', sub: 'Mã vé SH-2111-90432' },
        { t: 'table', rows: [
          ['Hành khách', 'Phạm Văn D'], ['Khởi hành', 'Khu Mẫu · 22/11/2026 05:30'],
          ['Đến', 'Bến xe Miền Đông · 08:15'], ['Ghế', 'B07'], ['Giá vé', '185.000đ'], ['Trạng thái', 'Đã hủy'],
        ] },
        { t: 'h', text: 'Lịch sử' },
        { t: 'p', text: '21/11 20:55 đổi giờ. 21/11 23:12 yêu cầu hủy vé, hoàn 50%.' },
      ]],
    },
  },
  'mau-lich-ghi-chu': {
    data: {
      pages: [[
        { t: 'title', text: 'Lịch và ghi chú', sub: 'Thứ Bảy, 21/11/2026' },
        { t: 'table', rows: [
          ['09:00', 'Họp Ban Kiểm soát, phòng sinh hoạt cộng đồng'],
          ['20:30', 'Anh B ghé lấy hồ sơ'], ['22:00', 'Gặp C ở sảnh tầng 12'],
        ] },
        { t: 'h', text: 'Việc cần làm' },
        { t: 'p', text: 'Photo biên nhận sửa thang máy. Đưa C thẻ dự phòng.' },
      ]],
    },
  },
  'mau-trinh-duyet': {
    data: {
      pages: [[
        { t: 'title', text: 'Lịch sử duyệt web', sub: 'Máy tính của Nguyễn Văn A' },
        { t: 'table', rows: [
          ['Giờ', 'Trang', 'Địa chỉ'],
          ['21:02', 'Tìm kiếm: cách mở khóa số quên mã', 'tim-kiem.test/?q=mo-khoa-so'],
          ['21:09', 'Giờ tàu đêm cuối tuần', 'duongsat.test/gio-tau-dem-cuoi-tuan-khu-mau'],
        ] },
        { t: 'p', text: 'Ba mục đã xóa, khôi phục từ bộ nhớ đệm.' },
      ]],
    },
  },
  'mau-vi-tri-gps': {
    data: {
      pages: [[
        { t: 'title', text: 'Lịch sử vị trí · thiết bị của Nguyễn Văn A', sub: 'Ngày 21/11/2026' },
        { t: 'table', rows: [
          ['Giờ', 'Địa điểm', 'Sai số', 'Thời gian ở lại'],
          ['18:05', 'Chung cư Khu Mẫu', '±12 m', '31 phút'],
          ['18:36', 'Tạp hóa Cửa Hàng Mẫu', '±20 m', '6 phút'],
          ['19:10', 'Ngân hàng Mẫu (ATM)', '±25 m', '12 phút'],
        ] },
        { t: 'p', text: 'Không có dữ liệu từ 22:41 đến 07:45.' },
      ]],
    },
  },
  'mau-bang-tinh': {
    sheet: {
      fileName: 'so-chi-tieu-thang-11.xlsx',
      sheetName: 'Chi tiêu',
      activeCell: 'C3',
      formula: '=SUM(C2:C3)',
      columns: ['Ngày', 'Khoản mục', 'Số tiền', 'Ghi chú'],
      rows: [
        ['18/11', 'Bảo trì cửa từ', '1.200.000', 'Hóa đơn đủ'],
        ['21/11', 'Thanh toán tiền mặt', '18.500.000', 'Thiếu chứng từ'],
      ],
      highlightCells: ['C3'],
      note: 'Tệp trích xuất từ thư mục Tạm.',
    },
  },
  'mau-bai-bao': {
    article: {
      paperName: 'BÁO ĐÔ THỊ MẪU',
      section: 'Thời sự',
      date: '14/05/2016',
      issue: 'Số 412',
      headline: 'Cháy kho vật tư cũ bên bờ sông trong đêm mưa',
      subhead: 'Ngọn lửa bùng phát lúc rạng sáng khiến nhiều hồ sơ lưu trữ bị thiêu rụi.',
      byline: 'Phóng viên Trần B',
      paragraphs: [
        'Khoảng 2 giờ sáng ngày 13/05/2016, người dân sống gần khu vực bến cũ phát hiện khói đen bốc lên từ nhà kho số 4.',
        'Lực lượng cứu hỏa đã có mặt sau 15 phút và khống chế đám cháy trước khi lan sang khu dân cư liền kề.',
      ],
      note: 'Bản cắt lưu trong hộc bàn làm việc.',
    },
  },
};
