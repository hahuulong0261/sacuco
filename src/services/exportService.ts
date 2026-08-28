import type { ClassGroup } from '../types/course';
import type { Lecturer } from '../types/lecturer';
import type { Student } from '../types/student';

class ExportService {
  /**
   * Helper to trigger a browser file download
   */
  private downloadFile(content: string, fileName: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Translate status to Vietnamese human readable string
   */
  private getStatusLabel(status: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'Hoạt động';
      case 'TEMPORARILY_PAUSED':
        return 'Tạm ngừng (Ốm/Nghỉ)';
      case 'INACTIVE':
        return 'Ngừng hẳn / Bảo lưu';
      case 'DELETED':
        return 'Đã xoá';
      case 'DRAFT':
        return 'Dự thảo';
      case 'ENROLLING':
        return 'Đang tuyển sinh';
      case 'OPENED':
        return 'Đã khai giảng (Đang học)';
      case 'COMPLETED':
        return 'Đã kết thúc (Hoàn thành)';
      case 'CANCELLED':
        return 'Đã huỷ lớp';
      default:
        return status;
    }
  }

  private getDayLabel(dayOfWeek: number): string {
    if (dayOfWeek === 0) return 'Chủ Nhật';
    return `Thứ ${dayOfWeek + 1}`;
  }

