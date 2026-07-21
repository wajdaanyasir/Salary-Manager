/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, ChevronDown, Calendar, Receipt, Printer, X, FileCheck } from 'lucide-react';
import { AppLanguage, Employee, AttendanceRecord, LeaveRequest, SettingsState } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface SalaryViewProps {
  language: AppLanguage;
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  settings: SettingsState;
}

export default function SalaryView({
  language,
  employees,
  attendanceRecords,
  leaveRequests,
  settings,
}: SalaryViewProps) {
  const [selectedMonth, setSelectedMonth] = useState<number>(6); // July is index 6 (0-indexed)
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [selectedEmployeeBreakdown, setSelectedEmployeeBreakdown] = useState<Employee | null>(null);

  const monthsEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthsUr = [
    'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
    'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'
  ];

  const years = [2024, 2025, 2026, 2027, 2028];

  const getMonthName = (idx: number) => {
    return language === 'English' ? monthsEn[idx] : monthsUr[idx];
  };

  // Compute stats for each employee
  const calculatePayroll = (emp: Employee) => {
    // Filter attendance for the selected month and year
    const empRecords = attendanceRecords.filter((rec) => {
      if (rec.employeeId !== emp.id) return false;
      const date = new Date(rec.date);
      return date.getFullYear() === selectedYear && date.getMonth() === selectedMonth;
    });

    const presentCount = empRecords.filter((r) => r.status === 'present' || r.status === 'extra').length;

    // A leave count is a leave record, but we only pay if it is authorized as Paid Leave
    // Let's filter leave requests for this employee that are approved and marked as paid
    const leaveCount = empRecords.filter((r) => {
      if (r.status !== 'leave') return false;
      
      // Check if there is an approved paid leave request covering this date
      const recDateStr = r.date;
      const matchingLeave = leaveRequests.find(
        (req) =>
          req.employeeId === emp.id &&
          req.status === 'approved' &&
          req.isPaid &&
          recDateStr >= req.startDate &&
          recDateStr <= req.endDate
      );
      return !!matchingLeave;
    }).length;

    const unpaidLeaveCount = empRecords.filter((r) => {
      if (r.status !== 'leave') return false;
      const recDateStr = r.date;
      const matchingLeave = leaveRequests.find(
        (req) =>
          req.employeeId === emp.id &&
          req.status === 'approved' &&
          req.isPaid &&
          recDateStr >= req.startDate &&
          recDateStr <= req.endDate
      );
      return !matchingLeave; // If no matching approved paid leave, it is unpaid!
    }).length;

    // Calculations
    const dailyRate = Math.round(emp.monthlySalary / settings.workingDaysPerMonth);
    const presentEarnings = presentCount * dailyRate;
    const paidLeaveEarnings = leaveCount * dailyRate;

    // Detailed extra work calculations
    let extraEarnings = 0;
    let extraCount = 0;

    empRecords.forEach((r) => {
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
          // full_day
          extraEarnings += Math.round(1 * dailyRate * settings.extraWorkRate);
        }
      }
    });

    const totalPayable = presentEarnings + paidLeaveEarnings + extraEarnings;

    const absentCount = empRecords.filter((r) => r.status === 'absent').length + unpaidLeaveCount;

    return {
      presentCount,
      leaveCount,
      extraCount,
      absentCount,
      dailyRate,
      presentEarnings,
      paidLeaveEarnings,
      extraEarnings,
      totalPayable,
    };
  };

  // Compile payroll for all employees in current active shop
  const payrollData = employees.map((emp) => ({
    employee: emp,
    stats: calculatePayroll(emp),
  }));

  // Calculate grand total payout
  const grandTotalPayout = payrollData.reduce((acc, curr) => acc + curr.stats.totalPayable, 0);

  // Trigger Excel/CSV Download
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    // Header
    csvContent += 'Employee,Base Monthly,Daily Rate,Present Days,Paid Leave,Extra Work,Absent Days,Total Payable Salary\r\n';
    
    // Rows
    payrollData.forEach((row) => {
      const { name, monthlySalary } = row.employee;
      const { dailyRate, presentCount, leaveCount, extraCount, absentCount, totalPayable } = row.stats;
      csvContent += `"${name}",${monthlySalary},${dailyRate},${presentCount},${leaveCount},${extraCount},${absentCount},${totalPayable}\r\n`;
    });

    // Download Link creation
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${getMonthName(selectedMonth)}_${selectedYear}_Salary_Sheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="salary-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Summary Card */}
      <div
        id="salary-summary-card"
        className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow duration-150"
      >
        <div className="space-y-1 text-center md:text-left w-full">
          <p id="summary-label" className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {getTranslation('salarySummary', language)}
          </p>
          <p id="total-payout-display" className="text-3xl font-black text-violet-700 mt-1">
            Rs. {grandTotalPayout.toLocaleString()}
          </p>
          <p id="summary-subtitle" className="text-xs font-semibold text-slate-400">
            {getTranslation('estimatedTotalPayout', language)}
          </p>
        </div>

        {/* Date Month Filter Dropdown & Export */}
        <div id="salary-filters" className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-center md:justify-end">
          {/* Month/Year selector dropdown button */}
          <div className="relative">
            <button
              id="month-year-dropdown-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              type="button"
              className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-700 flex items-center gap-2 hover:bg-slate-100 active:scale-95 cursor-pointer focus:outline-none transition-all"
            >
              <Calendar className="w-4 h-4 text-violet-600" />
              <span>{getMonthName(selectedMonth)} {selectedYear}</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 bg-white border border-slate-100 shadow-xl rounded-2xl p-4 w-72 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                {/* Year Select Row */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-2 mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase">Year</span>
                  <div className="flex gap-1.5">
                    {years.map((y) => (
                      <button
                        key={y}
                        onClick={() => setSelectedYear(y)}
                        className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          selectedYear === y ? 'bg-violet-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Month Grid */}
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Months</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setSelectedMonth(i);
                        setDropdownOpen(false);
                      }}
                      className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                        selectedMonth === i
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      {getMonthName(i).slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Download Export excel */}
          {employees.length > 0 && (
            <button
              id="btn-export-salary-sheet"
              onClick={handleExportCSV}
              type="button"
              className="p-3 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl shadow-md shadow-violet-600/10 active:scale-95 transition-all cursor-pointer focus:outline-none"
              title={getTranslation('exportToExcel', language)}
            >
              <Download className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Payroll Table */}
      {employees.length === 0 ? (
        <div id="salary-empty-state" className="bg-white rounded-2xl border border-slate-100 p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
            <Receipt className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-slate-700 mb-1">
            {language === 'English' ? 'No Payroll Records' : 'تنخواہ کا کوئی ریکارڈ نہیں ہے'}
          </p>
          <p className="text-xs font-medium text-slate-400 max-w-[280px]">
            {language === 'English' 
              ? 'Add employees and log attendance to see automatic salary sheets.' 
              : 'خودکار تنخواہ کی شیٹ دیکھنے کے لیے ملازمین شامل کریں اور حاضری درج کریں۔'}
          </p>
        </div>
      ) : (
        <div id="salary-payouts-list" className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">{getTranslation('name', language)}</th>
                  <th className="px-6 py-4">{getTranslation('presentDaysCol', language)}</th>
                  <th className="px-6 py-4">{getTranslation('paidLvCol', language)}</th>
                  <th className="px-6 py-4">{getTranslation('extraCol', language)}</th>
                  <th className="px-6 py-4">{getTranslation('payableCol', language)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-bold text-slate-700">
                {payrollData.map((row) => (
                  <tr
                    key={row.employee.id}
                    id={`salary-row-${row.employee.id}`}
                    onClick={() => setSelectedEmployeeBreakdown(row.employee)}
                    className="hover:bg-violet-50/10 cursor-pointer transition-colors"
                  >
                    {/* Employee avatar name */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-xs shrink-0">
                        {row.employee.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-extrabold text-slate-800">{row.employee.name}</span>
                    </td>

                    {/* Present days */}
                    <td className="px-6 py-4 text-emerald-600 text-sm font-black">{row.stats.presentCount}</td>

                    {/* Paid leaves */}
                    <td className="px-6 py-4 text-sky-600 text-sm font-black">{row.stats.leaveCount}</td>

                    {/* Extra work */}
                    <td className="px-6 py-4 text-amber-600 text-sm font-black">{row.stats.extraCount}</td>

                    {/* Payable Salary */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-black text-violet-700">Rs. {row.stats.totalPayable.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                          Base: Rs. {row.employee.monthlySalary.toLocaleString()}
                        </p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Itemized Paycheck Breakdown Modal */}
      <AnimatePresence>
        {selectedEmployeeBreakdown && (() => {
          const stats = calculatePayroll(selectedEmployeeBreakdown);
          return (
            <div id="salary-breakdown-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-violet-600" />
                    <h3 className="font-extrabold text-slate-800 text-sm">
                      {getTranslation('payoutBreakdown', language)}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedEmployeeBreakdown(null)}
                    type="button"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Details list */}
                <div className="p-6 space-y-6">
                  {/* Name header */}
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-violet-100 text-violet-700 font-black text-lg flex items-center justify-center mx-auto mb-2 shadow-inner">
                      {selectedEmployeeBreakdown.name.charAt(0).toUpperCase()}
                    </div>
                    <h4 className="font-black text-slate-800 text-base">{selectedEmployeeBreakdown.name}</h4>
                    <p className="text-xs font-semibold text-slate-400 uppercase mt-1 tracking-wider">
                      {getMonthName(selectedMonth)} {selectedYear}
                    </p>
                  </div>

                  {/* Calculations Grid */}
                  <div className="bg-slate-50/80 rounded-2xl p-4 space-y-3 font-semibold text-xs border border-slate-100">
                    {/* Base Salary */}
                    <div className="flex justify-between items-center text-slate-500">
                      <span>{getTranslation('baseMonthly', language)}</span>
                      <span className="text-slate-800 font-bold">Rs. {selectedEmployeeBreakdown.monthlySalary.toLocaleString()}</span>
                    </div>

                    {/* Working Days */}
                    <div className="flex justify-between items-center text-slate-500 border-b border-slate-100 pb-2.5">
                      <span>{getTranslation('workingDaysMonth', language)}</span>
                      <span className="text-slate-800 font-bold">{settings.workingDaysPerMonth}</span>
                    </div>

                    {/* Daily Rate */}
                    <div className="flex justify-between items-center text-slate-500 pt-1">
                      <span>{getTranslation('dailyRate', language)}</span>
                      <span className="text-slate-800 font-extrabold">Rs. {stats.dailyRate.toLocaleString()}</span>
                    </div>

                    {/* Present Earnings */}
                    <div className="flex justify-between items-center text-slate-500">
                      <span>
                        {getTranslation('presentDaysCol', language)} ({stats.presentCount} × Rs. {stats.dailyRate.toLocaleString()})
                      </span>
                      <span className="text-emerald-600 font-bold">+Rs. {stats.presentEarnings.toLocaleString()}</span>
                    </div>

                    {/* Paid Leave Earnings */}
                    <div className="flex justify-between items-center text-slate-500">
                      <span>
                        {getTranslation('paidLvCol', language)} ({stats.leaveCount} × Rs. {stats.dailyRate.toLocaleString()})
                      </span>
                      <span className="text-sky-600 font-bold">+Rs. {stats.paidLeaveEarnings.toLocaleString()}</span>
                    </div>

                    {/* Extra Work Earnings */}
                    <div className="flex justify-between items-center text-slate-500">
                      <span>
                        {getTranslation('extraWorkPay', language)} ({stats.extraCount} {stats.extraCount === 1 ? (language === 'English' ? 'day' : 'دن') : (language === 'English' ? 'days' : 'دن')})
                      </span>
                      <span className="text-amber-600 font-bold">+Rs. {stats.extraEarnings.toLocaleString()}</span>
                    </div>

                    {/* Absent Days summary */}
                    <div className="flex justify-between items-center text-slate-500 border-t border-slate-100 pt-2.5">
                      <span>Absent Days (No Payout)</span>
                      <span className="text-rose-500 font-bold">{stats.absentCount} Days</span>
                    </div>
                  </div>

                  {/* Grand total footer */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 px-1">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                      {getTranslation('payableCol', language)}
                    </span>
                    <span className="text-xl font-black text-violet-700">
                      Rs. {stats.totalPayable.toLocaleString()}
                    </span>
                  </div>

                  {/* Print / Done Actions */}
                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={() => window.print()}
                      type="button"
                      className="flex-1 flex items-center justify-center gap-1.5 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer focus:outline-none"
                    >
                      <Printer className="w-4 h-4 text-slate-400" />
                      <span>Print Paycheck</span>
                    </button>
                    <button
                      onClick={() => setSelectedEmployeeBreakdown(null)}
                      type="button"
                      className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-md shadow-violet-600/10 cursor-pointer focus:outline-none"
                    >
                      {getTranslation('close', language)}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
