import React, { useState, useMemo } from 'react';
import type { ClassGroup } from '../../types/course';
import type { Student } from '../../types/student';
import type { Classroom } from '../../types/classroom';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { conflictService } from '../../services/conflictService';
import { useDebounce } from '../../hooks/useDebounce';
import {
  Search,
  UserPlus,
  CheckCircle2,
  XCircle,
  Users,
} from 'lucide-react';

interface EnrollStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetClass: ClassGroup;
  allStudents: Student[];
  allClasses: ClassGroup[];
  classroom?: Classroom;
  onEnroll: (studentId: string) => void;
}

export const EnrollStudentModal: React.FC<EnrollStudentModalProps> = ({
  isOpen,
  onClose,
  targetClass,
  allStudents,
  allClasses,
  classroom,
  onEnroll,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 250);

  const capacityLimit = classroom ? classroom.capacity : targetClass.classroomCapacity;
  const isFull = targetClass.enrolledStudentIds.length >= capacityLimit;

  const studentEvaluations = useMemo(() => {
    return allStudents.map((student) => {
      const eligibility = conflictService.checkStudentEligibility(
        student,
        targetClass,
        allClasses,
        classroom
      );
      return {
        student,
        isEligible: eligibility.isEligible,
        reason: eligibility.reason,
        isAlreadyEnrolled: targetClass.enrolledStudentIds.includes(student.id),
      };
    });
  }, [allStudents, targetClass, allClasses, classroom]);

  const filteredList = useMemo(() => {
    return studentEvaluations.filter(({ student }) => {
      if (!debouncedSearch.trim()) return true;
      const q = debouncedSearch.toLowerCase().trim();
      return (
        student.fullName.toLowerCase().includes(q) ||
        student.code.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.phone.toLowerCase().includes(q)
      );
    });
  }, [studentEvaluations, debouncedSearch]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thêm Học viên vào Lớp học"
      subtitle={`Lớp: ${targetClass.name} (${targetClass.code}) - Sĩ số hiện tại: ${targetClass.enrolledStudentIds.length}/${capacityLimit} HV`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>
              Sức chứa tối đa của phòng: <strong className="text-slate-800">{capacityLimit} học viên</strong>
            </span>
          </div>

          <span
            className={`font-semibold px-2.5 py-0.5 rounded-full ${
              isFull
                ? 'bg-rose-100 text-rose-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isFull ? 'Lớp đã đầy chỗ' : `Còn trống ${capacityLimit - targetClass.enrolledStudentIds.length} chỗ`}
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên học viên, mã HV, email..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 focus:bg-white transition"
          />
        </div>

        <div className="max-h-[380px] overflow-y-auto space-y-2 divide-y divide-slate-100">
          {filteredList.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Không tìm thấy học viên nào khớp với tìm kiếm.
            </div>
          ) : (
            filteredList.map(({ student, isEligible, reason, isAlreadyEnrolled }) => (
              <div
                key={student.id}
                className="pt-2.5 pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800">{student.fullName}</span>
                    <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                      {student.code}
                    </span>
                    <StatusBadge status={student.status} size="sm" />
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {student.email} | SĐT: {student.phone}
                  </div>

                  {!isEligible && !isAlreadyEnrolled && (
                    <div className="text-[11px] text-rose-600 flex items-center space-x-1 pt-0.5">
                      <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{reason}</span>
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0 flex items-center space-x-2 self-end sm:self-center">
                  {isAlreadyEnrolled ? (
                    <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-medium text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Đã trong lớp</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!isEligible}
                      onClick={() => onEnroll(student.id)}
                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs transition ${
                        isEligible
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Thêm vào lớp</span>
                    </button>
                  )}
                </div>
              </div>
            ))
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
