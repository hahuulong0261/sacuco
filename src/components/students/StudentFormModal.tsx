import React, { useState, useEffect } from 'react';
import type { Student, StudentFormData } from '../../types/student';
import { Modal } from '../common/Modal';
import { validationService } from '../../services/validationService';
import { AlertCircle } from 'lucide-react';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Student | null;
  onSave: (data: StudentFormData, id?: string) => void;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  const [formData, setFormData] = useState<StudentFormData>({
    code: '',
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '2002-01-01',
    gender: 'MALE',
    notes: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code,
        fullName: initialData.fullName,
        email: initialData.email,
        phone: initialData.phone,
        dateOfBirth: initialData.dateOfBirth,
        gender: initialData.gender,
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        code: `HV-${Math.floor(100 + Math.random() * 900)}`,
        fullName: '',
        email: '',
        phone: '',
        dateOfBirth: '2003-01-01',
        gender: 'MALE',
        notes: '',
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
    const validationErrors = validationService.validateStudent(formData);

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
      title={initialData ? 'Chỉnh sửa thông tin học viên' : 'Thêm mới học viên'}
      subtitle="Quản lý hồ sơ cá nhân và thông tin học tập của học viên"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mã học viên <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="VD: HV-001"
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
              Giới tính
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="OTHER">Khác</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Họ và tên học viên <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="VD: Đặng Quốc Huy"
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
              Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="quochuy@gmail.com"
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
              placeholder="VD: 0981122334"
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
            Ngày sinh <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition bg-white ${
              errors.dateOfBirth ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
            }`}
          />
          {errors.dateOfBirth && (
            <p className="text-xs text-rose-500 mt-1 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> {errors.dateOfBirth}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ghi chú học viên
          </label>
          <textarea
            rows={2}
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Ghi chú về nguyện vọng, kinh nghiệm, địa chỉ..."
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
            {initialData ? 'Cập nhật học viên' : 'Lưu hồ sơ học viên'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
