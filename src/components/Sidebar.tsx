/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  ClipboardList,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { AppLanguage, Shop } from '../types';
import { getTranslation } from '../translations';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  language: AppLanguage;
  activeShop: Shop;
  shops: Shop[];
  onSwitchShop: (shopId: string) => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  language,
  activeShop,
  shops,
  onSwitchShop,
  onLogout,
}: SidebarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', labelKey: 'dashboard', icon: LayoutDashboard },
    { id: 'employees', labelKey: 'employees', icon: Users },
    { id: 'attendance', labelKey: 'attendance', icon: CalendarCheck },
    { id: 'leaves', labelKey: 'leaves', icon: ClipboardList },
    { id: 'salary', labelKey: 'salary', icon: Wallet },
    { id: 'reports', labelKey: 'reports', icon: BarChart3 },
    { id: 'settings', labelKey: 'settings', icon: Settings },
  ];

  return (
    <div id="app-sidebar" className="w-64 h-screen bg-white border-r border-slate-100 flex flex-col justify-between select-none z-20">
      {/* Top Header Shop Dropdown */}
      <div className="p-4 border-b border-slate-100 relative">
        <button
          id="shop-selector-btn"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          type="button"
          className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors duration-150 text-left cursor-pointer focus:outline-none"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm leading-tight tracking-tight">
                {activeShop.name}
              </p>
              <p className="text-[10px] font-semibold text-orange-600 tracking-wider uppercase mt-0.5">
                {getTranslation('currentlyActive', language)}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute top-[calc(100%-8px)] left-4 right-4 bg-white border border-slate-100 shadow-xl rounded-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <p className="text-[10px] font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
              {getTranslation('multiShopManagement', language)}
            </p>
            <div className="max-h-40 overflow-y-auto mt-1 space-y-0.5">
              {shops.map((shop) => (
                <button
                  key={shop.id}
                  onClick={() => {
                    onSwitchShop(shop.id);
                    setDropdownOpen(false);
                  }}
                  type="button"
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    shop.id === activeShop.id
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{shop.name}</span>
                  {shop.id === activeShop.id && (
                    <span className="text-[9px] bg-orange-600 text-white font-bold px-1.5 py-0.5 rounded uppercase">
                      {getTranslation('activeBranchBadge', language)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              type="button"
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold tracking-wide transition-all duration-150 cursor-pointer focus:outline-none ${
                isActive
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 active:bg-slate-100'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span>{getTranslation(item.labelKey, language)}</span>
            </button>
          );
        })}
      </div>

      {/* Logout Button */}
      <div className="p-4 border-t border-slate-50">
        <button
          id="btn-logout"
          onClick={onLogout}
          type="button"
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 active:bg-rose-100 transition-colors duration-150 cursor-pointer focus:outline-none"
        >
          <LogOut className="w-5 h-5 text-rose-500" />
          <span>{getTranslation('logout', language)}</span>
        </button>
      </div>
    </div>
  );
}
