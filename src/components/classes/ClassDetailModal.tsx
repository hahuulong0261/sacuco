import React, { useState } from 'react';
import type { ClassGroup, ClassStatus } from '../../types/course';
import type { Student } from '../../types/student';
import type { Classroom } from '../../types/classroom';
import type { Lecturer } from '../../types/lecturer';
import { Modal } from '../common/Modal';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { StatusBadge } from '../common/StatusBadge';
import { EnrollStudentModal } from './EnrollStudentModal';
import { conflictService } from '../../services/conflictService';
import { exportService } from '../../services/exportService';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  GraduationCap,
  PlayCircle,
  XCircle,
  CheckCircle2,
  UserPlus,
  Trash2,
  AlertTriangle,
  FileSpreadsheet,
  ListOrdered,
  UserCheck,
  DoorOpen,
} from 'lucide-react';

interface ClassDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  classGroup: ClassGroup | null;
  allStudents: Student[];
  allClasses: ClassGroup[];
  classrooms: Classroom[];
  lecturers: Lecturer[];
  onEnrollStudent: (classId: string, studentId: string) => void;
  onRemoveStudent: (classId: string, studentId: string) => void;
  onChangeClassStatus: (classId: string, newStatus: ClassStatus, reason: string) => void;
  onReassignLecturer: (classId: string, newLecturerId: string, reason: string) => { success: boolean; error?: string };
  onReassignRoom: (classId: string, newRoomId: string, reason: string) => { success: boolean; error?: string };
}

