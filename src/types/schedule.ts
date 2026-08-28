export interface ConflictCheckResult {
  hasConflict: boolean;
  type?: 'LECTURER_BUSY' | 'LECTURER_PAUSED' | 'ROOM_BUSY' | 'ROOM_PAUSED' | 'STUDENT_BUSY' | 'STUDENT_PAUSED' | 'CAPACITY_EXCEEDED' | 'MIN_STUDENTS_NOT_MET';
  message: string;
  conflictDetails?: {
    conflictingClassName?: string;
    conflictingClassCode?: string;
    conflictingTime?: string;
    conflictingDate?: string;
  };
}

export interface StudentEligibilityResult {
  isEligible: boolean;
  reason?: string;
  conflictClassName?: string;
  conflictTime?: string;
}

export interface TimetableSlotItem {
  id: string;
  classId: string;
  classCode: string;
  className: string;
  lecturerId: string;
  lecturerName: string;
  classroomId: string;
  classroomName: string;
  date: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  sessionNumber: number;
  status: string;
}
