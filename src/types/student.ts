import type { EntityStatus, StatusHistoryItem } from './common';

export interface Student {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  status: EntityStatus;
  statusHistory: StatusHistoryItem[];
  enrolledClassIds: string[];
  avatar?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentFormData {
  code: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  notes?: string;
  avatar?: string;
}
