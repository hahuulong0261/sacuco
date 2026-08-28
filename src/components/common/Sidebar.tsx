import React from 'react';
import type { TabType } from '../../types/common';
import {
  Crown,
  LayoutDashboard,
  Users,
  GraduationCap,
  DoorClosed,
  BookOpen,
  CalendarCheck2,
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  badgeCounts: {
    lecturers: number;
    students: number;
    classrooms: number;
    classes: number;
    highRiskClasses?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, badgeCounts }) => {
  const menuItems = [
    {
      id: 'director' as TabType,
      label: 'Dashboard Giám Đốc',
      icon: Crown,
      badgeText: 'VIP',
      isHighlight: true,
      description: 'Chiến lược & Nguy cơ huỷ',
    },
    {
      id: 'dashboard' as TabType,
      label: 'Tổng quan Vận hành',
      icon: LayoutDashboard,
      description: 'Chỉ số & Audit Log',
    },
    {
      id: 'classes' as TabType,
      label: 'Khóa & Lớp học',
      icon: BookOpen,
      badge: badgeCounts.classes,
      description: 'Lên lịch & Khai giảng',
    },
    {
      id: 'lecturers' as TabType,
      label: 'Giảng viên',
      icon: Users,
      badge: badgeCounts.lecturers,
      description: 'Hồ sơ & Lịch dạy',
    },
    {
      id: 'students' as TabType,
      label: 'Học viên',
      icon: GraduationCap,
      badge: badgeCounts.students,
      description: 'Hồ sơ & Đăng ký lớp',
    },
    {
      id: 'classrooms' as TabType,
      label: 'Phòng học',
      icon: DoorClosed,
      badge: badgeCounts.classrooms,
      description: 'Sức chứa & Thiết bị',
    },
    {
      id: 'timetable' as TabType,
      label: 'Thời khóa biểu',
      icon: CalendarCheck2,
      description: 'Lịch tuần tổng thể',
    },
  ];

  return (
    <nav className="w-full md:w-64 bg-white border-r border-slate-200 p-4 flex flex-col space-y-1">
      <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
        Menu Quản trị & Điều hành
      </div>
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const isHighlight = item.isHighlight;

        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group text-left ${
              isActive
                ? isHighlight
                  ? 'bg-gradient-to-r from-amber-600 via-indigo-600 to-indigo-700 text-white shadow-md shadow-amber-900/20 ring-1 ring-amber-300/30'
                  : 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                : isHighlight
                ? 'bg-amber-50/70 border border-amber-200/80 text-amber-950 hover:bg-amber-100 hover:border-amber-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center space-x-3 min-w-0">
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isActive
                    ? 'text-white'
                    : isHighlight
                    ? 'text-amber-600 group-hover:scale-110 transition-transform'
                    : 'text-slate-400 group-hover:text-indigo-600'
                }`}
              />
              <div className="truncate">
                <div className={`truncate leading-5 ${isHighlight && !isActive ? 'font-bold text-amber-950' : ''}`}>
                  {item.label}
                </div>
                <div
                  className={`text-[11px] truncate ${
                    isActive ? 'text-indigo-100' : isHighlight ? 'text-amber-700' : 'text-slate-400'
                  }`}
                >
                  {item.description}
                </div>
              </div>
            </div>

            {item.badgeText && (
              <span
                className={`ml-2 px-2 py-0.5 text-[10px] font-extrabold rounded-full flex-shrink-0 uppercase ${
                  isActive
                    ? 'bg-white/20 text-amber-200 border border-white/20'
                    : 'bg-amber-500 text-white shadow-xs'
                }`}
              >
                {item.badgeText}
              </span>
            )}

            {item.badge !== undefined && (
              <span
                className={`ml-2 px-2 py-0.5 text-xs font-semibold rounded-full flex-shrink-0 ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
