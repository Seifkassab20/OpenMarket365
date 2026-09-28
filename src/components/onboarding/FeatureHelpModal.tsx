'use client';

import React, { useState } from 'react';
import {
  X,
  Search,
  BookOpen,
  Sparkles,
  Building2,
  Ship,
  ShieldCheck,
  Globe,
  CheckCircle2,
  Lightbulb,
  ExternalLink,
  Play,
} from 'lucide-react';
import { useOnboarding } from '@/lib/context/OnboardingContext';
import { useLanguage } from '@/lib/context/LanguageContext';
import { FEATURE_HELP_CATALOG, TOURS_BY_ROLE } from '@/lib/onboarding/tourData';
import { AccountRole, FeatureHelpItem } from '@/lib/onboarding/types';

export default function FeatureHelpModal() {
  const {
    openHelpModal,
    setOpenHelpModal,
    selectedHelpRole,
    setSelectedHelpRole,
    startTour,
  } = useOnboarding();

  const { language, direction } = useLanguage();
  const isRtl = direction === 'rtl';

  const [searchQuery, setSearchQuery] = useState('');

  if (!openHelpModal) return null;

  const roleTabs: { role: AccountRole; labelEn: string; labelAr: string; icon: React.ReactNode }[] = [
    {
      role: 'EXPORTER',
      labelEn: 'Exporter Features',
      labelAr: 'ميزات المصدر',
      icon: <Building2 className="w-4 h-4 text-[#9b452f]" />,
    },
    {
      role: 'IMPORTER',
      labelEn: 'Importer Features',
      labelAr: 'ميزات المستورد',
      icon: <Ship className="w-4 h-4 text-[#596348]" />,
    },
    {
      role: 'ADMIN',
      labelEn: 'Admin Governance',
      labelAr: 'ميزات الرقابة والإدارة',
      icon: <ShieldCheck className="w-4 h-4 text-[#202522]" />,
    },
  ];

  // Filter items by role and search query
  const allItems = Object.values(FEATURE_HELP_CATALOG);
  const filteredItems = allItems.filter((item) => {
    const matchesRole = item.role === selectedHelpRole;
    if (!searchQuery.trim()) return matchesRole;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.nameEn.toLowerCase().includes(q) ||
      item.nameAr.toLowerCase().includes(q) ||
      item.purposeEn.toLowerCase().includes(q) ||
      item.purposeAr.toLowerCase().includes(q) ||
      item.categoryEn.toLowerCase().includes(q) ||
      item.categoryAr.toLowerCase().includes(q);

    return matchesRole && matchesSearch;
  });

  const handleLaunchTour = (item: FeatureHelpItem) => {
    setOpenHelpModal(false);
    const steps = TOURS_BY_ROLE[item.role] || [];
    const stepIdx = steps.findIndex((s) => s.targetId === item.targetId);
    startTour(item.role, stepIdx !== -1 ? stepIdx : 0);
  };

  return (
    <div
      dir={direction}
      className={`fixed inset-0 z-[9995] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 ${
        language === 'ar' ? 'font-arabic' : 'font-sans'
      }`}
      onClick={() => setOpenHelpModal(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[88vh] rounded-3xl border border-[#b9aa95] bg-[#eee8dc] text-[#202522] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#d8cdbc] bg-[#e4dac9]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9b452f] text-white shadow-md">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9b452f] block">
                {language === 'ar' ? 'الموسوعة التفاعلية للميزات' : 'PLATFORM FEATURE ENCYCLOPEDIA'}
              </span>
              <h2 className="text-xl font-serif font-bold text-[#202522]">
                {language === 'ar'
                  ? 'دليل وظائف وأقسام كل حساب'
                  : 'Role Capabilities & Feature Directory'}
              </h2>
            </div>
          </div>

          <button
            onClick={() => setOpenHelpModal(false)}
            className="p-2 rounded-xl text-[#70695f] hover:text-[#202522] hover:bg-[#d8cdbc] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Role Selector & Search */}
        <div className="p-4 sm:p-6 border-b border-[#d8cdbc] flex flex-col sm:flex-row gap-4 items-center justify-between bg-[#eee8dc]">
          {/* Role Tabs */}
          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {roleTabs.map((tab) => (
              <button
                key={tab.role}
                onClick={() => setSelectedHelpRole(tab.role)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all ${
                  selectedHelpRole === tab.role
                    ? 'bg-[#202522] text-white shadow-sm'
                    : 'bg-[#e4dac9] text-[#565047] hover:bg-[#dfd3bf]'
                }`}
              >
                {tab.icon}
                <span>{language === 'ar' ? tab.labelAr : tab.labelEn}</span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 -translate-y-1/2 left-3 w-4 h-4 text-[#70695f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'بحث في الميزات...' : 'Search features...'}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#b9aa95] bg-[#e4dac9] text-xs font-mono text-[#202522] placeholder:text-[#70695f] focus:outline-none focus:ring-1 focus:ring-[#9b452f]"
            />
          </div>
        </div>

        {/* Content Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-[#b9aa95]">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-[#70695f] space-y-2">
              <Search className="w-8 h-8 mx-auto text-[#b9aa95]" />
              <p className="text-sm">
                {language === 'ar'
                  ? 'لم يتم العثور على ميزات مطابقة لبحثك'
                  : 'No matching features found for your search query.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#b9aa95] bg-[#e4dac9]/60 p-5 space-y-3 hover:bg-[#e4dac9] transition-all flex flex-col justify-between shadow-xs hover:shadow"
                >
                  <div className="space-y-2.5">
                    {/* Badge & Title */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#9b452f]">
                          {language === 'ar' ? item.categoryAr : item.categoryEn}
                        </span>
                        <h3 className="text-base font-serif font-bold text-[#202522]">
                          {language === 'ar' ? item.nameAr : item.nameEn}
                        </h3>
                      </div>
                      {item.badgeEn && (
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#eee8dc] text-[#565047] border border-[#d8cdbc]">
                          {language === 'ar' ? item.badgeAr : item.badgeEn}
                        </span>
                      )}
                    </div>

                    {/* Purpose */}
                    <p className="text-xs text-[#565047] leading-relaxed">
                      {language === 'ar' ? item.purposeAr : item.purposeEn}
                    </p>

                    {/* Key capabilities */}
                    {item.capabilitiesEn && item.capabilitiesEn.length > 0 && (
                      <ul className="space-y-1 text-[11px] text-[#565047] pt-1">
                        {(language === 'ar' ? item.capabilitiesAr : item.capabilitiesEn)
                          .slice(0, 3)
                          .map((cap, i) => (
                            <li key={i} className="flex items-start gap-1.5 leading-snug">
                              <CheckCircle2 className="w-3 h-3 text-[#596348] shrink-0 mt-0.5" />
                              <span>{cap}</span>
                            </li>
                          ))}
                      </ul>
                    )}

                    {/* Pro Tip */}
                    {(item.proTipEn || item.proTipAr) && (
                      <div className="p-2.5 rounded-xl bg-[#eee8dc] border border-[#d8cdbc] flex items-start gap-2 text-[11px] text-[#565047]">
                        <Lightbulb className="w-3.5 h-3.5 text-[#c38b40] shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {language === 'ar' ? item.proTipAr : item.proTipEn}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-[#d8cdbc] flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[#70695f]">
                      {item.route}
                    </span>
                    <button
                      onClick={() => handleLaunchTour(item)}
                      className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[#9b452f] hover:bg-[#833824] text-white flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#c38b40]" />
                      <span>
                        {language === 'ar' ? 'عرض في الجولة' : 'Tour Spotlight'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#d8cdbc] bg-[#e4dac9] flex items-center justify-between">
          <span className="text-xs font-mono text-[#70695f]">
            {language === 'ar'
              ? 'ماركت 365 — بوابة الصادرات المصرية'
              : 'Market 365 — Sovereign Egypt Export Architecture'}
          </span>
          <button
            onClick={() => {
              setOpenHelpModal(false);
              startTour(selectedHelpRole, 0);
            }}
            className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#202522] hover:bg-[#2c332f] text-white flex items-center gap-2 shadow-sm transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#c38b40]" />
            <span>
              {language === 'ar'
                ? `بدء الجولة الكاملة لحساب ${
                    selectedHelpRole === 'EXPORTER'
                      ? 'المصدر'
                      : selectedHelpRole === 'IMPORTER'
                      ? 'المستورد'
                      : 'الرقابة'
                  }`
                : `Start Complete ${selectedHelpRole} Tour`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
