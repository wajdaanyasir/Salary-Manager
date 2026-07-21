/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Pencil, Trash2, X, User } from 'lucide-react';
import { AppLanguage, Employee } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface EmployeesViewProps {
  language: AppLanguage;
  employees: Employee[];
  onAddEmployee: (name: string, monthlySalary: number) => void;
  onEditEmployee: (id: string, name: string, monthlySalary: number) => void;
  onDeleteEmployee: (id: string) => void;
  autoOpenAddModal: boolean;
  onResetAutoOpenAddModal: () => void;
}

export default function EmployeesView({
  language,
  employees,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee,
  autoOpenAddModal,
  onResetAutoOpenAddModal,
}: EmployeesViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  // Form states
  const [nameInput, setNameInput] = useState<string>('');
  const [salaryInput, setSalaryInput] = useState<string>('');

  // Handle auto-opening of add modal from quick action on dashboard
  useEffect(() => {
    if (autoOpenAddModal) {
      setIsAddModalOpen(true);
      onResetAutoOpenAddModal();
    }
  }, [autoOpenAddModal, onResetAutoOpenAddModal]);

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenAddModal = () => {
    setNameInput('');
    setSalaryInput('');
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setNameInput(emp.name);
    setSalaryInput(emp.monthlySalary.toString());
    setIsEditModalOpen(true);
  };

  const handleCreateEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !salaryInput) return;
    const salary = parseFloat(salaryInput);
    if (isNaN(salary) || salary <= 0) return;

    onAddEmployee(nameInput.trim(), salary);
    setIsAddModalOpen(false);
  };

  const handleEditEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee || !nameInput.trim() || !salaryInput) return;
    const salary = parseFloat(salaryInput);
    if (isNaN(salary) || salary <= 0) return;

    onEditEmployee(editingEmployee.id, nameInput.trim(), salary);
    setIsEditModalOpen(false);
    setEditingEmployee(null);
  };

  const handleDeleteClick = (emp: Employee) => {
    setEmployeeToDelete(emp);
  };

  const handleConfirmDelete = () => {
    if (employeeToDelete) {
      onDeleteEmployee(employeeToDelete.id);
      setEmployeeToDelete(null);
    }
  };

  return (
    <div id="employees-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Search & Add Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="employee-search"
            type="text"
            placeholder={getTranslation('searchEmployees', language)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm font-medium placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
            >
              {getTranslation('clearAll', language)}
            </button>
          )}
        </div>

        {/* Add Employee Button */}
        <button
          id="btn-add-employee"
          onClick={handleOpenAddModal}
          type="button"
          className="bg-orange-600 text-white font-bold px-5 py-3 rounded-2xl text-xs flex items-center justify-center gap-2 hover:bg-orange-700 active:scale-95 transition-all cursor-pointer shadow-md shadow-orange-600/15 focus:outline-none"
        >
          <UserPlus className="w-4 h-4" />
          <span>{getTranslation('addEmployee', language)}</span>
        </button>
      </div>

      {/* Grid of Employees */}
      {filteredEmployees.length === 0 ? (
        <div id="employees-empty-state" className="bg-white rounded-2xl border border-slate-100 p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
            <User className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-slate-700 mb-1">
            {language === 'English' ? 'No Employees Found' : 'کوئی ملازم نہیں ملا'}
          </p>
          <p className="text-xs font-medium text-slate-400 max-w-[280px]">
            {language === 'English' 
              ? 'Add your first employee to start managing attendance and salaries.' 
              : 'حاضری اور تنخواہوں کا انتظام شروع کرنے کے لیے اپنے پہلے ملازم کو شامل کریں۔'}
          </p>
        </div>
      ) : (
        <div id="employees-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              id={`employee-card-${emp.id}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center hover:shadow-md transition-shadow duration-200 relative group"
            >
              {/* Employee Avatar */}
              <div className="w-14 h-14 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-lg mb-3 shadow-inner">
                {emp.name.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <h4 id={`employee-name-${emp.id}`} className="text-sm font-bold text-slate-800 text-center truncate max-w-full">
                {emp.name}
              </h4>
              <p id={`employee-salary-${emp.id}`} className="text-xs text-slate-400 font-semibold mt-1">
                {getTranslation('monthlySalaryLabel', language)}: <span className="text-slate-700 font-extrabold">Rs. {emp.monthlySalary.toLocaleString()}</span>
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full mt-5 border-t border-slate-50 pt-4">
                <button
                  id={`btn-edit-employee-${emp.id}`}
                  onClick={() => handleOpenEditModal(emp)}
                  type="button"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 text-xs font-extrabold transition-colors cursor-pointer focus:outline-none"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{getTranslation('edit', language)}</span>
                </button>
                <button
                  id={`btn-delete-employee-${emp.id}`}
                  onClick={() => handleDeleteClick(emp)}
                  type="button"
                  className="p-2 rounded-xl border border-rose-100 text-rose-500 hover:bg-rose-50 active:bg-rose-100 transition-all cursor-pointer focus:outline-none"
                  title={getTranslation('delete', language)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Employee Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div id="add-employee-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm">
                  {getTranslation('addEmployee', language)}
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateEmployeeSubmit} className="p-6 space-y-4">
                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('name', language)}
                  </label>
                  <input
                    id="input-add-employee-name"
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Yasir"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all"
                  />
                </div>

                {/* Salary Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('monthlySalaryLabel', language)} (Rs.)
                  </label>
                  <input
                    id="input-add-employee-salary"
                    type="number"
                    required
                    min="1"
                    value={salaryInput}
                    onChange={(e) => setSalaryInput(e.target.value)}
                    placeholder="e.g. 30000"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all"
                  />
                </div>

                {/* Submit button */}
                <button
                  id="btn-submit-add-employee"
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-md shadow-orange-600/10 cursor-pointer focus:outline-none mt-6"
                >
                  {getTranslation('createEmployee', language)}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Employee Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div id="edit-employee-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm">
                  {getTranslation('editEmployee', language)}
                </h3>
                <button
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingEmployee(null);
                  }}
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleEditEmployeeSubmit} className="p-6 space-y-4">
                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('name', language)}
                  </label>
                  <input
                    id="input-edit-employee-name"
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Yasir"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all"
                  />
                </div>

                {/* Salary Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('monthlySalaryLabel', language)} (Rs.)
                  </label>
                  <input
                    id="input-edit-employee-salary"
                    type="number"
                    required
                    min="1"
                    value={salaryInput}
                    onChange={(e) => setSalaryInput(e.target.value)}
                    placeholder="e.g. 30000"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all"
                  />
                </div>

                {/* Submit button */}
                <button
                  id="btn-submit-edit-employee"
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-md shadow-orange-600/10 cursor-pointer focus:outline-none mt-6"
                >
                  {getTranslation('saveChanges', language)}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {employeeToDelete && (
          <div id="delete-confirmation-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm">
                  {language === 'English' ? 'Confirm Deletion' : 'حذف کی تصدیق کریں'}
                </h3>
                <button
                  onClick={() => setEmployeeToDelete(null)}
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  {getTranslation('confirmDeleteEmployee', language)}
                </p>

                {/* Selected Employee Card Preview */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-black text-sm">
                    {employeeToDelete.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-xs">{employeeToDelete.name}</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                      {getTranslation('monthlySalaryLabel', language)}: Rs. {employeeToDelete.monthlySalary.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    id="btn-cancel-delete-employee"
                    onClick={() => setEmployeeToDelete(null)}
                    type="button"
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-95 cursor-pointer focus:outline-none"
                  >
                    {getTranslation('cancel', language)}
                  </button>
                  <button
                    id="btn-confirm-delete-employee"
                    onClick={handleConfirmDelete}
                    type="button"
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-95 shadow-md shadow-rose-600/10 cursor-pointer focus:outline-none"
                  >
                    {getTranslation('delete', language)}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
