'use client';

import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  BookOpen,
  ChevronUp,
  ChevronDown,
  X,
  Play,
  RotateCcw,
  ShieldCheck,
  Ship,
  Building2,
  Globe,
} from 'lucide-react';
import { useOnboarding } from '@/lib/context/OnboardingContext';
import { useLanguage } from '@/lib/context/LanguageContext';
import { AccountRole } from '@/lib/onboarding/types';

export default function FloatingTourTrigger() {
  const {
    isOpen,
    startTour,
    replayTour,
    currentTourRole,
    setOpenHelpModal,
  } = useOnboarding();
  const { language, direction } = useLanguage();
  const isRtl = direction === 'rtl';

  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Only show the tour trigger for authenticated IMPORTER, EXPORTER, and ADMIN accounts
  if (isOpen || isDismissed || currentTourRole === 'VISITOR') {
    return null;
  }

  const roleLabels: Record<Exclude<AccountRole, 'VISITOR'>, { en: string; ar: string; icon: React.ReactNode }> = {
    EXPORTER: {
      en: 'Exporter Desk',
      ar: 'بوابة المصدر',
      icon: <Building2 className="w-3.5 h-3.5 text-[#9b452f]" />,
    },
    IMPORTER: {
      en: 'Importer Desk',
      ar: 'بوابة المستورد',
      icon: <Ship className="w-3.5 h-3.5 text-[#596348]" />,
    },
    ADMIN: {
      en: 'Governance Admin',
      ar: 'الرقابة المركزية',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-[#202522]" />,
    },
  };

  return (
    <div
      dir={direction}
      className={`fixed bottom-5 z-40 ${
        isRtl ? 'left-5' : 'right-5'
      } ${language === 'ar' ? 'font-arabic' : 'font-sans'}`}
    >
      {isExpanded ? (
        <div className="w-72 rounded-2xl border border-[#b9aa95] bg-[#eee8dc] text-[#202522] shadow-2xl p-4 animate-in fade-in slide-in-from-bottom-3 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#d8cdbc] pb-2 mb-3">
            <div className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#9b452f] animate-spin-slow" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#202522]">
                {language === 'ar' ? 'الجولة التفاعلية والمساعدة' : 'Interactive Guide & Tour'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(false)}
                className="p-1 text-[#70695f] hover:text-[#202522] rounded hover:bg-[#e4dac9]"
                title={language === 'ar' ? 'تصغير' : 'Minimize'}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsDismissed(true)}
                className="p-1 text-[#70695f] hover:text-[#202522] rounded hover:bg-[#e4dac9]"
                title={language === 'ar' ? 'إخفاء مؤقت' : 'Dismiss'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Dedicated Active Account Tour Badge */}
          <div className="mb-3 p-2.5 rounded-xl bg-[#e4dac9] border border-[#d8cdbc] flex items-center gap-2.5 text-xs font-mono">
            <div className="p-1.5 rounded-lg bg-[#eee8dc] border border-[#b9aa95]">
              {roleLabels[currentTourRole]?.icon}
            </div>
            <div className="leading-tight flex-1">
              <span className="font-bold text-[#202522] block">
                {language === 'ar' ? roleLabels[currentTourRole]?.ar : roleLabels[currentTourRole]?.en}
              </span>
              <span className="text-[10px] text-[#70695f]">
                {language === 'ar' ? 'جولة تفاعلية مخصصة لهذا الحساب' : 'Interactive Tour for this Account'}
              </span>
            </div>
          </div>

          {/* Current Role Tour Quick Action */}
          <button
            onClick={() => {
              replayTour(currentTourRole);
              setIsExpanded(false);
            }}
            className="w-full mb-3 py-2.5 px-3 rounded-xl bg-[#9b452f] hover:bg-[#833824] text-white text-xs font-mono font-bold flex items-center justify-between shadow transition-colors group"
          >
            <div className="flex items-center gap-2">
              <RotateCcw className="w-3.5 h-3.5 group-hover:-rotate-90 transition-transform duration-300" />
              <span>
                {language === 'ar'
                  ? `بدء جولة: ${roleLabels[currentTourRole]?.ar || 'الحساب'}`
                  : `Play ${roleLabels[currentTourRole]?.en || 'Account'} Tour`}
              </span>
            </div>
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>

          {/* Open Full Encyclopedia Modal */}
          <button
            onClick={() => {
              setOpenHelpModal(true);
              setIsExpanded(false);
            }}
            className="w-full py-2 px-3 rounded-xl border border-[#b9aa95] bg-[#e4dac9] hover:bg-[#dfd3bf] text-[#202522] text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#c38b40]" />
            <span>{language === 'ar' ? 'دليل وموسوعة الميزات' : 'Feature Encyclopedia'}</span>
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsExpanded(true)}
          className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#202522] text-[#eee8dc] border border-[#3d4641] shadow-xl hover:bg-[#2c332f] hover:border-[#c38b40] transition-all hover:scale-105"
          title={language === 'ar' ? 'الجولة التفاعلية والمساعدة' : 'Interactive Guide & Tour'}
        >
          <div className="relative">
            <Compass className="w-4 h-4 text-[#c38b40] group-hover:rotate-45 transition-transform duration-300" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c38b40] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#9b452f]"></span>
            </span>
          </div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase">
            {language === 'ar' ? 'الجولة الإرشادية' : 'Quick Tour'}
          </span>
          <ChevronUp className="w-3.5 h-3.5 text-[#70695f] group-hover:text-[#eee8dc]" />
        </button>
      )}
    </div>
  );
}
