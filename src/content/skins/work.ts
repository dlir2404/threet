/** Fictional work items, written for the disguise: issues, chats and tasks of the boss screens. */
export interface Work { author: string; title: string; body: string; daysAgo: number; hour: number; minute: number; replies?: string; tag?: string }
export const BOSS_WORK: Work[] = [
  { author: 'Jordan Lee', title: 'Update the timeline of the quarterly plan', body: 'Two milestones moved to the following week. Please check section 3 before the review.', daysAgo: 0, hour: 9, minute: 12, replies: '4', tag: 'planning' },
  { author: 'Sam Taylor', title: 'Export fails when a report has no rows', body: 'The export button should be disabled, or the file should contain the header row only.', daysAgo: 0, hour: 8, minute: 47, replies: '2', tag: 'bug' },
  { author: 'Alex Morgan', title: 'Shorter introduction for the report template', body: 'A comparison table on the first page would make the document easier to read.', daysAgo: 0, hour: 8, minute: 5, tag: 'documentation' },
  { author: 'Robin Clark', title: 'Dates are shown in the wrong time zone on the summary page', body: 'Seen for offices outside the main region. The detail page is correct.', daysAgo: 1, hour: 17, minute: 30, replies: '7', tag: 'bug' },
  { author: 'Casey Brown', title: 'Add a filter for archived projects', body: 'The list has grown long. Hiding archived projects by default would help.', daysAgo: 1, hour: 14, minute: 20, replies: '1', tag: 'enhancement' },
  { author: 'Jordan Lee', title: 'Checklist for the handover between teams', body: 'The list covers documents, access and contact persons for each area.', daysAgo: 2, hour: 11, minute: 2, replies: '3', tag: 'planning' },
  { author: 'Sam Taylor', title: 'Review access rights of shared folders', body: 'Owners should confirm who still needs access before the end of the month.', daysAgo: 3, hour: 15, minute: 41, tag: 'operations' },
  { author: 'Robin Clark', title: 'Notification e-mails arrive twice', body: 'It happens when a task has both an owner and a reviewer.', daysAgo: 4, hour: 10, minute: 18, replies: '5', tag: 'bug' },
  { author: 'Alex Morgan', title: 'Collect feedback on the new approval process', body: 'Three teams have answered so far. The form stays open until Friday.', daysAgo: 6, hour: 9, minute: 33, replies: '2', tag: 'planning' },
  { author: 'Casey Brown', title: 'Loading the dashboard takes too long in the morning', body: 'Most of the time is spent on the first chart. It could be loaded later.', daysAgo: 8, hour: 9, minute: 6, replies: '9', tag: 'performance' },
];

/** The same for skins with a Vietnamese interface. As many as above: the selection counts on it. */
export const BOSS_WORK_VI: Work[] = [
  { author: 'Nhóm Kế hoạch', title: 'Cập nhật tiến độ kế hoạch quý', body: 'Hai mốc đã dời sang tuần sau. Mọi người xem lại mục 3 trước buổi họp nhé.', daysAgo: 0, hour: 9, minute: 12, replies: '4' },
  { author: 'Phòng Kế toán', title: 'Mẫu đề nghị thanh toán mới', body: 'Từ tháng này dùng mẫu có thêm cột mã dự án. Phiếu theo mẫu cũ vẫn nhận đến hết tuần.', daysAgo: 0, hour: 8, minute: 47, replies: '2' },
  { author: 'Minh', title: 'Tóm tắt biên bản họp thành 5 ý chính', body: 'Năm ý gồm: tiến độ, ngân sách, nhân sự, rủi ro và việc cần làm trong tuần tới.', daysAgo: 0, hour: 8, minute: 5 },
  { author: 'Thảo', title: 'Lỗi công thức ở cột tổng của báo cáo', body: 'Công thức đang bỏ sót dòng cuối. Mở rộng vùng tính thêm một dòng là đúng.', daysAgo: 1, hour: 17, minute: 30, replies: '7' },
  { author: 'Nhóm Dự án', title: 'Danh sách việc cần bàn giao', body: 'Danh sách gồm tài liệu, quyền truy cập và người phụ trách từng phần.', daysAgo: 1, hour: 14, minute: 20, replies: '1' },
  { author: 'Phòng Nhân sự', title: 'Lịch đào tạo nội bộ tháng này', body: 'Có ba buổi, mỗi buổi 90 phút. Đăng ký trước thứ Sáu để sắp phòng.', daysAgo: 2, hour: 11, minute: 2, replies: '3' },
  { author: 'Hùng', title: 'Viết email nhắc nộp báo cáo tuần', body: 'Nội dung ngắn gọn, nêu hạn nộp và nơi lưu tệp, giọng lịch sự.', daysAgo: 3, hour: 15, minute: 41 },
  { author: 'Lan', title: 'So sánh ba phương án thuê máy chiếu', body: 'Phương án hai rẻ hơn khi dùng trên bốn buổi mỗi tháng.', daysAgo: 4, hour: 10, minute: 18, replies: '5' },
  { author: 'Nhóm Vận hành', title: 'Kiểm tra quyền truy cập thư mục chung', body: 'Người phụ trách xác nhận ai còn cần quyền trước cuối tháng.', daysAgo: 6, hour: 9, minute: 33, replies: '2' },
  { author: 'Minh', title: 'Gợi ý bố cục cho tài liệu hướng dẫn', body: 'Nên bắt đầu bằng bảng tóm tắt, sau đó đến từng bước và phần câu hỏi thường gặp.', daysAgo: 8, hour: 9, minute: 6, replies: '9' },
];
