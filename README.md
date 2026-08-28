# SASUCO Learning Hub - Hệ Thống Quản Lý Trung Tâm Đào Tạo

Hệ thống quản trị và điều phối vận hành đào tạo chuyên nghiệp cho trung tâm học tập Sasuco: Quản lý hồ sơ (Giảng viên, Học viên, Phòng học), vòng đời khóa/lớp học, thuật toán tự động ngăn chặn xung đột lịch dạy, Dashboard Giám đốc và xuất báo cáo Excel chuẩn tiếng Việt.

---

## 🛠️ Hướng Dẫn Cài Đặt & Chạy Ứng Dụng

### Yêu Cầu Môi Trường:
- **Node.js**: Phiên bản 18.0 trở lên.
- **npm** / **yarn** / **pnpm**.

### 1. Cài đặt các gói phụ thuộc:
```bash
npm install
```

### 2. Khởi chạy môi trường phát triển (Dev Server):
```bash
npm run dev
```
👉 Truy cập ứng dụng tại: `http://localhost:5173/`

### 3. Đóng gói bản chạy thực tế (Production Build):
```bash
npm run build
```

---

## 🏛️ Mô Tả Kiến Trúc Hệ Thống

Hệ thống được phát triển theo mô hình Single Page Application (SPA) phân lớp rõ ràng, tối ưu trải nghiệm và an toàn dữ liệu với React 19, TypeScript và Tailwind CSS:

1. **Presentation Layer (Giao diện & Điều khiển):** Tổ chức theo mô-đun nghiệp vụ độc lập (`lecturers`, `students`, `classrooms`, `classes`, `dashboard`, `timetable`) cùng các thành phần dùng chung (`Modal`, `Pagination`, `StatusBadge`, `ToastContext`).
2. **Domain & Business Logic Layer (Nghiệp vụ cốt lõi):**
   - `conflictService`: Thuật toán thời gian thực phát hiện và ngăn chặn mọi xung đột lịch dạy của giảng viên, trùng phòng học và vượt sức chứa lớp.
   - `validationService`: Xác thực tính hợp lệ và an toàn của dữ liệu đầu vào.
   - `exportService`: Kết xuất báo cáo danh sách học viên và lịch giảng dạy ra định dạng XML Spreadsheet UTF-8 chuẩn Microsoft Excel.
3. **Data Access Layer (Lưu trữ dữ liệu):** `storageService` trừu tượng hóa tầng dữ liệu, đồng bộ liên tục với LocalStorage, đảm bảo toàn vẹn ràng buộc và lưu vết lịch sử thay đổi (Audit Trail).
