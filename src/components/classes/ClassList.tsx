import React, { useState, useMemo, useEffect } from 'react';
import type { ClassGroup, Course, ClassFormData, ClassStatus } from '../../types/course';
import type { Lecturer } from '../../types/lecturer';
import type { Classroom } from '../../types/classroom';
import type { Student } from '../../types/student';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { Pagination } from '../common/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { ClassCreateModal } from './ClassCreateModal';
import { ClassDetailModal } from './ClassDetailModal';
import { CourseManageModal } from '../courses/CourseManageModal';
import { StatusHistoryModal } from '../status/StatusHistoryModal';
import { exportService } from '../../services/exportService';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  Plus,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  GraduationCap,
  Filter,
  PlayCircle,
  Eye,
  History,
  FileSpreadsheet,
  Layers,
} from 'lucide-react';

interface ClassListProps {
  classes: ClassGroup[];
  courses: Course[];
  lecturers: Lecturer[];
  classrooms: Classroom[];
  students: Student[];
  onCreateClass: (formData: ClassFormData) => { success: boolean; error?: string };
  onChangeClassStatus: (id: string, newStatus: ClassStatus, reason: string) => void;
  onEnrollStudent: (classId: string, studentId: string) => void;
  onRemoveStudent: (classId: string, studentId: string) => void;
  onSaveCourse: (data: Partial<Course>, id?: string) => void;
  onDeleteCourse: (id: string) => { success: boolean; error?: string };
  onReassignLecturer: (classId: string, newLecturerId: string, reason: string) => { success: boolean; error?: string };
  onReassignRoom: (classId: string, newRoomId: string, reason: string) => { success: boolean; error?: string };
}

