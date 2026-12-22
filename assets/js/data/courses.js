window.STAT2001_DATA = window.STAT2001_DATA || {};

/**
 * Danh sách học phần hiển thị trên trang Giảng dạy (teaching/index.html).
 *
 * THÊM MỘT MÔN MỚI: sao chép khối dưới đây, đổi thông tin và lưu file.
 * Trang Giảng dạy sẽ tự động render thêm dòng trong bảng và khối chi tiết.
 *
 * {
 *   code: 'MAMON',
 *   name: 'Tên học phần',
 *   nameEn: 'Course name (English)',
 *   credits: '03 tín chỉ',
 *   creditsDetail: '42 LT · 3 BT/TL · 90 tự học',
 *   term: 'Học kỳ',
 *   termDetail: 'Thời gian học',
 *   url: 'ma-mon/index.html',          // link tới cổng học liệu của môn
 *   description: 'Mô tả ngắn về môn học.',
 *   modules: [                          // bỏ mảng này nếu môn chưa có module
 *     { kicker: 'Module 01', title: 'Tên module', desc: 'Mô tả ngắn.', href: 'ma-mon/module.html' }
 *   ]
 * }
 */
window.STAT2001_DATA.courses = [
  {
    code: 'STAT2001',
    name: 'Thống kê trong kinh tế và kinh doanh',
    nameEn: 'Business Statistics',
    credits: '03 tín chỉ',
    creditsDetail: '42 LT · 3 BT/TL · 90 tự học',
    term: 'Spring 2026–2027',
    termDetail: '04/01 – 28/03/2027',
    url: 'stat2001/index.html',
    description: 'Môn học trang bị kiến thức nền tảng về thống kê ứng dụng trong kinh tế và kinh doanh: thu thập dữ liệu, thống kê mô tả, lý thuyết xác suất, các phân phối xác suất, ước lượng khoảng tin cậy, kiểm định giả thuyết, so sánh hai mẫu, ANOVA và kiểm định Chi bình phương. Sinh viên phát triển kỹ năng phân tích, diễn giải dữ liệu và hỗ trợ ra quyết định kinh doanh thực tiễn.',
    modules: [
      {
        kicker: 'Module 01',
        title: 'Đề cương học phần',
        desc: 'Mô tả học phần, chuẩn đầu ra CLO, cấu trúc đánh giá, nhiệm vụ người học và giáo trình tham khảo.',
        href: 'stat2001/syllabus.html'
      },
      {
        kicker: 'Module 02',
        title: 'Lịch giảng dạy',
        desc: 'Lịch 15 buổi lớp N06 và 21 buổi lớp N07, có bộ lọc theo lớp, từ khóa và liên kết trực tiếp tới slide.',
        href: 'stat2001/schedule.html'
      },
      {
        kicker: 'Module 03',
        title: 'Tài liệu chính thức',
        desc: '12 tệp chính thức gồm đề cương, tập bài tập và 10 bộ slide bài giảng Chương 1–11.',
        href: 'stat2001/materials.html'
      },
      {
        kicker: 'Module 04',
        title: 'Tài liệu bổ trợ & dữ liệu mở',
        desc: 'Kế hoạch giảng dạy, hướng dẫn thực hành Excel, bài giảng mở quốc tế và các nguồn dữ liệu kinh tế.',
        href: 'stat2001/resources.html'
      },
      {
        kicker: 'Module 05',
        title: 'Kiểm tra đầu vào',
        desc: 'Bài chẩn đoán 10 câu Xác suất – Thống kê THPT, tự chấm điểm và giải thích đáp án chi tiết.',
        href: 'stat2001/pretest.html'
      },
      {
        kicker: 'Module 06',
        title: 'Công cụ tính toán',
        desc: 'Máy tính thống kê mô tả kèm biểu đồ hộp Boxplot và bảng tra nhanh ước lượng, kiểm định Chương 8–11.',
        href: 'stat2001/calculator.html'
      },
      {
        kicker: 'Module 07',
        title: 'Ghi chú (Notes)',
        desc: 'Ghi chú và hình minh họa các thước đo thống kê mô tả cơ bản: Mean, Mode, Median, Standard Deviation, Variance, Range và Quartiles.',
        href: 'stat2001/note.html'
      }
    ]
  }
];
