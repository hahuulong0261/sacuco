import type { ClassGroup, SessionSchedule } from '../types/course';
import type { Lecturer } from '../types/lecturer';
import type { Classroom } from '../types/classroom';
import type { Student } from '../types/student';
import type { ConflictCheckResult, StudentEligibilityResult } from '../types/schedule';

export const conflictService = {
  doTimeRangesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && start2 < end1;
  },

  generateSessions(
    startDateStr: string,
    daysOfWeek: number[],
    startTime: string,
    endTime: string,
    totalLessons: number
  ): SessionSchedule[] {
    const sessions: SessionSchedule[] = [];
    if (!startDateStr || !daysOfWeek.length || totalLessons <= 0) return sessions;

    const current = new Date(startDateStr);
    let sessionCount = 0;

    for (let dayOffset = 0; dayOffset < 365 && sessionCount < totalLessons; dayOffset++) {
      const checkDate = new Date(current);
      checkDate.setDate(current.getDate() + dayOffset);

      const dayOfWeek = checkDate.getDay();
      if (daysOfWeek.includes(dayOfWeek)) {
        sessionCount++;
        const yyyy = checkDate.getFullYear();
        const mm = String(checkDate.getMonth() + 1).padStart(2, '0');
        const dd = String(checkDate.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;

        sessions.push({
          sessionNumber: sessionCount,
          date: dateStr,
          dayOfWeek,
          startTime,
          endTime,
          topic: `Buổi ${sessionCount}`,
        });
      }
    }

    return sessions;
  },

  checkLecturerAvailability(
    lecturer: Lecturer | undefined,
    newSessions: SessionSchedule[],
    existingClasses: ClassGroup[],
    excludeClassId?: string
  ): ConflictCheckResult {
    if (!lecturer) {
      return { hasConflict: true, type: 'LECTURER_PAUSED', message: 'Không tìm thấy thông tin giảng viên' };
    }

    if (lecturer.status === 'TEMPORARILY_PAUSED') {
      const lastReason = lecturer.statusHistory?.[0]?.reason || 'Tạm nghỉ phép/ốm';
      return {
        hasConflict: true,
        type: 'LECTURER_PAUSED',
        message: `Giảng viên "${lecturer.fullName}" đang tạm ngừng công tác (Lý do: ${lastReason}). Không thể phân công lịch dạy.`,
      };
    }

    if (lecturer.status !== 'ACTIVE') {
      return {
        hasConflict: true,
        type: 'LECTURER_PAUSED',
        message: `Giảng viên "${lecturer.fullName}" đang ở trạng thái "${lecturer.status}". Chỉ giảng viên "Hoạt động" mới được phân công dạy.`,
      };
    }

    const activeClasses = existingClasses.filter(
      (c) => c.lecturerId === lecturer.id && c.id !== excludeClassId && c.status !== 'CANCELLED' && c.status !== 'COMPLETED'
    );

    for (const otherClass of activeClasses) {
      for (const newSession of newSessions) {
        const conflictingSession = otherClass.sessions.find(
          (s) =>
            s.date === newSession.date &&
            conflictService.doTimeRangesOverlap(newSession.startTime, newSession.endTime, s.startTime, s.endTime)
        );

        if (conflictingSession) {
          return {
            hasConflict: true,
            type: 'LECTURER_BUSY',
            message: `Trùng lịch giảng viên: Thầy/Cô "${lecturer.fullName}" đã có lịch dạy lớp "${otherClass.name}" (${otherClass.code}) vào ngày ${conflictingSession.date} lúc ${conflictingSession.startTime} - ${conflictingSession.endTime}.`,
            conflictDetails: {
              conflictingClassName: otherClass.name,
              conflictingClassCode: otherClass.code,
              conflictingDate: conflictingSession.date,
              conflictingTime: `${conflictingSession.startTime} - ${conflictingSession.endTime}`,
            },
          };
        }
      }
    }

    return { hasConflict: false, message: 'Giảng viên sẵn sàng nhận lớp' };
  },

  checkClassroomAvailability(
    classroom: Classroom | undefined,
    newSessions: SessionSchedule[],
    existingClasses: ClassGroup[],
    excludeClassId?: string
  ): ConflictCheckResult {
    if (!classroom) {
      return { hasConflict: true, type: 'ROOM_PAUSED', message: 'Không tìm thấy thông tin phòng học' };
    }

    if (classroom.status === 'TEMPORARILY_PAUSED') {
      const lastReason = classroom.statusHistory?.[0]?.reason || 'Bảo trì / Sửa chữa thiết bị';
      return {
        hasConflict: true,
        type: 'ROOM_PAUSED',
        message: `Phòng học "${classroom.name}" đang tạm ngừng hoạt động (Lý do: ${lastReason}). Không thể xếp lịch.`,
      };
    }

    if (classroom.status !== 'ACTIVE') {
      return {
        hasConflict: true,
        type: 'ROOM_PAUSED',
        message: `Phòng học "${classroom.name}" đang ở trạng thái "${classroom.status}". Chỉ phòng "Hoạt động" mới được sử dụng.`,
      };
    }

    const activeClasses = existingClasses.filter(
      (c) => c.classroomId === classroom.id && c.id !== excludeClassId && c.status !== 'CANCELLED' && c.status !== 'COMPLETED'
    );

    for (const otherClass of activeClasses) {
      for (const newSession of newSessions) {
        const conflictingSession = otherClass.sessions.find(
          (s) =>
            s.date === newSession.date &&
            conflictService.doTimeRangesOverlap(newSession.startTime, newSession.endTime, s.startTime, s.endTime)
        );

        if (conflictingSession) {
          return {
            hasConflict: true,
            type: 'ROOM_BUSY',
            message: `Trùng lịch phòng học: Phòng "${classroom.name}" (${classroom.code}) đã được xếp cho lớp "${otherClass.name}" (${otherClass.code}) vào ngày ${conflictingSession.date} lúc ${conflictingSession.startTime} - ${conflictingSession.endTime}.`,
            conflictDetails: {
              conflictingClassName: otherClass.name,
              conflictingClassCode: otherClass.code,
              conflictingDate: conflictingSession.date,
              conflictingTime: `${conflictingSession.startTime} - ${conflictingSession.endTime}`,
            },
          };
        }
      }
    }

    return { hasConflict: false, message: 'Phòng học sẵn sàng sử dụng' };
  },

  checkStudentEligibility(
    student: Student,
    targetClass: ClassGroup,
    allClasses: ClassGroup[],
    classroom?: Classroom
  ): StudentEligibilityResult {
    if (student.status === 'TEMPORARILY_PAUSED') {
      const reason = student.statusHistory?.[0]?.reason || 'Tạm nghỉ phép/ốm';
      return {
        isEligible: false,
        reason: `Học viên đang tạm ngừng học (Lý do: ${reason}). Cần mở lại trạng thái "Hoạt động" trước khi thêm vào lớp.`,
      };
    }

    if (student.status !== 'ACTIVE') {
      return {
        isEligible: false,
        reason: `Học viên đang ở trạng thái "${student.status}", không đủ điều kiện tham gia lớp học mới.`,
      };
    }

    if (targetClass.enrolledStudentIds.includes(student.id)) {
      return {
        isEligible: false,
        reason: 'Học viên đã có tên trong danh sách lớp học này.',
      };
    }

    const capacityLimit = classroom ? classroom.capacity : targetClass.classroomCapacity;
    if (targetClass.enrolledStudentIds.length >= capacityLimit) {
      return {
        isEligible: false,
        reason: `Lớp học đã đạt sức chứa tối đa của phòng (${capacityLimit} học viên). Không thể thêm học viên mới.`,
      };
    }

    const enrolledClasses = allClasses.filter(
      (c) =>
        c.id !== targetClass.id &&
        c.status !== 'CANCELLED' &&
        c.status !== 'COMPLETED' &&
        c.enrolledStudentIds.includes(student.id)
    );

    for (const otherClass of enrolledClasses) {
      for (const targetSession of targetClass.sessions) {
        const conflictingSession = otherClass.sessions.find(
          (s) =>
            s.date === targetSession.date &&
            conflictService.doTimeRangesOverlap(targetSession.startTime, targetSession.endTime, s.startTime, s.endTime)
        );

        if (conflictingSession) {
          return {
            isEligible: false,
            reason: `Trùng lịch học: Trùng với lớp "${otherClass.name}" (${otherClass.code}) vào ngày ${conflictingSession.date} (${conflictingSession.startTime} - ${conflictingSession.endTime})`,
            conflictClassName: otherClass.name,
            conflictTime: `${conflictingSession.date} (${conflictingSession.startTime} - ${conflictingSession.endTime})`,
          };
        }
      }
    }

    return { isEligible: true };
  },

  checkCanOpenClass(targetClass: ClassGroup): { canOpen: boolean; reason?: string } {
    if (targetClass.status === 'OPENED') {
      return { canOpen: false, reason: 'Lớp học này đã khai giảng rồi.' };
    }
    if (targetClass.status === 'CANCELLED') {
      return { canOpen: false, reason: 'Lớp học đã bị huỷ. Không thể khai giảng lớp đã huỷ.' };
    }
    if (targetClass.status === 'COMPLETED') {
      return { canOpen: false, reason: 'Lớp học đã hoàn thành.' };
    }

    const currentCount = targetClass.enrolledStudentIds.length;
    if (currentCount < targetClass.minStudents) {
      return {
        canOpen: false,
        reason: `Chưa đủ điều kiện khai giảng! Lớp hiện có ${currentCount} học viên, yêu cầu tối thiểu ${targetClass.minStudents} học viên. Vui lòng tuyển thêm ít nhất ${targetClass.minStudents - currentCount} học viên nữa.`,
      };
    }

    return { canOpen: true };
  },
};
