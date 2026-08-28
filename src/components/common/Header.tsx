import React from 'react';
import type { AuthUser } from '../../types/common';
import { GraduationCap, RotateCcw, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  currentUser: AuthUser;
  onResetData: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, onResetData }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold bg-gradient-to-r from-indigo-700 via-blue-600 to-indigo-800 bg-clip-text text-transparent">
                  SASUCO
                </span>
                <span className="text-xs font-semibold uppercase px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-200">
                  Learning Hub
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Hệ thống Quản lý Đào tạo & Trung tâm Học tập</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={onResetData}
              title="Khôi phục dữ liệu mẫu ban đầu để kiểm thử"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">Khôi phục Dữ liệu Mẫu</span>
            </button>

            <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/20"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div className="hidden sm:block text-left">
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm font-semibold text-slate-800">{currentUser.name}</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                    <ShieldCheck className="w-3 h-3 mr-0.5" />
                    ADMIN
                  </span>
                </div>
                <span className="text-xs text-slate-500">{currentUser.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
