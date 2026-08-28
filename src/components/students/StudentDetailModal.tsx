import React from 'react';
import type { Student } from '../../types/student';
import type { ClassGroup } from '../../types/course';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { ClassStatusBadge } from '../common/ClassStatusBadge';
import { Calendar, Clock, MapPin, AlertCircle, Mail, Phone } from 'lucide-react';

interface StudentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  classes: ClassGroup[];
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  isOpen,
  onClose,
  student,
  classes,
}) => {
  if (!student) return null;

  const enrolledClasses = classes.filter(
    (c) => c.enrolledStudentIds.includes(student.id) && c.status !== 'CANCELLED'
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết Hồ sơ & Lịch học"
      subtitle={`Học viên: ${student.fullName} (${student.code})`}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-800 text-sm">{student.fullName}</span>
              <span className="font-mono bg-white px-1.5 py-0.5 border border-slate-200 rounded text-[11px]">
                {student.code}
              </span>
            </div>
            <div className="text-slate-500 flex items-center space-x-1">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{student.email}</span>
            </div>
            <div className="text-slate-500 flex items-center space-x-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{student.phone}</span>
            </div>
          </div>

          <div className="space-y-2 sm:text-right flex flex-col justify-between items-start sm:items-end">
            <div>
              <span className="text-slate-500 mr-2">Trạng thái:</span>
              <StatusBadge status={student.status} size="sm" />
            </div>
            <div className="text-slate-500 text-[11px]">
              Ngày sinh: <strong className="text-slate-700">{student.dateOfBirth}</strong> | Giới tính:{' '}
              <strong className="text-slate-700">{student.gender === 'MALE' ? 'Nam' : student.gender === 'FEMALE' ? 'Nữ' : 'Khác'}</strong>
            </div>
          </div>
        </div>

        {student.status === 'TEMPORARILY_PAUSED' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2.5 text-xs text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Lưu ý:</strong> Học viên đang trong trạng thái <strong>Tạm ngừng</strong> (Lý do:{' '}
              {student.statusHistory?.[0]?.reason || 'Nghỉ phép/Ốm'}). Học viên này sẽ <strong>không đủ điều kiện</strong> để thêm vào các lớp học mới cho đến khi chuyển lại trạng thái Hoạt động.
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
            <span>Danh sách Lớp học đang tham gia</span>
            <span className="text-indigo-600 font-semibold">{enrolledClasses.length} lớp</span>
          </h4>

          {enrolledClasses.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
              Học viên hiện chưa đăng ký tham gia lớp học nào.
            </div>
          ) : (
            <div className="space-y-3">
              {enrolledClasses.map((cls) => (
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
                    <span>Giảng viên: <strong className="text-slate-700">{cls.lecturerName}</strong></span>
                    <span>Thời gian: {cls.startDate} → {cls.endDate}</span>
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
