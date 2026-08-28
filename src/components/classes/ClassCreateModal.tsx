import React, { useState, useMemo, useEffect } from 'react';
import type { Course, ClassFormData, ClassGroup } from '../../types/course';
import type { Lecturer } from '../../types/lecturer';
import type { Classroom } from '../../types/classroom';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { conflictService } from '../../services/conflictService';
import { validationService } from '../../services/validationService';
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface ClassCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  lecturers: Lecturer[];
  classrooms: Classroom[];
  existingClasses: ClassGroup[];
  onCreateClass: (formData: ClassFormData) => { success: boolean; error?: string };
}

export const ClassCreateModal: React.FC<ClassCreateModalProps> = ({
  isOpen,
  onClose,
  courses,
  lecturers,
  classrooms,
  existingClasses,
  onCreateClass,
}) => {
  const [formData, setFormData] = useState<ClassFormData>({
    code: '',
    name: '',
    courseId: '',
    lecturerId: '',
    classroomId: '',
    startDate: new Date().toISOString().split('T')[0],
    daysOfWeek: [1, 3, 5],
    startTime: '18:00',
    endTime: '20:00',
    totalLessons: 12,
    minStudents: 5,
    notes: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const defaultCourse = courses[0];
      const activeLecturers = lecturers.filter((l) => l.status === 'ACTIVE');
      const activeRooms = classrooms.filter((r) => r.status === 'ACTIVE');

      setFormData({
        code: `CLS-${Math.floor(1000 + Math.random() * 9000)}`,
        name: defaultCourse ? `${defaultCourse.title} - K01` : '',
        courseId: defaultCourse ? defaultCourse.id : '',
        lecturerId: activeLecturers[0]?.id || '',
        classroomId: activeRooms[0]?.id || '',
        startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        daysOfWeek: [1, 3, 5],
        startTime: '18:00',
        endTime: '20:00',
        totalLessons: defaultCourse ? defaultCourse.totalLessons : 12,
        minStudents: 5,
        notes: '',
      });
      setErrors({});
      setConflictWarning(null);
    }
  }, [isOpen, courses, lecturers, classrooms]);

  const selectedLecturer = useMemo(() => lecturers.find((l) => l.id === formData.lecturerId), [lecturers, formData.lecturerId]);
  const selectedRoom = useMemo(() => classrooms.find((r) => r.id === formData.classroomId), [classrooms, formData.classroomId]);

  const previewSessions = useMemo(() => {
    if (!formData.startDate || !formData.daysOfWeek.length || formData.totalLessons <= 0) return [];
    return conflictService.generateSessions(
      formData.startDate,
      formData.daysOfWeek,
      formData.startTime,
      formData.endTime,
      formData.totalLessons
    );
  }, [formData.startDate, formData.daysOfWeek, formData.startTime, formData.endTime, formData.totalLessons]);

  const conflictReport = useMemo(() => {
    if (!previewSessions.length) return null;

    if (selectedLecturer) {
      const lecCheck = conflictService.checkLecturerAvailability(selectedLecturer, previewSessions, existingClasses);
      if (lecCheck.hasConflict) {
        return { type: 'LECTURER', message: lecCheck.message };
      }
    }

    if (selectedRoom) {
      const roomCheck = conflictService.checkClassroomAvailability(selectedRoom, previewSessions, existingClasses);
      if (roomCheck.hasConflict) {
        return { type: 'ROOM', message: roomCheck.message };
      }
    }

    return null;
  }, [selectedLecturer, selectedRoom, previewSessions, existingClasses]);

  const handleCourseChange = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    setFormData((prev) => ({
      ...prev,
      courseId,
      name: course ? `${course.title} - K01` : prev.name,
      totalLessons: course ? course.totalLessons : prev.totalLessons,
    }));
  };

  const handleDayToggle = (day: number) => {
    setFormData((prev) => {
      const exists = prev.daysOfWeek.includes(day);
      const updated = exists ? prev.daysOfWeek.filter((d) => d !== day) : [...prev.daysOfWeek, day].sort();
      return { ...prev, daysOfWeek: updated };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validationService.validateClass(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (conflictReport) {
      setConflictWarning(conflictReport.message);
      return;
    }

    const result = onCreateClass(formData);
    if (!result.success) {
      setConflictWarning(result.error || 'Không thể tạo lớp học do xung đột');
      return;
    }

    onClose();
  };

  const dayOptions = [
    { value: 1, label: 'Thứ 2' },
    { value: 2, label: 'Thứ 3' },
    { value: 3, label: 'Thứ 4' },
    { value: 4, label: 'Thứ 5' },
    { value: 5, label: 'Thứ 6' },
    { value: 6, label: 'Thứ 7' },
    { value: 0, label: 'Chủ Nhật' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo Lớp học mới & Lên lịch Đào tạo"
      subtitle="Hệ thống tự động kiểm tra trùng lịch dạy của giảng viên và trùng phòng học"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {conflictReport && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-3 text-xs text-rose-950 animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-rose-700 font-bold block text-sm">Phát hiện xung đột lịch / Tài nguyên không khả dụng:</strong>
              <p className="leading-relaxed">{conflictReport.message}</p>
              <p className="text-[11px] text-rose-600">
                Vui lòng đổi khung giờ, đổi ngày học hoặc chọn giảng viên / phòng học khác để tiếp tục.
              </p>
            </div>
          </div>
        )}

        {conflictWarning && !conflictReport && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{conflictWarning}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Khóa học / Chương trình đào tạo <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.courseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-800"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} ({course.code} - {course.totalLessons} buổi)
                </option>
              ))}
            </select>
            {errors.courseId && <p className="text-xs text-rose-500 mt-1">{errors.courseId}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mã lớp học <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="VD: REACT-2402"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
            />
            {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Tên lớp học <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="VD: Lập trình ReactJS & TypeScript K02"
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Giảng viên phụ trách <span className="text-rose-500">*</span>
              </label>
              {selectedLecturer && <StatusBadge status={selectedLecturer.status} size="sm" />}
            </div>
            <select
              value={formData.lecturerId}
              onChange={(e) => setFormData({ ...formData, lecturerId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              {lecturers.map((lec) => (
                <option key={lec.id} value={lec.id} disabled={lec.status !== 'ACTIVE'}>
                  {lec.fullName} ({lec.code}) - {lec.specialization} [{lec.status === 'ACTIVE' ? 'Hoạt động' : lec.status === 'TEMPORARILY_PAUSED' ? 'Tạm ngừng (Ốm/Nghỉ) - KHÔNG THỂ CHỌN' : `${lec.status} - KHÔNG THỂ CHỌN`}]
                </option>
              ))}
            </select>
            {selectedLecturer?.status === 'TEMPORARILY_PAUSED' && (
              <p className="text-[11px] text-amber-700 font-medium">
                ⚠️ Giảng viên đang tạm ngừng (Lý do: {selectedLecturer.statusHistory?.[0]?.reason}) - Không thể gán lớp!
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Phòng học <span className="text-rose-500">*</span>
              </label>
              {selectedRoom && <StatusBadge status={selectedRoom.status} size="sm" />}
            </div>
            <select
              value={formData.classroomId}
              onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              {classrooms.map((room) => (
                <option key={room.id} value={room.id} disabled={room.status !== 'ACTIVE'}>
                  {room.name} ({room.code}) - Sức chứa: {room.capacity} chỗ [{room.status === 'ACTIVE' ? 'Sẵn sàng' : room.status === 'TEMPORARILY_PAUSED' ? 'Đang sửa chữa - KHÔNG THỂ CHỌN' : `${room.status} - KHÔNG THỂ CHỌN`}]
                </option>
              ))}
            </select>
            {selectedRoom?.status === 'TEMPORARILY_PAUSED' && (
              <p className="text-[11px] text-amber-700 font-medium">
                ⚠️ Phòng học đang tạm ngừng (Lý do: {selectedRoom.statusHistory?.[0]?.reason}) - Không thể sử dụng!
              </p>
            )}
            {selectedRoom && selectedRoom.status === 'ACTIVE' && (
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Vị trí: {selectedRoom.location}</span>
                <span className="font-semibold text-indigo-600">Sức chứa tối đa: {selectedRoom.capacity} học viên</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
          <div className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Lên lịch học chi tiết</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Các ngày học trong tuần: <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {dayOptions.map((d) => {
                const isSelected = formData.daysOfWeek.includes(d.value);
                return (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() => handleDayToggle(d.value)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Ngày bắt đầu (Khai giảng) <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Giờ bắt đầu <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Giờ kết thúc <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Tổng số buổi học <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={formData.totalLessons}
                onChange={(e) => setFormData({ ...formData, totalLessons: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Số học viên tối thiểu để khai giảng <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={formData.minStudents}
                onChange={(e) => setFormData({ ...formData, minStudents: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none bg-white"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                Nếu không đủ {formData.minStudents} học viên, hệ thống sẽ chặn không cho khai giảng.
              </span>
            </div>

            <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs flex flex-col justify-center space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">Tự động tính ngày bế giảng:</span>
              <div className="font-bold text-indigo-700">
                {previewSessions.length > 0 ? (
                  <>
                    {previewSessions[0].date} → {previewSessions[previewSessions.length - 1].date} ({previewSessions.length} buổi)
                  </>
                ) : (
                  'Chưa đủ thông tin lịch'
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center space-x-1.5 text-xs">
            {!conflictReport ? (
              <span className="text-emerald-700 font-medium flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                Lịch hợp lệ, không phát hiện xung đột
              </span>
            ) : (
              <span className="text-rose-600 font-medium flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1" />
                Có xung đột lịch dạy / phòng học
              </span>
            )}
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={!!conflictReport}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition shadow-md shadow-indigo-100"
            >
              Tạo Lớp học & Lưu Lịch
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
