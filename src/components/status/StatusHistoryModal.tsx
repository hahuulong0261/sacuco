import React from 'react';
import type { StatusHistoryItem } from '../../types/common';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { Clock, ArrowRight, ShieldCheck, FileText } from 'lucide-react';

interface StatusHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityName: string;
  entityType: string;
  history: StatusHistoryItem[];
}

export const StatusHistoryModal: React.FC<StatusHistoryModalProps> = ({
  isOpen,
  onClose,
  entityName,
  entityType,
  history,
}) => {
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Lịch sử thay đổi trạng thái`}
      subtitle={`${entityType}: ${entityName}`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {history.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            Chưa có lịch sử thay đổi trạng thái nào.
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {history.map((item, index) => (
              <div key={item.id || index} className="relative group">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow-xs" />

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 transition hover:bg-white hover:shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center space-x-2">
                      <StatusBadge status={item.oldStatus} size="sm" />
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <StatusBadge status={item.newStatus} size="sm" />
                    </div>

                    <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(item.changedAt)}</span>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200/80 rounded-lg p-3 text-xs text-slate-700">
                    <div className="font-semibold text-slate-500 uppercase text-[10px] mb-1 flex items-center">
                      <FileText className="w-3 h-3 mr-1 text-slate-400" />
                      Lý do ghi nhận:
                    </div>
                    <p className="italic leading-relaxed font-normal text-slate-800">
                      "{item.reason || 'Không có ghi chú'}"
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-end text-[11px] text-slate-500 space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Thực hiện bởi: <strong className="text-slate-700">{item.changedBy || 'Admin'}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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
