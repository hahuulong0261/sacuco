import type { EntityStatus, StatusHistoryItem } from './common';

export interface Lecturer {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string;
  degree: string;
  status: EntityStatus;
  statusHistory: StatusHistoryItem[];
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LecturerFormData {
  code: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string;
  degree: string;
  bio?: string;
  avatar?: string;
}
