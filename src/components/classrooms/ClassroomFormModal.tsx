import React, { useState, useEffect } from 'react';
import type { Classroom, ClassroomFormData } from '../../types/classroom';
import { Modal } from '../common/Modal';
import { validationService } from '../../services/validationService';
import { AlertCircle, Plus, X } from 'lucide-react';

interface ClassroomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Classroom | null;
  onSave: (data: ClassroomFormData, id?: string) => void;
}

export const ClassroomFormModal: React.FC<ClassroomFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  const [formData, setFormData] = useState<ClassroomFormData>({
    code: '',
    name: '',
    capacity: 25,
    location: '',
    facilities: ['Máy chiếu', 'Điều hòa', 'Mạng LAN'],
    notes: '',
  });

  const [newFacility, setNewFacility] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code,
        name: initialData.name,
        capacity: initialData.capacity,
        location: initialData.location,
        facilities: [...initialData.facilities],
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        code: `P-${Math.floor(100 + Math.random() * 900)}`,
        name: '',
        capacity: 25,
        location: 'Tầng 1 - Tòa Nhà Sasuco',
        facilities: ['Máy chiếu', 'Điều hòa 2 chiều', 'Mạng LAN tốc độ cao'],
        notes: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'capacity' ? parseInt(value) || 0 : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddFacility = () => {
    if (newFacility.trim() && !formData.facilities.includes(newFacility.trim())) {
      setFormData((prev) => ({
        ...prev,
        facilities: [...prev.facilities, newFacility.trim()],
      }));
      setNewFacility('');
    }
  };

  const handleRemoveFacility = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((f) => f !== tag),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validationService.validateClassroom(formData);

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
      title={initialData ? 'Chỉnh sửa thông tin phòng học' : 'Thêm phòng học mới'}
      subtitle="Quản lý sức chứa, cơ sở vật chất và trạng thái sẵn sàng của phòng học"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mã phòng <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="VD: P-101"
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
              Sức chứa tối đa (Học viên) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="capacity"
              min={1}
              max={500}
              value={formData.capacity}
              onChange={handleChange}
              placeholder="25"
              className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
                errors.capacity ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
              }`}
            />
            {errors.capacity && (
              <p className="text-xs text-rose-500 mt-1 flex items-center">
                <AlertCircle className="w-3 h-3 mr-1" /> {errors.capacity}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Tên phòng học <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="VD: Lab Máy Tính 1 (Frontend)"
            className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
              errors.name ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
            }`}
          />
          {errors.name && (
            <p className="text-xs text-rose-500 mt-1 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> {errors.name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Vị trí phòng học <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="VD: Tầng 1 - Tòa Nhà Sasuco"
            className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none transition ${
              errors.location ? 'border-rose-500 focus:ring-2 focus:ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-indigo-500'
            }`}
          />
          {errors.location && (
            <p className="text-xs text-rose-500 mt-1 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> {errors.location}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Trang thiết bị phòng học
          </label>
          <div className="flex space-x-2 mb-2">
            <input
              type="text"
              value={newFacility}
              onChange={(e) => setNewFacility(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddFacility();
                }
              }}
              placeholder="VD: Máy chiếu 4K, 25 PC Core i7, ..."
              className="flex-1 px-3.5 py-1.5 text-xs border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={handleAddFacility}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center transition"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Thêm
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {formData.facilities.map((fac, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 border border-indigo-100"
              >
                <span>{fac}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFacility(fac)}
                  className="text-indigo-400 hover:text-indigo-700 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ghi chú thêm
          </label>
          <textarea
            rows={2}
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Ghi chú về bảo dưỡng hoặc thông số kỹ thuật..."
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
            {initialData ? 'Cập nhật phòng học' : 'Lưu phòng học'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
