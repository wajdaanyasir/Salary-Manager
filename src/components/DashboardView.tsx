/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Users,
  CheckCircle2,
  TrendingUp,
  UserPlus,
  CalendarCheck,
  CircleDollarSign,
  FileSpreadsheet,
  Calendar,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { AppLanguage, Employee, AttendanceRecord, ActivityLog } from '../types';
import { getTranslation } from '../translations';
import { motion } from 'motion/react';

interface DashboardViewProps {
  language: AppLanguage;
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  activityLogs: ActivityLog[];
  onClearLogs: () => void;
  setCurrentTab: (tab: string) => void;
  onQuickAddEmployee: () => void;
}

export default function DashboardView({
  language,
  employees,
  attendanceRecords,
  activityLogs,
  onClearLogs,
  setCurrentTab,
  onQuickAddEmployee,
}: DashboardViewProps) {
  // Get today's date formatted as YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate statistics for today
  const totalEmployeesCount = employees.length;
  
  // Find attendance marked for today
  const todaysRecords = attendanceRecords.filter((rec) => rec.date === todayStr);
  const markedAttendanceCount = todaysRecords.length;
  
  // Count extra work today
  const extraWorkTodayCount = todaysRecords.filter((rec) => rec.status === 'extra').length;

  return (
    <div id="dashboard-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Stats Cards */}
      <div id="dashboard-stats-row" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Total Employees */}
        <button
          type="button"
          id="stat-card-employees"
          onClick={() => setCurrentTab('employees')}
          className="group bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4 hover:shadow-md hover:border-blue-100 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer text-left w-full focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <div className="truncate">
              <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                {getTranslation('totalEmployees', language)}
              </p>
              <p className="text-2xl font-black text-slate-800 mt-1">
                {totalEmployeesCount}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200 shrink-0" />
        </button>

        {/* Today's Attendance */}
        <button
          type="button"
          id="stat-card-attendance"
          onClick={() => setCurrentTab('attendance')}
          className="group bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4 hover:shadow-md hover:border-emerald-100 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer text-left w-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="truncate">
              <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                {getTranslation('todaysAttendance', language)}
              </p>
              <p className="text-2xl font-black text-slate-800 mt-1">
                {markedAttendanceCount}/{totalEmployeesCount}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all duration-200 shrink-0" />
        </button>

        {/* Extra Work Today */}
        <button
          type="button"
          id="stat-card-extra"
          onClick={() => setCurrentTab('attendance')}
          className="group bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4 hover:shadow-md hover:border-amber-100 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer text-left w-full focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="truncate">
              <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                {getTranslation('extraWork', language)}
              </p>
              <p className="text-2xl font-black text-slate-800 mt-1">
                {extraWorkTodayCount}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all duration-200 shrink-0" />
        </button>
      </div>

      {/* Monthly Snapshot Blue/Purple Banner */}
      <div
        id="monthly-snapshot-banner"
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 shadow-lg shadow-indigo-600/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white"
      >
        <div className="space-y-1">
          <h2 id="snapshot-title" className="text-lg font-black tracking-tight">
            {getTranslation('monthlySnapshot', language)}
          </h2>
          <p id="snapshot-subtitle" className="text-sm text-indigo-100 font-medium">
            {getTranslation('everythingLooksGood', language)}
          </p>
        </div>
        <button
          id="btn-snapshot-view-report"
          onClick={() => setCurrentTab('salary')}
          type="button"
          className="bg-white text-indigo-600 font-bold px-5 py-2.5 rounded-xl text-xs shadow-md shadow-slate-900/10 hover:bg-slate-50 hover:scale-[1.02] active:scale-[0.98] cursor-pointer transition-all duration-150 focus:outline-none"
        >
          {getTranslation('viewFullReport', language)}
        </button>
      </div>

      {/* Quick Action buttons Grid */}
      <div id="quick-actions-row" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Add Employee */}
        <button
          id="quick-add-employee-btn"
          onClick={onQuickAddEmployee}
          type="button"
          className="bg-sky-50/50 hover:bg-sky-50 border border-sky-100/30 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 group transition-all duration-150 cursor-pointer focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-md shadow-sky-500/15 group-hover:scale-110 transition-transform">
            <UserPlus className="w-5 h-5" />
          </div>
          <span className="text-xs font-extrabold text-sky-800">
            {getTranslation('quickAddEmployee', language)}
          </span>
        </button>

        {/* Mark Attendance */}
        <button
          id="quick-attendance-btn"
          onClick={() => setCurrentTab('attendance')}
          type="button"
          className="bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100/30 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 group transition-all duration-150 cursor-pointer focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/15 group-hover:scale-110 transition-transform">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <span className="text-xs font-extrabold text-emerald-800">
            {getTranslation('quickAttendance', language)}
          </span>
        </button>

        {/* View Salary */}
        <button
          id="quick-salary-btn"
          onClick={() => setCurrentTab('salary')}
          type="button"
          className="bg-violet-50/50 hover:bg-violet-50 border border-violet-100/30 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 group transition-all duration-150 cursor-pointer focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-violet-500 text-white flex items-center justify-center shadow-md shadow-violet-500/15 group-hover:scale-110 transition-transform">
            <CircleDollarSign className="w-5 h-5" />
          </div>
          <span className="text-xs font-extrabold text-violet-800">
            {getTranslation('quickSalary', language)}
          </span>
        </button>

        {/* Export Reports */}
        <button
          id="quick-reports-btn"
          onClick={() => setCurrentTab('reports')}
          type="button"
          className="bg-slate-50 hover:bg-slate-100 border border-slate-200/50 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 group transition-all duration-150 cursor-pointer focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-700 text-white flex items-center justify-center shadow-md shadow-slate-700/15 group-hover:scale-110 transition-transform">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <span className="text-xs font-extrabold text-slate-800">
            {getTranslation('quickReports', language)}
          </span>
        </button>
      </div>

      {/* Recent Activity Container */}
      <div id="recent-activity-card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 id="recent-activity-title" className="text-sm font-bold text-slate-800 tracking-tight">
            {getTranslation('recentActivity', language)}
          </h3>
          {activityLogs.length > 0 && (
            <button
              id="btn-clear-all-logs"
              onClick={onClearLogs}
              type="button"
              className="text-xs font-bold text-orange-600 hover:text-orange-700 active:text-orange-800 transition-colors flex items-center gap-1.5 cursor-pointer focus:outline-none"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{getTranslation('clearAll', language)}</span>
            </button>
          )}
        </div>

        {/* Empty State vs List */}
        {activityLogs.length === 0 ? (
          <div id="activity-empty-state" className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-100 rounded-xl">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <p className="text-xs font-medium text-slate-400 text-center">
              {getTranslation('noAttendanceRecordsToday', language)}
            </p>
          </div>
        ) : (
          <div id="activity-logs-list" className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
            {activityLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50/50 border border-slate-50/30 transition-colors"
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                    log.type === 'employee'
                      ? 'bg-sky-500'
                      : log.type === 'attendance'
                      ? 'bg-emerald-500'
                      : log.type === 'leave'
                      ? 'bg-violet-500'
                      : 'bg-orange-500'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 leading-normal">
                    {language === 'English' ? log.messageEn : log.messageUr}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
