import React, { useState, useEffect } from 'react';
import type { Lecturer, LecturerFormData } from '../../types/lecturer';
import { Modal } from '../common/Modal';
import { validationService } from '../../services/validationService';
import { AlertCircle } from 'lucide-react';

interface LecturerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Lecturer | null;
  onSave: (data: LecturerFormData, id?: string) => void;
}

export const LecturerFormModal: React.FC<LecturerFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  const [formData, setFormData] = useState<LecturerFormData>({
    code: '',
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    degree: 'Thạc sĩ',
    bio: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code,
        fullName: initialData.fullName,
        email: initialData.email,
        phone: initialData.phone,
        specialization: initialData.specialization,
        degree: initialData.degree,
        bio: initialData.bio || '',
      });
    } else {
      setFormData({
        code: `GV-${Math.floor(100 + Math.random() * 900)}`,
        fullName: '',
        email: '',
        phone: '',
        specialization: '',
        degree: 'Thạc sĩ',
        bio: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validationService.validateLecturer(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave(formData, initialData ? initialData.id : undefined);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Chỉnh sửa thông tin giảng viên' : 'Thêm mới giảng viên'}
      subtitle="Quản lý hồ sơ học thuật và thông tin liên hệ của giảng viên"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mã giảng viên <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="VD: GV-001"
              className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
                errors.code ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
              }`}
            />
            {errors.code && (
              <p className="text-xs text-rose-500 mt-1 flex items-center">
                <AlertCircle className="w-3 h-3 mr-1" /> {errors.code}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Học vị / Bằng cấp <span className="text-rose-500">*</span>
            </label>
            <select
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              <option value="Cử nhân">Cử nhân</option>
              <option value="Kỹ sư">Kỹ sư</option>
              <option value="Thạc sĩ">Thạc sĩ</option>
              <option value="Tiến sĩ">Tiến sĩ</option>
              <option value="Phó Giáo sư">Phó Giáo sư</option>
              <option value="Giáo sư">Giáo sư</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Họ và tên giảng viên <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="VD: Nguyễn Văn An"
            className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
              errors.fullName ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
            }`}
          />
          {errors.fullName && (
            <p className="text-xs text-rose-500 mt-1 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> {errors.fullName}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email công tác <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="an.nguyen@sasuco.edu.vn"
              className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
                errors.email ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
              }`}
            />
            {errors.email && (
              <p className="text-xs text-rose-500 mt-1 flex items-center">
                <AlertCircle className="w-3 h-3 mr-1" /> {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Số điện thoại <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="VD: 0912345678"
              className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
                errors.phone ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
              }`}
            />
            {errors.phone && (
              <p className="text-xs text-rose-500 mt-1 flex items-center">
                <AlertCircle className="w-3 h-3 mr-1" /> {errors.phone}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Chuyên môn / Bộ môn <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="specialization"
            value={formData.specialization}
            onChange={handleChange}
            placeholder="VD: Lập trình ReactJS & Frontend, Python AI, v.v."
            className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
              errors.specialization ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
            }`}
          />
          {errors.specialization && (
            <p className="text-xs text-rose-500 mt-1 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> {errors.specialization}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ghi chú / Tiểu sử chuyên môn
          </label>
          <textarea
            rows={3}
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Kinh nghiệm làm việc, dự án thực tế..."
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-md shadow-indigo-100"
          >
            {initialData ? 'Cập nhật giảng viên' : 'Lưu hồ sơ giảng viên'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
