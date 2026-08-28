import React from 'react';
import type { ClassStatus } from '../../types/course';
import { Sparkles, Users, PlayCircle, CheckCircle2, XCircle } from 'lucide-react';

interface ClassStatusBadgeProps {
  status: ClassStatus;
  showIcon?: boolean;
}

export const ClassStatusBadge: React.FC<ClassStatusBadgeProps> = ({ status, showIcon = true }) => {
  switch (status) {
    case 'DRAFT':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-300">
          {showIcon && <Sparkles className="w-3.5 h-3.5 text-slate-500" />}
          <span>Dự thảo</span>
        </span>
      );
    case 'ENROLLING':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          {showIcon && <Users className="w-3.5 h-3.5 text-blue-600" />}
          <span>Đang tuyển sinh</span>
        </span>
      );
    case 'OPENED':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
          {showIcon && <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />}
          <span>Đã khai giảng (Đang học)</span>
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium rounded-full bg-purple-50 text-purple-700 border border-purple-200">
          {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />}
          <span>Hoàn thành</span>
        </span>
      );
    case 'CANCELLED':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200">
          {showIcon && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
          <span>Đã huỷ lớp</span>
        </span>
      );
    default:
      return <span>{status}</span>;
  }
};
