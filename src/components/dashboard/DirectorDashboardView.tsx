import React, { useState, useMemo } from 'react';
import type { Lecturer } from '../../types/lecturer';
import type { Student } from '../../types/student';
import type { Classroom } from '../../types/classroom';
import type { ClassGroup, ClassStatus } from '../../types/course';
import type { TabType } from '../../types/common';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { StatusBadge } from '../common/StatusBadge';
import { exportService } from '../../services/exportService';
import { useToast } from '../../context/ToastContext';
import {
  Crown,
  Calendar,
  AlertTriangle,
  Flame,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
  UserPlus,
  Filter,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';

interface DirectorDashboardViewProps {
  lecturers: Lecturer[];
  students: Student[];
  classrooms: Classroom[];
  classes: ClassGroup[];
  onNavigateTab: (tab: TabType) => void;
}

export const DirectorDashboardView: React.FC<DirectorDashboardViewProps> = ({
  lecturers,
  students,
  classrooms,
  classes,
  onNavigateTab,
}) => {
  const toast = useToast();
  // Current simulated reference date is late August / early September 2026
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-09');

  // 1. Core Class Status Metrics
  const statusCounts = useMemo(() => {
    const counts = {
      ENROLLING: 0,
      OPENED: 0,
      COMPLETED: 0,
      DRAFT: 0,
      CANCELLED: 0,
      total: classes.length,
      totalActiveStudents: students.filter((s) => s.status === 'ACTIVE').length,
      activeClassroomsCount: classrooms.filter((r) => r.status === 'ACTIVE').length,
    };

    classes.forEach((c) => {
      if (counts[c.status] !== undefined) {
        counts[c.status]++;
      }
    });

    return counts;
  }, [classes, students, classrooms]);

  // 2. Upcoming Classes & Enrollment Rates
  const upcomingClasses = useMemo(() => {
    // Classes that are enrolling, draft, or opened recently
    return classes
      .filter((c) => c.status !== 'CANCELLED' && c.status !== 'COMPLETED')
      .map((cls) => {
        const enrolledCount = cls.enrolledStudentIds.length;
        const capacity = cls.classroomCapacity || 20;
        const fillRate = Math.round((enrolledCount / capacity) * 100);
        const minRate = Math.round((enrolledCount / cls.minStudents) * 100);
        const isMinMet = enrolledCount >= cls.minStudents;

        // Calculate days until start date (from ref date 2026-08-28)
        const refTime = new Date('2026-08-28T00:00:00').getTime();
        const startTime = new Date(cls.startDate + 'T00:00:00').getTime();
        const diffDays = Math.ceil((startTime - refTime) / (1000 * 60 * 60 * 24));

        return {
          ...cls,
          enrolledCount,
          capacity,
          fillRate,
          minRate,
          isMinMet,
          diffDays,
        };
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [classes]);

  // 3. Classes at RISK OF CANCELLATION (Sắp đến ngày khai giảng mà chưa đủ học viên tối thiểu)
  const highRiskClasses = useMemo(() => {
    return upcomingClasses
      .filter((cls) => {
        // Condition: Still in DRAFT or ENROLLING, and enrolled < minStudents
        return (
          (cls.status === 'ENROLLING' || cls.status === 'DRAFT') &&
          !cls.isMinMet
        );
      })
      .map((cls) => {
        let riskLevel: 'CRITICAL' | 'WARNING' | 'MODERATE' = 'MODERATE';
        if (cls.diffDays <= 7) {
          riskLevel = 'CRITICAL'; // Khẩn cấp (trong vòng 7 ngày)
        } else if (cls.diffDays <= 14) {
          riskLevel = 'WARNING'; // Cảnh báo (trong vòng 14 ngày)
        }

        const missingStudents = cls.minStudents - cls.enrolledCount;

        return {
          ...cls,
          riskLevel,
          missingStudents,
        };
      })
      .sort((a, b) => {
        // Sort by critical first, then least days left
        if (a.riskLevel === 'CRITICAL' && b.riskLevel !== 'CRITICAL') return -1;
        if (b.riskLevel === 'CRITICAL' && a.riskLevel !== 'CRITICAL') return 1;
        return a.diffDays - b.diffDays;
      });
  }, [upcomingClasses]);

  // 4. Lecturer Monthly Workload Ranking (Giảng viên có lịch dày nhất trong tháng)
  const lecturerWorkloadRanking = useMemo(() => {
    // Filter sessions belonging to the selected month (e.g. "2026-09")
    return lecturers
      .map((lecturer) => {
        const assignedClasses = classes.filter(
          (c) => c.lecturerId === lecturer.id && c.status !== 'CANCELLED'
        );

        let totalSessionsInMonth = 0;
        let totalHoursInMonth = 0;
        const classNames: string[] = [];

        assignedClasses.forEach((cls) => {
          classNames.push(cls.name);
          const sessionsInMonth = (cls.sessions || []).filter((s) =>
            s.date.startsWith(selectedMonth)
          );

          totalSessionsInMonth += sessionsInMonth.length;

          // Calculate approximate session duration in hours
          try {
            const [sh, sm] = cls.startTime.split(':').map(Number);
            const [eh, em] = cls.endTime.split(':').map(Number);
            const duration = (eh * 60 + em - (sh * 60 + sm)) / 60;
            totalHoursInMonth += sessionsInMonth.length * (duration > 0 ? duration : 2);
          } catch {
            totalHoursInMonth += sessionsInMonth.length * 2;
          }
        });

        // Calculate workload index (Assume 16 sessions/month is 100% full standard load)
        const workloadPercentage = Math.min(100, Math.round((totalSessionsInMonth / 16) * 100));

        let intensityLevel: 'VERY_HIGH' | 'HIGH' | 'BALANCED' | 'LIGHT' = 'LIGHT';
        if (totalSessionsInMonth >= 14) {
          intensityLevel = 'VERY_HIGH';
        } else if (totalSessionsInMonth >= 9) {
          intensityLevel = 'HIGH';
        } else if (totalSessionsInMonth >= 4) {
          intensityLevel = 'BALANCED';
        }

        return {
          lecturer,
          assignedClassesCount: assignedClasses.length,
          totalSessionsInMonth,
          totalHoursInMonth: Math.round(totalHoursInMonth * 10) / 10,
          classNames,
          workloadPercentage,
          intensityLevel,
        };
      })
      .sort((a, b) => b.totalSessionsInMonth - a.totalSessionsInMonth);
  }, [lecturers, classes, selectedMonth]);

  const topBusyLecturer = lecturerWorkloadRanking[0];

  const handleExportClassStudents = (cls: ClassGroup) => {
    exportService.exportClassStudentsToExcel(cls, students);
    toast.success(`Đã xuất danh sách học viên lớp ${cls.code} ra Excel!`);
  };

  const handleExportLecturerSchedule = (lecturer: Lecturer) => {
    exportService.exportLecturerScheduleToExcel(lecturer, classes);
    toast.success(`Đã xuất lịch giảng dạy của GV ${lecturer.fullName} ra Excel!`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Executive Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10 border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 bottom-0 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border border-amber-400/30 px-3.5 py-1 rounded-full text-xs font-semibold text-amber-300">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>Báo Cáo Điều Hành Dành Cho Ban Giám Đốc</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Bảng Phân Tích & Giám Sát Chiến Lược Trung Tâm
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Theo dõi nhịp độ tuyển sinh, kiểm soát các lớp có nguy cơ phải huỷ do thiếu học viên, tối ưu hóa công suất giảng dạy của đội ngũ giảng viên và xuất báo cáo Excel chuyên nghiệp.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-xs flex items-center space-x-2.5">
              <Filter className="w-4 h-4 text-amber-300" />
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Chu kỳ phân tích</div>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-transparent font-bold text-white text-xs outline-none cursor-pointer focus:ring-0"
                >
                  <option value="2026-09" className="text-slate-900">Tháng 09/2026 (Tháng trọng điểm)</option>
                  <option value="2026-08" className="text-slate-900">Tháng 08/2026 (Tháng hiện tại)</option>
                  <option value="2026-10" className="text-slate-900">Tháng 10/2026 (Tháng tới)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('classes')}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center space-x-1.5"
            >
              <span>Quản lý Khóa & Lớp</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 1. STATUS KPI METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Tổng lớp học</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-800">{statusCounts.total}</div>
          <div className="text-[11px] text-slate-500 font-medium">Toàn hệ thống</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-700">
            <span>Đang mở tuyển sinh</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-900">{statusCounts.ENROLLING}</div>
          <div className="text-[11px] text-blue-700 font-medium flex items-center">
            <span className="w-2 h-2 rounded-full bg-blue-500 mr-1 animate-ping" />
            Đang nhận đăng ký
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>Đang diễn ra (Học)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-900">{statusCounts.OPENED}</div>
          <div className="text-[11px] text-emerald-700 font-medium">Đã chính thức khai giảng</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-purple-700">
            <span>Đã kết thúc</span>
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-900">{statusCounts.COMPLETED}</div>
          <div className="text-[11px] text-purple-700 font-medium">Đã hoàn thành khóa</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
            <span>Lớp dự thảo</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-900">{statusCounts.DRAFT}</div>
          <div className="text-[11px] text-amber-700 font-medium">Chuẩn bị mở bán</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
            <span>Đã huỷ lớp</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-900">{statusCounts.CANCELLED}</div>
          <div className="text-[11px] text-rose-700 font-medium">Đã giải phóng tài nguyên</div>
        </div>
      </div>

      {/* 2. CRITICAL SECTION: CÁC KHÓA CÓ NGUY CƠ PHẢI HUỶ VÌ SẮP ĐẾN NGÀY KHAI GIẢNG MÀ CHƯA ĐỦ HỌC VIÊN */}
      <div className="bg-white rounded-3xl border-2 border-rose-200 shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-rose-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-extrabold text-rose-950">
                  Cảnh Báo: Các Lớp Có Nguy Cơ Phải Huỷ (Chưa Đủ Sĩ Số Tối Thiểu)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse">
                  {highRiskClasses.length} lớp nguy cơ
                </span>
              </div>
              <p className="text-xs text-rose-800 mt-0.5">
                Các lớp đã lên lịch khai giảng gần kề nhưng <strong>chưa đạt chỉ tiêu số học viên tối thiểu</strong>. Cần giải pháp tuyển sinh khẩn cấp hoặc quyết định dời ngày / hủy lớp.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('classes')}
            className="text-xs text-rose-700 hover:text-rose-900 font-bold underline flex items-center space-x-1 flex-shrink-0"
          >
            <span>Xem trong Quản lý Lớp</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {highRiskClasses.length === 0 ? (
          <div className="p-8 text-center bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-900">Không có lớp nào trong tình trạng nguy cơ huỷ!</h3>
            <p className="text-xs text-emerald-700">Tất cả các lớp sắp khai giảng đều đã đạt hoặc vượt chỉ tiêu học viên tối thiểu.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {highRiskClasses.map((cls) => {
              const isCritical = cls.riskLevel === 'CRITICAL';

              return (
                <div
                  key={cls.id}
                  className={`rounded-2xl p-5 border transition-all space-y-4 flex flex-col justify-between ${
                    isCritical
                      ? 'bg-gradient-to-br from-rose-50 to-white border-rose-300 ring-2 ring-rose-500/20'
                      : 'bg-gradient-to-br from-amber-50/50 to-white border-amber-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                              isCritical ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                            }`}
                          >
                            {isCritical ? '🚨 Nguy Cơ Khẩn Cấp' : '⚠️ Cảnh Báo'}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {cls.code}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 mt-1.5 leading-snug">
                          {cls.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate max-w-sm mt-0.5">
                          {cls.courseTitle}
                        </p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div
                          className={`text-xs font-black px-2.5 py-1 rounded-xl border ${
                            cls.diffDays <= 7
                              ? 'bg-rose-100 text-rose-800 border-rose-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          {cls.diffDays > 0
                            ? `Còn ${cls.diffDays} ngày nữa`
                            : 'Đến ngày khai giảng'}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">Khai giảng: {cls.startDate}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200/80">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Giảng viên phụ trách</span>
                        <span className="font-bold text-slate-800 truncate block">{cls.lecturerName}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Phòng học giữ chỗ</span>
                        <span className="font-bold text-slate-800 truncate block">{cls.classroomName}</span>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="space-y-1.5 bg-rose-100/50 p-3 rounded-xl border border-rose-200/70">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-rose-900 flex items-center">
                          <Users className="w-3.5 h-3.5 mr-1" />
                          Hiện có: <strong>{cls.enrolledCount} / {cls.minStudents} HV tối thiểu</strong>
                        </span>
                        <span className="font-black text-rose-700">
                          Thiếu {cls.missingStudents} học viên
                        </span>
                      </div>

                      <div className="w-full bg-rose-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-rose-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(8, (cls.enrolledCount / cls.minStudents) * 100)}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[11px] text-rose-800 pt-0.5">
                        <span>Đạt {cls.minRate}% chỉ tiêu mở lớp</span>
                        <span>Sức chứa phòng: {cls.capacity} HV ({cls.fillRate}%)</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleExportClassStudents(cls)}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold transition flex items-center space-x-1"
                      title="Xuất danh sách học viên hiện có ra Excel"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Xuất Excel</span>
                    </button>

                    <button
                      onClick={() => onNavigateTab('classes')}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition flex items-center space-x-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Xếp thêm HV</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3 & 4 GRID: SẮP KHAI GIẢNG & GIẢNG VIÊN CÓ LỊCH DÀY NHẤT TRONG THÁNG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3. CÁC LỚP SẮP KHAI GIẢNG & TỈ LỆ ĐĂNG KÝ HIỆN TẠI (7 COLS) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Khóa / Lớp Sắp Khai Giảng & Tỉ Lệ Đăng Ký
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Theo dõi tiến độ lấp đầy học viên so với sức chứa phòng và chỉ tiêu mở lớp
              </p>
            </div>

            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              {upcomingClasses.length} lớp đang theo dõi
            </span>
          </div>

          <div className="space-y-3.5 max-h-[520px] overflow-y-auto pr-1">
            {upcomingClasses.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Chưa có lớp nào sắp khai giảng trong giai đoạn này.
              </div>
            ) : (
              upcomingClasses.map((cls) => {
                return (
                  <div
                    key={cls.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-indigo-300 hover:shadow-xs transition space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-800 text-sm">{cls.name}</span>
                          <span className="font-mono text-[10px] bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                            {cls.code}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center space-x-2">
                          <span>GV: <strong className="text-slate-700">{cls.lecturerName}</strong></span>
                          <span>•</span>
                          <span>{cls.classroomName}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleExportClassStudents(cls)}
                          title="Xuất danh sách học viên lớp ra file Excel (.xls)"
                          className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        </button>
                        <ClassStatusBadge status={cls.status as ClassStatus} />
                      </div>
                    </div>

                    {/* Registration Progress */}
                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200/80">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-800">
                            Sĩ số: {cls.enrolledCount}/{cls.capacity} học viên
                          </span>
                          <span className="text-[11px] text-slate-400">
                            (Min: {cls.minStudents} HV)
                          </span>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <span className="text-xs font-black text-indigo-600">
                            {cls.fillRate}% Lấp đầy
                          </span>
                          {cls.isMinMet ? (
                            <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-0.5" /> Đủ sĩ số
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              Thiếu {cls.minStudents - cls.enrolledCount} HV
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                        <div
                          className={`h-full transition-all duration-500 ${
                            cls.isMinMet ? 'bg-gradient-to-r from-indigo-500 to-emerald-500' : 'bg-gradient-to-r from-amber-400 to-amber-500'
                          }`}
                          style={{ width: `${Math.min(100, cls.fillRate)}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[11px] text-slate-400 pt-0.5">
                        <span>Khai giảng: <strong className="text-slate-600">{cls.startDate}</strong></span>
                        <span>{cls.totalLessons} buổi học ({cls.startTime} - {cls.endTime})</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 4. GIẢNG VIÊN CÓ LỊCH DÀY NHẤT TRONG THÁNG (5 COLS) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <Flame className="w-4 h-4 text-amber-600" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    Lịch Giảng Dạy Dày Nhất ({selectedMonth})
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Xếp hạng cường độ giảng dạy theo số buổi và giờ lên lớp trong tháng
                </p>
              </div>
            </div>

            {/* TOP 1 HIGHLIGHT CARD */}
            {topBusyLecturer && topBusyLecturer.totalSessionsInMonth > 0 && (
              <div className="bg-gradient-to-br from-amber-500/10 via-indigo-500/5 to-white p-4 rounded-2xl border border-amber-300 relative overflow-hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-amber-500/20">
                      🏆
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                          TOP 1 LỊCH DÀY NHẤT
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-base mt-0.5">
                        {topBusyLecturer.lecturer.fullName}
                      </h3>
                      <p className="text-xs text-slate-500">{topBusyLecturer.lecturer.specialization}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-600">
                      {topBusyLecturer.totalSessionsInMonth}
                    </span>
                    <span className="text-xs text-slate-500 block font-semibold">buổi / tháng</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-amber-200/60 text-xs">
                  <div className="bg-white/80 p-2 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block">Tổng thời lượng</span>
                    <span className="font-bold text-slate-800">{topBusyLecturer.totalHoursInMonth} giờ dạy</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Số lớp</span>
                      <span className="font-bold text-slate-800">{topBusyLecturer.assignedClassesCount} lớp</span>
                    </div>
                    <button
                      onClick={() => handleExportLecturerSchedule(topBusyLecturer.lecturer)}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center space-x-1 shadow-xs"
                      title="Xuất lịch dạy của TOP 1 ra Excel"
                    >
                      <FileSpreadsheet className="w-3 h-3" />
                      <span>Xuất Excel</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* LEADERBOARD LIST */}
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {lecturerWorkloadRanking.map((item, index) => {
                const isTop1 = index === 0;

                return (
                  <div
                    key={item.lecturer.id}
                    className={`p-3 rounded-xl border transition flex items-center justify-between text-xs ${
                      isTop1
                        ? 'bg-amber-50/50 border-amber-200'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div
                        className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                          index === 0
                            ? 'bg-amber-500 text-white'
                            : index === 1
                            ? 'bg-slate-300 text-slate-800'
                            : index === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {index + 1}
                      </div>

                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 truncate flex items-center space-x-1.5">
                          <span className="truncate">{item.lecturer.fullName}</span>
                          <StatusBadge status={item.lecturer.status} size="sm" showIcon={false} />
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.lecturer.specialization} ({item.assignedClassesCount} lớp)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0 pl-2">
                      <div className="text-right">
                        <div className="font-bold text-slate-800">
                          <span className="text-indigo-600 font-extrabold text-sm">{item.totalSessionsInMonth}</span> buổi
                        </div>
                        <div className="text-[10px] text-slate-400">
                          ~{item.totalHoursInMonth} giờ dạy
                        </div>
                      </div>

                      <button
                        onClick={() => handleExportLecturerSchedule(item.lecturer)}
                        title={`Xuất lịch giảng dạy của ${item.lecturer.fullName} ra Excel`}
                        className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg border border-emerald-200 transition"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-start space-x-2.5">
            <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Khuyến nghị Điều hành:</strong> Giảng viên có trên <strong>12 buổi dạy/tháng</strong> đang chịu tải cao. Giám đốc có thể xem xét phân bổ lớp mới cho các giảng viên có tải nhẹ hơn để đảm bảo chất lượng đào tạo tốt nhất.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
