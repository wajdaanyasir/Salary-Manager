/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppLanguage = 'English' | 'Urdu';

export interface Shop {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Employee {
  id: string;
  shopId: string;
  name: string;
  monthlySalary: number;
}

export type AttendanceStatus = 'present' | 'absent' | 'leave' | 'extra';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  shopId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  hasExtraWork?: boolean;
  extraWorkType?: 'hours' | 'amount' | 'full_day';
  extraWorkHours?: number;
  extraWorkAmount?: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  shopId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  type: 'casual' | 'sick' | 'other';
  reason: string;
  isPaid: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export interface SettingsState {
  language: AppLanguage;
  workingDaysPerMonth: number;
  extraWorkRate: number; // Multiplier, e.g. 1.5
  securityPin: string; // 4-digit PIN, e.g. "1234"
  brandName?: string;
  brandSubtitle?: string;
  logoType?: 'emoji' | 'image_url';
  logoValue?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: number;
  messageEn: string;
  messageUr: string;
  type: 'employee' | 'attendance' | 'leave' | 'shop' | 'settings' | 'system';
}
