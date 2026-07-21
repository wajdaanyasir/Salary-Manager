/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  Users,
  CheckCircle,
  TrendingUp,
  ClipboardList,
  X,
  Receipt,
  FileCheck,
} from 'lucide-react';
import { AppLanguage, Employee, AttendanceRecord, LeaveRequest, SettingsState } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface ReportsViewProps {
  language: AppLanguage;
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  settings: SettingsState;
}

export default function ReportsView({
  language,
  employees,
  attendanceRecords,
  leaveRequests,
  settings,
}: ReportsViewProps) {
  const [startDate, setStartDate] = useState<string>('2026-06-30');
  const [endDate, setEndDate] = useState<string>('2026-07-21');
  const [previewReportType, setPreviewReportType] = useState<string | null>(null);

  // Filters records in the selected range
  const getFilteredAttendance = () => {
    return attendanceRecords.filter((rec) => rec.date >= startDate && rec.date <= endDate);
  };

  const filteredAttendance = getFilteredAttendance();

  // Business stats computations
  const totalEmployeesCount = employees.length;
  
  // Total presents in range
  const presentsInRangeCount = filteredAttendance.filter((rec) => rec.status === 'present' || rec.status === 'extra').length;
  
  // Total extras in range
  const extrasInRangeCount = filteredAttendance.filter((rec) => rec.hasExtraWork || rec.status === 'extra').length;
  
  // Total leaves in range
  const leavesInRangeCount = filteredAttendance.filter((rec) => rec.status === 'leave').length;

  // Compute stats for a specific employee
  const getEmployeeStats = (emp: Employee) => {
    const empRecs = filteredAttendance.filter((r) => r.employeeId === emp.id);
    const presents = empRecs.filter((r) => r.status === 'present' || r.status === 'extra').length;
    const absents = empRecs.filter((r) => r.status === 'absent').length;
    const leaves = empRecs.filter((r) => r.status === 'leave').length;
    const extras = empRecs.filter((r) => r.hasExtraWork || r.status === 'extra').length;
    const totalRecords = empRecs.length;
    const attendanceRate = totalRecords > 0 ? Math.round(((presents + leaves + extras) / totalRecords) * 100) : 100;
    
    return { presents, absents, leaves, extras, attendanceRate };
  };

  // Helper to generate and download CSV
  const handleDownloadReport = (type: string) => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    let filename = '';

    if (type === 'attendance') {
      csvContent += 'Date,Employee,Status\r\n';
      filteredAttendance.forEach((rec) => {
        const emp = employees.find((e) => e.id === rec.employeeId);
        csvContent += `${rec.date},"${emp ? emp.name : 'Unknown'}",${rec.status}\r\n`;
      });
      filename = `Attendance_Report_${startDate}_to_${endDate}.csv`;
    } else if (type === 'performance') {
      csvContent += 'Employee,Presents,Absents,Leaves,Extras,Attendance Rate (%)\r\n';
      employees.forEach((emp) => {
        const stats = getEmployeeStats(emp);
        csvContent += `"${emp.name}",${stats.presents},${stats.absents},${stats.leaves},${stats.extras},${stats.attendanceRate}\r\n`;
      });
      filename = `Employee_Performance_${startDate}_to_${endDate}.csv`;
    } else if (type === 'salary') {
      csvContent += 'Employee,Base Monthly Salary,Daily Rate,Present Days,Paid Leaves,Extra Days,Payable Salary\r\n';
      employees.forEach((emp) => {
        const empRecs = filteredAttendance.filter((r) => r.employeeId === emp.id);
        const presents = empRecs.filter((r) => r.status === 'present' || r.status === 'extra').length;
        const leaves = empRecs.filter((r) => {
          if (r.status !== 'leave') return false;
          return leaveRequests.some(
            (req) => req.employeeId === emp.id && req.status === 'approved' && req.isPaid && r.date >= req.startDate && r.date <= req.endDate
          );
        }).length;
        
        const dailyRate = Math.round(emp.monthlySalary / settings.workingDaysPerMonth);
        
        // Sum up detailed extra earnings
        let extraEarnings = 0;
        let extraCount = 0;
        empRecs.forEach((r) => {
          const isLegacyExtra = r.status === 'extra';
          const hasExtra = !!(r.hasExtraWork || isLegacyExtra);

          if (hasExtra) {
            extraCount += 1;
            const type = r.extraWorkType || 'full_day';
            if (type === 'hours') {
              const hours = r.extraWorkHours ?? 2;
              const hourlyRate = (dailyRate / 8) * settings.extraWorkRate;
              extraEarnings += Math.round(hours * hourlyRate);
            } else if (type === 'amount') {
              extraEarnings += r.extraWorkAmount ?? 500;
            } else {
              extraEarnings += Math.round(1 * dailyRate * settings.extraWorkRate);
            }
          }
        });

        const payable = (presents * dailyRate) + (leaves * dailyRate) + extraEarnings;
        
        csvContent += `"${emp.name}",${emp.monthlySalary},${dailyRate},${presents},${leaves},${extraCount},${payable}\r\n`;
      });
      filename = `Salary_Summary_${startDate}_to_${endDate}.csv`;
    } else {
      csvContent += 'Ledger Data Report\r\n';
      csvContent += `Date Range: ${startDate} to ${endDate}\r\n`;
      csvContent += `Active Staff: ${totalEmployeesCount}\r\n`;
      csvContent += `Total Presents: ${presentsInRangeCount}\r\n`;
      csvContent += `Total Extras: ${extrasInRangeCount}\r\n`;
      csvContent += `Total Leaves: ${leavesInRangeCount}\r\n`;
      filename = `Full_Ledger_Summary_${startDate}_to_${endDate}.csv`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintReport = (type: string) => {
    setPreviewReportType(type);
    // Give some time to render, then open print
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const reports = [
    {
      id: 'attendance',
      titleKey: 'dailyAttendanceReport',
      descKey: 'detailedBreakdownToday',
    },
    {
      id: 'performance',
      titleKey: 'individualPerformance',
      descKey: 'specificEmployeeTracking',
    },
    {
      id: 'salary',
      titleKey: 'salarySummaryReport',
      descKey: 'monthlyPayoutsAndExtras',
    },
    {
      id: 'ledger',
      titleKey: 'fullLedgerExport',
      descKey: 'allDataSelectedRange',
    },
  ];

  return (
    <div id="reports-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Report Filters Card */}
      <div id="report-filters-card" className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-violet-600">
          <Filter className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-wider">
            {getTranslation('reportFilters', language)}
          </h3>
        </div>

        {/* Start / End Date inputs row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
              {getTranslation('startDate', language)}
            </label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="report-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
              {getTranslation('endDate', language)}
            </label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="report-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Report Actions Cards */}
      <div id="reports-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((rep) => (
          <div
            key={rep.id}
            id={`report-card-${rep.id}`}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between gap-4 hover:shadow-md transition-shadow duration-150"
          >
            {/* Title description */}
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-800 text-xs">
                {getTranslation(rep.titleKey, language)}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {getTranslation(rep.descKey, language)}
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleDownloadReport(rep.id)}
                type="button"
                className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer"
                title="Download CSV"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePrintReport(rep.id)}
                type="button"
                className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                title="Print Report"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Business Stats Banner (Dark indigo background) */}
      <div
        id="business-stats-card"
        className="bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-lg shadow-indigo-950/10 space-y-6"
      >
        <h3 id="business-stats-title" className="text-xs font-black tracking-widest uppercase text-indigo-300">
          {getTranslation('businessStats', language)}
        </h3>

        {/* 4 Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 border-t border-indigo-800/50 pt-5">
          {/* Active staff */}
          <div id="stat-active" className="space-y-1">
            <p className="text-[9px] font-black tracking-widest uppercase text-indigo-400">
              {getTranslation('activeStaff', language)}
            </p>
            <p className="text-3xl font-black">{totalEmployeesCount}</p>
          </div>

          {/* Presents */}
          <div id="stat-presents" className="space-y-1">
            <p className="text-[9px] font-black tracking-widest uppercase text-indigo-400">
              {getTranslation('presents', language)}
            </p>
            <p className="text-3xl font-black">{presentsInRangeCount}</p>
          </div>

          {/* Extras */}
          <div id="stat-extras" className="space-y-1">
            <p className="text-[9px] font-black tracking-widest uppercase text-indigo-400">
              {getTranslation('extras', language)}
            </p>
            <p className="text-3xl font-black">{extrasInRangeCount}</p>
          </div>

          {/* Leaves */}
          <div id="stat-leaves" className="space-y-1">
            <p className="text-[9px] font-black tracking-widest uppercase text-indigo-400">
              {getTranslation('leaves', language)}
            </p>
            <p className="text-3xl font-black">{leavesInRangeCount}</p>
          </div>
        </div>
      </div>

      {/* Interactive Print Preview Popup Modal */}
      <AnimatePresence>
        {previewReportType && (
          <div id="print-preview-modal" className="fixed inset-0 bg-white z-[9999] overflow-y-auto p-12 print:p-0">
            {/* Header only visible on screen, not in print */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6 print:hidden">
              <div className="flex items-center gap-2 text-indigo-600 font-extrabold text-sm">
                <FileCheck className="w-5 h-5" />
                <span>Document Print Preview</span>
              </div>
              <button
                onClick={() => setPreviewReportType(null)}
                type="button"
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer focus:outline-none"
              >
                Exit Preview
              </button>
            </div>

            {/* Print Content container */}
            <div className="space-y-6 font-sans text-slate-800">
              {/* Header Title */}
              <div className="text-center space-y-1">
                <h1 className="text-2xl font-black text-slate-800">INVERTISOL SALARY MANAGER</h1>
                <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  {previewReportType === 'attendance'
                    ? 'Attendance Log Report'
                    : previewReportType === 'performance'
                    ? 'Employee Performance Ledger'
                    : previewReportType === 'salary'
                    ? 'Salary Payout Audit Summary'
                    : 'Full Business Ledger Report'}
                </p>
                <p className="text-xs text-slate-400 font-medium">
                  Date Range: {startDate} to {endDate}
                </p>
              </div>

              {/* Table rendering based on report type */}
              {previewReportType === 'attendance' && (
                <table className="w-full text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 font-bold text-xs uppercase border-b border-slate-200">
                      <th className="px-4 py-2 border-r border-slate-200">Date</th>
                      <th className="px-4 py-2 border-r border-slate-200">Employee Name</th>
                      <th className="px-4 py-2">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-semibold divide-y divide-slate-100">
                    {filteredAttendance.map((rec) => {
                      const emp = employees.find((e) => e.id === rec.employeeId);
                      return (
                        <tr key={rec.id}>
                          <td className="px-4 py-2 border-r border-slate-200">{rec.date}</td>
                          <td className="px-4 py-2 border-r border-slate-200 font-extrabold">{emp ? emp.name : 'Unknown'}</td>
                          <td className="px-4 py-2 capitalize font-bold">{rec.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {previewReportType === 'performance' && (
                <table className="w-full text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 font-bold text-xs uppercase border-b border-slate-200">
                      <th className="px-4 py-2 border-r border-slate-200">Employee Name</th>
                      <th className="px-4 py-2 border-r border-slate-200">Presents</th>
                      <th className="px-4 py-2 border-r border-slate-200">Absents</th>
                      <th className="px-4 py-2 border-r border-slate-200">Leaves</th>
                      <th className="px-4 py-2 border-r border-slate-200">Extras</th>
                      <th className="px-4 py-2">Attendance Rate (%)</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-semibold divide-y divide-slate-100">
                    {employees.map((emp) => {
                      const stats = getEmployeeStats(emp);
                      return (
                        <tr key={emp.id}>
                          <td className="px-4 py-2 border-r border-slate-200 font-extrabold">{emp.name}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{stats.presents}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{stats.absents}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{stats.leaves}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{stats.extras}</td>
                          <td className="px-4 py-2 font-extrabold text-indigo-600">{stats.attendanceRate}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {previewReportType === 'salary' && (
                <table className="w-full text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 font-bold text-xs uppercase border-b border-slate-200">
                      <th className="px-4 py-2 border-r border-slate-200">Employee Name</th>
                      <th className="px-4 py-2 border-r border-slate-200">Base Salary</th>
                      <th className="px-4 py-2 border-r border-slate-200">Daily Rate</th>
                      <th className="px-4 py-2 border-r border-slate-200">Presents</th>
                      <th className="px-4 py-2 border-r border-slate-200">Paid Leaves</th>
                      <th className="px-4 py-2 border-r border-slate-200">Extras</th>
                      <th className="px-4 py-2">Payable Salary</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-semibold divide-y divide-slate-100">
                    {employees.map((emp) => {
                      const empRecs = filteredAttendance.filter((r) => r.employeeId === emp.id);
                      const presents = empRecs.filter((r) => r.status === 'present' || r.status === 'extra').length;
                      const leaves = empRecs.filter((r) => {
                        if (r.status !== 'leave') return false;
                        return leaveRequests.some(
                          (req) => req.employeeId === emp.id && req.status === 'approved' && req.isPaid && r.date >= req.startDate && r.date <= req.endDate
                        );
                      }).length;
                      
                      const dailyRate = Math.round(emp.monthlySalary / settings.workingDaysPerMonth);
                      
                      // Sum up detailed extra earnings
                      let extraEarnings = 0;
                      let extraCount = 0;
                      empRecs.forEach((r) => {
                        const isLegacyExtra = r.status === 'extra';
                        const hasExtra = !!(r.hasExtraWork || isLegacyExtra);

                        if (hasExtra) {
                          extraCount += 1;
                          const type = r.extraWorkType || 'full_day';
                          if (type === 'hours') {
                            const hours = r.extraWorkHours ?? 2;
                            const hourlyRate = (dailyRate / 8) * settings.extraWorkRate;
                            extraEarnings += Math.round(hours * hourlyRate);
                          } else if (type === 'amount') {
                            extraEarnings += r.extraWorkAmount ?? 500;
                          } else {
                            extraEarnings += Math.round(1 * dailyRate * settings.extraWorkRate);
                          }
                        }
                      });

                      const payable = (presents * dailyRate) + (leaves * dailyRate) + extraEarnings;

                      return (
                        <tr key={emp.id}>
                          <td className="px-4 py-2 border-r border-slate-200 font-extrabold">{emp.name}</td>
                          <td className="px-4 py-2 border-r border-slate-200">Rs. {emp.monthlySalary.toLocaleString()}</td>
                          <td className="px-4 py-2 border-r border-slate-200">Rs. {dailyRate}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{presents}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{leaves}</td>
                          <td className="px-4 py-2 border-r border-slate-200">{extraCount}</td>
                          <td className="px-4 py-2 font-extrabold text-violet-700">Rs. {payable.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {previewReportType === 'ledger' && (
                <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 space-y-4 max-w-md mx-auto text-xs font-bold text-slate-600">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span>Active Shop Branch Staff</span>
                    <span className="text-slate-900 font-extrabold">{totalEmployeesCount} Employees</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span>Aggregate Presents Logged</span>
                    <span className="text-emerald-600 font-extrabold">{presentsInRangeCount} Logs</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span>Aggregate Extras Logged</span>
                    <span className="text-amber-600 font-extrabold">{extrasInRangeCount} Logs</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Aggregate Leaves Logged</span>
                    <span className="text-violet-600 font-extrabold">{leavesInRangeCount} Logs</span>
                  </div>
                </div>
              )}

              {/* Signature lines */}
              <div className="pt-16 flex justify-between px-6 text-xs font-bold text-slate-400">
                <div className="border-t border-slate-200 pt-2 px-6 text-center w-40">
                  Prepared By
                </div>
                <div className="border-t border-slate-200 pt-2 px-6 text-center w-40">
                  Authorized Sign
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
