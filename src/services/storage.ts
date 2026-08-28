import type { Lecturer, LecturerFormData } from '../types/lecturer';
import type { Student, StudentFormData } from '../types/student';
import type { Classroom, ClassroomFormData } from '../types/classroom';
import type { Course, ClassGroup, ClassStatus, ClassFormData } from '../types/course';
import type { EntityStatus, StatusHistoryItem } from '../types/common';
import {
  INITIAL_LECTURERS,
  INITIAL_STUDENTS,
  INITIAL_CLASSROOMS,
  INITIAL_COURSES,
  INITIAL_CLASSES,
} from './mockData';
import { conflictService } from './conflictService';

const STORAGE_KEYS = {
  LECTURERS: 'sasuco_lecturers_v1',
  STUDENTS: 'sasuco_students_v1',
  CLASSROOMS: 'sasuco_classrooms_v1',
  COURSES: 'sasuco_courses_v1',
  CLASSES: 'sasuco_classes_v1',
};

export const storageService = {
  init(): void {
    if (!localStorage.getItem(STORAGE_KEYS.LECTURERS)) {
      localStorage.setItem(STORAGE_KEYS.LECTURERS, JSON.stringify(INITIAL_LECTURERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSROOMS)) {
      localStorage.setItem(STORAGE_KEYS.CLASSROOMS, JSON.stringify(INITIAL_CLASSROOMS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSES)) {
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(INITIAL_CLASSES));
    }
  },

  resetToDefault(): void {
    localStorage.setItem(STORAGE_KEYS.LECTURERS, JSON.stringify(INITIAL_LECTURERS));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
    localStorage.setItem(STORAGE_KEYS.CLASSROOMS, JSON.stringify(INITIAL_CLASSROOMS));
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(INITIAL_CLASSES));
  },

  getLecturers(includeDeleted = false): Lecturer[] {
    this.init();
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.LECTURERS) || '[]');
      return includeDeleted ? data : data.filter((item: Lecturer) => item.status !== 'DELETED');
    } catch {
      return INITIAL_LECTURERS;
    }
  },

  getLecturerById(id: string): Lecturer | undefined {
    return this.getLecturers(true).find((l) => l.id === id);
  },

  saveLecturer(formData: LecturerFormData, id?: string): Lecturer {
    const list = this.getLecturers(true);
    const now = new Date().toISOString();

    if (id) {
      const index = list.findIndex((l) => l.id === id);
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...formData,
          updatedAt: now,
        };
        localStorage.setItem(STORAGE_KEYS.LECTURERS, JSON.stringify(list));
        return list[index];
      }
    }

    const newLecturer: Lecturer = {
      id: `lec-${Date.now()}`,
      ...formData,
      status: 'ACTIVE',
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          oldStatus: 'ACTIVE',
          newStatus: 'ACTIVE',
          reason: 'Khởi tạo hồ sơ giảng viên mới',
          changedAt: now,
          changedBy: 'Admin',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newLecturer);
    localStorage.setItem(STORAGE_KEYS.LECTURERS, JSON.stringify(list));
    return newLecturer;
  },

  changeLecturerStatus(id: string, newStatus: EntityStatus, reason: string): Lecturer {
    const list = this.getLecturers(true);
    const index = list.findIndex((l) => l.id === id);
    if (index === -1) throw new Error('Không tìm thấy giảng viên');

    const oldStatus = list[index].status;
    const now = new Date().toISOString();
    const historyItem: StatusHistoryItem = {
      id: `hist-${Date.now()}`,
      oldStatus,
      newStatus,
      reason,
      changedAt: now,
      changedBy: 'Admin',
    };

    list[index] = {
      ...list[index],
      status: newStatus,
      statusHistory: [historyItem, ...(list[index].statusHistory || [])],
      updatedAt: now,
    };

    localStorage.setItem(STORAGE_KEYS.LECTURERS, JSON.stringify(list));
    return list[index];
  },

  getStudents(includeDeleted = false): Student[] {
    this.init();
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS) || '[]');
      return includeDeleted ? data : data.filter((item: Student) => item.status !== 'DELETED');
    } catch {
      return INITIAL_STUDENTS;
    }
  },

  getStudentById(id: string): Student | undefined {
    return this.getStudents(true).find((s) => s.id === id);
  },

  saveStudent(formData: StudentFormData, id?: string): Student {
    const list = this.getStudents(true);
    const now = new Date().toISOString();

    if (id) {
      const index = list.findIndex((s) => s.id === id);
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...formData,
          updatedAt: now,
        };
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(list));
        return list[index];
      }
    }

    const newStudent: Student = {
      id: `stu-${Date.now()}`,
      ...formData,
      status: 'ACTIVE',
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          oldStatus: 'ACTIVE',
          newStatus: 'ACTIVE',
          reason: 'Khởi tạo hồ sơ học viên mới',
          changedAt: now,
          changedBy: 'Admin',
        },
      ],
      enrolledClassIds: [],
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newStudent);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(list));
    return newStudent;
  },

  changeStudentStatus(id: string, newStatus: EntityStatus, reason: string): Student {
    const list = this.getStudents(true);
    const index = list.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Không tìm thấy học viên');

    const oldStatus = list[index].status;
    const now = new Date().toISOString();
    const historyItem: StatusHistoryItem = {
      id: `hist-${Date.now()}`,
      oldStatus,
      newStatus,
      reason,
      changedAt: now,
      changedBy: 'Admin',
    };

    list[index] = {
      ...list[index],
      status: newStatus,
      statusHistory: [historyItem, ...(list[index].statusHistory || [])],
      updatedAt: now,
    };

    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(list));
    return list[index];
  },

  getClassrooms(includeDeleted = false): Classroom[] {
    this.init();
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLASSROOMS) || '[]');
      return includeDeleted ? data : data.filter((item: Classroom) => item.status !== 'DELETED');
    } catch {
      return INITIAL_CLASSROOMS;
    }
  },

  getClassroomById(id: string): Classroom | undefined {
    return this.getClassrooms(true).find((r) => r.id === id);
  },

  saveClassroom(formData: ClassroomFormData, id?: string): Classroom {
    const list = this.getClassrooms(true);
    const now = new Date().toISOString();

    if (id) {
      const index = list.findIndex((r) => r.id === id);
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...formData,
          updatedAt: now,
        };
        localStorage.setItem(STORAGE_KEYS.CLASSROOMS, JSON.stringify(list));
        return list[index];
      }
    }

    const newRoom: Classroom = {
      id: `room-${Date.now()}`,
      ...formData,
      status: 'ACTIVE',
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          oldStatus: 'ACTIVE',
          newStatus: 'ACTIVE',
          reason: 'Đưa phòng học mới vào vận hành',
          changedAt: now,
          changedBy: 'Admin',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newRoom);
    localStorage.setItem(STORAGE_KEYS.CLASSROOMS, JSON.stringify(list));
    return newRoom;
  },

  changeClassroomStatus(id: string, newStatus: EntityStatus, reason: string): Classroom {
    const list = this.getClassrooms(true);
    const index = list.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Không tìm thấy phòng học');

    const oldStatus = list[index].status;
    const now = new Date().toISOString();
    const historyItem: StatusHistoryItem = {
      id: `hist-${Date.now()}`,
      oldStatus,
      newStatus,
      reason,
      changedAt: now,
      changedBy: 'Admin',
    };

    list[index] = {
      ...list[index],
      status: newStatus,
      statusHistory: [historyItem, ...(list[index].statusHistory || [])],
      updatedAt: now,
    };

    localStorage.setItem(STORAGE_KEYS.CLASSROOMS, JSON.stringify(list));
    return list[index];
  },

  getCourses(): Course[] {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES) || '[]');
    } catch {
      return INITIAL_COURSES;
    }
  },

  saveCourse(courseData: Partial<Course>, id?: string): Course {
    const courses = this.getCourses();
    const now = new Date().toISOString();

    if (id) {
      const index = courses.findIndex((c) => c.id === id);
      if (index !== -1) {
        courses[index] = {
          ...courses[index],
          ...courseData,
        };
        localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
        return courses[index];
      }
    }

    const newCourse: Course = {
      id: `crs-${Date.now()}`,
      code: courseData.code || `CRS-${Date.now().toString().slice(-4)}`,
      title: courseData.title || '',
      description: courseData.description || '',
      totalLessons: courseData.totalLessons || 12,
      estimatedWeeks: courseData.estimatedWeeks || 4,
      status: (courseData.status as 'ACTIVE' | 'INACTIVE') || 'ACTIVE',
      createdAt: now,
    };

    courses.unshift(newCourse);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
    return newCourse;
  },

  deleteCourse(id: string): { success: boolean; error?: string } {
    const classes = this.getClasses();
    const activeClasses = classes.filter((c) => c.courseId === id && c.status !== 'CANCELLED');
    if (activeClasses.length > 0) {
      const classCodes = activeClasses.map((c) => c.code).join(', ');
      return {
        success: false,
        error: `RÀNG BUỘC: Không thể xoá khóa học này vì đang có ${activeClasses.length} lớp học (${classCodes}) sử dụng. Vui lòng kết thúc hoặc huỷ các lớp này trước.`,
      };
    }

    const courses = this.getCourses();
    const updated = courses.filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(updated));
    return { success: true };
  },

  getClasses(): ClassGroup[] {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLASSES) || '[]');
    } catch {
      return INITIAL_CLASSES;
    }
  },

  getClassById(id: string): ClassGroup | undefined {
    return this.getClasses().find((c) => c.id === id);
  },

  createClass(formData: ClassFormData): { success: boolean; data?: ClassGroup; error?: string } {
    const courses = this.getCourses();
    const lecturers = this.getLecturers(true);
    const classrooms = this.getClassrooms(true);
    const existingClasses = this.getClasses();

    const course = courses.find((c) => c.id === formData.courseId);
    const lecturer = lecturers.find((l) => l.id === formData.lecturerId);
    const classroom = classrooms.find((r) => r.id === formData.classroomId);

    if (!course) return { success: false, error: 'Khóa học không hợp lệ' };
    if (!lecturer) return { success: false, error: 'Giảng viên không tồn tại' };
    if (!classroom) return { success: false, error: 'Phòng học không tồn tại' };

    const sessions = conflictService.generateSessions(
      formData.startDate,
      formData.daysOfWeek,
      formData.startTime,
      formData.endTime,
      formData.totalLessons
    );

    if (sessions.length === 0) {
      return { success: false, error: 'Không thể tạo lịch học. Vui lòng kiểm tra lại ngày bắt đầu và các thứ trong tuần.' };
    }

    const lecturerCheck = conflictService.checkLecturerAvailability(lecturer, sessions, existingClasses);
    if (lecturerCheck.hasConflict) {
      return { success: false, error: lecturerCheck.message };
    }

    const roomCheck = conflictService.checkClassroomAvailability(classroom, sessions, existingClasses);
    if (roomCheck.hasConflict) {
      return { success: false, error: roomCheck.message };
    }

    const now = new Date().toISOString();
    const endDate = sessions[sessions.length - 1]?.date || formData.startDate;

    const newClass: ClassGroup = {
      id: `cls-${Date.now()}`,
      code: formData.code,
      name: formData.name,
      courseId: course.id,
      courseTitle: course.title,
      lecturerId: lecturer.id,
      lecturerName: lecturer.fullName,
      classroomId: classroom.id,
      classroomName: classroom.name,
      classroomCapacity: classroom.capacity,
      startDate: formData.startDate,
      endDate,
      daysOfWeek: formData.daysOfWeek,
      startTime: formData.startTime,
      endTime: formData.endTime,
      totalLessons: formData.totalLessons,
      minStudents: formData.minStudents,
      maxStudents: classroom.capacity,
      enrolledStudentIds: [],
      status: 'ENROLLING',
      statusHistory: [
        {
          id: `csh-${Date.now()}`,
          oldStatus: 'DRAFT',
          newStatus: 'ENROLLING',
          reason: 'Khởi tạo lớp học mới và mở cổng tuyển sinh',
          changedAt: now,
          changedBy: 'Admin',
        },
      ],
      sessions,
      notes: formData.notes,
      createdAt: now,
      updatedAt: now,
    };

    const updatedClasses = [newClass, ...existingClasses];
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(updatedClasses));
    return { success: true, data: newClass };
  },

  changeClassStatus(
    id: string,
    newStatus: ClassStatus,
    reason: string
  ): { success: boolean; data?: ClassGroup; error?: string } {
    const classes = this.getClasses();
    const index = classes.findIndex((c) => c.id === id);
    if (index === -1) return { success: false, error: 'Không tìm thấy lớp học' };

    const targetClass = classes[index];
    const oldStatus = targetClass.status;

    if (newStatus === 'OPENED') {
      const openCheck = conflictService.checkCanOpenClass(targetClass);
      if (!openCheck.canOpen) {
        return { success: false, error: openCheck.reason };
      }
    }

    const now = new Date().toISOString();
    const historyItem = {
      id: `csh-${Date.now()}`,
      oldStatus,
      newStatus,
      reason,
      changedAt: now,
      changedBy: 'Admin',
    };

    classes[index] = {
      ...targetClass,
      status: newStatus,
      statusHistory: [historyItem, ...(targetClass.statusHistory || [])],
      updatedAt: now,
    };

    if (newStatus === 'CANCELLED') {
      const allStudents = this.getStudents(true);
      const updatedStudents = allStudents.map((s) => {
        if (targetClass.enrolledStudentIds.includes(s.id)) {
          return {
            ...s,
            enrolledClassIds: s.enrolledClassIds.filter((cid) => cid !== id),
            updatedAt: now,
          };
        }
        return s;
      });
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updatedStudents));
    }

    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    return { success: true, data: classes[index] };
  },

  reassignClassLecturer(
    classId: string,
    newLecturerId: string,
    reason: string
  ): { success: boolean; error?: string } {
    const classes = this.getClasses();
    const lecturers = this.getLecturers(true);

    const classIndex = classes.findIndex((c) => c.id === classId);
    if (classIndex === -1) return { success: false, error: 'Không tìm thấy lớp học' };

    const newLecturer = lecturers.find((l) => l.id === newLecturerId);
    if (!newLecturer) return { success: false, error: 'Không tìm thấy giảng viên mới' };

    const targetClass = classes[classIndex];
    const check = conflictService.checkLecturerAvailability(newLecturer, targetClass.sessions, classes, targetClass.id);
    if (check.hasConflict) {
      return { success: false, error: check.message };
    }

    const oldLecturerName = targetClass.lecturerName;
    const now = new Date().toISOString();

    classes[classIndex] = {
      ...targetClass,
      lecturerId: newLecturer.id,
      lecturerName: newLecturer.fullName,
      statusHistory: [
        {
          id: `csh-${Date.now()}`,
          oldStatus: targetClass.status,
          newStatus: targetClass.status,
          reason: `Đổi giảng viên từ "${oldLecturerName}" sang "${newLecturer.fullName}". Lý do: ${reason}`,
          changedAt: now,
          changedBy: 'Admin',
        },
        ...(targetClass.statusHistory || []),
      ],
      updatedAt: now,
    };

    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    return { success: true };
  },

  reassignClassRoom(
    classId: string,
    newRoomId: string,
    reason: string
  ): { success: boolean; error?: string } {
    const classes = this.getClasses();
    const classrooms = this.getClassrooms(true);

    const classIndex = classes.findIndex((c) => c.id === classId);
    if (classIndex === -1) return { success: false, error: 'Không tìm thấy lớp học' };

    const newRoom = classrooms.find((r) => r.id === newRoomId);
    if (!newRoom) return { success: false, error: 'Không tìm thấy phòng học mới' };

    const targetClass = classes[classIndex];

    if (newRoom.capacity < targetClass.enrolledStudentIds.length) {
      return {
        success: false,
        error: `Phòng mới "${newRoom.name}" có sức chứa ${newRoom.capacity} chỗ, không đủ cho sĩ số hiện tại của lớp (${targetClass.enrolledStudentIds.length} học viên).`,
      };
    }

    const check = conflictService.checkClassroomAvailability(newRoom, targetClass.sessions, classes, targetClass.id);
    if (check.hasConflict) {
      return { success: false, error: check.message };
    }

    const oldRoomName = targetClass.classroomName;
    const now = new Date().toISOString();

    classes[classIndex] = {
      ...targetClass,
      classroomId: newRoom.id,
      classroomName: newRoom.name,
      classroomCapacity: newRoom.capacity,
      maxStudents: newRoom.capacity,
      statusHistory: [
        {
          id: `csh-${Date.now()}`,
          oldStatus: targetClass.status,
          newStatus: targetClass.status,
          reason: `Chuyển phòng học từ "${oldRoomName}" sang "${newRoom.name}". Lý do: ${reason}`,
          changedAt: now,
          changedBy: 'Admin',
        },
        ...(targetClass.statusHistory || []),
      ],
      updatedAt: now,
    };

    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    return { success: true };
  },

  enrollStudent(classId: string, studentId: string): { success: boolean; error?: string } {
    const classes = this.getClasses();
    const students = this.getStudents(true);
    const classrooms = this.getClassrooms(true);

    const classIndex = classes.findIndex((c) => c.id === classId);
    const student = students.find((s) => s.id === studentId);

    if (classIndex === -1) return { success: false, error: 'Không tìm thấy lớp học' };
    if (!student) return { success: false, error: 'Không tìm thấy học viên' };

    const targetClass = classes[classIndex];
    const classroom = classrooms.find((r) => r.id === targetClass.classroomId);

    const eligibility = conflictService.checkStudentEligibility(student, targetClass, classes, classroom);
    if (!eligibility.isEligible) {
      return { success: false, error: eligibility.reason };
    }

    const now = new Date().toISOString();

    targetClass.enrolledStudentIds.push(student.id);
    targetClass.updatedAt = now;
    classes[classIndex] = targetClass;
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));

    const studentIndex = students.findIndex((s) => s.id === studentId);
    if (studentIndex !== -1) {
      if (!students[studentIndex].enrolledClassIds.includes(classId)) {
        students[studentIndex].enrolledClassIds.push(classId);
        students[studentIndex].updatedAt = now;
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
      }
    }

    return { success: true };
  },

  removeStudentFromClass(classId: string, studentId: string): { success: boolean; error?: string } {
    const classes = this.getClasses();
    const students = this.getStudents(true);

    const classIndex = classes.findIndex((c) => c.id === classId);
    if (classIndex === -1) return { success: false, error: 'Không tìm thấy lớp học' };

    const targetClass = classes[classIndex];
    const now = new Date().toISOString();

    targetClass.enrolledStudentIds = targetClass.enrolledStudentIds.filter((id) => id !== studentId);
    targetClass.updatedAt = now;
    classes[classIndex] = targetClass;
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));

    const studentIndex = students.findIndex((s) => s.id === studentId);
    if (studentIndex !== -1) {
      students[studentIndex].enrolledClassIds = students[studentIndex].enrolledClassIds.filter((id) => id !== classId);
      students[studentIndex].updatedAt = now;
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    }

    return { success: true };
  },
};
