export const validationService = {
  isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  },

  isValidPhone(phone: string): boolean {
    // VN Phone numbers: starts with 0 or +84, followed by 9 digits
    const cleaned = phone.replace(/[\s.-]/g, '');
    const phoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
    return phoneRegex.test(cleaned);
  },

  isNotEmpty(val: string | null | undefined): boolean {
    return !!val && val.trim().length > 0;
  },

  isPositiveNumber(val: number): boolean {
    return typeof val === 'number' && !isNaN(val) && val > 0;
  },

  validateStatusReason(reason: string): { isValid: boolean; error?: string } {
    if (!this.isNotEmpty(reason)) {
      return { isValid: false, error: 'Vui lòng nhập lý do thay đổi trạng thái' };
    }
    if (reason.trim().length < 5) {
      return { isValid: false, error: 'Lý do phải có ít nhất 5 ký tự để ghi nhận rõ ràng' };
    }
    return { isValid: true };
  },

  validateLecturer(data: {
    code: string;
    fullName: string;
    email: string;
    phone: string;
    specialization: string;
    degree: string;
  }): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (!this.isNotEmpty(data.code)) {
      errors.code = 'Mã giảng viên không được để trống';
    }
    if (!this.isNotEmpty(data.fullName)) {
      errors.fullName = 'Họ tên giảng viên không được để trống';
    }
    if (!this.isNotEmpty(data.email)) {
      errors.email = 'Email không được để trống';
    } else if (!this.isValidEmail(data.email)) {
      errors.email = 'Email không đúng định dạng hợp lệ (vd: gv@sasuco.edu.vn)';
    }
    if (!this.isNotEmpty(data.phone)) {
      errors.phone = 'Số điện thoại không được để trống';
    } else if (!this.isValidPhone(data.phone)) {
      errors.phone = 'Số điện thoại không hợp lệ (10 chữ số, vd: 0912345678)';
    }
    if (!this.isNotEmpty(data.specialization)) {
      errors.specialization = 'Chuyên môn không được để trống';
    }
    if (!this.isNotEmpty(data.degree)) {
      errors.degree = 'Học vị / Bằng cấp không được để trống';
    }

    return errors;
  },

  validateStudent(data: {
    code: string;
    fullName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
  }): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (!this.isNotEmpty(data.code)) {
      errors.code = 'Mã học viên không được để trống';
    }
    if (!this.isNotEmpty(data.fullName)) {
      errors.fullName = 'Họ tên học viên không được để trống';
    }
    if (!this.isNotEmpty(data.email)) {
      errors.email = 'Email không được để trống';
    } else if (!this.isValidEmail(data.email)) {
      errors.email = 'Email không đúng định dạng hợp lệ';
    }
    if (!this.isNotEmpty(data.phone)) {
      errors.phone = 'Số điện thoại không được để trống';
    } else if (!this.isValidPhone(data.phone)) {
      errors.phone = 'Số điện thoại không hợp lệ (10 chữ số, vd: 0987654321)';
    }
    if (!this.isNotEmpty(data.dateOfBirth)) {
      errors.dateOfBirth = 'Ngày sinh không được để trống';
    } else {
      const birth = new Date(data.dateOfBirth);
      const now = new Date();
      if (isNaN(birth.getTime()) || birth >= now) {
        errors.dateOfBirth = 'Ngày sinh không hợp lệ';
      }
    }

    return errors;
  },

  validateClassroom(data: {
    code: string;
    name: string;
    capacity: number;
    location: string;
  }): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (!this.isNotEmpty(data.code)) {
      errors.code = 'Mã phòng học không được để trống';
    }
    if (!this.isNotEmpty(data.name)) {
      errors.name = 'Tên phòng học không được để trống';
    }
    if (!this.isPositiveNumber(data.capacity) || data.capacity <= 0) {
      errors.capacity = 'Sức chứa phòng học phải lớn hơn 0';
    } else if (data.capacity > 500) {
      errors.capacity = 'Sức chứa phòng học không quá 500 người';
    }
    if (!this.isNotEmpty(data.location)) {
      errors.location = 'Vị trí phòng học không được để trống';
    }

    return errors;
  },

  validateCourse(data: {
    code: string;
    title: string;
    description: string;
    totalLessons: number;
    estimatedWeeks: number;
  }): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (!this.isNotEmpty(data.code)) errors.code = 'Mã khóa học không được để trống';
    if (!this.isNotEmpty(data.title)) errors.title = 'Tên khóa học không được để trống';
    if (!this.isNotEmpty(data.description)) errors.description = 'Mô tả khóa học không được để trống';
    if (!this.isPositiveNumber(data.totalLessons) || data.totalLessons <= 0) {
      errors.totalLessons = 'Số buổi học tiêu chuẩn phải lớn hơn 0';
    }
    if (!this.isPositiveNumber(data.estimatedWeeks) || data.estimatedWeeks <= 0) {
      errors.estimatedWeeks = 'Thời gian ước tính (tuần) phải lớn hơn 0';
    }

    return errors;
  },

  validateClass(data: {
    code: string;
    name: string;
    courseId: string;
    lecturerId: string;
    classroomId: string;
    startDate: string;
    daysOfWeek: number[];
    startTime: string;
    endTime: string;
    totalLessons: number;
    minStudents: number;
  }): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (!this.isNotEmpty(data.code)) errors.code = 'Mã lớp học không được để trống';
    if (!this.isNotEmpty(data.name)) errors.name = 'Tên lớp học không được để trống';
    if (!this.isNotEmpty(data.courseId)) errors.courseId = 'Vui lòng chọn khóa học';
    if (!this.isNotEmpty(data.lecturerId)) errors.lecturerId = 'Vui lòng chọn giảng viên';
    if (!this.isNotEmpty(data.classroomId)) errors.classroomId = 'Vui lòng chọn phòng học';
    if (!this.isNotEmpty(data.startDate)) errors.startDate = 'Vui lòng chọn ngày khai giảng';
    if (!data.daysOfWeek || data.daysOfWeek.length === 0) errors.daysOfWeek = 'Vui lòng chọn ít nhất 1 ngày học trong tuần';
    if (!this.isNotEmpty(data.startTime)) errors.startTime = 'Vui lòng chọn giờ bắt đầu';
    if (!this.isNotEmpty(data.endTime)) errors.endTime = 'Vui lòng chọn giờ kết thúc';
    if (data.startTime && data.endTime && data.startTime >= data.endTime) {
      errors.endTime = 'Giờ kết thúc phải sau giờ bắt đầu';
    }
    if (!this.isPositiveNumber(data.totalLessons) || data.totalLessons <= 0) {
      errors.totalLessons = 'Số buổi học phải lớn hơn 0';
    }
    if (!this.isPositiveNumber(data.minStudents) || data.minStudents <= 0) {
      errors.minStudents = 'Số học viên tối thiểu phải lớn hơn 0';
    }

    return errors;
  }
};
