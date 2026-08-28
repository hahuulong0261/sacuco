import React from 'react';
import type { Classroom } from '../../types/classroom';
import type { ClassGroup } from '../../types/course';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { Calendar, Clock, Users, Wrench } from 'lucide-react';

interface ClassroomScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  classroom: Classroom | null;
  classes: ClassGroup[];
}

export const ClassroomScheduleModal: React.FC<ClassroomScheduleModalProps> = ({
  isOpen,
  onClose,
  classroom,
  classes,
}) => {
  if (!classroom) return null;

  const assignedClasses = classes.filter(
    (c) => c.classroomId === classroom.id && c.status !== 'CANCELLED'
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thời khóa biểu & Công suất sử dụng phòng"
      subtitle={`Phòng: ${classroom.name} (${classroom.code}) - Sức chứa: ${classroom.capacity} học viên`}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Trạng thái phòng:</span>
            <StatusBadge status={classroom.status} size="sm" />
          </div>
          <div className="flex items-center space-x-3 text-slate-600">
            <span>
              Vị trí: <strong className="text-slate-800">{classroom.location}</strong>
            </span>
            <span>
              Sức chứa: <strong className="text-indigo-600">{classroom.capacity} chỗ</strong>
            </span>
          </div>
        </div>

        {classroom.status === 'TEMPORARILY_PAUSED' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2.5 text-xs text-amber-900">
            <Wrench className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Cảnh báo bảo trì:</strong> Phòng đang tạm ngừng sử dụng (Lý do:{' '}
              {classroom.statusHistory?.[0]?.reason || 'Đang sửa chữa'}). Hệ thống sẽ <strong>chặn xếp lịch</strong> các lớp học mới vào phòng này cho tới khi chuyển trạng thái Hoạt động.
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
            <span>Các lớp đang xếp học tại phòng này</span>
            <span className="text-indigo-600 font-semibold">{assignedClasses.length} lớp</span>
          </h4>

          {assignedClasses.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
              Hiện chưa có lớp học nào được xếp lịch tại phòng này. Phòng đang hoàn toàn rảnh!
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
                      <Users className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        Sĩ số: <strong>{cls.enrolledStudentIds.length}</strong>/{classroom.capacity} HV
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Giảng viên: <strong className="text-slate-700">{cls.lecturerName}</strong></span>
                    <span>Khoảng thời gian: {cls.startDate} → {cls.endDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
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
