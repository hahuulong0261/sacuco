export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  totalLessons: number;
  estimatedWeeks: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export type ClassStatus = 'DRAFT' | 'ENROLLING' | 'OPENED' | 'COMPLETED' | 'CANCELLED';

export interface ClassStatusHistoryItem {
  id: string;
  oldStatus: ClassStatus;
  newStatus: ClassStatus;
  reason: string;
  changedAt: string;
  changedBy: string;
}

export interface SessionSchedule {
  sessionNumber: number;
  date: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  topic?: string;
}

export interface ClassGroup {
  id: string;
  code: string;
  name: string;
  courseId: string;
  courseTitle: string;
  lecturerId: string;
  lecturerName: string;
  classroomId: string;
  classroomName: string;
  classroomCapacity: number;
  startDate: string;
  endDate: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  totalLessons: number;
  minStudents: number;
  maxStudents: number;
  enrolledStudentIds: string[];
  status: ClassStatus;
  statusHistory: ClassStatusHistoryItem[];
  sessions: SessionSchedule[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassFormData {
  code: string;
  name: string;
  courseId: string;
  lecturerId: string;
  classroomId: string;
  startDate: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  totalLessons: number;
  minStudents: number;
  notes?: string;
}
