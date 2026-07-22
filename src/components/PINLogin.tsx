/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Delete, Lock } from 'lucide-react';
import { AppLanguage } from '../types';
import { getTranslation } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface PINLoginProps {
  correctPin: string;
  language: AppLanguage;
  onLoginSuccess: () => void;
  brandName?: string;
  brandSubtitle?: string;
  logoType?: 'emoji' | 'image_url';
  logoValue?: string;
}

export default function PINLogin({
  correctPin,
  language,
  onLoginSuccess,
  brandName = 'InvertiSOL',
  brandSubtitle = 'Salary Manager',
  logoType = 'emoji',
  logoValue = '💼',
}: PINLoginProps) {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === correctPin) {
        // Delay slightly for visual completion of the 4th dot
        const timer = setTimeout(() => {
          onLoginSuccess();
        }, 200);
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => {
          setError(true);
          setShake(true);
          setPin('');
          // Clear error state after some time
          setTimeout(() => setShake(false), 500);
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [pin, correctPin, onLoginSuccess]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setError(false);
      setPin((prev) => prev + num);
    }
  };

  const handleBackspace = () => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div id="login-container" className="min-h-screen w-full flex flex-col items-center justify-between bg-gradient-to-br from-orange-500 to-amber-600 py-12 px-4 selection:bg-orange-200">
      <div className="flex-1 flex items-center justify-center w-full max-w-sm">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`w-full bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center border border-orange-100/10 ${
            shake ? 'animate-bounce' : ''
          }`}
          style={shake ? { animation: 'shake 0.5s ease-in-out' } : {}}
        >
          {/* Custom style for shake animation */}
          <style>{`
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
              20%, 40%, 60%, 80% { transform: translateX(10px); }
            }
          `}</style>

          {/* Overlapping Shaded Circular Logo or Custom Logo Image */}
          <div id="login-logo" className="w-16 h-16 relative flex items-center justify-center mb-4 shrink-0">
            {logoType === 'image_url' && logoValue ? (
              <img
                src={logoValue}
                className="w-16 h-16 rounded-3xl object-cover shadow-lg border border-orange-100"
                alt="Logo"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center text-3xl shadow-lg shadow-orange-500/20">
                {logoValue || '💼'}
              </div>
            )}
          </div>

          <h1 id="login-brand-name" className="text-2xl font-bold text-slate-800 tracking-tight leading-none mb-1 text-center">
            {brandName}
          </h1>
          <h2 id="login-app-subtitle" className="text-xs font-semibold text-orange-600 tracking-wide uppercase mb-6 text-center">
            {brandSubtitle}
          </h2>

          <p id="login-instructions" className="text-xs font-medium text-slate-400 mb-6 tracking-wide">
            {getTranslation('enterPin', language)}
          </p>

          {/* PIN Indicators */}
          <div id="pin-dots" className="flex space-x-4 mb-8">
            {[0, 1, 2, 3].map((index) => {
              const isFilled = pin.length > index;
              return (
                <motion.div
                  key={index}
                  animate={{
                    scale: isFilled ? 1.25 : 1,
                    backgroundColor: error ? '#ef4444' : isFilled ? '#ea580c' : '#e2e8f0',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="w-3 h-3 rounded-full shadow-inner"
                />
              );
            })}
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs font-semibold text-rose-500 mb-4 h-4 text-center"
              >
                {getTranslation('incorrectPin', language)}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Keypad */}
          <div id="login-keypad" className="grid grid-cols-3 gap-y-4 gap-x-8 w-full max-w-[260px] justify-items-center mb-4">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                id={`btn-digit-${digit}`}
                onClick={() => handleKeyPress(digit)}
                type="button"
                className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-slate-700 hover:bg-slate-50 active:bg-orange-50 active:text-orange-600 cursor-pointer focus:outline-none select-none transition-colors duration-150"
              >
                {digit}
              </button>
            ))}
            {/* Row 4 */}
            <div className="w-14 h-14" /> {/* Empty spacing */}
            <button
              id="btn-digit-0"
              onClick={() => handleKeyPress('0')}
              type="button"
              className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-slate-700 hover:bg-slate-50 active:bg-orange-50 active:text-orange-600 cursor-pointer focus:outline-none select-none transition-colors duration-150"
            >
              0
            </button>
            <button
              id="btn-backspace"
              onClick={handleBackspace}
              type="button"
              className="w-14 h-14 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-rose-500 active:bg-rose-50 cursor-pointer focus:outline-none select-none transition-colors duration-150"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <div className="text-[10px] text-slate-300 mt-2 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>Default PIN: {correctPin}</span>
          </div>
        </motion.div>
      </div>

      {/* Powered By Footer */}
      <div id="login-footer" className="text-center mt-6">
        <p className="text-[10px] font-bold text-orange-200/60 tracking-widest mb-1">
          {getTranslation('poweredBy', language)}
        </p>
        <p className="text-sm font-semibold text-white tracking-wide">
          {getTranslation('invertiSolSolutions', language)}
        </p>
      </div>
    </div>
  );
}
