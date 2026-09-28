'use client';

import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Sparkles, Lightbulb, CheckCircle2, ChevronRight, ChevronLeft, X } from 'lucide-react';
import { useOnboarding } from '@/lib/context/OnboardingContext';
import { useLanguage } from '@/lib/context/LanguageContext';
import { FEATURE_HELP_CATALOG, TOURS_BY_ROLE } from '@/lib/onboarding/tourData';
import { FeatureHelpItem, AccountRole } from '@/lib/onboarding/types';

interface FeatureHelpIconProps {
  featureId: string;
  className?: string;
  role?: AccountRole;
}

export default function FeatureHelpIcon({
  featureId,
  className = '',
  role,
}: FeatureHelpIconProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { startTour, currentTourRole } = useOnboarding();
  const { language, direction } = useLanguage();
  const isRtl = direction === 'rtl';

  const item: FeatureHelpItem | undefined =
    FEATURE_HELP_CATALOG[featureId] ||
    Object.values(FEATURE_HELP_CATALOG).find(
      (h) => h.targetId === featureId || h.id === featureId
    );

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!item) {
    return null;
  }

  const handleLaunchTourHere = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);

    // Find step index in tour for this feature
    const targetRole = role || item.role || currentTourRole;
    const steps = TOURS_BY_ROLE[targetRole] || [];
    const stepIdx = steps.findIndex((s) => s.targetId === featureId || s.targetId === item.targetId);

    startTour(targetRole, stepIdx !== -1 ? stepIdx : 0);
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(!isOpen)}
        }
        className={`group/help p-1 rounded-full text-[#70695f] hover:text-[#c38b40] hover:bg-[#363e39]/50 transition-colors focus:outline-none focus:ring-1 focus:ring-[#c38b40] ${className}`}
        title={
          language === 'ar'
            ? `شرح ومقصد: ${item.nameAr}`
            : `Feature Guide: ${item.nameEn}`
        }
        aria-label="Feature Guide"
      >
        <HelpCircle className="w-3.5 h-3.5 opacity-60 group-hover/help:opacity-100 transition-opacity" />
      </button>

      {/* Floating Animated Popover */}
      {isOpen && (
        <div
          ref={popoverRef}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          dir={direction}
          className={`absolute z-[9990] w-80 sm:w-96 rounded-2xl border border-[#b9aa95] bg-[#eee8dc] text-[#202522] shadow-2xl p-5 text-start animate-in fade-in zoom-in-95 ${
            isRtl
              ? 'right-full mr-3 top-1/2 -translate-y-1/2'
              : 'left-full ml-3 top-1/2 -translate-y-1/2'
          }`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-2 border-b border-[#d8cdbc] pb-2.5">
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#9b452f] block">
                {language === 'ar' ? item.categoryAr : item.categoryEn}
              </span>
              <h4 className="text-base font-serif font-bold text-[#202522]">
                {language === 'ar' ? item.nameAr : item.nameEn}
              </h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-[#70695f] hover:text-[#202522] hover:bg-[#e4dac9]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Meaning & Purpose */}
          <div className="space-y-1 mb-3">
            <span className="text-[10px] font-mono font-bold uppercase text-[#70695f] block">
              {language === 'ar' ? 'الهدف من هذا القسم:' : 'Purpose & Meaning:'}
            </span>
            <p className="text-xs text-[#565047] leading-relaxed">
              {language === 'ar' ? item.purposeAr : item.purposeEn}
            </p>
          </div>

          {/* Capabilities */}
          {item.capabilitiesEn && item.capabilitiesEn.length > 0 && (
            <div className="space-y-1.5 mb-3">
              <span className="text-[10px] font-mono font-bold uppercase text-[#70695f] block">
                {language === 'ar' ? 'ما يمكنك إنجازه هنا:' : 'Key Capabilities:'}
              </span>
              <ul className="space-y-1 text-xs text-[#565047]">
                {(language === 'ar' ? item.capabilitiesAr : item.capabilitiesEn).map(
                  (cap, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#596348] shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          )}

          {/* Pro Tip */}
          {(item.proTipEn || item.proTipAr) && (
            <div className="p-2.5 rounded-xl bg-[#e4dac9] border border-[#b9aa95] flex items-start gap-2 text-xs text-[#202522] mb-3">
              <Lightbulb className="w-3.5 h-3.5 text-[#c38b40] shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#565047] leading-relaxed">
                {language === 'ar' ? item.proTipAr : item.proTipEn}
              </p>
            </div>
          )}

          {/* Start Tour from here button */}
          <div className="pt-2 border-t border-[#d8cdbc] flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#70695f]">
              {language === 'ar' ? 'جولة تفاعلية' : 'Interactive Tour'}
            </span>
            <button
              onClick={handleLaunchTourHere}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#9b452f] hover:bg-[#833824] text-white flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#c38b40]" />
              <span>{language === 'ar' ? 'تسليط الضوء والجولة' : 'Focus in Tour'}</span>
              {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
