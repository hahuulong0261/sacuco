import React, { useState, useMemo } from 'react';
import type { ClassGroup } from '../../types/course';
import type { Lecturer } from '../../types/lecturer';
import type { Classroom } from '../../types/classroom';
import {
  CalendarCheck2,
  DoorClosed,
  GraduationCap,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';

interface TimetableMatrixProps {
  classes: ClassGroup[];
  lecturers: Lecturer[];
  classrooms: Classroom[];
}

export const TimetableMatrix: React.FC<TimetableMatrixProps> = ({
  classes,
  lecturers,
  classrooms,
}) => {
  const [viewMode, setViewMode] = useState<'CLASSROOM' | 'LECTURER'>('CLASSROOM');
  const [selectedEntityId, setSelectedEntityId] = useState<string>('ALL');

  const daysOfWeek = [
    { id: 1, label: 'Thứ Hai (T2)' },
    { id: 2, label: 'Thứ Ba (T3)' },
    { id: 3, label: 'Thứ Tư (T4)' },
    { id: 4, label: 'Thứ Năm (T5)' },
    { id: 5, label: 'Thứ Sáu (T6)' },
    { id: 6, label: 'Thứ Bảy (T7)' },
    { id: 0, label: 'Chủ Nhật (CN)' },
  ];

  const activeClasses = useMemo(() => {
    return classes.filter(
      (c) => c.status !== 'CANCELLED' && c.status !== 'COMPLETED'
    );
  }, [classes]);

  const displayClasses = useMemo(() => {
    if (selectedEntityId === 'ALL') return activeClasses;

    if (viewMode === 'CLASSROOM') {
      return activeClasses.filter((c) => c.classroomId === selectedEntityId);
    } else {
      return activeClasses.filter((c) => c.lecturerId === selectedEntityId);
    }
  }, [activeClasses, viewMode, selectedEntityId]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Thời khóa biểu Toàn trung tâm</h1>
              <p className="text-xs text-slate-500">
                Xem ma trận lịch học theo Phòng học hoặc Giảng viên để kiểm tra và đảm bảo không có xung đột
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 text-xs font-semibold">
            <button
              onClick={() => {
                setViewMode('CLASSROOM');
                setSelectedEntityId('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
                viewMode === 'CLASSROOM'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <DoorClosed className="w-3.5 h-3.5" />
              <span>Xem theo Phòng</span>
            </button>

            <button
              onClick={() => {
                setViewMode('LECTURER');
                setSelectedEntityId('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
                viewMode === 'LECTURER'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Xem theo Giảng viên</span>
            </button>
          </div>

          <select
            value={selectedEntityId}
            onChange={(e) => setSelectedEntityId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="ALL">-- Tất cả {viewMode === 'CLASSROOM' ? 'Phòng học' : 'Giảng viên'} --</option>
            {viewMode === 'CLASSROOM'
              ? classrooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code})
                  </option>
                ))
              : lecturers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.fullName} ({l.code})
                  </option>
                ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
        {daysOfWeek.map((day) => {
          const classesOnDay = displayClasses.filter((c) => c.daysOfWeek.includes(day.id));

          return (
            <div
              key={day.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col min-h-[380px]"
            >
              <div className="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-800">{day.label}</span>
                <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                  {classesOnDay.length} lớp
                </span>
              </div>

              <div className="p-2.5 flex-1 space-y-2.5 overflow-y-auto">
                {classesOnDay.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4 text-slate-300 text-xs">
                    Trống lịch
                  </div>
                ) : (
                  classesOnDay.map((cls) => (
                    <div
                      key={cls.id}
                      className="border border-slate-200 rounded-xl p-3 bg-gradient-to-b from-white to-slate-50/50 hover:border-indigo-300 hover:shadow-xs transition space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center space-x-1 font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[11px]">
                          <Clock className="w-3 h-3" />
                          <span>
                            {cls.startTime} - {cls.endTime}
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">{cls.code}</span>
                      </div>

                      <div className="font-bold text-slate-800 leading-snug">
                        {cls.name}
                      </div>

                      <div className="space-y-1 pt-1 text-[11px] text-slate-600 border-t border-slate-100">
                        <div className="flex items-center space-x-1 truncate">
                          <GraduationCap className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                          <span className="truncate">{cls.lecturerName}</span>
                        </div>
                        <div className="flex items-center space-x-1 truncate">
                          <MapPin className="w-3 h-3 text-purple-500 flex-shrink-0" />
                          <span className="truncate">{cls.classroomName}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-slate-500">
                          <Users className="w-3 h-3 text-blue-500 flex-shrink-0" />
                          <span>{cls.enrolledStudentIds.length}/{cls.classroomCapacity} học viên</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