export const ClassDetailModal: React.FC<ClassDetailModalProps> = ({
  isOpen,
  onClose,
  classGroup,
  allStudents,
  allClasses,
  classrooms,
  lecturers,
  onEnrollStudent,
  onRemoveStudent,
  onChangeClassStatus,
  onReassignLecturer,
  onReassignRoom,
}) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'students' | 'sessions'>('students');
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Substitute Lecturer Modal State
  const [isReassignLecOpen, setIsReassignLecOpen] = useState(false);
  const [selectedNewLecId, setSelectedNewLecId] = useState('');
  const [reassignLecReason, setReassignLecReason] = useState('');
  const [lecConflictError, setLecConflictError] = useState<string | null>(null);

  // Reassign Room Modal State
  const [isReassignRoomOpen, setIsReassignRoomOpen] = useState(false);
  const [selectedNewRoomId, setSelectedNewRoomId] = useState('');
  const [reassignRoomReason, setReassignRoomReason] = useState('');
  const [roomConflictError, setRoomConflictError] = useState<string | null>(null);

  if (!classGroup) return null;

  const currentLecturer = lecturers.find((l) => l.id === classGroup.lecturerId);
  const currentRoom = classrooms.find((r) => r.id === classGroup.classroomId);
  const enrolledStudents = allStudents.filter((s) => classGroup.enrolledStudentIds.includes(s.id));
  const capacity = currentRoom ? currentRoom.capacity : classGroup.classroomCapacity;
  const currentCount = enrolledStudents.length;
  const isMinMet = currentCount >= classGroup.minStudents;

  const handleOpenClass = () => {
    const check = conflictService.checkCanOpenClass(classGroup);
    if (!check.canOpen) {
      toast.error(check.reason || 'Không đủ điều kiện khai giảng');
      return;
    }

    onChangeClassStatus(
      classGroup.id,
      'OPENED',
      `Đã đủ ${currentCount}/${classGroup.minStudents} học viên tối thiểu, chính thức khai giảng lớp.`
    );
    toast.success(`Đã khai giảng lớp ${classGroup.name}!`);
  };

  const handleConfirmCancelClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelReason.trim() || cancelReason.trim().length < 5) {
      toast.error('Vui lòng nhập lý do huỷ lớp chi tiết (tối thiểu 5 ký tự).');
      return;
    }

    onChangeClassStatus(classGroup.id, 'CANCELLED', cancelReason.trim());
    toast.warning(`Đã huỷ lớp ${classGroup.name}. Giảng viên, học viên và phòng học đã được giải phóng.`);
    setIsCancelConfirmOpen(false);
    setCancelReason('');
  };

  const handleEnrollStudent = (studentId: string) => {
    onEnrollStudent(classGroup.id, studentId);
  };

  const handleRemoveStudent = (studentId: string, studentName: string) => {
    if (confirm(`Bạn có chắc chắn muốn xoá học viên "${studentName}" khỏi lớp này?`)) {
      onRemoveStudent(classGroup.id, studentId);
      toast.info(`Đã xoá học viên ${studentName} khỏi lớp.`);
    }
  };

  const handleExportExcel = () => {
    exportService.exportClassStudentsToExcel(classGroup, allStudents);
    toast.success(`Đã xuất danh sách học viên lớp ${classGroup.code} ra file Excel thành công!`);
  };

  const handleOpenReassignLec = () => {
    const otherActive = lecturers.filter((l) => l.id !== classGroup.lecturerId && l.status === 'ACTIVE');
    setSelectedNewLecId(otherActive[0]?.id || '');
    setReassignLecReason('Giảng viên chính tạm nghỉ/bận việc, chuyển giao giảng viên dạy thay');
    setLecConflictError(null);
    setIsReassignLecOpen(true);
  };

  const handleConfirmReassignLec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNewLecId) {
      toast.error('Vui lòng chọn giảng viên thay thế');
      return;
    }
    if (!reassignLecReason.trim() || reassignLecReason.trim().length < 5) {
      toast.error('Vui lòng nhập lý do đổi giảng viên (tối thiểu 5 ký tự)');
      return;
    }

    const result = onReassignLecturer(classGroup.id, selectedNewLecId, reassignLecReason.trim());
    if (!result.success) {
      setLecConflictError(result.error || 'Có xung đột lịch');
      toast.error(result.error || 'Không thể đổi giảng viên do trùng lịch');
    } else {
      toast.success('Đã cập nhật giảng viên dạy thay thành công!');
      setIsReassignLecOpen(false);
    }
  };

  const handleOpenReassignRoom = () => {
    const otherActiveRooms = classrooms.filter((r) => r.id !== classGroup.classroomId && r.status === 'ACTIVE');
    setSelectedNewRoomId(otherActiveRooms[0]?.id || '');
    setReassignRoomReason('Phòng học cũ đang bảo trì/sửa chữa thiết bị, chuyển sang phòng học mới');
    setRoomConflictError(null);
    setIsReassignRoomOpen(true);
  };

  const handleConfirmReassignRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNewRoomId) {
      toast.error('Vui lòng chọn phòng học thay thế');
      return;
    }
    if (!reassignRoomReason.trim() || reassignRoomReason.trim().length < 5) {
      toast.error('Vui lòng nhập lý do đổi phòng (tối thiểu 5 ký tự)');
      return;
    }

    const result = onReassignRoom(classGroup.id, selectedNewRoomId, reassignRoomReason.trim());
    if (!result.success) {
      setRoomConflictError(result.error || 'Có xung đột phòng hoặc không đủ sức chứa');
      toast.error(result.error || 'Không thể đổi phòng học do trùng lịch');
    } else {
      toast.success('Đã chuyển lớp sang phòng học mới thành công!');
      setIsReassignRoomOpen(false);
    }
  };

  const getDayLabel = (d: number) => {
    if (d === 0) return 'Chủ Nhật';
    return `Thứ ${d + 1}`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết & Quản lý Lớp học"
      subtitle={`${classGroup.name} (${classGroup.code})`}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Banner cảnh báo nếu GV hoặc Phòng học của lớp này đang bị tạm ngừng */}
        {(currentLecturer?.status !== 'ACTIVE' || currentRoom?.status !== 'ACTIVE') && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-xs text-rose-950">
            <div className="flex items-center space-x-2 font-bold text-rose-800 text-sm">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>SỰ CỐ VẬN HÀNH GIỮA CHỪNG CẦN XỬ LÝ:</span>
            </div>
            {currentLecturer?.status !== 'ACTIVE' && (
              <p className="leading-relaxed text-rose-900">
                • <strong>Giảng viên {classGroup.lecturerName}</strong> đang ở trạng thái <em>[{currentLecturer?.status}]</em> (Lý do: {currentLecturer?.statusHistory?.[0]?.reason || 'Tạm nghỉ'}). Hãy bấm <strong>"Đổi GV / Dạy thay"</strong> bên dưới để chọn giảng viên khác phụ trách.
              </p>
            )}
            {currentRoom?.status !== 'ACTIVE' && (
              <p className="leading-relaxed text-rose-900">
                • <strong>Phòng học {classGroup.classroomName}</strong> đang ở trạng thái <em>[{currentRoom?.status}]</em> (Lý do: {currentRoom?.statusHistory?.[0]?.reason || 'Bảo trì'}). Hãy bấm <strong>"Đổi Phòng Học"</strong> bên dưới để chuyển lớp sang phòng khác.
              </p>
            )}
          </div>
        )}

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <ClassStatusBadge status={classGroup.status} />
            <span className="text-xs text-slate-500">
              Khóa học: <strong className="text-slate-800">{classGroup.courseTitle}</strong>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              title="Xuất danh sách học viên lớp kèm thông tin liên hệ ra Excel (.xls)"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Xuất Excel Học Viên</span>
            </button>

            {classGroup.status !== 'OPENED' && classGroup.status !== 'CANCELLED' && classGroup.status !== 'COMPLETED' && (
              <button
                type="button"
                onClick={handleOpenClass}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Khai giảng Lớp</span>
              </button>
            )}

            {classGroup.status !== 'CANCELLED' && classGroup.status !== 'COMPLETED' && (
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(true)}
                className="inline-flex items-center space-x-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-xl transition"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Huỷ Lớp</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Giảng viên</span>
              {classGroup.status !== 'COMPLETED' && classGroup.status !== 'CANCELLED' && (
                <button
                  type="button"
                  onClick={handleOpenReassignLec}
                  title="Đổi giảng viên hoặc gán giảng viên dạy thay"
                  className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold underline flex items-center space-x-0.5"
                >
                  <UserCheck className="w-3 h-3 mr-0.5" />
                  <span>Đổi GV</span>
                </button>
              )}
            </div>
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span className="truncate">{classGroup.lecturerName}</span>
            </div>
            {currentLecturer && currentLecturer.status !== 'ACTIVE' && (
              <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-semibold inline-block">
                {currentLecturer.status === 'TEMPORARILY_PAUSED' ? 'Đang tạm nghỉ' : currentLecturer.status}
              </span>
            )}
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Phòng học</span>
              {classGroup.status !== 'COMPLETED' && classGroup.status !== 'CANCELLED' && (
                <button
                  type="button"
                  onClick={handleOpenReassignRoom}
                  title="Chuyển lớp sang phòng học khác"
                  className="text-[10px] text-purple-600 hover:text-purple-800 font-bold underline flex items-center space-x-0.5"
                >
                  <DoorOpen className="w-3 h-3 mr-0.5" />
                  <span>Đổi phòng</span>
                </button>
              )}
            </div>
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <MapPin className="w-4 h-4 text-purple-600 flex-shrink-0" />
              <span className="truncate">{classGroup.classroomName}</span>
            </div>
            {currentRoom && currentRoom.status !== 'ACTIVE' && (
              <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-semibold inline-block">
                {currentRoom.status === 'TEMPORARILY_PAUSED' ? 'Đang sửa chữa' : currentRoom.status}
              </span>
            )}
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Lịch học trong tuần</span>
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>
                Thứ {classGroup.daysOfWeek.map((d) => (d === 0 ? 'CN' : d + 1)).join(', ')} ({classGroup.startTime} - {classGroup.endTime})
              </span>
            </div>
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Thời gian đào tạo</span>
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>
                {classGroup.startDate} → {classGroup.endDate}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center space-x-1.5 text-slate-700">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Tiến độ Tuyển sinh & Sĩ số Lớp</span>
            </span>
            <span>
              {currentCount} / {capacity} Học viên (Tối thiểu: {classGroup.minStudents} HV)
            </span>
          </div>

          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                isMinMet ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(100, (currentCount / capacity) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px]">
            {isMinMet ? (
              <span className="text-emerald-700 font-semibold flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Đã đạt chỉ tiêu tối thiểu ({currentCount}/{classGroup.minStudents} HV) - Đủ điều kiện khai giảng
              </span>
            ) : (
              <span className="text-amber-700 font-semibold flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                Cần thêm ít nhất {classGroup.minStudents - currentCount} học viên nữa để đủ điều kiện khai giảng
              </span>
            )}

            <span className="text-slate-500">Sức chứa tối đa: {capacity} HV</span>
          </div>
        </div>

        {/* Tab switcher: Học viên vs Lịch buổi học */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 text-xs font-bold transition border-b-2 flex items-center space-x-2 ${
              activeTab === 'students'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Danh sách Học viên ({enrolledStudents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-2 text-xs font-bold transition border-b-2 flex items-center space-x-2 ${
              activeTab === 'sessions'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Lịch {classGroup.sessions?.length || classGroup.totalLessons} Buổi Học</span>
          </button>
        </div>

        {activeTab === 'students' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Học viên chính thức ({enrolledStudents.length})
                </h4>
                {enrolledStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold flex items-center space-x-1"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Xuất file Excel</span>
                  </button>
                )}
              </div>

              {classGroup.status !== 'CANCELLED' && classGroup.status !== 'COMPLETED' && (
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(true)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Thêm Học viên vào Lớp</span>
                </button>
              )}
            </div>

            {enrolledStudents.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                Chưa có học viên nào được thêm vào lớp học này.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[11px] uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Học viên</th>
                      <th className="py-2.5 px-4">Email</th>
                      <th className="py-2.5 px-4">Số điện thoại</th>
                      <th className="py-2.5 px-4 text-center">Trạng thái</th>
                      <th className="py-2.5 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enrolledStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-semibold text-slate-800">
                          {stu.fullName}{' '}
                          <span className="font-mono text-[10px] text-slate-500 ml-1">({stu.code})</span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{stu.email}</td>
                        <td className="py-2.5 px-4 text-slate-600">{stu.phone}</td>
                        <td className="py-2.5 px-4 text-center">
                          <StatusBadge status={stu.status} size="sm" />
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(stu.id, stu.fullName)}
                            title="Xoá khỏi lớp"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sessions' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Chi tiết lịch trình từng buổi học ({classGroup.sessions?.length || 0} buổi)
              </h4>
              <span className="text-[11px] text-slate-500 font-medium">
                {classGroup.startTime} - {classGroup.endTime} | {classGroup.classroomName}
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white max-h-[300px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[11px] uppercase sticky top-0">
                  <tr>
                    <th className="py-2.5 px-4 text-center w-16">Buổi</th>
                    <th className="py-2.5 px-4">Ngày học</th>
                    <th className="py-2.5 px-4">Thứ</th>
                    <th className="py-2.5 px-4">Khung giờ</th>
                    <th className="py-2.5 px-4">Chủ đề bài học</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(classGroup.sessions || []).map((sess) => (
                    <tr key={sess.sessionNumber} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 text-center font-bold text-indigo-600">
                        #{sess.sessionNumber}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        {sess.date}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {getDayLabel(sess.dayOfWeek)}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-700">
                        {sess.startTime} - {sess.endTime}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">
                        {sess.topic || `Bài học số ${sess.sessionNumber}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal / Form đổi giảng viên dạy thay */}
        {isReassignLecOpen && (
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-3">
            <h5 className="font-bold text-xs text-indigo-900 uppercase tracking-wider flex items-center space-x-1.5">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>Chuyển giao Giảng viên / Dạy thay cho lớp {classGroup.code}</span>
            </h5>

            {lecConflictError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{lecConflictError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Chọn Giảng viên mới <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedNewLecId}
                  onChange={(e) => {
                    setSelectedNewLecId(e.target.value);
                    setLecConflictError(null);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none"
                >
                  {lecturers
                    .filter((l) => l.id !== classGroup.lecturerId && l.status === 'ACTIVE')
                    .map((lec) => (
                      <option key={lec.id} value={lec.id}>
                        {lec.fullName} ({lec.code}) - {lec.specialization}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Lý do chuyển giao / Dạy thay <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={reassignLecReason}
                  onChange={(e) => setReassignLecReason(e.target.value)}
                  placeholder="Nhập lý do đổi giảng viên..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsReassignLecOpen(false)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReassignLec}
                className="px-4 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs"
              >
                Lưu Giảng viên Mới
              </button>
            </div>
          </div>
        )}

        {/* Modal / Form đổi phòng học */}
        {isReassignRoomOpen && (
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-3">
            <h5 className="font-bold text-xs text-purple-900 uppercase tracking-wider flex items-center space-x-1.5">
              <DoorOpen className="w-4 h-4 text-purple-600" />
              <span>Chuyển đổi Phòng học cho lớp {classGroup.code}</span>
            </h5>

            {roomConflictError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{roomConflictError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Chọn Phòng học mới (Sức chứa $\ge$ {enrolledStudents.length} HV) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedNewRoomId}
                  onChange={(e) => {
                    setSelectedNewRoomId(e.target.value);
                    setRoomConflictError(null);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none"
                >
                  {classrooms
                    .filter((r) => r.id !== classGroup.classroomId && r.status === 'ACTIVE')
                    .map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} ({room.code}) - Sức chứa: {room.capacity} chỗ [{room.location}]
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Lý do đổi phòng học <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={reassignRoomReason}
                  onChange={(e) => setReassignRoomReason(e.target.value)}
                  placeholder="Nhập lý do chuyển đổi phòng học..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsReassignRoomOpen(false)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReassignRoom}
                className="px-4 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-xs"
              >
                Lưu Phòng Học Mới
              </button>
            </div>
          </div>
        )}

        {isCancelConfirmOpen && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-3">
            <h5 className="font-bold text-xs text-rose-900 uppercase tracking-wider flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Xác nhận huỷ lớp học (Bắt buộc nhập lý do)</span>
            </h5>
            <p className="text-xs text-rose-800 leading-relaxed">
              Khi huỷ lớp, giảng viên phụ trách, phòng học và toàn bộ {enrolledStudents.length} học viên sẽ được giải phóng lịch học và có thể tham gia các lớp khác.
            </p>
            <textarea
              rows={2}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Nhập lý do huỷ lớp (VD: Lớp không đủ sĩ số sau thời gian tuyển sinh, hoặc giảng viên đột xuất đi công tác)..."
              className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl outline-none focus:ring-2 focus:ring-rose-500 bg-white"
            />
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelClass}
                className="px-4 py-1.5 text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg shadow-xs"
              >
                Xác nhận Huỷ Lớp
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-100 space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition"
          >
            Đóng
          </button>
        </div>
      </div>

      <EnrollStudentModal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        targetClass={classGroup}
        allStudents={allStudents}
        allClasses={allClasses}
        classroom={currentRoom}
        onEnroll={handleEnrollStudent}
      />
    </Modal>
  );
};
