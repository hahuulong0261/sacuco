import React, { useState, useEffect } from 'react';
import type { EntityStatus } from '../../types/common';
import type { ClassGroup } from '../../types/course';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { validationService } from '../../services/validationService';
import { AlertCircle, Sparkles, AlertTriangle, BookOpen } from 'lucide-react';

interface ChangeStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityName: string;
  entityType: 'giảng viên' | 'học viên' | 'phòng học' | 'lớp học';
  currentStatus: EntityStatus;
  affectedClasses?: ClassGroup[];
  onConfirm: (newStatus: EntityStatus, reason: string) => void;
}

export const ChangeStatusModal: React.FC<ChangeStatusModalProps> = ({
  isOpen,
  onClose,
  entityName,
  entityType,
  currentStatus,
  affectedClasses = [],
  onConfirm,
}) => {
  const [newStatus, setNewStatus] = useState<EntityStatus>(currentStatus);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNewStatus(currentStatus);
    setReason('');
    setError(null);
  }, [isOpen, currentStatus]);

  const presetSuggestions = {
    'giảng viên': [
      'Nghỉ ốm điều trị tại bệnh viện, tạm ngừng giảng dạy',
      'Xin nghỉ phép việc gia đình đột xuất',
      'Đi công tác / hội thảo khoa học nước ngoài',
      'Đã hoàn thành hợp đồng và chuyển công tác',
    ],
    'học viên': [
      'Học viên ốm xin nghỉ phép tạm thời',
      'Có việc gia đình đột xuất xin bảo lưu 2 tuần',
      'Đi du học nước ngoài, xin bảo lưu kết quả',
      'Đã hoàn thành toàn bộ khóa học tại trung tâm',
    ],
    'phòng học': [
      'Đang sửa chữa hệ thống điều hòa & quạt thông gió',
      'Bảo trì, thay mới dàn máy tính cấu hình cao',
      'Lắp đặt bảng tương tác thông minh và máy chiếu',
      'Phòng chuyển đổi công năng sang khu văn phòng',
    ],
    'lớp học': [
      'Tạm hoãn do giảng viên bận việc đột xuất',
      'Đã hoàn thành chương trình đào tạo',
      'Lớp bị huỷ do thiếu học viên, giải phóng tài nguyên',
    ],
  }[entityType] || [];

  const handleSelectPreset = (text: string) => {
    setReason(text);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStatus === currentStatus) {
      setError('Vui lòng chọn trạng thái mới khác với trạng thái hiện tại.');
      return;
    }

    const validation = validationService.validateStatusReason(reason);
    if (!validation.isValid) {
      setError(validation.error || 'Lý do không hợp lệ');
      return;
    }

    onConfirm(newStatus, reason.trim());
    onClose();
  };

  const statusOptions: { value: EntityStatus; label: string; desc: string }[] = [
    {
      value: 'ACTIVE',
      label: 'Hoạt động',
      desc: 'Sẵn sàng xếp lịch, giảng dạy, học tập bình thường',
    },
    {
      value: 'TEMPORARILY_PAUSED',
      label: 'Tạm ngừng (Ốm/Nghỉ/Sửa)',
      desc: 'Ốm, xin nghỉ phép, phòng đang sửa chữa, v.v.',
    },
    {
      value: 'INACTIVE',
      label: 'Ngừng hẳn',
      desc: 'Đã dừng hợp tác, bảo lưu dài hạn, đóng phòng',
    },
    {
      value: 'DELETED',
      label: 'Xoá khỏi hệ thống',
      desc: 'Đưa vào danh sách lưu trữ đã xoá (soft delete)',
    },
  ];

  const activeClasses = affectedClasses.filter(
    (c) => c.status === 'OPENED' || c.status === 'ENROLLING'
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Thay đổi trạng thái ${entityType}`}
      subtitle={`Đối tượng: ${entityName}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Trạng thái hiện tại:
          </span>
          <StatusBadge status={currentStatus} />
        </div>

        {/* Cảnh báo tác động vận hành nếu có lớp đang học/tuyển sinh */}
        {activeClasses.length > 0 && newStatus !== 'ACTIVE' && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs text-amber-950 animate-in fade-in">
            <div className="flex items-center space-x-2 font-bold text-amber-800 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>CẢNH BÁO TÁC ĐỘNG VẬN HÀNH ({activeClasses.length} lớp liên quan):</span>
            </div>
            <p className="leading-relaxed text-amber-900">
              Đối tượng này hiện đang tham gia vào các lớp học đang hoạt động:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeClasses.map((cls) => (
                <span
                  key={cls.id}
                  className="inline-flex items-center space-x-1 px-2 py-0.5 bg-white border border-amber-300 rounded text-amber-900 font-semibold text-[11px]"
                >
                  <BookOpen className="w-3 h-3 text-amber-600" />
                  <span>{cls.name} ({cls.code})</span>
                </span>
              ))}
            </div>
            <p className="text-[11px] text-amber-800 pt-1">
              💡 <em>Sau khi tạm ngừng/ngừng hẳn, quản trị viên có thể vào chi tiết từng lớp học để <strong>chọn Giảng viên dạy thay</strong> hoặc <strong>chuyển đổi Phòng học khác</strong>.</em>
            </p>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Chọn trạng thái mới <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {statusOptions.map((opt) => {
              const isSelected = newStatus === opt.value;
              return (
                <div
                  key={opt.value}
                  onClick={() => setNewStatus(opt.value)}
                  className={`cursor-pointer p-3 rounded-xl border transition flex flex-col justify-between ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={opt.value} size="sm" />
                    <input
                      type="radio"
                      name="newStatus"
                      checked={isSelected}
                      onChange={() => setNewStatus(opt.value)}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">{opt.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-600 flex items-center">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 mr-1" />
              Gợi ý lý do nhanh:
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presetSuggestions.map((preset, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handleSelectPreset(preset)}
                className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg transition text-left"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Lý do thay đổi trạng thái <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">Tối thiểu 5 ký tự</span>
          </div>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(null);
            }}
            placeholder="Ví dụ: Giảng viên ốm sốt xin nghỉ từ ngày 28/08, hoặc phòng đang sửa chữa điều hòa..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
          />
          {error && (
            <p className="text-xs text-rose-600 mt-1.5 flex items-center font-medium">
              <AlertCircle className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-md shadow-indigo-100"
          >
            Lưu thay đổi trạng thái
          </button>
        </div>
      </form>
    </Modal>
  );
};
