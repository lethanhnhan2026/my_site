# stat2001_site

Website cá nhân học thuật của **Lê Thanh Nhàn** — Khoa Đại Cương, Trường Đại học CMC.

## Cấu trúc

```text
.
├── index.html                      # Trang chủ — giới thiệu tác giả + liên hệ (JSON-LD Person)
├── teaching/
│   ├── index.html                  # Giảng dạy (Teaching) — danh sách học phần (SSR + courses.js)
│   └── stat2001/                   # Học phần STAT2001 (nằm trong Giảng dạy)
│       ├── index.html              # Tổng quan học phần (JSON-LD Course)
│       ├── syllabus.html           # Đề cương
│       ├── schedule.html           # Lịch giảng dạy N06/N07 (tìm không dấu, lưu lớp đang chọn)
│       ├── materials.html          # Tài liệu chính thức (12 tệp)
│       ├── resources.html          # Tài liệu bổ trợ & dữ liệu mở
│       ├── pretest.html            # Kiểm tra đầu vào (tự lưu nháp phiên + chấm điểm)
│       └── calculator.html         # Công cụ tính toán + Boxplot SVG + bảng tra
├── others.html                     # Khác (Others)
├── teaching.html                   # Redirect → teaching/index.html
├── 404.html                        # Trang báo lỗi 404 tự nhận diện đường dẫn
├── robots.txt                      # Quy tắc crawler + trỏ sitemap.xml
├── sitemap.xml                     # Sơ đồ trang cho công cụ tìm kiếm
├── assets/
│   ├── css/styles.css              # Stylesheet học thuật tối giản (tabular-nums, print, a11y)
│   ├── fonts/                      # Be Vietnam Pro + Lora tự host (preload các weight chính)
│   ├── img/favicon.svg             # Favicon SVG học thuật
│   ├── js/                         # Shell dùng chung, tiện ích chuẩn hóa tiếng Việt & module
│   └── vendor/katex/               # KaTeX cục bộ (chỉ nạp ở 4 trang có công thức toán)
├── .opencode/skills/               # Skill hỗ trợ phát triển (không deploy ra Pages)
└── .github/workflows/pages.yml     # CI kiểm tra (JS/UTF-8/link/XML) + deploy thư mục _site
```

## Chạy thử

```bash
python3 -m http.server 8000   # mở http://localhost:8000/
```

## Deploy

Push lên nhánh `main`, chọn **Settings → Pages → Source = GitHub Actions**. Workflow sẽ tự động:
1. Kiểm tra cú pháp toàn bộ JavaScript (`node --check`), mã hóa UTF-8 không BOM, cấu trúc `sitemap.xml`, liên kết nội bộ và `rel="noopener"` cho liên kết mở tab mới.
2. Đóng gói riêng các tệp public vào `_site/` (loại trừ `.opencode/`, `.github/`, `README.md`) rồi deploy lên GitHub Pages.

## Ghi chú kỹ thuật

- **Hiệu năng & CLS**: Header, breadcrumb (`<nav aria-label="Đường dẫn">`), sidebar học phần và footer được pre-render sẵn trong HTML để đạt CLS bằng 0 và vẫn hoạt động khi tắt JavaScript; các script `site-header.js`, `site-course-info.js`, `site-footer.js` giữ đồng bộ không gây nháy giao diện. KaTeX chỉ được tải ở 4 trang thực sự có công thức (`schedule.html`, `materials.html`, `pretest.html`, `calculator.html`).
- **Tiện ích học liệu**: Tìm kiếm lịch học và tài liệu hỗ trợ tiếng Việt không dấu; bài kiểm tra đầu vào tự lưu nháp trong phiên (`sessionStorage`); máy tính thống kê hỗ trợ dán cột từ Excel có dấu phẩy thập phân, tính thêm Tổng & Mốt, chống chồng nhãn Boxplot và sao chép kết quả dạng bảng.
- **Thêm học phần mới**: Thêm một mục mới trong `assets/js/data/courses.js` — trang `teaching/index.html` sẽ tự render thêm dòng trong bảng và khối chi tiết học phần.
