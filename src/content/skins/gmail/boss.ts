/** Fictional inbox, written for the disguise. Never derive it from a saved mailbox. */
export const BOSS_MAIL: { from: string; subject: string; snippet: string; daysAgo: number; time: string; unread?: boolean; count?: number }[] = [
  { from: 'Phòng Hành chính', subject: 'Lịch kiểm kê thiết bị quý này', snippet: 'Các bộ phận vui lòng rà soát danh sách và phản hồi trước chiều thứ Sáu.', daysAgo: 0, time: '10:42', unread: true },
  { from: 'Minh, Thảo', count: 4, subject: 'Re: Bản nháp kế hoạch quý', snippet: 'Mình đã cập nhật phần tiến độ, nhờ mọi người xem lại mục 3.', daysAgo: 0, time: '10:05', unread: true },
  { from: 'Bộ phận Kế toán', subject: 'Nhắc nộp đề nghị thanh toán', snippet: 'Hồ sơ gửi sau ngày 25 sẽ được chuyển sang kỳ thanh toán kế tiếp.', daysAgo: 0, time: '09:18' },
  { from: 'Thảo', subject: 'Biên bản họp đầu tuần', snippet: 'Gửi cả nhóm biên bản và danh sách việc cần làm sau buổi họp.', daysAgo: 0, time: '08:50' },
  { from: 'Đào tạo nội bộ', subject: 'Mời tham gia buổi chia sẻ quy trình mới', snippet: 'Buổi chia sẻ kéo dài 45 phút, có phần hỏi đáp ở cuối.', daysAgo: 1, time: '09:00' },
  { from: 'Minh', subject: 'Số liệu tổng hợp tháng trước', snippet: 'File đã được đối chiếu, các dòng cần xác nhận được tô vàng.', daysAgo: 1, time: '09:00' },
  { from: 'Hỗ trợ kỹ thuật', subject: 'Thông báo bảo trì hệ thống cuối tuần', snippet: 'Hệ thống tạm ngừng từ 22:00 thứ Bảy đến 02:00 Chủ nhật.', daysAgo: 1, time: '09:00' },
  { from: 'An, Minh', count: 2, subject: 'Re: Góp ý mẫu báo cáo', snippet: 'Đồng ý rút gọn phần mở đầu và thêm bảng so sánh.', daysAgo: 1, time: '09:00' },
  { from: 'Phòng Nhân sự', subject: 'Cập nhật ngày nghỉ phép còn lại', snippet: 'Anh chị kiểm tra số ngày phép và báo lại nếu có sai lệch.', daysAgo: 2, time: '09:00' },
  { from: 'An', subject: 'Checklist trước khi bàn giao', snippet: 'Danh sách gồm tài liệu, quyền truy cập và đầu mối liên hệ.', daysAgo: 2, time: '09:00' },
  { from: 'Phòng Hành chính', subject: 'Đăng ký phòng họp tuần sau', snippet: 'Vui lòng đăng ký trước 16:00 thứ Sáu để tiện sắp xếp.', daysAgo: 3, time: '09:00' },
  { from: 'Thảo, An', count: 3, subject: 'Re: Phân công chuẩn bị tài liệu', snippet: 'Mình nhận phần phụ lục, An kiểm tra lại số liệu giúp nhé.', daysAgo: 3, time: '09:00' },
];
