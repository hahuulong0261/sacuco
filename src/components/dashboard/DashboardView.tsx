import React from 'react';
import type { Lecturer } from '../../types/lecturer';
import type { Student } from '../../types/student';
import type { Classroom } from '../../types/classroom';
import type { ClassGroup } from '../../types/course';
import type { TabType } from '../../types/common';
import { StatusBadge } from '../common/StatusBadge';
import {
  Users,
  GraduationCap,
  DoorClosed,
  BookOpen,
  AlertTriangle,
  Clock,
  ArrowRight,
  Wrench,
  Sparkles,
} from 'lucide-react';

interface DashboardViewProps {
  lecturers: Lecturer[];
  students: Student[];
  classrooms: Classroom[];
  classes: ClassGroup[];
  onNavigateTab: (tab: TabType) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lecturers,
  students,
  classrooms,
  classes,
  onNavigateTab,
}) => {
  const activeLecturers = lecturers.filter((l) => l.status === 'ACTIVE').length;
  const pausedLecturers = lecturers.filter((l) => l.status === 'TEMPORARILY_PAUSED');

  const activeStudents = students.filter((s) => s.status === 'ACTIVE').length;
  const pausedStudents = students.filter((s) => s.status === 'TEMPORARILY_PAUSED');

  const activeClassrooms = classrooms.filter((r) => r.status === 'ACTIVE').length;
  const pausedClassrooms = classrooms.filter((r) => r.status === 'TEMPORARILY_PAUSED');

  const runningClasses = classes.filter((c) => c.status === 'OPENED').length;
  const enrollingClasses = classes.filter((c) => c.status === 'ENROLLING').length;
  const classesUnderMin = classes.filter(
    (c) => (c.status === 'DRAFT' || c.status === 'ENROLLING') && c.enrolledStudentIds.length < c.minStudents
  );

  const recentLogs: Array<{
    id: string;
    entityName: string;
    entityType: string;
    oldStatus: string;
    newStatus: string;
    reason: string;
    changedAt: string;
    changedBy: string;
  }> = [];

  lecturers.forEach((l) => {
    l.statusHistory?.forEach((h) => {
      recentLogs.push({
        id: h.id,
        entityName: l.fullName,
        entityType: 'Giảng viên',
        oldStatus: h.oldStatus,
        newStatus: h.newStatus,
        reason: h.reason,
        changedAt: h.changedAt,
        changedBy: h.changedBy,
      });
    });
  });

  students.forEach((s) => {
    s.statusHistory?.forEach((h) => {
      recentLogs.push({
        id: h.id,
        entityName: s.fullName,
        entityType: 'Học viên',
        oldStatus: h.oldStatus,
        newStatus: h.newStatus,
        reason: h.reason,
        changedAt: h.changedAt,
        changedBy: h.changedBy,
      });
    });
  });

  classrooms.forEach((r) => {
    r.statusHistory?.forEach((h) => {
      recentLogs.push({
        id: h.id,
        entityName: r.name,
        entityType: 'Phòng học',
        oldStatus: h.oldStatus,
        newStatus: h.newStatus,
        reason: h.reason,
        changedAt: h.changedAt,
        changedBy: h.changedBy,
      });
    });
  });

  recentLogs.sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-700 via-blue-600 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Hệ thống Quản trị Đào tạo Trung tâm Sasuco</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Xin chào, Admin Quản trị Viên!
          </h1>
          <p className="text-sm text-indigo-100 leading-relaxed">
            Hệ thống đang kiểm soát <strong>{lecturers.length} giảng viên</strong>, <strong>{students.length} học viên</strong>, <strong>{classrooms.length} phòng học</strong> và <strong>{classes.length} lớp học</strong>. Các thuật toán tự động ngăn chặn trùng lịch dạy, trùng phòng và bảo vệ sĩ số khai giảng đang hoạt động ổn định.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigateTab('lecturers')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Giảng viên</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-800">{activeLecturers}</span>
            <span className="text-xs text-slate-400">/ {lecturers.length} tổng</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>{pausedLecturers.length > 0 ? `${pausedLecturers.length} GV tạm nghỉ` : 'Tất cả sẵn sàng'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition" />
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('students')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Học viên</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-800">{activeStudents}</span>
            <span className="text-xs text-slate-400">/ {students.length} tổng</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>{pausedStudents.length > 0 ? `${pausedStudents.length} HV xin nghỉ phép` : 'Sẵn sàng xếp lớp'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('classrooms')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phòng học</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition">
              <DoorClosed className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-800">{activeClassrooms}</span>
            <span className="text-xs text-slate-400">/ {classrooms.length} phòng</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>{pausedClassrooms.length > 0 ? `${pausedClassrooms.length} phòng đang sửa` : 'Phòng hoạt động tốt'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 transition" />
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('classes')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lớp học</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-800">{runningClasses}</span>
            <span className="text-xs text-emerald-600 font-medium">đang học</span>
            <span className="text-xs text-slate-400">({enrollingClasses} tuyển sinh)</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>{classesUnderMin.length > 0 ? `${classesUnderMin.length} lớp cần thêm HV` : 'Đủ điều kiện'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Cảnh báo Nghiệp vụ & Đối tượng Tạm ngừng</span>
            </h3>
            <span className="text-xs font-semibold bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full">
              {pausedLecturers.length + pausedClassrooms.length + pausedStudents.length + classesUnderMin.length} cảnh báo
            </span>
          </div>

          <div className="space-y-3">
            {pausedLecturers.map((lec) => (
              <div
                key={lec.id}
                className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start space-x-3 text-xs"
              >
                <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg flex-shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="font-bold text-amber-950">
                    Giảng viên tạm nghỉ: {lec.fullName} ({lec.code})
                  </div>
                  <p className="text-amber-800 text-[11px]">
                    Lý do: <em>"{lec.statusHistory?.[0]?.reason || 'Nghỉ phép/Ốm'}"</em>
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('lecturers')}
                  className="text-xs text-amber-900 font-semibold hover:underline flex-shrink-0"
                >
                  Chi tiết →
                </button>
              </div>
            ))}

            {pausedClassrooms.map((room) => (
              <div
                key={room.id}
                className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl flex items-start space-x-3 text-xs"
              >
                <div className="p-1.5 bg-purple-100 text-purple-800 rounded-lg flex-shrink-0">
                  <Wrench className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="font-bold text-purple-950">
                    Phòng bảo trì: {room.name} ({room.code})
                  </div>
                  <p className="text-purple-800 text-[11px]">
                    Lý do: <em>"{room.statusHistory?.[0]?.reason || 'Đang sửa chữa'}"</em>
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('classrooms')}
                  className="text-xs text-purple-900 font-semibold hover:underline flex-shrink-0"
                >
                  Chi tiết →
                </button>
              </div>
            ))}

            {classesUnderMin.map((cls) => (
              <div
                key={cls.id}
                className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start space-x-3 text-xs"
              >
                <div className="p-1.5 bg-blue-100 text-blue-800 rounded-lg flex-shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="font-bold text-blue-950">
                    Lớp chưa đủ điều kiện khai giảng: {cls.name} ({cls.code})
                  </div>
                  <p className="text-blue-800 text-[11px]">
                    Hiện có <strong>{cls.enrolledStudentIds.length}/{cls.minStudents} HV</strong> tối thiểu. Cần thêm ít nhất {cls.minStudents - cls.enrolledStudentIds.length} học viên nữa.
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('classes')}
                  className="text-xs text-blue-900 font-semibold hover:underline flex-shrink-0"
                >
                  Xếp lớp →
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>Nhật ký Đổi Trạng thái & Lý do Ghi nhận gần đây</span>
            </h3>
            <span className="text-xs text-slate-400">Audit Log</span>
          </div>

          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {recentLogs.slice(0, 6).map((log, idx) => (
              <div
                key={log.id || idx}
                className="p-3 border border-slate-100 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-slate-800">{log.entityName}</span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-medium">
                      {log.entityType}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">{formatDate(log.changedAt)}</span>
                </div>

                <div className="flex items-center space-x-2 text-[11px]">
                  <StatusBadge status={log.oldStatus as any} size="sm" showIcon={false} />
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                  <StatusBadge status={log.newStatus as any} size="sm" showIcon={false} />
                </div>

                <div className="text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-200/60 italic">
                  "{log.reason}"
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
