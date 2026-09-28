'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Lightbulb,
  ExternalLink,
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useOnboarding } from '@/lib/context/OnboardingContext';
import { useLanguage } from '@/lib/context/LanguageContext';
import { AccountRole } from '@/lib/onboarding/types';

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export default function OnboardingOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser } = useAuth();
  const {
    isOpen,
    currentStep,
    stepIndex,
    totalSteps,
    nextStep,
    prevStep,
    skipTour,
    finishTour,
    currentTourRole,
    startTour,
  } = useOnboarding();

  const { language, direction } = useLanguage();
  const isRtl = direction === 'rtl';

  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; placement: 'right' | 'left' | 'bottom' | 'top' | 'center' }>({
    top: 0,
    left: 0,
    placement: 'center',
  });
  const [elementNotFound, setElementNotFound] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Locate the target element and compute its bounding box
  const updatePosition = useCallback(() => {
    if (!isOpen || !currentStep) return;

    const el = document.getElementById(currentStep.targetId);
    if (!el) {
      setTargetRect(null);
      setElementNotFound(true);
      setTooltipPos({
        top: window.innerHeight / 2,
        left: window.innerWidth / 2,
        placement: 'center',
      });
      return;
    }

    setElementNotFound(false);

    // Scroll element smoothly into view if needed
    const rect = el.getBoundingClientRect();
    const isOffscreen =
      rect.top < 60 ||
      rect.bottom > window.innerHeight - 60 ||
      rect.left < 0 ||
      rect.right > window.innerWidth;

    if (isOffscreen && !isNavigating) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }

    // Re-measure after ensuring visibility
    const updatedRect = el.getBoundingClientRect();
    const padding = 8;
    const computedTarget: TargetRect = {
      top: Math.max(0, updatedRect.top - padding),
      left: Math.max(0, updatedRect.left - padding),
      width: updatedRect.width + padding * 2,
      height: updatedRect.height + padding * 2,
    };
    setTargetRect(computedTarget);

    // Calculate smart tooltip coordinates with dynamic height measurement
    const tooltipEl = tooltipRef.current;
    const tooltipWidth = 380;
    const tooltipHeight = tooltipEl ? tooltipEl.offsetHeight : 270;
    const margin = 16;

    let computedTop = computedTarget.top;
    let computedLeft = computedTarget.left;
    let placement: 'right' | 'left' | 'bottom' | 'top' | 'center' = 'right';

    // Helper: calculate vertically clamped position when placing beside target
    const getClampedTop = () => {
      let targetY = computedTarget.top;
      // If target is in the lower half of the screen (e.g. last items in sidebar),
      // anchor tooltip bottom near target bottom so it doesn't push down off screen
      if (computedTarget.top > window.innerHeight * 0.45) {
        targetY = computedTarget.top + computedTarget.height - tooltipHeight;
      }
      return Math.max(margin, Math.min(targetY, window.innerHeight - tooltipHeight - margin));
    };

    // If sidebar on left, place tooltip to the right
    if (!isRtl && computedTarget.left < window.innerWidth / 3) {
      computedLeft = computedTarget.left + computedTarget.width + margin;
      computedTop = getClampedTop();
      placement = 'right';
    }
    // If sidebar on right (RTL), place tooltip to the left
    else if (isRtl && computedTarget.left > (window.innerWidth * 2) / 3 - 100) {
      computedLeft = computedTarget.left - tooltipWidth - margin;
      computedTop = getClampedTop();
      placement = 'left';
    }
    // If target is near the top (e.g. navbar or brand badge)
    else if (computedTarget.top < 150) {
      computedTop = computedTarget.top + computedTarget.height + margin;
      computedLeft = Math.min(
        Math.max(margin, computedTarget.left + computedTarget.width / 2 - tooltipWidth / 2),
        window.innerWidth - tooltipWidth - margin
      );
      placement = 'bottom';
    }
    // Default: try placing to the right if space allows, otherwise left/below
    else if (computedTarget.left + computedTarget.width + tooltipWidth + margin < window.innerWidth) {
      computedLeft = computedTarget.left + computedTarget.width + margin;
      computedTop = getClampedTop();
      placement = 'right';
    } else if (computedTarget.left - tooltipWidth - margin > 0) {
      computedLeft = computedTarget.left - tooltipWidth - margin;
      computedTop = getClampedTop();
      placement = 'left';
    } else {
      computedTop = Math.max(
        margin,
        Math.min(computedTarget.top + computedTarget.height + margin, window.innerHeight - tooltipHeight - margin)
      );
      computedLeft = Math.min(
        Math.max(margin, computedTarget.left),
        window.innerWidth - tooltipWidth - margin
      );
      placement = 'bottom';
    }

    setTooltipPos({
      top: Math.max(margin, computedTop),
      left: Math.max(margin, computedLeft),
      placement,
    });
  }, [isOpen, currentStep, isNavigating, isRtl]);

  // Recalculate on step change, resize, and scroll
  useEffect(() => {
    if (!isOpen) return;

    updatePosition();
    const handleResize = () => updatePosition();
    const handleScroll = () => updatePosition();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    // Minor delayed check to account for dynamic sidebar animations
    const timer = setTimeout(updatePosition, 180);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
      clearTimeout(timer);
    };
  }, [isOpen, currentStep, stepIndex, updatePosition]);

  // Keyboard navigation: Escape to skip, Left/Right arrow keys
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipTour();
      } else if (e.key === 'ArrowRight') {
        if (isRtl) prevStep();
        else nextStep();
      } else if (e.key === 'ArrowLeft') {
        if (isRtl) nextStep();
        else prevStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, nextStep, prevStep, skipTour, isRtl]);

  const isAuthPage =
    pathname.startsWith('/admin/login') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/login');

  if (
    !isOpen ||
    !currentStep ||
    currentTourRole === 'VISITOR' ||
    isAuthPage ||
    !currentUser?.isLoggedIn ||
    currentUser.role === 'VISITOR' ||
    currentUser.role !== currentTourRole
  ) {
    return null;
  }

  const isLastStep = stepIndex === totalSteps - 1;
  const progressPercent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  // Role metadata styling
  const roleBadges: Record<AccountRole, { en: string; ar: string; scopeEn: string; scopeAr: string; bg: string; text: string; border: string }> = {
    EXPORTER: {
      en: 'EXPORTER DESK TOUR',
      ar: 'جولة بوابة المصدر',
      scopeEn: 'Account: Egyptian Exporter & Packhouse',
      scopeAr: 'الحساب: المصدرين المصريين ومحطات التعبئة',
      bg: 'bg-[#9b452f]/10',
      text: 'text-[#9b452f]',
      border: 'border-[#9b452f]/30',
    },
    IMPORTER: {
      en: 'IMPORTER PROCUREMENT TOUR',
      ar: 'جولة بوابة المستورد',
      scopeEn: 'Account: Global Importer & Buyer Desk',
      scopeAr: 'الحساب: المستوردين والمشترين الدوليين',
      bg: 'bg-[#596348]/15',
      text: 'text-[#596348]',
      border: 'border-[#596348]/30',
    },
    ADMIN: {
      en: 'GOVERNANCE AUDIT TOUR',
      ar: 'جولة الرقابة المركزية',
      scopeEn: 'Account: Platform Administration & Audit',
      scopeAr: 'الحساب: الإدارة والرقابة المركزية',
      bg: 'bg-[#202522]/10',
      text: 'text-[#202522]',
      border: 'border-[#202522]/30',
    },
    VISITOR: {
      en: 'MARKETPLACE OVERVIEW TOUR',
      ar: 'جولة المنصة العامة',
      scopeEn: 'Account: Public Marketplace Visitor',
      scopeAr: 'الحساب: زائر المنصة العامة',
      bg: 'bg-[#c38b40]/15',
      text: 'text-[#9b452f]',
      border: 'border-[#c38b40]/30',
    },
  };

  const roleMeta = roleBadges[currentTourRole] || roleBadges.VISITOR;

  const handleNavigateToFeature = (route?: string) => {
    if (!route) return;
    setIsNavigating(true);
    router.push(route);
    setTimeout(() => {
      setIsNavigating(false);
      updatePosition();
    }, 600);
  };

  return (
    <div
      dir={direction}
      className={`fixed inset-0 z-[9999] pointer-events-auto select-none overflow-hidden ${
        language === 'ar' ? 'font-arabic' : 'font-sans'
      }`}
      aria-modal="true"
      role="dialog"
    >
      {/* Dimmed backdrop with animated spotlight cutout */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-300 ease-out"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="onboarding-mask">
            {/* White covers entire screen */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {/* Black cuts out target element */}
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="12"
                ry="12"
                fill="black"
                className="transition-all duration-300 ease-out"
              />
            )}
          </mask>
        </defs>
        {/* Dark backdrop masked */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(24, 28, 26, 0.78)"
          mask="url(#onboarding-mask)"
        />
      </svg>

      {/* Pulsing spotlight ring around target */}
      {targetRect && (
        <div
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
          className="absolute rounded-xl pointer-events-none transition-all duration-300 ease-out ring-2 ring-[#c38b40] ring-offset-2 ring-offset-transparent shadow-[0_0_28px_rgba(195,139,64,0.45)] animate-pulse"
        />
      )}

      {/* Clickable zone on target element to let user interact directly or click through */}
      {targetRect && (
        <div
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
          onClick={() => {
            // Optional: clicking target advances or triggers step action
          }}
          className="absolute z-10 cursor-pointer rounded-xl"
          title={language === 'ar' ? 'العنصر النشط في الجولة' : 'Active Tour Element'}
        />
      )}

      {/* Animated Onboarding Tooltip Card */}
      <div
        ref={tooltipRef}
        style={
          tooltipPos.placement === 'center'
            ? {
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }
            : {
                top: tooltipPos.top,
                left: tooltipPos.left,
              }
        }
        className="absolute z-20 w-[92vw] max-w-[380px] max-h-[calc(100vh-32px)] overflow-y-auto rounded-2xl border border-[#b9aa95] bg-[#eee8dc] text-[#202522] shadow-2xl p-4 sm:p-5 transition-all duration-200 ease-out animate-in fade-in zoom-in-95 scrollbar-thin scrollbar-thumb-[#b9aa95]"
      >
        {/* Header: Role Badge, Step Counter & Close Button */}
        <div className="flex items-center justify-between gap-2 mb-2 border-b border-[#d8cdbc] pb-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-mono font-bold tracking-wider uppercase border ${roleMeta.bg} ${roleMeta.text} ${roleMeta.border}`}
            >
              <Sparkles className="w-2.5 h-2.5 text-[#c38b40]" />
              <span>{language === 'ar' ? roleMeta.ar : roleMeta.en}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-semibold text-[#70695f]">
              {language === 'ar'
                ? `${stepIndex + 1} من ${totalSteps}`
                : `${stepIndex + 1} of ${totalSteps}`}
            </span>
            <button
              onClick={skipTour}
              className="p-1 rounded-md text-[#70695f] hover:text-[#202522] hover:bg-[#e4dac9] transition-colors"
              title={language === 'ar' ? 'تخطي الجولة' : 'Skip Tour (Esc)'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 bg-[#d8cdbc] rounded-full overflow-hidden mb-2.5">
          <div
            className="h-full bg-gradient-to-r from-[#c38b40] to-[#9b452f] transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Step Badge & Title */}
        <div className="space-y-0.5 mb-1.5">
          {currentStep.badgeEn && (
            <span className="inline-block text-[8.5px] font-mono font-bold uppercase tracking-widest text-[#9b452f]">
              {language === 'ar' ? currentStep.badgeAr : currentStep.badgeEn}
            </span>
          )}
          <h3 className="text-base sm:text-lg font-serif font-bold text-[#202522] leading-snug">
            {language === 'ar' ? currentStep.titleAr : currentStep.titleEn}
          </h3>
        </div>

        {/* Step Description */}
        <p className="text-[11.5px] text-[#565047] leading-relaxed mb-2.5">
          {language === 'ar' ? currentStep.descriptionAr : currentStep.descriptionEn}
        </p>

        {/* Element Not Found Notice / Direct Link */}
        {elementNotFound && currentStep.route && (
          <div className="mb-2.5 p-2 rounded-lg bg-[#e4dac9]/60 border border-[#c38b40]/40 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#70695f] truncate">
              {language === 'ar'
                ? 'الميزة في صفحة أخرى:'
                : 'Resides on page:'}
            </span>
            <button
              onClick={() => handleNavigateToFeature(currentStep.route)}
              className="px-2 py-0.5 rounded bg-[#9b452f] text-white font-mono text-[9.5px] font-bold flex items-center gap-1 hover:bg-[#833824] transition-colors shrink-0"
            >
              <span>{language === 'ar' ? 'انتقال' : 'Navigate'}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </button>
          </div>
        )}

        {/* Pro Tip Callout Box */}
        {(currentStep.proTipEn || currentStep.proTipAr) && (
          <div className="mb-2.5 p-2 rounded-lg bg-[#e4dac9] border border-[#b9aa95] flex items-start gap-2 text-[11px] text-[#202522]">
            <Lightbulb className="w-3.5 h-3.5 text-[#c38b40] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-[9px] uppercase tracking-wider text-[#9b452f] block font-mono">
                {language === 'ar' ? 'نصيحة تجارية' : 'PRO TIP'}
              </span>
              <p className="text-[10.5px] text-[#565047] leading-relaxed">
                {language === 'ar' ? currentStep.proTipAr : currentStep.proTipEn}
              </p>
            </div>
          </div>
        )}

        {/* Action Controls: Skip, Back, Next / Finish */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#d8cdbc]">
          <button
            onClick={skipTour}
            className="text-[11px] font-mono font-semibold text-[#70695f] hover:text-[#202522] transition-colors py-1 px-1"
          >
            {language === 'ar' ? 'تخطي' : 'Skip'}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={prevStep}
              disabled={stepIndex === 0}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                stepIndex === 0
                  ? 'opacity-40 cursor-not-allowed text-[#70695f] bg-[#e4dac9]'
                  : 'text-[#202522] bg-[#e4dac9] hover:bg-[#d8cdbc] border border-[#b9aa95]'
              }`}
            >
              {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
              <span>{language === 'ar' ? 'السابق' : 'Back'}</span>
            </button>

            {isLastStep ? (
              <button
                onClick={finishTour}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#596348] hover:bg-[#48503a] text-white flex items-center gap-1 shadow transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إنهاء' : 'Finish'}</span>
              </button>
            ) : (
              <button
                onClick={nextStep}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#9b452f] hover:bg-[#833824] text-white flex items-center gap-1 shadow transition-all"
              >
                <span>{language === 'ar' ? 'التالي' : 'Next'}</span>
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* Keyboard hints footer */}
        <div className="mt-1.5 text-center text-[8.5px] font-mono text-[#70695f]/70">
          {language === 'ar'
            ? 'مفاتيح: [←] [→] للتنقل • [Esc] للإغلاق'
            : 'Keys: [←] [→] navigate • [Esc] close'}
        </div>
      </div>
    </div>
  );
}
