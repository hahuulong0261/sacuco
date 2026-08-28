export type EntityStatus = 'ACTIVE' | 'TEMPORARILY_PAUSED' | 'INACTIVE' | 'DELETED';

export interface StatusHistoryItem {
  id: string;
  oldStatus: EntityStatus;
  newStatus: EntityStatus;
  reason: string;
  changedAt: string; // ISO String
  changedBy: string; // e.g. "Admin (Quản trị viên)"
}

export type TabType = 'dashboard' | 'director' | 'lecturers' | 'students' | 'classrooms' | 'classes' | 'timetable';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN';
  avatar?: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}
