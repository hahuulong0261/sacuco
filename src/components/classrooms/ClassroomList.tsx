import React, { useState, useMemo, useEffect } from 'react';
import type { Classroom, ClassroomFormData } from '../../types/classroom';
import type { ClassGroup } from '../../types/course';
import type { EntityStatus } from '../../types/common';
import { StatusBadge } from '../common/StatusBadge';
import { Pagination } from '../common/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { ClassroomFormModal } from './ClassroomFormModal';
import { ChangeStatusModal } from '../status/ChangeStatusModal';
import { StatusHistoryModal } from '../status/StatusHistoryModal';
import { ClassroomScheduleModal } from './ClassroomScheduleModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  History,
  Calendar,
  MapPin,
  Users,
  DoorClosed,
  Filter,
} from 'lucide-react';

interface ClassroomListProps {
  classrooms: Classroom[];
  classes: ClassGroup[];
  onSaveClassroom: (data: ClassroomFormData, id?: string) => void;
  onChangeStatus: (id: string, newStatus: EntityStatus, reason: string) => void;
}

export const ClassroomList: React.FC<ClassroomListProps> = ({
  classrooms,
  classes,
  onSaveClassroom,
  onChangeStatus,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchTerm, 300);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Classroom | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedRoomForStatus, setSelectedRoomForStatus] = useState<Classroom | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedRoomForHistory, setSelectedRoomForHistory] = useState<Classroom | null>(null);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedRoomForSchedule, setSelectedRoomForSchedule] = useState<Classroom | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRoomForDelete, setSelectedRoomForDelete] = useState<Classroom | null>(null);

  const filteredClassrooms = useMemo(() => {
    return classrooms.filter((room) => {
      if (statusFilter !== 'ALL' && room.status !== statusFilter) {
        return false;
      }

      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const matchName = room.name.toLowerCase().includes(query);
        const matchCode = room.code.toLowerCase().includes(query);
        const matchLoc = room.location.toLowerCase().includes(query);
        const matchFac = room.facilities.some((f) => f.toLowerCase().includes(query));
        return matchName || matchCode || matchLoc || matchFac;
      }

      return true;
    });
  }, [classrooms, statusFilter, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const paginatedClassrooms = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredClassrooms.slice(start, start + pageSize);
  }, [filteredClassrooms, currentPage]);

  const handleOpenAddModal = () => {
    setEditingRoom(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (room: Classroom) => {
    setEditingRoom(room);
    setIsFormModalOpen(true);
  };

  const handleOpenStatusModal = (room: Classroom) => {
    setSelectedRoomForStatus(room);
    setIsStatusModalOpen(true);
  };

  const handleOpenHistoryModal = (room: Classroom) => {
    setSelectedRoomForHistory(room);
    setIsHistoryModalOpen(true);
  };

  const handleOpenScheduleModal = (room: Classroom) => {
    setSelectedRoomForSchedule(room);
    setIsScheduleModalOpen(true);
  };

  const handleOpenDeleteModal = (room: Classroom) => {
    // Check constraint: Is classroom currently used by any active/enrolling class?
    const activeClasses = classes.filter(
      (c) => c.classroomId === room.id && (c.status === 'OPENED' || c.status === 'ENROLLING' || c.status === 'DRAFT')
    );

    if (activeClasses.length > 0) {
      const classCodes = activeClasses.map((c) => c.code).join(', ');
      toast.error(
        `RÀNG BUỘC: Không thể xoá phòng học "${room.name}" vì đang được xếp lịch cho ${activeClasses.length} lớp học (${classCodes}). Vui lòng đổi phòng hoặc huỷ lớp trước khi xoá.`
      );
      return;
    }

    setSelectedRoomForDelete(room);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedRoomForDelete) {
      onChangeStatus(
        selectedRoomForDelete.id,
        'DELETED',
        'Quản trị viên xoá phòng học khỏi danh sách'
      );
      toast.warning(`Đã xoá phòng học ${selectedRoomForDelete.name}`);
    }
  };

  const handleSaveClassroom = (data: ClassroomFormData, id?: string) => {
    onSaveClassroom(data, id);
    toast.success(id ? 'Cập nhật phòng học thành công!' : 'Thêm mới phòng học thành công!');
  };

  const handleStatusChange = (newStatus: EntityStatus, reason: string) => {
    if (selectedRoomForStatus) {
      onChangeStatus(selectedRoomForStatus.id, newStatus, reason);
      toast.success(`Đã cập nhật trạng thái phòng sang "${newStatus}"!`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <DoorClosed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Quản lý Phòng học & Thiết bị</h1>
              <p className="text-xs text-slate-500">
                Kiểm soát sức chứa, trang thiết bị máy tính, ràng buộc xoá phòng & trạng thái bảo trì/sửa chữa
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-200 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Phòng học Mới</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên phòng, mã phòng, vị trí, thiết bị..."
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
            { id: 'TEMPORARILY_PAUSED', label: 'Tạm ngừng (Đang sửa)' },
            { id: 'INACTIVE', label: 'Ngừng hẳn' },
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
                <th className="py-3.5 px-4 sm:px-6">Phòng học & Mã</th>
                <th className="py-3.5 px-4">Sức chứa</th>
                <th className="py-3.5 px-4">Vị trí</th>
                <th className="py-3.5 px-4">Trang thiết bị</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedClassrooms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <DoorClosed className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Không tìm thấy phòng học nào phù hợp.</p>
                      <p className="text-[11px] text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedClassrooms.map((room) => {
                  const assignedCount = classes.filter(
                    (c) => c.classroomId === room.id && c.status !== 'CANCELLED'
                  ).length;

                  return (
                    <tr key={room.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs flex items-center justify-center border border-purple-100">
                            {room.code}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-sm">
                              {room.name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {assignedCount > 0 ? `${assignedCount} lớp đang sử dụng` : 'Phòng rảnh'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center space-x-1.5 bg-slate-100 px-2.5 py-1 rounded-md text-slate-700 font-semibold">
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                          <span>{room.capacity} học viên</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{room.location}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {room.facilities.slice(0, 3).map((fac, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200"
                            >
                              {fac}
                            </span>
                          ))}
                          {room.facilities.length > 3 && (
                            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                              +{room.facilities.length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center space-y-1">
                          <StatusBadge status={room.status} size="sm" />
                          {room.status === 'TEMPORARILY_PAUSED' && room.statusHistory?.[0] && (
                            <span
                              className="text-[10px] text-amber-700 truncate max-w-[150px]"
                              title={room.statusHistory[0].reason}
                            >
                              {room.statusHistory[0].reason}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleOpenScheduleModal(room)}
                            title="Xem lịch sử dụng phòng"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Calendar className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(room)}
                            title="Chỉnh sửa thông tin"
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenStatusModal(room)}
                            title="Đổi trạng thái (Bắt buộc nhập lý do: Đang sửa điều hòa, bảo trì...)"
                            className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                          >
                            <ToggleLeft className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenHistoryModal(room)}
                            title="Xem lịch sử đổi trạng thái"
                            className="p-1.5 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          >
                            <History className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenDeleteModal(room)}
                            title="Xoá phòng học (Có kiểm tra ràng buộc)"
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
          totalItems={filteredClassrooms.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <ClassroomFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        initialData={editingRoom}
        onSave={handleSaveClassroom}
      />

      {selectedRoomForStatus && (
        <ChangeStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          entityName={`${selectedRoomForStatus.name} (${selectedRoomForStatus.code})`}
          entityType="phòng học"
          currentStatus={selectedRoomForStatus.status}
          affectedClasses={classes.filter(
            (c) => c.classroomId === selectedRoomForStatus.id
          )}
          onConfirm={handleStatusChange}
        />
      )}

      {selectedRoomForHistory && (
        <StatusHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          entityName={selectedRoomForHistory.name}
          entityType="Phòng học"
          history={selectedRoomForHistory.statusHistory || []}
        />
      )}

      <ClassroomScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        classroom={selectedRoomForSchedule}
        classes={classes}
      />

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xoá phòng học"
        message={`Bạn có chắc chắn muốn xoá phòng học "${selectedRoomForDelete?.name}"? Trạng thái phòng sẽ được chuyển sang "Đã xoá" và lưu vết lịch sử.`}
        isDanger={true}
        confirmText="Xoá phòng học"
      />
    </div>
  );
};
