/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Globe,
  Calendar,
  Zap,
  Building2,
  Plus,
  Pencil,
  Trash2,
  Lock,
  KeyRound,
  Check,
  X,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { AppLanguage, Shop, SettingsState } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsViewProps {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  shops: Shop[];
  activeShopId: string;
  onAddShop: (name: string) => void;
  onEditShop: (id: string, name: string) => void;
  onDeleteShop: (id: string) => void;
  onSwitchShop: (id: string) => void;
  settings: SettingsState;
  onUpdateSettings: (newSettings: Partial<SettingsState>) => void;
}

export default function SettingsView({
  language,
  setLanguage,
  shops,
  activeShopId,
  onAddShop,
  onEditShop,
  onDeleteShop,
  onSwitchShop,
  settings,
  onUpdateSettings,
}: SettingsViewProps) {
  // New shop input state
  const [newShopName, setNewShopName] = useState<string>('');

  // Editing shop states
  const [editingShopId, setEditingShopId] = useState<string | null>(null);
  const [editingShopName, setEditingShopName] = useState<string>('');

  // Change PIN modal states
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [newPin, setNewPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [pinSuccess, setPinSuccess] = useState<string>('');

  const handleAddShopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShopName.trim()) return;
    onAddShop(newShopName.trim());
    setNewShopName('');
  };

  const handleStartEditShop = (shop: Shop) => {
    setEditingShopId(shop.id);
    setEditingShopName(shop.name);
  };

  const handleSaveEditShop = (id: string) => {
    if (!editingShopName.trim()) return;
    onEditShop(id, editingShopName.trim());
    setEditingShopId(null);
  };

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setPinSuccess('');

    if (newPin.length !== 4 || !/^\d+$/.test(newPin)) {
      setPinError(getTranslation('pinRequiredError', language));
      return;
    }

    if (newPin !== confirmPin) {
      setPinError(getTranslation('pinsDoNotMatch', language));
      return;
    }

    onUpdateSettings({ securityPin: newPin });
    setPinSuccess(getTranslation('pinChangedSuccess', language));
    setNewPin('');
    setConfirmPin('');

    setTimeout(() => {
      setIsPinModalOpen(false);
      setPinSuccess('');
    }, 1500);
  };

  return (
    <div id="settings-view" className="space-y-8 animate-in fade-in duration-200">
      {/* 1. GENERAL SETTINGS */}
      <div id="settings-general-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
          <Globe className="w-4 h-4 text-orange-600 shrink-0" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {getTranslation('generalSettings', language)}
          </h3>
        </div>

        <div className="space-y-5">
          {/* Language selection toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700">
                {getTranslation('appLanguage', language)}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {getTranslation('chooseBetweenEngAndUrdu', language)}
              </p>
            </div>
            <div id="language-switcher-pill" className="bg-slate-50 p-1 rounded-xl flex items-center border border-slate-100 max-w-xs">
              <button
                id="btn-lang-en"
                onClick={() => setLanguage('English')}
                type="button"
                className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  language === 'English'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                English
              </button>
              <button
                id="btn-lang-ur"
                onClick={() => setLanguage('Urdu')}
                type="button"
                className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  language === 'Urdu'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                اردو
              </button>
            </div>
          </div>

          {/* Working Days per Month input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{getTranslation('workingDaysMonth', language)}</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold pl-6">
                {getTranslation('standardSalaryCalculation', language)}
              </p>
            </div>
            <input
              id="settings-working-days"
              type="number"
              min="1"
              max="31"
              value={settings.workingDaysPerMonth}
              onChange={(e) => onUpdateSettings({ workingDaysPerMonth: parseInt(e.target.value) || 26 })}
              className="w-20 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-extrabold text-slate-800 text-center focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
            />
          </div>

          {/* Extra Work Rate input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <Zap className="w-4 h-4 text-slate-400" />
                <span>{getTranslation('extraWorkRate', language)}</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold pl-6">
                {getTranslation('multiplierForExtraWork', language)}
              </p>
            </div>
            <input
              id="settings-extra-work-rate"
              type="number"
              step="0.1"
              min="1.0"
              max="5.0"
              value={settings.extraWorkRate}
              onChange={(e) => onUpdateSettings({ extraWorkRate: parseFloat(e.target.value) || 1.5 })}
              className="w-20 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-extrabold text-slate-800 text-center focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      {/* BRAND & LOGO SETTINGS */}
      <div id="settings-brand-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
          <Globe className="w-4 h-4 text-orange-600 shrink-0" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {language === 'English' ? 'Logo & Branding' : 'لوگو اور برانڈنگ'}
          </h3>
        </div>

        <div className="space-y-5">
          {/* Brand Name Input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700">
                {language === 'English' ? 'Brand Name' : 'برانڈ کا نام'}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {language === 'English' ? 'Appears on login and main headers' : 'لاگ ان اور مین ہیڈر پر ظاہر ہوتا ہے'}
              </p>
            </div>
            <input
              id="settings-brand-name"
              type="text"
              value={settings.brandName || 'InvertiSOL'}
              onChange={(e) => onUpdateSettings({ brandName: e.target.value })}
              className="w-full sm:w-64 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
            />
          </div>

          {/* Brand Subtitle Input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700">
                {language === 'English' ? 'App Subtitle' : 'ایپ کا ذیلی عنوان'}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {language === 'English' ? 'Secondary title for branding' : 'برانڈنگ کے لیے ثانوی عنوان'}
              </p>
            </div>
            <input
              id="settings-brand-subtitle"
              type="text"
              value={settings.brandSubtitle || 'Salary Manager'}
              onChange={(e) => onUpdateSettings({ brandSubtitle: e.target.value })}
              className="w-full sm:w-64 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
            />
          </div>

          {/* Upload Image Logo or Choose Emoji */}
          <div className="flex flex-col gap-4 border-t border-slate-50 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-700">
                  {language === 'English' ? 'Upload Custom Logo Image' : 'کسٹم لوگو تصویر اپلوڈ کریں'}
                </h4>
                <p className="text-[10px] text-slate-400 font-semibold">
                  {language === 'English'
                    ? 'Upload any PNG, JPG or SVG image from your device'
                    : 'اپنی ڈیوائس سے کوئی بھی PNG, JPG یا SVG تصویر اپلوڈ کریں'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-600/20 active:scale-95 transition-all">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{language === 'English' ? 'Choose Image File' : 'تصویر منتخب کریں'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file || !file.type.startsWith('image/')) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          const maxDim = 300;
                          let width = img.width;
                          let height = img.height;
                          if (width > height) {
                            if (width > maxDim) {
                              height = Math.round((height * maxDim) / width);
                              width = maxDim;
                            }
                          } else {
                            if (height > maxDim) {
                              width = Math.round((width * maxDim) / height);
                              height = maxDim;
                            }
                          }
                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            ctx.drawImage(img, 0, 0, width, height);
                            const dataUrl = canvas.toDataURL('image/png');
                            onUpdateSettings({
                              logoType: 'image_url',
                              logoValue: dataUrl,
                            });
                          }
                        };
                        if (event.target?.result) {
                          img.src = event.target.result as string;
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Live Logo Preview Box */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                  {settings.logoType === 'image_url' && settings.logoValue ? (
                    <img
                      src={settings.logoValue}
                      className="w-full h-full object-cover rounded-2xl"
                      alt="Logo Preview"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-2xl">{settings.logoValue || '💼'}</span>
                  )}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">
                    {language === 'English' ? 'Current Logo Preview' : 'موجودہ لوگو کا پیش نظارہ'}
                  </h5>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {settings.logoType === 'image_url'
                      ? (language === 'English' ? 'Custom Image Logo Active' : 'کسٹم تصویر لوگو فعال ہے')
                      : (language === 'English' ? 'Text / Emoji Logo Active' : 'ٹیکسٹ / ایموجی لوگو فعال ہے')}
                  </p>
                </div>
              </div>

              {settings.logoType === 'image_url' && settings.logoValue && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ logoType: 'emoji', logoValue: '💼' })}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                >
                  {language === 'English' ? 'Remove Image' : 'تصویر ہٹائیں'}
                </button>
              )}
            </div>
          </div>

          {/* Logo Type Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700">
                {language === 'English' ? 'Logo Type' : 'لوگو کی قسم'}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {language === 'English' ? 'Choose Emoji or a custom Image URL' : 'اموجی یا کسٹم امیج یو آر ایل منتخب کریں'}
              </p>
            </div>
            <div className="bg-slate-50 p-1 rounded-xl flex items-center border border-slate-100 max-w-xs">
              <button
                onClick={() => onUpdateSettings({ logoType: 'emoji' })}
                type="button"
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                  (settings.logoType || 'emoji') === 'emoji'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {language === 'English' ? 'Text / Emoji' : 'ٹیکسٹ / ایموجی'}
              </button>
              <button
                onClick={() => onUpdateSettings({ logoType: 'image_url' })}
                type="button"
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                  settings.logoType === 'image_url'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {language === 'English' ? 'Image URL' : 'تصویر کا لنک'}
              </button>
            </div>
          </div>

          {/* Logo Value input depending on Type */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700">
                {(settings.logoType || 'emoji') === 'emoji'
                  ? (language === 'English' ? 'Logo Text / Emoji' : 'لوگو ٹیکسٹ / ایموجی')
                  : (language === 'English' ? 'Logo Image URL' : 'لوگو تصویر کا لنک')}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                {(settings.logoType || 'emoji') === 'emoji'
                  ? (language === 'English' ? 'Enter a short text or an emoji (e.g. 💼, 🏢, iS)' : 'مختصر ٹیکسٹ یا ایموجی درج کریں')
                  : (language === 'English' ? 'Enter a valid image URL link or base64 data' : 'تصویر کا درست لنک یا ڈیٹا درج کریں')}
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-64">
              <input
                id="settings-logo-value"
                type="text"
                placeholder={(settings.logoType || 'emoji') === 'emoji' ? '💼' : 'https://example.com/logo.png'}
                value={settings.logoValue || ''}
                onChange={(e) => onUpdateSettings({ logoValue: e.target.value })}
                className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
              />
              {(settings.logoType || 'emoji') === 'emoji' && (
                <div className="flex gap-1">
                  {['💼', '🏢', '💰', '⚡', '⭐'].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => onUpdateSettings({ logoValue: emoji })}
                      className="w-7 h-7 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all text-xs flex items-center justify-center rounded-lg border border-slate-100 cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. MULTI-SHOP MANAGEMENT */}
      <div id="settings-shops-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
          <Building2 className="w-4 h-4 text-orange-600 shrink-0" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {getTranslation('multiShopManagement', language)}
          </h3>
        </div>

        {/* List of existing branches */}
        <div className="space-y-2.5">
          {shops.map((shop) => {
            const isActive = shop.id === activeShopId;
            const isEditing = editingShopId === shop.id;

            return (
              <div
                key={shop.id}
                id={`shop-row-${shop.id}`}
                className={`p-4 rounded-2xl flex items-center justify-between gap-4 border transition-all ${
                  isActive
                    ? 'border-orange-500/50 bg-orange-50/20 shadow-inner'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                {/* Name / Editor */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <Building2 className="w-4 h-4" />
                  </div>
                  {isEditing ? (
                    <input
                      id={`edit-shop-input-${shop.id}`}
                      type="text"
                      value={editingShopName}
                      onChange={(e) => setEditingShopName(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none"
                    />
                  ) : (
                    <div className="truncate">
                      <p className="text-xs font-black text-slate-800">{shop.name}</p>
                      {isActive && (
                        <p className="text-[9px] font-semibold text-orange-600 tracking-wider mt-0.5">
                          {getTranslation('currentlyActive', language)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions row */}
                <div className="flex items-center gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => handleSaveEditShop(shop.id)}
                        type="button"
                        className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingShopId(null)}
                        type="button"
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      {!isActive && (
                        <button
                          onClick={() => onSwitchShop(shop.id)}
                          type="button"
                          className="px-3 py-1.5 text-[10px] font-black border border-violet-100 hover:bg-violet-50 text-violet-600 rounded-xl cursor-pointer"
                        >
                          Switch To
                        </button>
                      )}
                      {isActive && (
                        <span className="bg-orange-100 text-orange-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                          {getTranslation('activeBranchBadge', language)}
                        </span>
                      )}
                      <button
                        onClick={() => handleStartEditShop(shop)}
                        type="button"
                        className="p-1.5 bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {shops.length > 1 && (
                        <button
                          onClick={() => onDeleteShop(shop.id)}
                          type="button"
                          className="p-1.5 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add new branch input form */}
        <form onSubmit={handleAddShopSubmit} className="flex items-center gap-2 border-t border-slate-50 pt-4">
          <input
            id="settings-new-shop-input"
            type="text"
            value={newShopName}
            onChange={(e) => setNewShopName(e.target.value)}
            placeholder={getTranslation('addNewBranch', language)}
            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all placeholder-slate-400"
          />
          <button
            id="btn-add-shop"
            type="submit"
            className="p-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-md cursor-pointer transition-colors focus:outline-none"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 3. SECURITY & ACCESS */}
      <div id="settings-security-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
          <Lock className="w-4 h-4 text-orange-600 shrink-0" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {getTranslation('securityAccess', language)}
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-50">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-700">
                {getTranslation('adminSecurityPin', language)}
              </h4>
              <span className="bg-emerald-50 text-emerald-600 text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">
                Active
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold">
              {getTranslation('pinProtectionDesc', language)}
            </p>
          </div>
          <button
            id="btn-change-pin"
            onClick={() => setIsPinModalOpen(true)}
            type="button"
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-slate-900/10 transition-colors focus:outline-none"
          >
            <KeyRound className="w-4 h-4 text-slate-400" />
            <span>{getTranslation('changePin', language)}</span>
          </button>
        </div>
      </div>

      {/* Change PIN Modal */}
      <AnimatePresence>
        {isPinModalOpen && (
          <div id="change-pin-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-100"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm">
                  {getTranslation('changePin', language)}
                </h3>
                <button
                  onClick={() => setIsPinModalOpen(false)}
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleChangePinSubmit} className="p-6 space-y-4">
                {pinError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-500 p-3 rounded-xl text-xs font-bold">
                    {pinError}
                  </div>
                )}
                {pinSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-3 rounded-xl text-xs font-bold">
                    {pinSuccess}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('enterNewPin', language)}
                  </label>
                  <input
                    id="input-new-pin"
                    type="password"
                    maxLength={4}
                    required
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="e.g. 1234"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-extrabold text-center tracking-[1em] focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {getTranslation('confirmNewPin', language)}
                  </label>
                  <input
                    id="input-confirm-pin"
                    type="password"
                    maxLength={4}
                    required
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder="e.g. 1234"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-extrabold text-center tracking-[1em] focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                  />
                </div>

                <button
                  id="btn-submit-change-pin"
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
    </div>
  );
}
