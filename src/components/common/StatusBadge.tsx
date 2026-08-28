import React from 'react';
import type { EntityStatus } from '../../types/common';
import { CheckCircle, AlertOctagon, Ban, Trash2 } from 'lucide-react';

interface StatusBadgeProps {
  status: EntityStatus;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, showIcon = true, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  switch (status) {
    case 'ACTIVE':
      return (
        <span
          className={`inline-flex items-center space-x-1.5 font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses}`}
        >
          {showIcon && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
          <span>Hoạt động</span>
        </span>
      );
    case 'TEMPORARILY_PAUSED':
      return (
        <span
          className={`inline-flex items-center space-x-1.5 font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses}`}
        >
          {showIcon && <AlertOctagon className="w-3.5 h-3.5 text-amber-600" />}
          <span>Tạm ngừng</span>
        </span>
      );
    case 'INACTIVE':
      return (
        <span
          className={`inline-flex items-center space-x-1.5 font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${sizeClasses}`}
        >
          {showIcon && <Ban className="w-3.5 h-3.5 text-slate-500" />}
          <span>Ngừng hẳn</span>
        </span>
      );
    case 'DELETED':
      return (
        <span
          className={`inline-flex items-center space-x-1.5 font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}
        >
          {showIcon && <Trash2 className="w-3.5 h-3.5 text-rose-500" />}
          <span>Đã xoá</span>
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center font-medium rounded-full bg-slate-100 text-slate-600 ${sizeClasses}`}>
          {status}
        </span>
      );
  }
};
