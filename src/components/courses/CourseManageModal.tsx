import React, { useState } from 'react';
import type { Course } from '../../types/course';
import { Modal } from '../common/Modal';
import { validationService } from '../../services/validationService';
import { useToast } from '../../context/ToastContext';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Layers,
  Sparkles,
} from 'lucide-react';

interface CourseManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onSaveCourse: (data: Partial<Course>, id?: string) => void;
  onDeleteCourse: (id: string) => { success: boolean; error?: string };
}

export const CourseManageModal: React.FC<CourseManageModalProps> = ({
  isOpen,
  onClose,
  courses,
  onSaveCourse,
  onDeleteCourse,
}) => {
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    totalLessons: 12,
    estimatedWeeks: 4,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      code: `CS-${Date.now().toString().slice(-4)}`,
      title: '',
      description: '',
      totalLessons: 12,
      estimatedWeeks: 4,
      status: 'ACTIVE',
    });
    setErrors({});
    setIsEditing(true);
  };

  const handleOpenEdit = (course: Course) => {
    setEditingId(course.id);
    setFormData({
      code: course.code,
      title: course.title,
      description: course.description,
      totalLessons: course.totalLessons,
      estimatedWeeks: course.estimatedWeeks,
      status: course.status,
    });
    setErrors({});
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validationService.validateCourse(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSaveCourse(formData, editingId || undefined);
    toast.success(editingId ? 'Cập nhật khóa học thành công!' : 'Tạo mới khóa học thành công!');
    setIsEditing(false);
    setEditingId(null);
  };

  const handleDelete = (course: Course) => {
    if (confirm(`Bạn có chắc chắn muốn xoá khóa học "${course.title}"?`)) {
      const result = onDeleteCourse(course.id);
      if (!result.success) {
        toast.error(result.error || 'Không thể xoá khóa học');
      } else {
        toast.warning(`Đã xoá khóa học ${course.title}`);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý Chương trình Khóa học"
      subtitle="Thiết kế và chuẩn hóa các chương trình đào tạo chính thức của trung tâm"
      maxWidth="3xl"
    >
      <div className="space-y-5">
        {!isEditing ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Hiện có <strong>{courses.length}</strong> chương trình đào tạo</span>
              </div>

              <button
                type="button"
                onClick={handleOpenAdd}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Khóa học Mới</span>
              </button>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-xs transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{course.title}</span>
                        <span className="font-mono text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-semibold border border-indigo-200">
                          {course.code}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            course.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {course.status === 'ACTIVE' ? 'Đang mở' : 'Tạm dừng'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{course.description}</p>
                    </div>

                    <div className="flex items-center space-x-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(course)}
                        title="Chỉnh sửa khóa học"
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(course)}
                        title="Xoá khóa học (Kiểm tra ràng buộc)"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center space-x-1">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{course.totalLessons} buổi học tiêu chuẩn (~{course.estimatedWeeks} tuần)</span>
                    </span>
                    <span>Tạo lúc: {course.createdAt.split('T')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h4 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>{editingId ? 'Chỉnh sửa Khóa học' : 'Tạo mới Chương trình Khóa học'}</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs text-slate-500 hover:text-slate-700 underline"
              >
                Quay lại danh sách
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Mã khóa học <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="VD: CS-REACT"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none font-mono bg-white"
                />
                {errors.code && <p className="text-[11px] text-rose-500 mt-0.5">{errors.code}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Tên khóa học <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="VD: Lập trình Frontend Chuyên Sâu với ReactJS & TypeScript"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none font-medium bg-white"
                />
                {errors.title && <p className="text-[11px] text-rose-500 mt-0.5">{errors.title}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Mô tả chương trình đào tạo <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Mô tả nội dung đào tạo, chuẩn đầu ra và kiến thức học viên sẽ đạt được sau khóa học..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none bg-white leading-relaxed"
              />
              {errors.description && <p className="text-[11px] text-rose-500 mt-0.5">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Số buổi học tiêu chuẩn <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formData.totalLessons}
                  onChange={(e) => setFormData({ ...formData, totalLessons: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Thời lượng ước tính (Tuần) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={formData.estimatedWeeks}
                  onChange={(e) => setFormData({ ...formData, estimatedWeeks: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Trạng thái khóa học
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none bg-white"
                >
                  <option value="ACTIVE">Đang mở (ACTIVE)</option>
                  <option value="INACTIVE">Tạm dừng (INACTIVE)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs"
              >
                Lưu Khóa học
              </button>
            </div>
          </form>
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
