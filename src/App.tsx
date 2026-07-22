/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Shop,
  Employee,
  AttendanceRecord,
  LeaveRequest,
  SettingsState,
  AppLanguage,
  ActivityLog,
  AttendanceStatus,
} from './types';
import PINLogin from './components/PINLogin';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import EmployeesView from './components/EmployeesView';
import AttendanceView from './components/AttendanceView';
import LeavesView from './components/LeavesView';
import SalaryView from './components/SalaryView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export default function App() {
  // ----------------------------------------
  // State Initialization from LocalStorage
  // ----------------------------------------
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('isolsm_is_logged_in');
    return saved === 'true';
  });

  const [currentTab, setCurrentTab] = useState<string>(() => {
    return localStorage.getItem('isolsm_current_tab') || 'dashboard';
  });

  const [language, setLanguage] = useState<AppLanguage>(() => {
    return (localStorage.getItem('isolsm_language') as AppLanguage) || 'English';
  });

  const [activeShopId, setActiveShopId] = useState<string>(() => {
    return localStorage.getItem('isolsm_active_shop_id') || 'main';
  });

  const [shops, setShops] = useState<Shop[]>(() => {
    const saved = localStorage.getItem('isolsm_shops');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [{ id: 'main', name: 'Main Branch', isActive: true }];
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('isolsm_employees');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // High-quality initial mock employee matching screenshots
    return [{ id: 'yasir', shopId: 'main', name: 'Yasir', monthlySalary: 30000 }];
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('isolsm_attendance');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // High-quality initial mock record for Yasir on today's date (2026-07-21) to match screenshots
    return [{ id: 'record_1', employeeId: 'yasir', date: '2026-07-21', status: 'present' }];
  });

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => {
    const saved = localStorage.getItem('isolsm_leaves');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });

  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem('isolsm_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          brandName: 'InvertiSOL',
          brandSubtitle: 'Salary Manager',
          logoType: 'emoji',
          logoValue: '💼',
          ...parsed,
        };
      } catch (e) { /* ignore */ }
    }
    return {
      language: 'English',
      workingDaysPerMonth: 26,
      extraWorkRate: 1.5,
      securityPin: '1234',
      brandName: 'InvertiSOL',
      brandSubtitle: 'Salary Manager',
      logoType: 'emoji',
      logoValue: '💼',
    };
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('isolsm_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'log_init',
        timestamp: Date.now() - 3600000,
        type: 'system',
        messageEn: 'InvertiSOL Salary Manager successfully loaded.',
        messageUr: 'انورٹی سول سیلری مینیجر کامیابی سے لوڈ ہو گیا ہے۔',
      },
      {
        id: 'log_emp_yasir',
        timestamp: Date.now() - 1800000,
        type: 'employee',
        messageEn: 'Preloaded employee: Yasir (Salary: Rs. 30,000) for Main Branch.',
        messageUr: 'پہلے سے لوڈ کردہ ملازم: یاسر (تنخواہ: 30,000 روپے) مین برانچ کے لیے۔',
      }
    ];
  });

  // State to handle auto-opening the add employee modal from quick-action
  const [autoOpenAddModal, setAutoOpenAddModal] = useState<boolean>(false);
  const [isLoadedFromServer, setIsLoadedFromServer] = useState<boolean>(false);

  // ----------------------------------------
  // Load Initial Data from Server API (/api/db or api.php for non-Node hosting)
  // ----------------------------------------
  useEffect(() => {
    const applyServerData = (d: any) => {
      if (!d) return;
      if (d.shops && Array.isArray(d.shops)) setShops(d.shops);
      if (d.employees && Array.isArray(d.employees)) setEmployees(d.employees);
      if (d.attendanceRecords && Array.isArray(d.attendanceRecords)) setAttendanceRecords(d.attendanceRecords);
      if (d.leaveRequests && Array.isArray(d.leaveRequests)) setLeaveRequests(d.leaveRequests);
      if (d.settings && typeof d.settings === 'object') setSettings(d.settings);
      if (d.activityLogs && Array.isArray(d.activityLogs)) setActivityLogs(d.activityLogs);
      if (d.activeShopId) setActiveShopId(d.activeShopId);
      if (d.language) setLanguage(d.language);
    };

    fetch('/api/db')
      .then((res) => {
        if (!res.ok) throw new Error('Not Node API');
        return res.json();
      })
      .then((res) => {
        if (res && res.success && res.data) {
          applyServerData(res.data);
          setIsLoadedFromServer(true);
        } else {
          throw new Error('Fallback to PHP');
        }
      })
      .catch(() => {
        // Fallback for non-Node PHP Web Hosting
        fetch('api.php')
          .then((res) => res.json())
          .then((res) => {
            if (res && res.success && res.data) {
              applyServerData(res.data);
            }
          })
          .catch(() => {})
          .finally(() => {
            setIsLoadedFromServer(true);
          });
      });
  }, []);

  // ----------------------------------------
  // Side-Effects for LocalStorage & Server DB Persistence
  // ----------------------------------------
  useEffect(() => {
    if (!isLoadedFromServer) return;
    const dbPayload = {
      shops,
      employees,
      attendanceRecords,
      leaveRequests,
      settings,
      activityLogs,
      activeShopId,
      language,
    };
    // Sync with Node backend if available
    fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dbPayload),
    }).catch(() => {});

    // Sync with PHP backend if running on standard PHP web hosting
    fetch('api.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dbPayload),
    }).catch(() => {});
  }, [isLoadedFromServer, shops, employees, attendanceRecords, leaveRequests, settings, activityLogs, activeShopId, language]);
  useEffect(() => {
    localStorage.setItem('isolsm_is_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('isolsm_current_tab', currentTab);
  }, [currentTab]);

  useEffect(() => {
    localStorage.setItem('isolsm_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('isolsm_active_shop_id', activeShopId);
  }, [activeShopId]);

  useEffect(() => {
    localStorage.setItem('isolsm_shops', JSON.stringify(shops));
  }, [shops]);

  useEffect(() => {
    localStorage.setItem('isolsm_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('isolsm_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('isolsm_leaves', JSON.stringify(leaveRequests));
  }, [leaveRequests]);

  useEffect(() => {
    localStorage.setItem('isolsm_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('isolsm_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  // Synchronize system language with state language
  useEffect(() => {
    if (settings.language !== language) {
      setSettings(prev => ({ ...prev, language }));
    }
  }, [language, settings.language]);

  // ----------------------------------------
  // Log Generator Helper
  // ----------------------------------------
  const addActivityLog = (type: 'system' | 'employee' | 'attendance' | 'leave', en: string, ur: string) => {
    const newLog: ActivityLog = {
      id: generateId(),
      timestamp: Date.now(),
      type,
      messageEn: en,
      messageUr: ur,
    };
    setActivityLogs((prev) => [newLog, ...prev].slice(0, 50)); // cap at 50 logs
  };

  // ----------------------------------------
  // Handlers: Employees View
  // ----------------------------------------
  const handleAddEmployee = (name: string, monthlySalary: number) => {
    const newEmp: Employee = {
      id: generateId(),
      shopId: activeShopId,
      name,
      monthlySalary,
    };
    setEmployees((prev) => [...prev, newEmp]);
    addActivityLog(
      'employee',
      `Added employee "${name}" with Monthly Salary: Rs. ${monthlySalary.toLocaleString()}`,
      `ملازم "${name}" کو ماہانہ تنخواہ: ${monthlySalary.toLocaleString()} روپے کے ساتھ شامل کیا گیا`
    );
  };

  const handleEditEmployee = (id: string, name: string, monthlySalary: number) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, name, monthlySalary } : e))
    );
    addActivityLog(
      'employee',
      `Updated employee "${name}" details`,
      `ملازم "${name}" کی تفصیلات اپ ڈیٹ کی گئیں`
    );
  };

  const handleDeleteEmployee = (id: string) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;

    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setAttendanceRecords((prev) => prev.filter((r) => r.employeeId !== id));
    setLeaveRequests((prev) => prev.filter((l) => l.employeeId !== id));

    addActivityLog(
      'employee',
      `Deleted employee "${emp.name}" and removed all their records`,
      `ملازم "${emp.name}" اور ان کا تمام ریکارڈ حذف کر دیا گیا`
    );
  };

  // ----------------------------------------
  // Handlers: Attendance View
  // ----------------------------------------
  const handleMarkAttendance = (employeeId: string, status: AttendanceStatus, date: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex((r) => r.employeeId === employeeId && r.date === date);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], status };
        return updated;
      } else {
        return [...prev, { id: generateId(), employeeId, shopId: emp.shopId, date, status }];
      }
    });

    const statusMapEn = { present: 'Present', absent: 'Absent', leave: 'Leave', extra: 'Extra Work' };
    const statusMapUr = { present: 'حاضر', absent: 'غیر حاضر', leave: 'رخصت', extra: 'اضافی کام' };

    addActivityLog(
      'attendance',
      `Marked "${emp.name}" as ${statusMapEn[status]} on ${date}`,
      `${date} کو "${emp.name}" کی حاضری ${statusMapUr[status]} لگائی گئی`
    );
  };

  const handleUpdateExtraWork = (
    employeeId: string,
    date: string,
    extraWork: {
      hasExtraWork: boolean;
      extraWorkType?: 'hours' | 'amount' | 'full_day';
      extraWorkHours?: number;
      extraWorkAmount?: number;
    }
  ) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex((r) => r.employeeId === employeeId && r.date === date);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          hasExtraWork: extraWork.hasExtraWork,
          extraWorkType: extraWork.extraWorkType,
          extraWorkHours: extraWork.extraWorkHours,
          extraWorkAmount: extraWork.extraWorkAmount,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            id: generateId(),
            employeeId,
            shopId: emp.shopId,
            date,
            status: 'present', // Default status to present if they did extra work
            hasExtraWork: extraWork.hasExtraWork,
            extraWorkType: extraWork.extraWorkType,
            extraWorkHours: extraWork.extraWorkHours,
            extraWorkAmount: extraWork.extraWorkAmount,
          },
        ];
      }
    });

    const typeMsg = extraWork.extraWorkType === 'hours'
      ? `${extraWork.extraWorkHours} hours`
      : extraWork.extraWorkType === 'amount'
      ? `Rs. ${extraWork.extraWorkAmount}`
      : 'Full Day';

    const typeMsgUr = extraWork.extraWorkType === 'hours'
      ? `${extraWork.extraWorkHours} گھنٹے`
      : extraWork.extraWorkType === 'amount'
      ? `روپے ${extraWork.extraWorkAmount}`
      : 'مکمل دن';

    addActivityLog(
      'attendance',
      extraWork.hasExtraWork
        ? `Added extra work (${typeMsg}) for "${emp.name}" on ${date}`
        : `Removed extra work for "${emp.name}" on ${date}`,
      extraWork.hasExtraWork
        ? `${date} کو "${emp.name}" کے لیے اضافی کام (${typeMsgUr}) شامل کیا گیا`
        : `${date} کو "${emp.name}" کا اضافی کام حذف کیا گیا`
    );
  };

  const handleMarkAllPresent = (date: string) => {
    const currentShopEmployees = employees.filter((e) => e.shopId === activeShopId);
    if (currentShopEmployees.length === 0) return;

    setAttendanceRecords((prev) => {
      let updated = [...prev];
      currentShopEmployees.forEach((emp) => {
        const idx = updated.findIndex((r) => r.employeeId === emp.id && r.date === date);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], status: 'present' };
        } else {
          updated.push({ id: generateId(), employeeId: emp.id, shopId: emp.shopId, date, status: 'present' });
        }
      });
      return updated;
    });

    addActivityLog(
      'attendance',
      `Marked all staff as Present on ${date}`,
      `${date} کو تمام ملازمین کی حاضری حاضر لگائی گئی`
    );
  };

  // ----------------------------------------
  // Handlers: Leaves View
  // ----------------------------------------
  const handleApplyLeave = (
    employeeId: string,
    startDate: string,
    endDate: string,
    type: 'casual' | 'sick' | 'other',
    reason: string,
    isPaid: boolean
  ) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;

    // Strict Validation: check for present or extra work attendance in this date range
    const conflict = attendanceRecords.some(
      (r) =>
        r.employeeId === employeeId &&
        r.date >= startDate &&
        r.date <= endDate &&
        (r.status === 'present' || r.status === 'extra')
    );

    if (conflict) {
      alert(
        language === 'English'
          ? 'Cannot apply leave: Employee already has work attendance (Present/Extra) within this date range.'
          : 'چھٹی لاگو نہیں کی جا سکتی: ملازم اس تاریخ کے دوران پہلے ہی کام پر موجود ہے۔'
      );
      return;
    }

    const newRequest: LeaveRequest = {
      id: generateId(),
      employeeId,
      shopId: activeShopId,
      startDate,
      endDate,
      type,
      reason,
      isPaid,
      status: 'pending',
    };

    setLeaveRequests((prev) => [...prev, newRequest]);
    addActivityLog(
      'leave',
      `Leave requested for "${emp.name}" from ${startDate} to ${endDate} (${type})`,
      `ملازم "${emp.name}" کے لیے ${startDate} سے ${endDate} تک چھٹی کی درخواست دی گئی`
    );
  };

  const handleUpdateLeaveStatus = (id: string, status: 'approved' | 'rejected') => {
    const req = leaveRequests.find((l) => l.id === id);
    if (!req) return;

    const emp = employees.find((e) => e.id === req.employeeId);
    const empName = emp ? emp.name : 'Employee';

    setLeaveRequests((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));

    // If approved, automatically update attendance records inside that date range to 'leave'!
    if (status === 'approved') {
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);

      setAttendanceRecords((prev) => {
        let updated = [...prev];
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().split('T')[0];
          const idx = updated.findIndex((r) => r.employeeId === req.employeeId && r.date === dateStr);
          if (idx !== -1) {
            // Overwrite existing (unless present/extra which should have been blocked, but safely fallback)
            updated[idx] = { ...updated[idx], status: 'leave' };
          } else {
            updated.push({ id: generateId(), employeeId: req.employeeId, shopId: req.shopId, date: dateStr, status: 'leave' });
          }
        }
        return updated;
      });
    }

    addActivityLog(
      'leave',
      `Leave request for "${empName}" has been ${status}`,
      `ملازم "${empName}" کی چھٹی کی درخواست ${status === 'approved' ? 'منظور' : 'مسترد'} کر دی گئی`
    );
  };

  const handleDeleteLeave = (id: string) => {
    setLeaveRequests((prev) => prev.filter((l) => l.id !== id));
    addActivityLog('leave', 'Deleted leave record', 'چھٹی کا ریکارڈ حذف کر دیا گیا');
  };

  // ----------------------------------------
  // Handlers: Multi-Shop Management
  // ----------------------------------------
  const handleAddShop = (name: string) => {
    const shopId = generateId();
    const newShop: Shop = { id: shopId, name, isActive: false };
    setShops((prev) => [...prev, newShop]);
    setActiveShopId(shopId);
    setCurrentTab('dashboard');
    addActivityLog('system', `Created and switched to new shop branch: "${name}"`, `نیا برانچ دکان بنایا گیا اور اس پر منتقل ہوا: "${name}"`);
  };

  const handleEditShop = (id: string, name: string) => {
    setShops((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
    addActivityLog('system', `Renamed branch shop to "${name}"`, `برانچ دکان کا نام بدل کر "${name}" رکھ دیا گیا`);
  };

  const handleDeleteShop = (id: string) => {
    if (shops.length <= 1) return;
    
    // Filter out shop and all associated entities
    setShops((prev) => prev.filter((s) => s.id !== id));
    setEmployees((prev) => prev.filter((e) => e.shopId !== id));
    setAttendanceRecords((prev) => prev.filter((r) => r.shopId !== id));
    setLeaveRequests((prev) => prev.filter((l) => l.shopId !== id));

    if (activeShopId === id) {
      const remaining = shops.filter((s) => s.id !== id);
      setActiveShopId(remaining[0].id);
    }

    addActivityLog('system', 'Deleted shop branch and purged its local data', 'برانچ دکان اور اس کا ڈیٹا حذف کر دیا گیا');
  };

  const handleSwitchShop = (id: string) => {
    const shop = shops.find((s) => s.id === id);
    if (!shop) return;
    setActiveShopId(id);
    setCurrentTab('dashboard');
    addActivityLog('system', `Switched active branch to "${shop.name}"`, `فعال برانچ کو "${shop.name}" پر تبدیل کر دیا گیا`);
  };

  // ----------------------------------------
  // Handlers: General Settings & Logging out
  // ----------------------------------------
  const handleUpdateSettings = (newSettings: Partial<SettingsState>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.language) {
        setLanguage(newSettings.language);
      }
      return updated;
    });
    addActivityLog('system', 'Updated general application settings', 'عام ایپلیکیشن کی ترتیبات کو اپ ڈیٹ کر دیا گیا');
  };

  const handleClearLogs = () => {
    setActivityLogs([]);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentTab('dashboard');
  };

  // Filter staff belonging to the active shop branch only
  const activeShopEmployees = employees.filter((e) => e.shopId === activeShopId);
  const activeShopEmployeesIds = new Set(activeShopEmployees.map((e) => e.id));

  // Filter attendance records to those belonging to the active shop/employees
  const activeShopAttendanceRecords = attendanceRecords.filter((r) => {
    if (r.shopId) {
      return r.shopId === activeShopId;
    }
    return activeShopEmployeesIds.has(r.employeeId);
  });

  // Filter leave requests to those belonging to the active shop/employees
  const activeShopLeaveRequests = leaveRequests.filter((l) => {
    if (l.shopId) {
      return l.shopId === activeShopId;
    }
    return activeShopEmployeesIds.has(l.employeeId);
  });

  const activeShop = shops.find((s) => s.id === activeShopId) || shops[0];
  const activeShopTitle = activeShop.name;

  // ----------------------------------------
  // Render App Structure
  // ----------------------------------------
  if (!isLoggedIn) {
    return (
      <PINLogin
        correctPin={settings.securityPin}
        language={language}
        onLoginSuccess={() => setIsLoggedIn(true)}
        brandName={settings.brandName || 'InvertiSOL'}
        brandSubtitle={settings.brandSubtitle || 'Salary Manager'}
        logoType={settings.logoType || 'emoji'}
        logoValue={settings.logoValue || '💼'}
      />
    );
  }

  return (
    <div id="salary-manager-root" className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row font-sans text-slate-800 antialiased overflow-hidden">
      {/* Sidebar navigation */}
      <Sidebar
        language={language}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        shops={shops}
        activeShop={activeShop}
        onSwitchShop={handleSwitchShop}
        onLogout={handleLogout}
      />

      {/* Main dashboard content right canvas */}
      <main id="main-content-canvas" className="flex-1 overflow-y-auto h-screen p-4 md:p-8 space-y-6">
        {/* Top Header Row bar */}
        <header id="main-header-bar" className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {settings.logoType === 'image_url' && settings.logoValue ? (
              <img
                src={settings.logoValue}
                className="w-10 h-10 rounded-2xl object-cover shadow-sm border border-slate-100 shrink-0"
                alt="Logo"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-lg shadow-md shadow-orange-500/15 shrink-0 select-none">
                {settings.logoValue || '💼'}
              </div>
            )}
            <div className="space-y-0.5">
              <h1 id="main-app-title" className="text-sm md:text-base font-black text-slate-900 tracking-tight flex items-center gap-1.5 uppercase">
                <span>{settings.brandName || 'InvertiSOL'}</span>
                <span className="text-orange-600 font-bold">{settings.brandSubtitle || 'Salary Manager'}</span>
              </h1>
              <p id="active-branch-sublabel" className="text-[10px] font-black text-slate-400 tracking-wider uppercase">
                {activeShopTitle}
              </p>
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-xs font-bold text-slate-400">
              {new Date().toLocaleDateString(language === 'English' ? 'en-US' : 'ur-PK', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </header>

        {/* Tab switcher */}
        <div id="tab-view-container" className="pb-12">
          {currentTab === 'dashboard' && (
            <DashboardView
              language={language}
              employees={activeShopEmployees}
              attendanceRecords={activeShopAttendanceRecords}
              activityLogs={activityLogs}
              onClearLogs={handleClearLogs}
              setCurrentTab={setCurrentTab}
              onQuickAddEmployee={() => {
                setCurrentTab('employees');
                setAutoOpenAddModal(true);
              }}
            />
          )}

          {currentTab === 'employees' && (
            <EmployeesView
              language={language}
              employees={activeShopEmployees}
              onAddEmployee={handleAddEmployee}
              onEditEmployee={handleEditEmployee}
              onDeleteEmployee={handleDeleteEmployee}
              autoOpenAddModal={autoOpenAddModal}
              onResetAutoOpenAddModal={() => setAutoOpenAddModal(false)}
            />
          )}

          {currentTab === 'attendance' && (
            <AttendanceView
              language={language}
              employees={activeShopEmployees}
              attendanceRecords={activeShopAttendanceRecords}
              settings={settings}
              onMarkAttendance={handleMarkAttendance}
              onUpdateExtraWork={handleUpdateExtraWork}
              onMarkAllPresent={handleMarkAllPresent}
              onApplyLeaveClick={() => setCurrentTab('leaves')}
            />
          )}

          {currentTab === 'leaves' && (
            <LeavesView
              language={language}
              employees={activeShopEmployees}
              leaveRequests={activeShopLeaveRequests}
              onApplyLeave={handleApplyLeave}
              onUpdateLeaveStatus={handleUpdateLeaveStatus}
              onDeleteLeave={handleDeleteLeave}
            />
          )}

          {currentTab === 'salary' && (
            <SalaryView
              language={language}
              employees={activeShopEmployees}
              attendanceRecords={activeShopAttendanceRecords}
              leaveRequests={activeShopLeaveRequests}
              settings={settings}
            />
          )}

          {currentTab === 'reports' && (
            <ReportsView
              language={language}
              employees={activeShopEmployees}
              attendanceRecords={activeShopAttendanceRecords}
              leaveRequests={activeShopLeaveRequests}
              settings={settings}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              language={language}
              setLanguage={setLanguage}
              shops={shops}
              activeShopId={activeShopId}
              onAddShop={handleAddShop}
              onEditShop={handleEditShop}
              onDeleteShop={handleDeleteShop}
              onSwitchShop={handleSwitchShop}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </div>
      </main>
    </div>
  );
}
