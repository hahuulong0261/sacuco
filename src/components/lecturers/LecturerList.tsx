import React, { useState, useMemo, useEffect } from 'react';
import type { Lecturer, LecturerFormData } from '../../types/lecturer';
import type { ClassGroup } from '../../types/course';
import type { EntityStatus } from '../../types/common';
import { StatusBadge } from '../common/StatusBadge';
import { Pagination } from '../common/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { LecturerFormModal } from './LecturerFormModal';
import { ChangeStatusModal } from '../status/ChangeStatusModal';
import { StatusHistoryModal } from '../status/StatusHistoryModal';
import { LecturerScheduleModal } from './LecturerScheduleModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { exportService } from '../../services/exportService';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  History,
  Calendar,
  Mail,
  Phone,
  GraduationCap,
  Filter,
  FileSpreadsheet,
} from 'lucide-react';

interface LecturerListProps {
  lecturers: Lecturer[];
  classes: ClassGroup[];
  onSaveLecturer: (data: LecturerFormData, id?: string) => void;
  onChangeStatus: (id: string, newStatus: EntityStatus, reason: string) => void;
}

export const LecturerList: React.FC<LecturerListProps> = ({
  lecturers,
  classes,
  onSaveLecturer,
  onChangeStatus,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchTerm, 300);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingLecturer, setEditingLecturer] = useState<Lecturer | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedLecturerForStatus, setSelectedLecturerForStatus] = useState<Lecturer | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedLecturerForHistory, setSelectedLecturerForHistory] = useState<Lecturer | null>(null);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedLecturerForSchedule, setSelectedLecturerForSchedule] = useState<Lecturer | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedLecturerForDelete, setSelectedLecturerForDelete] = useState<Lecturer | null>(null);

  const filteredLecturers = useMemo(() => {
    return lecturers.filter((lec) => {
      if (statusFilter !== 'ALL' && lec.status !== statusFilter) {
        return false;
      }

      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const matchName = lec.fullName.toLowerCase().includes(query);
        const matchCode = lec.code.toLowerCase().includes(query);
        const matchEmail = lec.email.toLowerCase().includes(query);
        const matchPhone = lec.phone.includes(query);
        const matchSpec = lec.specialization.toLowerCase().includes(query);
        return matchName || matchCode || matchEmail || matchPhone || matchSpec;
      }

      return true;
    });
  }, [lecturers, statusFilter, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const paginatedLecturers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLecturers.slice(start, start + pageSize);
  }, [filteredLecturers, currentPage]);

  const handleOpenCreateModal = () => {
    setEditingLecturer(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (lec: Lecturer) => {
    setEditingLecturer(lec);
    setIsFormModalOpen(true);
  };

  const handleSaveLecturer = (data: LecturerFormData) => {
    onSaveLecturer(data, editingLecturer?.id);
    setIsFormModalOpen(false);
  };

  const handleOpenStatusModal = (lec: Lecturer) => {
    setSelectedLecturerForStatus(lec);
    setIsStatusModalOpen(true);
  };

  const handleOpenHistoryModal = (lec: Lecturer) => {
    setSelectedLecturerForHistory(lec);
    setIsHistoryModalOpen(true);
  };

  const handleOpenScheduleModal = (lec: Lecturer) => {
    setSelectedLecturerForSchedule(lec);
    setIsScheduleModalOpen(true);
  };

  const handleOpenDeleteModal = (lec: Lecturer) => {
    // Check constraint: Is lecturer assigned to any active/enrolling class?
    const activeClasses = classes.filter(
      (c) => c.lecturerId === lec.id && (c.status === 'OPENED' || c.status === 'ENROLLING' || c.status === 'DRAFT')
    );

    if (activeClasses.length > 0) {
      const classCodes = activeClasses.map((c) => c.code).join(', ');
      toast.error(
        `RÀNG BUỘC: Không thể xoá giảng viên "${lec.fullName}" vì đang phụ trách ${activeClasses.length} lớp học (${classCodes}). Vui lòng chuyển giao lớp hoặc huỷ lớp trước khi xoá.`
      );
      return;
    }

    setSelectedLecturerForDelete(lec);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedLecturerForDelete) {
      onChangeStatus(
        selectedLecturerForDelete.id,
        'DELETED',
        'Xoá khỏi hệ thống bởi Quản trị viên'
      );
      toast.warning(`Đã xoá giảng viên ${selectedLecturerForDelete.fullName}`);
    }
  };

  const handleStatusChange = (newStatus: EntityStatus, reason: string) => {
    if (selectedLecturerForStatus) {
      onChangeStatus(selectedLecturerForStatus.id, newStatus, reason);
      toast.success(
        `Đã chuyển trạng thái giảng viên ${selectedLecturerForStatus.fullName} thành công!`
      );
    }
  };

  const handleExportLecturerExcel = (lec: Lecturer) => {
    exportService.exportLecturerScheduleToExcel(lec, classes);
    toast.success(`Đã xuất lịch giảng dạy của GV ${lec.fullName} ra file Excel!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Quản lý Giảng viên</h1>
              <p className="text-xs text-slate-500">
                Hồ sơ giảng viên, quản lý 4 trạng thái, ràng buộc an toàn khi xoá & xuất lịch dạy Excel
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-200 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Giảng viên Mới</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo họ tên, mã GV, email, SĐT, chuyên môn..."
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
            { id: 'TEMPORARILY_PAUSED', label: 'Tạm nghỉ' },
            { id: 'INACTIVE', label: 'Ngừng hẳn' },
            { id: 'DELETED', label: 'Đã xoá' },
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
                <th className="py-3.5 px-4 sm:px-6">Giảng viên</th>
                <th className="py-3.5 px-4">Chuyên môn & Bằng cấp</th>
                <th className="py-3.5 px-4">Liên hệ</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedLecturers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <GraduationCap className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Không tìm thấy giảng viên nào phù hợp.</p>
                      <p className="text-[11px] text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedLecturers.map((lec) => (
                  <tr key={lec.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                          {lec.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-sm flex items-center space-x-1.5">
                            <span>{lec.fullName}</span>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                              {lec.code}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {lec.degree}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md text-[11px]">
                        {lec.specialization}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5 text-slate-600">
                          <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">{lec.email}</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-slate-600">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{lec.phone}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex flex-col items-center space-y-1">
                        <StatusBadge status={lec.status} size="sm" />
                        {lec.status === 'TEMPORARILY_PAUSED' && lec.statusHistory?.[0] && (
                          <span
                            className="text-[10px] text-amber-700 truncate max-w-[150px]"
                            title={lec.statusHistory[0].reason}
                          >
                            {lec.statusHistory[0].reason}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleExportLecturerExcel(lec)}
                          title="Xuất bảng lịch dạy của giảng viên ra file Excel (.xls)"
                          className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenScheduleModal(lec)}
                          title="Xem lịch giảng dạy"
                          className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Calendar className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenEditModal(lec)}
                          title="Chỉnh sửa thông tin"
                          className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenStatusModal(lec)}
                          title="Đổi trạng thái (Bắt buộc nhập lý do)"
                          className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        >
                          <ToggleLeft className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenHistoryModal(lec)}
                          title="Xem lịch sử đổi trạng thái"
                          className="p-1.5 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        >
                          <History className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenDeleteModal(lec)}
                          title="Xoá giảng viên (Có kiểm tra ràng buộc)"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredLecturers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <LecturerFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        initialData={editingLecturer}
        onSave={handleSaveLecturer}
      />

      {selectedLecturerForStatus && (
        <ChangeStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          entityName={`${selectedLecturerForStatus.fullName} (${selectedLecturerForStatus.code})`}
          entityType="giảng viên"
          currentStatus={selectedLecturerForStatus.status}
          affectedClasses={classes.filter(
            (c) => c.lecturerId === selectedLecturerForStatus.id
          )}
          onConfirm={handleStatusChange}
        />
      )}

      {selectedLecturerForHistory && (
        <StatusHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          entityName={selectedLecturerForHistory.fullName}
          entityType="Giảng viên"
          history={selectedLecturerForHistory.statusHistory || []}
        />
      )}

      <LecturerScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        lecturer={selectedLecturerForSchedule}
        classes={classes}
      />

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xoá giảng viên"
        message={`Bạn có chắc chắn muốn xoá giảng viên "${selectedLecturerForDelete?.fullName}"? Trạng thái giảng viên sẽ được chuyển sang "Đã xoá" và lưu vết lịch sử.`}
        isDanger={true}
        confirmText="Xoá hồ sơ"
      />
    </div>
  );
};