  /**
   * BÁO CÁO 1: Xuất danh sách học viên của một khoá/lớp học (.xls format)
   */
  exportClassStudentsToExcel(
    cls: ClassGroup,
    students: Student[],
    exportedBy: string = 'Ban Giám Đốc / Quản trị viên'
  ) {
    const enrolledStudents = students.filter((s) => cls.enrolledStudentIds.includes(s.id));
    const exportTime = new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'full',
      timeStyle: 'medium',
    }).format(new Date());

    const daysText = cls.daysOfWeek.map((d) => this.getDayLabel(d)).join(', ');

    const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>DanhSachHocVien</x:Name>
          <x:WorksheetOptions>
            <x:DisplayGridlines/>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; font-size: 13px; }
    .header-title { font-size: 16px; font-weight: bold; color: #1e3a8a; text-align: center; }
    .header-sub { font-size: 12px; color: #475569; text-align: center; }
    .meta-table { margin-bottom: 15px; width: 100%; border-collapse: collapse; }
    .meta-table td { padding: 4px 8px; font-size: 12px; }
    .meta-label { font-weight: bold; color: #334155; width: 180px; }
    .data-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .data-table th { background-color: #4f46e5; color: #ffffff; font-weight: bold; text-align: center; padding: 10px 8px; border: 1px solid #3730a3; }
    .data-table td { padding: 8px; border: 1px solid #cbd5e1; vertical-align: middle; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .status-active { color: #15803d; font-weight: 600; }
    .status-paused { color: #b45309; font-weight: 600; }
    .footer { margin-top: 20px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <div style="text-align: center; margin-bottom: 10px;">
    <h3 style="margin: 0; color: #4338ca; text-transform: uppercase;">TRUNG TÂM ĐÀO TẠO & HỌC TẬP SASUCO (LEARNING HUB)</h3>
    <h2 class="header-title" style="margin-top: 5px;">BÁO CÁO DANH SÁCH HỌC VIÊN LỚP HỌC</h2>
    <div class="header-sub">Mã báo cáo: EXP-STU-${cls.code}-${Date.now().toString().slice(-6)} | Ngày xuất: ${exportTime}</div>
  </div>

  <table class="meta-table">
    <tr>
      <td class="meta-label">Tên lớp học:</td>
      <td style="font-weight: bold; color: #1e293b;">${cls.name}</td>
      <td class="meta-label">Mã lớp:</td>
      <td style="font-weight: bold; font-family: monospace;">${cls.code}</td>
    </tr>
    <tr>
      <td class="meta-label">Chương trình / Khóa học:</td>
      <td>${cls.courseTitle}</td>
      <td class="meta-label">Trạng thái lớp:</td>
      <td><strong>${this.getStatusLabel(cls.status)}</strong></td>
    </tr>
    <tr>
      <td class="meta-label">Giảng viên phụ trách:</td>
      <td><strong>${cls.lecturerName}</strong></td>
      <td class="meta-label">Phòng học & Vị trí:</td>
      <td>${cls.classroomName}</td>
    </tr>
    <tr>
      <td class="meta-label">Lịch học chi tiết:</td>
      <td>${daysText} (${cls.startTime} - ${cls.endTime})</td>
      <td class="meta-label">Thời gian đào tạo:</td>
      <td>${cls.startDate} → ${cls.endDate} (${cls.totalLessons} buổi)</td>
    </tr>
    <tr>
      <td class="meta-label">Sĩ số hiện tại:</td>
      <td><strong style="color: #4338ca;">${enrolledStudents.length}</strong> / ${cls.classroomCapacity} Học viên (Tối thiểu: ${cls.minStudents} HV)</td>
      <td class="meta-label">Người xuất báo cáo:</td>
      <td>${exportedBy}</td>
    </tr>
  </table>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 40px;">STT</th>
        <th style="width: 90px;">Mã Học Viên</th>
        <th style="width: 180px;">Họ và Tên</th>
        <th style="width: 180px;">Email Liên Hệ</th>
        <th style="width: 110px;">Số Điện Thoại</th>
        <th style="width: 90px;">Ngày Sinh</th>
        <th style="width: 70px;">Giới Tính</th>
        <th style="width: 130px;">Trạng Thái Học Viên</th>
        <th style="width: 130px;">Trạng Thái Đăng Ký</th>
        <th>Ghi Chú</th>
      </tr>
    </thead>
    <tbody>
      ${
        enrolledStudents.length === 0
          ? `<tr><td colspan="10" class="text-center" style="padding: 20px; color: #94a3b8;">Lớp học hiện tại chưa có học viên nào đăng ký.</td></tr>`
          : enrolledStudents
              .map((stu, idx) => {
                const genderText = stu.gender === 'MALE' ? 'Nam' : stu.gender === 'FEMALE' ? 'Nữ' : 'Khác';
                const statusClass = stu.status === 'ACTIVE' ? 'status-active' : 'status-paused';

                return `
        <tr>
          <td class="text-center">${idx + 1}</td>
          <td class="text-center" style="font-family: monospace; font-weight: bold;">${stu.code}</td>
          <td><strong>${stu.fullName}</strong></td>
          <td>${stu.email}</td>
          <td class="text-center" style="mso-number-format:'\\@';">${stu.phone}</td>
          <td class="text-center">${stu.dateOfBirth}</td>
          <td class="text-center">${genderText}</td>
          <td class="text-center ${statusClass}">${this.getStatusLabel(stu.status)}</td>
          <td class="text-center" style="font-weight: 600; color: #4338ca;">Đã vào lớp chính thức</td>
          <td>${stu.notes || ''}</td>
        </tr>`;
              })
              .join('')
      }
    </tbody>
  </table>

  <div class="footer">
    <p><em>* Báo cáo được trích xuất tự động từ Hệ thống Quản trị Đào tạo SASUCO Learning Hub.</em></p>
  </div>
</body>
</html>`;

    const fileName = `Danh_Sach_Hoc_Vien_${cls.code}_${new Date().toISOString().split('T')[0]}.xls`;
    this.downloadFile(htmlContent, fileName, 'application/vnd.ms-excel;charset=utf-8');
  }

  /**
   * BÁO CÁO 2: Xuất toàn bộ lịch dạy của một giảng viên (.xls format)
   */
  exportLecturerScheduleToExcel(
    lecturer: Lecturer,
    classes: ClassGroup[],
    exportedBy: string = 'Ban Giám Đốc / Quản trị viên'
  ) {
    const assignedClasses = classes.filter(
      (c) => c.lecturerId === lecturer.id && c.status !== 'CANCELLED'
    );

    const cancelledClasses = classes.filter(
      (c) => c.lecturerId === lecturer.id && c.status === 'CANCELLED'
    );

    // Collect and flatten all sessions
    interface ExpandedSession {
      sessionNumber: number;
      date: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      className: string;
      classCode: string;
      courseTitle: string;
      classroomName: string;
      enrolledCount: number;
      capacity: number;
      classStatus: string;
    }

    const allSessions: ExpandedSession[] = [];

    assignedClasses.forEach((cls) => {
      (cls.sessions || []).forEach((session) => {
        allSessions.push({
          sessionNumber: session.sessionNumber,
          date: session.date,
          dayOfWeek: session.dayOfWeek,
          startTime: session.startTime,
          endTime: session.endTime,
          className: cls.name,
          classCode: cls.code,
          courseTitle: cls.courseTitle,
          classroomName: cls.classroomName,
          enrolledCount: cls.enrolledStudentIds.length,
          capacity: cls.classroomCapacity,
          classStatus: cls.status,
        });
      });
    });

    // Sort chronologically
    allSessions.sort((a, b) => {
      const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });

    const exportTime = new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'full',
      timeStyle: 'medium',
    }).format(new Date());

    const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>LichGiangDay</x:Name>
          <x:WorksheetOptions>
            <x:DisplayGridlines/>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; font-size: 13px; }
    .header-title { font-size: 16px; font-weight: bold; color: #1e3a8a; text-align: center; }
    .header-sub { font-size: 12px; color: #475569; text-align: center; }
    .meta-table { margin-bottom: 15px; width: 100%; border-collapse: collapse; }
    .meta-table td { padding: 4px 8px; font-size: 12px; }
    .meta-label { font-weight: bold; color: #334155; width: 180px; }
    .data-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .data-table th { background-color: #0284c7; color: #ffffff; font-weight: bold; text-align: center; padding: 10px 8px; border: 1px solid #0369a1; }
    .data-table td { padding: 8px; border: 1px solid #cbd5e1; vertical-align: middle; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .footer { margin-top: 20px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <div style="text-align: center; margin-bottom: 10px;">
    <h3 style="margin: 0; color: #0284c7; text-transform: uppercase;">TRUNG TÂM ĐÀO TẠO & HỌC TẬP SASUCO (LEARNING HUB)</h3>
    <h2 class="header-title" style="margin-top: 5px;">BẢNG TỔNG HỢP LỊCH GIẢNG DẠY CỦA GIẢNG VIÊN</h2>
    <div class="header-sub">Mã báo cáo: EXP-LEC-${lecturer.code}-${Date.now().toString().slice(-6)} | Ngày xuất: ${exportTime}</div>
  </div>

  <table class="meta-table">
    <tr>
      <td class="meta-label">Họ và tên Giảng viên:</td>
      <td style="font-weight: bold; font-size: 14px; color: #0f172a;">${lecturer.fullName}</td>
      <td class="meta-label">Mã giảng viên:</td>
      <td style="font-weight: bold; font-family: monospace;">${lecturer.code}</td>
    </tr>
    <tr>
      <td class="meta-label">Học vị / Bằng cấp:</td>
      <td>${lecturer.degree}</td>
      <td class="meta-label">Chuyên môn chính:</td>
      <td><strong>${lecturer.specialization}</strong></td>
    </tr>
    <tr>
      <td class="meta-label">Email công tác:</td>
      <td>${lecturer.email}</td>
      <td class="meta-label">Số điện thoại:</td>
      <td style="mso-number-format:'\\@';">${lecturer.phone}</td>
    </tr>
    <tr>
      <td class="meta-label">Trạng thái công tác:</td>
      <td><strong>${this.getStatusLabel(lecturer.status)}</strong></td>
      <td class="meta-label">Tổng số lớp phụ trách:</td>
      <td><strong style="color: #0284c7;">${assignedClasses.length} lớp</strong> (Đã hủy: ${cancelledClasses.length})</td>
    </tr>
    <tr>
      <td class="meta-label">Tổng số buổi giảng dạy:</td>
      <td><strong style="color: #0284c7; font-size: 14px;">${allSessions.length} buổi học</strong></td>
      <td class="meta-label">Người xuất báo cáo:</td>
      <td>${exportedBy}</td>
    </tr>
  </table>

  <h4 style="margin: 15px 0 5px 0; color: #0f172a; text-transform: uppercase; font-size: 12px;">CHI TIẾT TOÀN BỘ CÁC BUỔI LÊN LỚP (SẮP XẾP THEO THỜI GIAN)</h4>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 40px;">STT</th>
        <th style="width: 85px;">Ngày Dạy</th>
        <th style="width: 80px;">Thứ</th>
        <th style="width: 100px;">Khung Giờ</th>
        <th style="width: 180px;">Tên Lớp Học</th>
        <th style="width: 85px;">Mã Lớp</th>
        <th style="width: 180px;">Phòng Học & Địa Điểm</th>
        <th style="width: 60px;">Buổi Số</th>
        <th style="width: 80px;">Sĩ Số</th>
        <th style="width: 110px;">Trạng Thái Lớp</th>
      </tr>
    </thead>
    <tbody>
      ${
        allSessions.length === 0
          ? `<tr><td colspan="10" class="text-center" style="padding: 20px; color: #94a3b8;">Giảng viên hiện tại chưa có buổi dạy nào trong lịch.</td></tr>`
          : allSessions
              .map((item, idx) => {
                return `
        <tr>
          <td class="text-center">${idx + 1}</td>
          <td class="text-center" style="font-weight: bold; color: #0f172a;">${item.date}</td>
          <td class="text-center">${this.getDayLabel(item.dayOfWeek)}</td>
          <td class="text-center" style="font-weight: 600; color: #0284c7;">${item.startTime} - ${item.endTime}</td>
          <td><strong>${item.className}</strong></td>
          <td class="text-center" style="font-family: monospace;">${item.classCode}</td>
          <td>${item.classroomName}</td>
          <td class="text-center">Buổi ${item.sessionNumber}</td>
          <td class="text-center">${item.enrolledCount}/${item.capacity} HV</td>
          <td class="text-center">${this.getStatusLabel(item.classStatus)}</td>
        </tr>`;
              })
              .join('')
      }
    </tbody>
  </table>

  <div class="footer">
    <p><em>* Báo cáo lịch giảng dạy được xuất tự động phục vụ công tác thanh toán thù lao và quản lý tiến độ đào tạo SASUCO.</em></p>
  </div>
</body>
</html>`;

    const fileName = `Lich_Giang_Day_${lecturer.code}_${lecturer.fullName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xls`;
    this.downloadFile(htmlContent, fileName, 'application/vnd.ms-excel;charset=utf-8');
  }
}

export const exportService = new ExportService();
