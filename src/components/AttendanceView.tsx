/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Check,
  FileText,
  UserCheck,
} from 'lucide-react';
import { AppLanguage, Employee, AttendanceRecord, AttendanceStatus, SettingsState } from '../types';
import { getTranslation } from '../translations';

interface AttendanceViewProps {
  language: AppLanguage;
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  settings: SettingsState;
  onMarkAttendance: (employeeId: string, status: AttendanceStatus, date: string) => void;
  onUpdateExtraWork: (
    employeeId: string,
    date: string,
    extraWork: {
      hasExtraWork: boolean;
      extraWorkType?: 'hours' | 'amount' | 'full_day';
      extraWorkHours?: number;
      extraWorkAmount?: number;
    }
  ) => void;
  onMarkAllPresent: (date: string) => void;
  onApplyLeaveClick: () => void;
}

export default function AttendanceView({
  language,
  employees,
  attendanceRecords,
  settings,
  onMarkAttendance,
  onUpdateExtraWork,
  onMarkAllPresent,
  onApplyLeaveClick,
}: AttendanceViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date('2026-07-21')); // Start on date from screenshot or current date

  const dateStr = selectedDate.toISOString().split('T')[0];

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setSelectedDate(new Date(e.target.value));
    }
  };

  // Helper to format date beautifully
  const formatDateBeautiful = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    };
    return date.toLocaleDateString(language === 'English' ? 'en-US' : 'ur-PK', options);
  };

  const handleMarkStatus = (employeeId: string, status: AttendanceStatus) => {
    onMarkAttendance(employeeId, status, dateStr);
  };

  const handleToggleExtraWork = (employeeId: string, record: AttendanceRecord | undefined) => {
    const isCurrentlyActive = !!(record?.hasExtraWork || record?.status === 'extra');
    if (isCurrentlyActive) {
      onUpdateExtraWork(employeeId, dateStr, { hasExtraWork: false });
      if (record?.status === 'extra') {
        onMarkAttendance(employeeId, 'present', dateStr);
      }
    } else {
      onUpdateExtraWork(employeeId, dateStr, {
        hasExtraWork: true,
        extraWorkType: record?.extraWorkType || 'full_day',
        extraWorkHours: record?.extraWorkHours ?? 2,
        extraWorkAmount: record?.extraWorkAmount ?? 500,
      });
      if (!record?.status) {
        onMarkAttendance(employeeId, 'present', dateStr);
      }
    }
  };

  const handleSetExtraWorkType = (
    employeeId: string,
    record: AttendanceRecord | undefined,
    type: 'hours' | 'amount' | 'full_day'
  ) => {
    onUpdateExtraWork(employeeId, dateStr, {
      hasExtraWork: true,
      extraWorkType: type,
      extraWorkHours: record?.extraWorkHours ?? 2,
      extraWorkAmount: record?.extraWorkAmount ?? 500,
    });
  };

  const handleSetExtraWorkHours = (
    employeeId: string,
    record: AttendanceRecord | undefined,
    hours: number
  ) => {
    onUpdateExtraWork(employeeId, dateStr, {
      hasExtraWork: true,
      extraWorkType: record?.extraWorkType || 'hours',
      extraWorkHours: hours,
      extraWorkAmount: record?.extraWorkAmount,
    });
  };

  const handleSetExtraWorkAmount = (
    employeeId: string,
    record: AttendanceRecord | undefined,
    amount: number
  ) => {
    onUpdateExtraWork(employeeId, dateStr, {
      hasExtraWork: true,
      extraWorkType: record?.extraWorkType || 'amount',
      extraWorkHours: record?.extraWorkHours,
      extraWorkAmount: amount,
    });
  };

  const calculateLiveExtraPay = (emp: Employee, record: AttendanceRecord | undefined) => {
    const dailyRate = Math.round(emp.monthlySalary / settings.workingDaysPerMonth);
    const type = record?.extraWorkType || 'full_day';
    if (type === 'hours') {
      const hours = record?.extraWorkHours ?? 2;
      const hourlyRate = (dailyRate / 8) * settings.extraWorkRate;
      return Math.round(hours * hourlyRate);
    } else if (type === 'amount') {
      return record?.extraWorkAmount ?? 500;
    } else {
      return Math.round(dailyRate * settings.extraWorkRate);
    }
  };

  // ----------------------------------------
  // Calendar Math Helpers
  // ----------------------------------------
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const weekdays = language === 'English' 
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];

    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const totalCells = [...blanks, ...days];

    const currentMonthRecords = attendanceRecords.filter((rec) => {
      const recDate = new Date(rec.date);
      return recDate.getFullYear() === year && recDate.getMonth() === month;
    });

    return (
      <div id="calendar-grid-container" className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 shadow-sm animate-in fade-in duration-150">
        <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 border-b border-slate-50 pb-2">
          {weekdays.map((d, index) => (
            <div key={index}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-3 gap-x-2 justify-items-stretch">
          {totalCells.map((day, idx) => {
            if (day === null) {
              return <div key={`blank-${idx}`} className="h-12" />;
            }

            const isSelected = selectedDate.getDate() === day;
            const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const recordsForDay = currentMonthRecords.filter((rec) => rec.date === cellDateStr);

            // Calculate summaries for this day
            const presents = recordsForDay.filter((r) => r.status === 'present').length;
            const absents = recordsForDay.filter((r) => r.status === 'absent').length;
            const leaves = recordsForDay.filter((r) => r.status === 'leave').length;
            const extras = recordsForDay.filter((r) => r.status === 'extra').length;

            return (
              <button
                key={day}
                id={`calendar-day-${day}`}
                onClick={() => setSelectedDate(new Date(year, month, day))}
                type="button"
                className={`h-16 rounded-2xl flex flex-col items-center justify-between p-2 cursor-pointer transition-all focus:outline-none border ${
                  isSelected
                    ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/10'
                    : 'bg-slate-50/50 text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200'
                }`}
              >
                <span className="text-xs font-black">{day}</span>
                {/* Visual Indicators of Attendance breakdown */}
                {recordsForDay.length > 0 && (
                  <div className="flex gap-1 justify-center shrink-0">
                    {presents > 0 && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} title={`Present: ${presents}`} />}
                    {absents > 0 && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-500'}`} title={`Absent: ${absents}`} />}
                    {leaves > 0 && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-violet-500'}`} title={`Leave: ${leaves}`} />}
                    {extras > 0 && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} title={`Extra: ${extras}`} />}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div id="attendance-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* View Switcher Toggle */}
        <div id="view-mode-pill" className="bg-slate-50 p-1.5 rounded-2xl flex items-center border border-slate-100/50">
          <button
            id="view-list-btn"
            onClick={() => setViewMode('list')}
            type="button"
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all duration-150 focus:outline-none ${
              viewMode === 'list'
                ? 'bg-white text-orange-600 shadow-md shadow-slate-200/50'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            {getTranslation('list', language)}
          </button>
          <button
            id="view-calendar-btn"
            onClick={() => setViewMode('calendar')}
            type="button"
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all duration-150 focus:outline-none ${
              viewMode === 'calendar'
                ? 'bg-white text-orange-600 shadow-md shadow-slate-200/50'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            {getTranslation('calendar', language)}
          </button>
        </div>

        {/* Date Selector Navigation */}
        <div id="date-navigator" className="flex items-center gap-3">
          <button
            id="btn-prev-day"
            onClick={handlePrevDay}
            type="button"
            className="p-2 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer focus:outline-none active:scale-95 transition-all text-slate-500"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer group">
            <CalendarIcon className="w-4 h-4 text-orange-600 shrink-0" />
            <span id="label-selected-date" className="text-xs font-extrabold text-slate-700 select-none">
              {formatDateBeautiful(selectedDate)}
            </span>
            <input
              id="hidden-date-picker"
              type="date"
              value={dateStr}
              onChange={handleDateChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full"
            />
          </div>
          <button
            id="btn-next-day"
            onClick={handleNextDay}
            type="button"
            className="p-2 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer focus:outline-none active:scale-95 transition-all text-slate-500"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Actions Links */}
        <div id="attendance-quick-actions" className="flex items-center gap-4">
          <button
            id="btn-apply-leave"
            onClick={onApplyLeaveClick}
            type="button"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer focus:outline-none transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span>{getTranslation('applyLeave', language)}</span>
          </button>

          {employees.length > 0 && viewMode === 'list' && (
            <button
              id="btn-mark-all-present"
              onClick={() => onMarkAllPresent(dateStr)}
              type="button"
              className="text-xs font-extrabold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 cursor-pointer focus:outline-none transition-colors"
            >
              <UserCheck className="w-4 h-4" />
              <span>{getTranslation('markAllPresent', language)}</span>
            </button>
          )}
        </div>
      </div>

      {/* View Content (List Checklist vs Calendar Grid) */}
      {viewMode === 'calendar' ? (
        renderCalendar()
      ) : (
        <div id="attendance-list-container" className="space-y-4">
          <p id="attendance-header-label" className="text-[10px] font-bold text-slate-400 tracking-wider uppercase pl-2">
            {getTranslation('attendanceFor', language)} {formatDateBeautiful(selectedDate).toUpperCase()}
          </p>

          {employees.length === 0 ? (
            <div id="attendance-empty-state" className="bg-white rounded-2xl border border-slate-100 p-12 flex flex-col items-center justify-center text-center shadow-sm">
              <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
                <CalendarIcon className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-slate-700 mb-1">
                {language === 'English' ? 'No Employees Found' : 'کوئی ملازم نہیں ملا'}
              </p>
              <p className="text-xs font-medium text-slate-400 max-w-[280px]">
                {language === 'English' 
                  ? 'Please add employees first to take attendance.' 
                  : 'حاضری لگانے کے لیے براہ کرم پہلے ملازمین شامل کریں۔'}
              </p>
            </div>
          ) : (
            <div id="attendance-checklist" className="space-y-2.5">
              {employees.map((emp) => {
                const record = attendanceRecords.find(
                  (rec) => rec.employeeId === emp.id && rec.date === dateStr
                );
                const currentStatus = record ? record.status : null;
                const isExtraWorkActive = !!(record?.hasExtraWork || record?.status === 'extra');
                const isPresentActive = currentStatus === 'present' || currentStatus === 'extra';
                const isAbsentActive = currentStatus === 'absent';
                const isLeaveActive = currentStatus === 'leave';

                return (
                  <div
                    key={emp.id}
                    id={`attendance-row-${emp.id}`}
                    className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col gap-3.5 hover:shadow-md transition-shadow duration-150"
                  >
                    {/* Top Row: Employee Info & Main Status Controls */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Employee Info */}
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm">
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <span id={`attendance-employee-name-${emp.id}`} className="font-extrabold text-sm text-slate-800">
                          {emp.name}
                        </span>
                      </div>

                      {/* Status Button Group */}
                      <div id={`attendance-buttons-${emp.id}`} className="flex flex-wrap items-center gap-2">
                        {/* Present */}
                        <button
                          id={`btn-present-${emp.id}`}
                          onClick={() => handleMarkStatus(emp.id, 'present')}
                          type="button"
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-all duration-150 focus:outline-none ${
                            isPresentActive
                              ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/10'
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {getTranslation('present', language)}
                        </button>

                        {/* Absent */}
                        <button
                          id={`btn-absent-${emp.id}`}
                          onClick={() => handleMarkStatus(emp.id, 'absent')}
                          type="button"
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-all duration-150 focus:outline-none ${
                            isAbsentActive
                              ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/10'
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {getTranslation('absent', language)}
                        </button>

                        {/* Leave */}
                        <button
                          id={`btn-leave-${emp.id}`}
                          onClick={() => handleMarkStatus(emp.id, 'leave')}
                          type="button"
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-all duration-150 focus:outline-none ${
                            isLeaveActive
                              ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-600/10'
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {getTranslation('leave', language)}
                        </button>

                        {/* Extra Work Toggle */}
                        <button
                          id={`btn-extra-${emp.id}`}
                          onClick={() => handleToggleExtraWork(emp.id, record)}
                          type="button"
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-all duration-150 focus:outline-none ${
                            isExtraWorkActive
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/10'
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {getTranslation('extraWorkBtn', language)}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Extra Work Sub-settings Panel */}
                    {isExtraWorkActive && (
                      <div className="pt-3.5 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-in-from-top-2 duration-200">
                        {/* Left: Type Switcher */}
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                            {getTranslation('extraWorkSettings', language)}
                          </span>
                          <div className="bg-slate-50 p-1 rounded-xl flex items-center border border-slate-100/50 w-fit">
                            <button
                              onClick={() => handleSetExtraWorkType(emp.id, record, 'hours')}
                              type="button"
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer focus:outline-none ${
                                (record?.extraWorkType || 'full_day') === 'hours'
                                  ? 'bg-white text-indigo-600 shadow-sm'
                                  : 'text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              {getTranslation('byHours', language)}
                            </button>
                            <button
                              onClick={() => handleSetExtraWorkType(emp.id, record, 'amount')}
                              type="button"
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer focus:outline-none ${
                                record?.extraWorkType === 'amount'
                                  ? 'bg-white text-indigo-600 shadow-sm'
                                  : 'text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              {getTranslation('byAmount', language)}
                            </button>
                            <button
                              onClick={() => handleSetExtraWorkType(emp.id, record, 'full_day')}
                              type="button"
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer focus:outline-none ${
                                record?.extraWorkType === 'full_day' || (!record?.extraWorkType && record?.status === 'extra')
                                  ? 'bg-white text-indigo-600 shadow-sm'
                                  : 'text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              {getTranslation('fullDay', language)}
                            </button>
                          </div>
                        </div>

                        {/* Center: Dynamic Input based on Type */}
                        <div className="flex items-center gap-3 shrink-0">
                          {(record?.extraWorkType || 'full_day') === 'hours' && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-500">
                                {getTranslation('hours', language)}:
                              </span>
                              <input
                                type="number"
                                min="0.5"
                                max="24"
                                step="0.5"
                                value={record?.extraWorkHours ?? 2}
                                onChange={(e) => handleSetExtraWorkHours(emp.id, record, parseFloat(e.target.value) || 0)}
                                className="w-20 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1.5 text-xs font-bold text-center focus:outline-none focus:border-indigo-500 focus:bg-white"
                              />
                            </div>
                          )}

                          {record?.extraWorkType === 'amount' && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-500">
                                Rs.
                              </span>
                              <input
                                type="number"
                                min="1"
                                value={record?.extraWorkAmount ?? 500}
                                onChange={(e) => handleSetExtraWorkAmount(emp.id, record, parseInt(e.target.value) || 0)}
                                className="w-28 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-none focus:border-indigo-500 focus:bg-white"
                                placeholder={getTranslation('enterAmount', language)}
                              />
                            </div>
                          )}

                          {(record?.extraWorkType === 'full_day' || (!record?.extraWorkType && record?.status === 'extra')) && (
                            <div className="text-xs font-bold text-slate-500 py-1.5">
                              {getTranslation('fullDay', language)} (Daily Rate × {settings.extraWorkRate})
                            </div>
                          )}
                        </div>

                        {/* Right: Calculated Live Estimation */}
                        <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-xl px-4 py-2 flex flex-col items-end shrink-0 min-w-[140px]">
                          <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase">
                            {getTranslation('extraWorkPay', language)}
                          </span>
                          <span className="text-sm font-black text-indigo-600 mt-0.5">
                            Rs. {calculateLiveExtraPay(emp, record).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
