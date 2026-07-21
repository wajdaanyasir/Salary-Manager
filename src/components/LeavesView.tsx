/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ClipboardList, Plus, AlertTriangle, X, Check, Trash2, ShieldAlert } from 'lucide-react';
import { AppLanguage, Employee, LeaveRequest } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface LeavesViewProps {
  language: AppLanguage;
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  onApplyLeave: (
    employeeId: string,
    startDate: string,
    endDate: string,
    type: 'casual' | 'sick' | 'other',
    reason: string,
    isPaid: boolean
  ) => void;
  onUpdateLeaveStatus: (id: string, status: 'approved' | 'rejected') => void;
  onDeleteLeave: (id: string) => void;
}

export default function LeavesView({
  language,
  employees,
  leaveRequests,
  onApplyLeave,
  onUpdateLeaveStatus,
  onDeleteLeave,
}: LeavesViewProps) {
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);

  // Form states
  const [employeeId, setEmployeeId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('2026-07-21');
  const [endDate, setEndDate] = useState<string>('2026-07-21');
  const [leaveType, setLeaveType] = useState<'casual' | 'sick' | 'other'>('casual');
  const [reason, setReason] = useState<string>('');
  const [isPaid, setIsPaid] = useState<boolean>(true);

  const [formError, setFormError] = useState<string>('');

  const handleOpenModal = () => {
    setEmployeeId('');
    setStartDate('2026-07-21');
    setEndDate('2026-07-21');
    setLeaveType('casual');
    setReason('');
    setIsPaid(true);
    setFormError('');
    setIsApplyModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) {
      setFormError(language === 'English' ? 'Please select an employee' : 'براہ کرم ملازم منتخب کریں');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setFormError(language === 'English' ? 'Start date cannot be after end date' : 'شروع کی تاریخ آخری تاریخ کے بعد نہیں ہو سکتی');
      return;
    }

    onApplyLeave(employeeId, startDate, endDate, leaveType, reason.trim(), isPaid);
    setIsApplyModalOpen(false);
  };

  return (
    <div id="leaves-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <h2 id="leaves-title" className="text-sm font-black text-slate-800 tracking-tight">
          {getTranslation('leaveHistory', language)}
        </h2>
        <button
          id="btn-apply-leave-header"
          onClick={handleOpenModal}
          type="button"
          className="bg-orange-600 text-white font-bold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 hover:bg-orange-700 active:scale-95 transition-all cursor-pointer shadow-md shadow-orange-600/15 focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          <span>{getTranslation('applyLeave', language)}</span>
        </button>
      </div>

      {/* Leaves list history */}
      {leaveRequests.length === 0 ? (
        <div id="leaves-empty-state" className="bg-white rounded-2xl border border-slate-100 p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
            <ClipboardList className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-slate-700 mb-1">
            {getTranslation('noLeaveRecords', language)}
          </p>
          <p className="text-xs font-medium text-slate-400 max-w-[280px]">
            {language === 'English' 
              ? 'No leave applications have been submitted for this shop yet.' 
              : 'اس دکان کے لیے ابھی تک چھٹی کی کوئی درخواست جمع نہیں کی گئی ہے۔'}
          </p>
        </div>
      ) : (
        <div id="leaves-history-list" className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">{getTranslation('name', language)}</th>
                  <th className="px-6 py-4">{getTranslation('startDate', language)}</th>
                  <th className="px-6 py-4">{getTranslation('endDate', language)}</th>
                  <th className="px-6 py-4">{getTranslation('type', language)}</th>
                  <th className="px-6 py-4">{getTranslation('reason', language)}</th>
                  <th className="px-6 py-4">{getTranslation('paidLeaveCheckbox', language)}</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                {leaveRequests.map((req) => {
                  const employee = employees.find((e) => e.id === req.employeeId);
                  return (
                    <tr key={req.id} id={`leave-row-${req.id}`} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-black text-slate-800">{employee ? employee.name : 'Unknown'}</td>
                      <td className="px-6 py-4 text-slate-500">{req.startDate}</td>
                      <td className="px-6 py-4 text-slate-500">{req.endDate}</td>
                      <td className="px-6 py-4 uppercase text-slate-500">
                        {getTranslation(req.type, language)}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-slate-500" title={req.reason}>
                        {req.reason || '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            req.isPaid
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {req.isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            req.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-600'
                              : req.status === 'rejected'
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center flex items-center justify-center gap-1.5">
                        {req.status === 'pending' && (
                          <>
                            <button
                              onClick={() => onUpdateLeaveStatus(req.id, 'approved')}
                              type="button"
                              className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg cursor-pointer transition-colors"
                              title="Approve"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onUpdateLeaveStatus(req.id, 'rejected')}
                              type="button"
                              className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer transition-colors"
                              title="Reject"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => onDeleteLeave(req.id)}
                          type="button"
                          className="p-1.5 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                          title="Delete Request"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      <AnimatePresence>
        {isApplyModalOpen && (
          <div id="apply-leave-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 my-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm">
                  {getTranslation('applyLeave', language)}
                </h3>
                <button
                  onClick={() => setIsApplyModalOpen(false)}
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Warning box */}
              <div className="px-6 pt-4">
                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <p className="text-[11px] font-semibold text-amber-800 leading-normal">
                    {getTranslation('leaveWarningMsg', language)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="bg-rose-50 text-rose-600 border border-rose-100 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Employees select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('employeesDropdown', language)}
                  </label>
                  <select
                    id="select-leave-employee"
                    required
                    value={employeeId}
                    onChange={(e) => {
                      setEmployeeId(e.target.value);
                      setFormError('');
                    }}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white transition-all cursor-pointer"
                  >
                    <option value="">{getTranslation('selectEmployeePlaceholder', language)}</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Inline Date Pickers */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                      {getTranslation('startDate', language)}
                    </label>
                    <input
                      id="input-leave-start"
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                      {getTranslation('endDate', language)}
                    </label>
                    <input
                      id="input-leave-end"
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Segmented type controls */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('type', language)}
                  </label>
                  <div className="bg-slate-50 p-1.5 rounded-2xl flex items-center border border-slate-100/50">
                    {(['casual', 'sick', 'other'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setLeaveType(type)}
                        className={`flex-1 text-center py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all duration-150 focus:outline-none capitalize ${
                          leaveType === type
                            ? 'bg-white text-orange-600 shadow-md shadow-slate-200/50'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {getTranslation(type, language)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reason Textarea */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('reason', language)}
                  </label>
                  <textarea
                    id="input-leave-reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={getTranslation('reasonPlaceholder', language)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all resize-none"
                  />
                </div>

                {/* Paid Leave Checkbox wrapper */}
                <div className="bg-violet-50/50 border border-violet-100/40 rounded-2xl p-4 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-violet-800">
                      {getTranslation('paidLeaveCheckbox', language)}
                    </p>
                    <p className="text-[10px] text-violet-400 font-semibold">
                      {language === 'English' 
                        ? 'Deducting salary will be waived for this duration.' 
                        : 'اس مدت کے لیے تنخواہ میں کٹوتی معاف کر دی جائے گی۔'}
                    </p>
                  </div>
                  <input
                    id="input-leave-is-paid"
                    type="checkbox"
                    checked={isPaid}
                    onChange={(e) => setIsPaid(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                  />
                </div>

                {/* Submit button */}
                <button
                  id="btn-submit-leave-request"
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-md shadow-orange-600/10 cursor-pointer focus:outline-none mt-6"
                >
                  {getTranslation('submitLeaveRequest', language)}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
