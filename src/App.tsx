import React, { useState, useEffect, useCallback } from 'react';
import type { TabType, EntityStatus } from './types/common';
import type { Lecturer, LecturerFormData } from './types/lecturer';
import type { Student, StudentFormData } from './types/student';
import type { Classroom, ClassroomFormData } from './types/classroom';
import type { Course, ClassGroup, ClassStatus, ClassFormData } from './types/course';
import { storageService } from './services/storage';
import { DEFAULT_ADMIN } from './services/mockData';
import { ToastProvider, useToast } from './context/ToastContext';

import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { DirectorDashboardView } from './components/dashboard/DirectorDashboardView';
import { DashboardView } from './components/dashboard/DashboardView';
import { LecturerList } from './components/lecturers/LecturerList';
import { StudentList } from './components/students/StudentList';
import { ClassroomList } from './components/classrooms/ClassroomList';
import { ClassList } from './components/classes/ClassList';
import { TimetableMatrix } from './components/timetable/TimetableMatrix';

const MainAppContent: React.FC = () => {
  const toast = useToast();
  const [currentUser] = useState(DEFAULT_ADMIN);
  const [activeTab, setActiveTab] = useState<TabType>('director');

  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);

  const refreshData = useCallback(() => {
    storageService.init();
    setLecturers(storageService.getLecturers());
    setStudents(storageService.getStudents());
    setClassrooms(storageService.getClassrooms());
    setCourses(storageService.getCourses());
    setClasses(storageService.getClasses());
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleSaveLecturer = (data: LecturerFormData, id?: string) => {
    storageService.saveLecturer(data, id);
    refreshData();
  };

  const handleChangeLecturerStatus = (id: string, newStatus: EntityStatus, reason: string) => {
    storageService.changeLecturerStatus(id, newStatus, reason);
    refreshData();
  };

  const handleSaveStudent = (data: StudentFormData, id?: string) => {
    storageService.saveStudent(data, id);
    refreshData();
  };

  const handleChangeStudentStatus = (id: string, newStatus: EntityStatus, reason: string) => {
    storageService.changeStudentStatus(id, newStatus, reason);
    refreshData();
  };

  const handleSaveClassroom = (data: ClassroomFormData, id?: string) => {
    storageService.saveClassroom(data, id);
    refreshData();
  };

  const handleChangeClassroomStatus = (id: string, newStatus: EntityStatus, reason: string) => {
    storageService.changeClassroomStatus(id, newStatus, reason);
    refreshData();
  };

  const handleSaveCourse = (data: Partial<Course>, id?: string) => {
    storageService.saveCourse(data, id);
    refreshData();
  };

  const handleDeleteCourse = (id: string) => {
    const result = storageService.deleteCourse(id);
    if (result.success) {
      refreshData();
    }
    return result;
  };

  const handleCreateClass = (formData: ClassFormData): { success: boolean; error?: string } => {
    const result = storageService.createClass(formData);
    if (result.success) {
      refreshData();
      toast.success(`Tạo lớp học "${formData.name}" thành công!`);
      return { success: true };
    }
    return { success: false, error: result.error };
  };

  const handleChangeClassStatus = (id: string, newStatus: ClassStatus, reason: string) => {
    const result = storageService.changeClassStatus(id, newStatus, reason);
    if (!result.success) {
      toast.error(result.error || 'Không thể đổi trạng thái lớp học');
    } else {
      refreshData();
    }
  };

  const handleReassignLecturer = (classId: string, newLecturerId: string, reason: string) => {
    const result = storageService.reassignClassLecturer(classId, newLecturerId, reason);
    if (result.success) {
      refreshData();
    }
    return result;
  };

  const handleReassignRoom = (classId: string, newRoomId: string, reason: string) => {
    const result = storageService.reassignClassRoom(classId, newRoomId, reason);
    if (result.success) {
      refreshData();
    }
    return result;
  };

  const handleEnrollStudent = (classId: string, studentId: string) => {
    const result = storageService.enrollStudent(classId, studentId);
    if (result.success) {
      refreshData();
      toast.success('Đã thêm học viên vào lớp học thành công!');
    } else {
      toast.error(result.error || 'Không thể thêm học viên vào lớp');
    }
  };

  const handleRemoveStudent = (classId: string, studentId: string) => {
    const result = storageService.removeStudentFromClass(classId, studentId);
    if (result.success) {
      refreshData();
    }
  };

  const handleResetData = () => {
    if (confirm('Khôi phục toàn bộ dữ liệu mẫu ban đầu? Mọi thay đổi thử nghiệm trước đó sẽ được thiết lập lại.')) {
      storageService.resetToDefault();
      refreshData();
      toast.info('Đã khôi phục dữ liệu mẫu ban đầu thành công!');
    }
  };

  const badgeCounts = {
    lecturers: lecturers.length,
    students: students.length,
    classrooms: classrooms.length,
    classes: classes.filter((c) => c.status !== 'CANCELLED').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header currentUser={currentUser} onResetData={handleResetData} />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 flex-shrink-0">
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            badgeCounts={badgeCounts}
          />
        </div>

        <main className="flex-1 min-w-0">
          {activeTab === 'director' && (
            <DirectorDashboardView
              lecturers={lecturers}
              students={students}
              classrooms={classrooms}
              classes={classes}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              lecturers={lecturers}
              students={students}
              classrooms={classrooms}
              classes={classes}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'lecturers' && (
            <LecturerList
              lecturers={lecturers}
              classes={classes}
              onSaveLecturer={handleSaveLecturer}
              onChangeStatus={handleChangeLecturerStatus}
            />
          )}

          {activeTab === 'students' && (
            <StudentList
              students={students}
              classes={classes}
              onSaveStudent={handleSaveStudent}
              onChangeStatus={handleChangeStudentStatus}
            />
          )}

          {activeTab === 'classrooms' && (
            <ClassroomList
              classrooms={classrooms}
              classes={classes}
              onSaveClassroom={handleSaveClassroom}
              onChangeStatus={handleChangeClassroomStatus}
            />
          )}

          {activeTab === 'classes' && (
            <ClassList
              classes={classes}
              courses={courses}
              lecturers={lecturers}
              classrooms={classrooms}
              students={students}
              onCreateClass={handleCreateClass}
              onChangeClassStatus={handleChangeClassStatus}
              onEnrollStudent={handleEnrollStudent}
              onRemoveStudent={handleRemoveStudent}
              onSaveCourse={handleSaveCourse}
              onDeleteCourse={handleDeleteCourse}
              onReassignLecturer={handleReassignLecturer}
              onReassignRoom={handleReassignRoom}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableMatrix
              classes={classes}
              lecturers={lecturers}
              classrooms={classrooms}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <MainAppContent />
    </ToastProvider>
  );
}
