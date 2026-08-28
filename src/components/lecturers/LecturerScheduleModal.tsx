import React from 'react';
import type { Lecturer } from '../../types/lecturer';
import type { ClassGroup } from '../../types/course';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { exportService } from '../../services/exportService';
import { useToast } from '../../context/ToastContext';
import {
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';

interface LecturerScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  lecturer: Lecturer | null;
  classes: ClassGroup[];
}

export const LecturerScheduleModal: React.FC<LecturerScheduleModalProps> = ({
  isOpen,
  onClose,
  lecturer,
  classes,
}) => {
  const toast = useToast();
  if (!lecturer) return null;

  const assignedClasses = classes.filter(
    (c) => c.lecturerId === lecturer.id && c.status !== 'CANCELLED'
  );

  const cancelledClasses = classes.filter(
    (c) => c.lecturerId === lecturer.id && c.status === 'CANCELLED'
  );

  const handleExportExcel = () => {
    exportService.exportLecturerScheduleToExcel(lecturer, classes);
    toast.success(`Đã xuất toàn bộ lịch giảng dạy của giảng viên ${lecturer.fullName} ra file Excel!`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Lịch giảng dạy & Thời khóa biểu`}
      subtitle={`Giảng viên: ${lecturer.fullName} (${lecturer.code}) - ${lecturer.specialization}`}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-700">Trạng thái công tác:</span>
            <StatusBadge status={lecturer.status} size="sm" />
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-slate-500">
              Đang phụ trách: <strong className="text-indigo-600">{assignedClasses.length} lớp</strong>
            </span>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              title="Xuất toàn bộ các buổi học và lịch dạy của giảng viên ra file Excel (.xls)"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Xuất Lịch Dạy (Excel)</span>
            </button>
          </div>
        </div>

        {lecturer.status === 'TEMPORARILY_PAUSED' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2.5 text-xs text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Lưu ý:</strong> Giảng viên đang trong trạng thái <strong>Tạm ngừng</strong> (Lý do:{' '}
              {lecturer.statusHistory?.[0]?.reason || 'Ốm/Nghỉ'}). Không thể phân công thêm lớp mới cho đến khi mở lại trạng thái Hoạt động.
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Các lớp học đang phụ trách ({assignedClasses.length})
            </h4>

            {assignedClasses.length > 0 && (
              <button
                type="button"
                onClick={handleExportExcel}
                className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold flex items-center space-x-1"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Tải bảng Excel chi tiết</span>
              </button>
            )}
          </div>

          {assignedClasses.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
              Giảng viên hiện chưa được phân công lớp học nào hoặc các lớp đã kết thúc.
            </div>
          ) : (
            <div className="space-y-3">
              {assignedClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="border border-slate-200 rounded-xl p-4 bg-white hover:border-indigo-200 transition space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-800">{cls.name}</span>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono">
                        {cls.code}
                      </span>
                    </div>
                    <ClassStatusBadge status={cls.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-1">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        {cls.startTime} - {cls.endTime}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        Thứ {cls.daysOfWeek.map((d) => (d === 0 ? 'CN' : d + 1)).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      <span className="truncate">{cls.classroomName}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Thời gian: {cls.startDate} → {cls.endDate} ({cls.totalLessons} buổi)
                    </span>
                    <span>Sĩ số: {cls.enrolledStudentIds.length}/{cls.classroomCapacity} HV</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cancelledClasses.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-500">Lớp đã huỷ gần đây (Đã giải phóng lịch):</h4>
            <div className="space-y-1.5">
              {cancelledClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-2.5 bg-rose-50/50 border border-rose-200 rounded-lg flex items-center justify-between text-xs text-rose-900"
                >
                  <span>
                    {cls.name} ({cls.code})
                  </span>
                  <ClassStatusBadge status={cls.status} />
                </div>
              ))}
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
    </Modal>
  );
};
