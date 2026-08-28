import type { EntityStatus, StatusHistoryItem } from './common';

export interface Classroom {
  id: string;
  code: string;
  name: string;
  capacity: number;
  location: string;
  facilities: string[];
  status: EntityStatus;
  statusHistory: StatusHistoryItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassroomFormData {
  code: string;
  name: string;
  capacity: number;
  location: string;
  facilities: string[];
  notes?: string;
}
