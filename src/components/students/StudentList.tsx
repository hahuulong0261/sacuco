import React, { useState, useMemo, useEffect } from 'react';
import type { Student, StudentFormData } from '../../types/student';
import type { ClassGroup } from '../../types/course';
import type { EntityStatus } from '../../types/common';
import { StatusBadge } from '../common/StatusBadge';
import { Pagination } from '../common/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { StudentFormModal } from './StudentFormModal';
import { ChangeStatusModal } from '../status/ChangeStatusModal';
import { StatusHistoryModal } from '../status/StatusHistoryModal';
import { StudentDetailModal } from './StudentDetailModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  History,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  Filter,
  BookOpen,
} from 'lucide-react';

interface StudentListProps {
  students: Student[];
  classes: ClassGroup[];
  onSaveStudent: (data: StudentFormData, id?: string) => void;
  onChangeStatus: (id: string, newStatus: EntityStatus, reason: string) => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  students,
  classes,
  onSaveStudent,
  onChangeStatus,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchTerm, 300);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedStudentForStatus, setSelectedStudentForStatus] = useState<Student | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedStudentForHistory, setSelectedStudentForHistory] = useState<Student | null>(null);

  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<Student | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudentForDelete, setSelectedStudentForDelete] = useState<Student | null>(null);

  const filteredStudents = useMemo(() => {
    return students.filter((stu) => {
      if (statusFilter !== 'ALL' && stu.status !== statusFilter) {
        return false;
      }

      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const matchName = stu.fullName.toLowerCase().includes(query);
        const matchCode = stu.code.toLowerCase().includes(query);
        const matchEmail = stu.email.toLowerCase().includes(query);
        const matchPhone = stu.phone.includes(query);
        return matchName || matchCode || matchEmail || matchPhone;
      }

      return true;
    });
  }, [students, statusFilter, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, currentPage]);

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (stu: Student) => {
    setEditingStudent(stu);
    setIsFormModalOpen(true);
  };

  const handleOpenStatusModal = (stu: Student) => {
    setSelectedStudentForStatus(stu);
    setIsStatusModalOpen(true);
  };

  const handleOpenHistoryModal = (stu: Student) => {
    setSelectedStudentForHistory(stu);
    setIsHistoryModalOpen(true);
  };

  const handleOpenDetailModal = (stu: Student) => {
    setSelectedStudentForDetail(stu);
    setIsDetailModalOpen(true);
  };

  const handleOpenDeleteModal = (stu: Student) => {
    // Check constraint: Is student enrolled in any active/opened/enrolling class?
    const enrolledActiveClasses = classes.filter(
      (c) =>
        c.enrolledStudentIds.includes(stu.id) &&
        (c.status === 'OPENED' || c.status === 'ENROLLING' || c.status === 'DRAFT')
    );

    if (enrolledActiveClasses.length > 0) {
      const classCodes = enrolledActiveClasses.map((c) => c.code).join(', ');
      toast.error(
        `RÀNG BUỘC: Không thể xoá học viên "${stu.fullName}" vì đang tham gia ${enrolledActiveClasses.length} lớp học (${classCodes}). Vui lòng rút học viên khỏi lớp trước khi xoá.`
      );
      return;
    }

    setSelectedStudentForDelete(stu);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedStudentForDelete) {
      onChangeStatus(
        selectedStudentForDelete.id,
        'DELETED',
        'Quản trị viên xoá học viên khỏi danh sách học viên'
      );
      toast.warning(`Đã xoá học viên ${selectedStudentForDelete.fullName}`);
    }
  };

  const handleSaveStudent = (data: StudentFormData, id?: string) => {
    onSaveStudent(data, id);
    toast.success(id ? 'Cập nhật học viên thành công!' : 'Thêm mới học viên thành công!');
  };

  const handleStatusChange = (newStatus: EntityStatus, reason: string) => {
    if (selectedStudentForStatus) {
      onChangeStatus(selectedStudentForStatus.id, newStatus, reason);
      toast.success(`Đã cập nhật trạng thái học viên sang "${newStatus}"!`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Quản lý Hồ sơ Học viên</h1>
              <p className="text-xs text-slate-500">
                Theo dõi tình trạng học tập, nghỉ phép (tạm ngừng), ràng buộc khi xoá và danh sách lớp theo học
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-200 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Học viên Mới</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, mã HV, email, SĐT..."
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
            { id: 'ACTIVE', label: 'Hoạt động' },
            { id: 'TEMPORARILY_PAUSED', label: 'Tạm ngừng (Xin nghỉ)' },
            { id: 'INACTIVE', label: 'Ngừng hẳn / Bảo lưu' },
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
                <th className="py-3.5 px-4 sm:px-6">Học viên</th>
                <th className="py-3.5 px-4">Ngày sinh & Giới tính</th>
                <th className="py-3.5 px-4">Liên hệ</th>
                <th className="py-3.5 px-4">Lớp đang học</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <GraduationCap className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Không tìm thấy học viên nào phù hợp.</p>
                      <p className="text-[11px] text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((stu) => {
                  const enrolledCount = classes.filter(
                    (c) => c.enrolledStudentIds.includes(stu.id) && c.status !== 'CANCELLED'
                  ).length;

                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                            {stu.fullName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-sm flex items-center space-x-1.5">
                              <span>{stu.fullName}</span>
                              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                {stu.code}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {stu.gender === 'MALE' ? 'Nam' : stu.gender === 'FEMALE' ? 'Nữ' : 'Khác'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1.5 text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{stu.dateOfBirth}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5 text-slate-600">
                            <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate max-w-[180px]">{stu.email}</span>
                          </div>
                          <div className="flex items-center space-x-1.5 text-slate-600">
                            <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span>{stu.phone}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleOpenDetailModal(stu)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{enrolledCount} lớp</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center space-y-1">
                          <StatusBadge status={stu.status} size="sm" />
                          {stu.status === 'TEMPORARILY_PAUSED' && stu.statusHistory?.[0] && (
                            <span
                              className="text-[10px] text-amber-700 truncate max-w-[140px]"
                              title={stu.statusHistory[0].reason}
                            >
                              {stu.statusHistory[0].reason}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleOpenDetailModal(stu)}
                            title="Xem chi tiết lớp học"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(stu)}
                            title="Chỉnh sửa thông tin"
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenStatusModal(stu)}
                            title="Đổi trạng thái (Bắt buộc nhập lý do)"
                            className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                          >
                            <ToggleLeft className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenHistoryModal(stu)}
                            title="Xem lịch sử đổi trạng thái"
                            className="p-1.5 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          >
                            <History className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenDeleteModal(stu)}
                            title="Xoá học viên (Có kiểm tra ràng buộc)"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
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
          totalItems={filteredStudents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <StudentFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        initialData={editingStudent}
        onSave={handleSaveStudent}
      />

      {selectedStudentForStatus && (
        <ChangeStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          entityName={`${selectedStudentForStatus.fullName} (${selectedStudentForStatus.code})`}
          entityType="học viên"
          currentStatus={selectedStudentForStatus.status}
          affectedClasses={classes.filter(
            (c) => c.enrolledStudentIds.includes(selectedStudentForStatus.id)
          )}
          onConfirm={handleStatusChange}
        />
      )}

      {selectedStudentForHistory && (
        <StatusHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          entityName={selectedStudentForHistory.fullName}
          entityType="Học viên"
          history={selectedStudentForHistory.statusHistory || []}
        />
      )}

      <StudentDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        student={selectedStudentForDetail}
        classes={classes}
      />

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xoá học viên"
        message={`Bạn có chắc chắn muốn xoá học viên "${selectedStudentForDelete?.fullName}"? Trạng thái học viên sẽ được chuyển sang "Đã xoá" và lưu vết lịch sử.`}
        isDanger={true}
        confirmText="Xoá học viên"
      />
    </div>
  );
};