export const ClassList: React.FC<ClassListProps> = ({
  classes,
  courses,
  lecturers,
  classrooms,
  students,
  onCreateClass,
  onChangeClassStatus,
  onEnrollStudent,
  onRemoveStudent,
  onSaveCourse,
  onDeleteCourse,
  onReassignLecturer,
  onReassignRoom,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchTerm, 300);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [selectedClassForDetail, setSelectedClassForDetail] = useState<ClassGroup | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [selectedClassForHistory, setSelectedClassForHistory] = useState<ClassGroup | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      if (statusFilter !== 'ALL' && cls.status !== statusFilter) {
        return false;
      }

      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const matchName = cls.name.toLowerCase().includes(query);
        const matchCode = cls.code.toLowerCase().includes(query);
        const matchCourse = cls.courseTitle.toLowerCase().includes(query);
        const matchLecturer = cls.lecturerName.toLowerCase().includes(query);
        const matchRoom = cls.classroomName.toLowerCase().includes(query);
        return matchName || matchCode || matchCourse || matchLecturer || matchRoom;
      }

      return true;
    });
  }, [classes, statusFilter, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const paginatedClasses = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredClasses.slice(start, start + pageSize);
  }, [filteredClasses, currentPage]);

  const handleOpenDetail = (cls: ClassGroup) => {
    setSelectedClassForDetail(cls);
    setIsDetailModalOpen(true);
  };

  const handleOpenHistory = (cls: ClassGroup) => {
    setSelectedClassForHistory(cls);
    setIsHistoryModalOpen(true);
  };

  const handleQuickOpenClass = (cls: ClassGroup) => {
    if (cls.enrolledStudentIds.length < cls.minStudents) {
      toast.error(
        `Lớp chưa đủ ${cls.minStudents} học viên tối thiểu (hiện có: ${cls.enrolledStudentIds.length} HV). Vui lòng thêm học viên trước khi khai giảng.`
      );
      return;
    }

    onChangeClassStatus(
      cls.id,
      'OPENED',
      `Admin chính thức bấm khai giảng lớp khi đã đủ ${cls.enrolledStudentIds.length}/${cls.minStudents} học viên tối thiểu.`
    );
    toast.success(`Đã khai giảng lớp ${cls.name}!`);
  };

  const handleExportClassExcel = (cls: ClassGroup) => {
    exportService.exportClassStudentsToExcel(cls, students);
    toast.success(`Đã xuất danh sách học viên lớp ${cls.code} ra file Excel!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Quản lý Khóa & Lớp học</h1>
              <p className="text-xs text-slate-500">
                Quản lý chương trình khóa học, lên lịch chống trùng lịch dạy/phòng, phân công giảng viên & xuất Excel
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setIsCourseModalOpen(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 transition"
          >
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>Chương trình Khóa học ({courses.length})</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-200 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Lớp học & Lên lịch Mới</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên lớp, mã lớp, khóa học, GV, phòng..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-slate-50 focus:bg-white transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 hidden sm:inline" />
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'OPENED', label: 'Đang học' },
            { id: 'ENROLLING', label: 'Tuyển sinh' },
            { id: 'DRAFT', label: 'Dự thảo' },
            { id: 'COMPLETED', label: 'Hoàn thành' },
            { id: 'CANCELLED', label: 'Đã huỷ' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">Lớp học & Mã</th>
                <th className="py-3.5 px-4">Giảng viên & Phòng</th>
                <th className="py-3.5 px-4">Lịch học & Thời gian</th>
                <th className="py-3.5 px-4">Sĩ số / Sức chứa</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedClasses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <BookOpen className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Không tìm thấy lớp học nào phù hợp.</p>
                      <p className="text-[11px] text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedClasses.map((cls) => {
                  const currentCount = cls.enrolledStudentIds.length;
                  const isMinMet = currentCount >= cls.minStudents;

                  return (
                    <tr key={cls.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="space-y-1">
                          <div className="font-bold text-slate-800 text-sm flex items-center space-x-1.5">
                            <span>{cls.name}</span>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                              {cls.code}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">
                            {cls.courseTitle}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5 font-medium text-slate-700">
                            <GraduationCap className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                            <span className="truncate max-w-[160px]">{cls.lecturerName}</span>
                          </div>
                          <div className="flex items-center space-x-1.5 text-slate-500 text-[11px]">
                            <MapPin className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                            <span className="truncate max-w-[160px]">{cls.classroomName}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5 font-medium text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                            <span>
                              Thứ {cls.daysOfWeek.map((d) => (d === 0 ? 'CN' : d + 1)).join(', ')} ({cls.startTime} - {cls.endTime})
                            </span>
                          </div>
                          <div className="flex items-center space-x-1.5 text-slate-500 text-[11px]">
                            <Calendar className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span>
                              {cls.startDate} → {cls.endDate} ({cls.totalLessons} buổi)
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-700">
                              {currentCount}/{cls.classroomCapacity} HV
                            </span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                isMinMet
                                  ? 'text-emerald-700 bg-emerald-50'
                                  : 'text-amber-700 bg-amber-50'
                              }`}
                            >
                              Min: {cls.minStudents} HV
                            </span>
                          </div>
                          <div className="w-28 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${isMinMet ? 'bg-emerald-500' : 'bg-amber-500'}`}
                              style={{
                                width: `${Math.min(100, (currentCount / cls.classroomCapacity) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <ClassStatusBadge status={cls.status} />
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleExportClassExcel(cls)}
                            title="Xuất danh sách học viên lớp ra file Excel (.xls)"
                            className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition"
                          >
                            <FileSpreadsheet className="w-4 h-4" />
                          </button>

                          {cls.status === 'ENROLLING' && (
                            <button
                              onClick={() => handleQuickOpenClass(cls)}
                              title="Khai giảng lớp (Yêu cầu đủ học viên tối thiểu)"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            >
                              <PlayCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenDetail(cls)}
                            title="Xem chi tiết & Quản lý học viên / lịch buổi học / đổi GV & phòng"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenHistory(cls)}
                            title="Xem lịch sử trạng thái"
                            className="p-1.5 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          >
                            <History className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredClasses.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <ClassCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        courses={courses}
        lecturers={lecturers}
        classrooms={classrooms}
        existingClasses={classes}
        onCreateClass={onCreateClass}
      />

      <CourseManageModal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        courses={courses}
        onSaveCourse={onSaveCourse}
        onDeleteCourse={onDeleteCourse}
      />

      <ClassDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        classGroup={selectedClassForDetail}
        allStudents={students}
        allClasses={classes}
        classrooms={classrooms}
        lecturers={lecturers}
        onEnrollStudent={onEnrollStudent}
        onRemoveStudent={onRemoveStudent}
        onChangeClassStatus={onChangeClassStatus}
        onReassignLecturer={onReassignLecturer}
        onReassignRoom={onReassignRoom}
      />

      {selectedClassForHistory && (
        <StatusHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          entityName={selectedClassForHistory.name}
          entityType="Lớp học"
          history={
            selectedClassForHistory.statusHistory?.map((h) => ({
              id: h.id,
              oldStatus: h.oldStatus as any,
              newStatus: h.newStatus as any,
              reason: h.reason,
              changedAt: h.changedAt,
              changedBy: h.changedBy,
            })) || []
          }
        />
      )}
    </div>
  );
};
