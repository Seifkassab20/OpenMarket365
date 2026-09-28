'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import {
  AccountRole,
  TourStep,
  FeatureHelpItem,
} from '@/lib/onboarding/types';
import {
  TOURS_BY_ROLE,
  FEATURE_HELP_CATALOG,
} from '@/lib/onboarding/tourData';

interface OnboardingContextType {
  isOpen: boolean;
  currentTourRole: AccountRole;
  stepIndex: number;
  currentStep: TourStep | null;
  totalSteps: number;
  steps: TourStep[];
  startTour: (role?: AccountRole, startStep?: number) => void;
  triggerLoginTour: (role: AccountRole) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  skipTour: () => void;
  finishTour: () => void;
  replayTour: (role?: AccountRole) => void;
  activeHelpItem: FeatureHelpItem | null;
  showFeatureHelp: (targetOrItemId: string) => void;
  closeFeatureHelp: () => void;
  hasSeenTour: (role: AccountRole) => boolean;
  openHelpModal: boolean;
  setOpenHelpModal: (open: boolean) => void;
  selectedHelpRole: AccountRole;
  setSelectedHelpRole: (role: AccountRole) => void;
  isFirstVisitForRole: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const pathname = usePathname();

  // Determine active portal role based on URL route and authenticated user
  const determineRoleFromRoute = useCallback((): AccountRole => {
    // If user is not logged in or is visitor, never assign a portal tour role
    if (!currentUser || !currentUser.isLoggedIn || currentUser.role === 'VISITOR') {
      return 'VISITOR';
    }

    // Never treat login or authentication routes as role portals
    if (
      pathname.startsWith('/admin/login') ||
      pathname.startsWith('/auth') ||
      pathname.startsWith('/login')
    ) {
      return 'VISITOR';
    }

    if (pathname.startsWith('/admin') && currentUser.role === 'ADMIN') return 'ADMIN';
    if ((pathname.startsWith('/exporter') || pathname.startsWith('/dashboard/exporter')) && currentUser.role === 'EXPORTER') return 'EXPORTER';
    if ((pathname.startsWith('/importer') || pathname.startsWith('/dashboard/importer')) && currentUser.role === 'IMPORTER') return 'IMPORTER';

    return 'VISITOR';
  }, [pathname, currentUser]);

  const [currentTourRole, setCurrentTourRole] = useState<AccountRole>('VISITOR');
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeHelpItem, setActiveHelpItem] = useState<FeatureHelpItem | null>(null);
  const [openHelpModal, setOpenHelpModal] = useState(false);
  const [selectedHelpRole, setSelectedHelpRole] = useState<AccountRole>('EXPORTER');
  const [isFirstVisitForRole, setIsFirstVisitForRole] = useState(false);

  // Sync role with route and handle automatic tour launch upon login
  useEffect(() => {
    const role = determineRoleFromRoute();
    setCurrentTourRole(role);
    setSelectedHelpRole(role === 'VISITOR' ? 'EXPORTER' : role);

    // If role is VISITOR or user is not logged in, immediately close any active tour
    if (role === 'VISITOR' || !currentUser?.isLoggedIn) {
      setIsOpen(false);
      return;
    }

    // Check if user has seen this role's tour in localStorage
    try {
      const seen = localStorage.getItem(`om365_tour_seen_${role}`);
      setIsFirstVisitForRole(!seen);
    } catch {
      // localStorage fallback
    }

    // Auto-trigger tour ONLY when an actual login occurred for this role
    if (currentUser.role === role) {
      try {
        const pendingRole = sessionStorage.getItem('om365_autotour_pending');

        if (pendingRole === role) {
          sessionStorage.removeItem('om365_autotour_pending');
          sessionStorage.setItem(`om365_autotour_shown_${role}`, 'true');

          const timer = setTimeout(() => {
            setCurrentTourRole(role);
            setStepIndex(0);
            setIsOpen(true);
            setActiveHelpItem(null);
          }, 650);

          return () => clearTimeout(timer);
        }
      } catch (e) {
        // sessionStorage fallback
      }
    }
  }, [pathname, currentUser, determineRoleFromRoute]);

  const steps = TOURS_BY_ROLE[currentTourRole] || TOURS_BY_ROLE.VISITOR;
  const totalSteps = steps.length;
  const currentStep = isOpen && steps[stepIndex] ? steps[stepIndex] : null;

  const hasSeenTour = useCallback((role: AccountRole): boolean => {
    try {
      return localStorage.getItem(`om365_tour_seen_${role}`) === 'true';
    } catch {
      return false;
    }
  }, []);

  const markTourSeen = (role: AccountRole) => {
    try {
      localStorage.setItem(`om365_tour_seen_${role}`, 'true');
      setIsFirstVisitForRole(false);
    } catch {
      // localStorage fallback
    }
  };

  const startTour = useCallback((role?: AccountRole, startStep: number = 0) => {
    if (!currentUser?.isLoggedIn || currentUser.role === 'VISITOR') return;
    const targetRole = role || determineRoleFromRoute();
    if (targetRole === 'VISITOR' || !TOURS_BY_ROLE[targetRole]?.length) return;
    if (currentUser.role !== targetRole) return;
    setCurrentTourRole(targetRole);
    setStepIndex(Math.max(0, Math.min(startStep, (TOURS_BY_ROLE[targetRole] || []).length - 1)));
    setIsOpen(true);
    setActiveHelpItem(null);
  }, [currentUser, determineRoleFromRoute]);

  const triggerLoginTour = useCallback((role: AccountRole) => {
    if (role === 'VISITOR' || !TOURS_BY_ROLE[role]?.length) return;
    try {
      sessionStorage.setItem('om365_autotour_pending', role);
      sessionStorage.removeItem(`om365_autotour_shown_${role}`);
    } catch (e) {
      // ignore
    }
    setCurrentTourRole(role);
    setStepIndex(0);
    setIsOpen(true);
    setActiveHelpItem(null);
  }, []);

  const replayTour = useCallback((role?: AccountRole) => {
    const targetRole = role || currentTourRole;
    if (targetRole === 'VISITOR' || !TOURS_BY_ROLE[targetRole]?.length) return;
    startTour(targetRole, 0);
  }, [currentTourRole, startTour]);

  const nextStep = useCallback(() => {
    setStepIndex((prev) => {
      if (prev < steps.length - 1) {
        return prev + 1;
      } else {
        // Tour reached end
        markTourSeen(currentTourRole);
        setIsOpen(false);
        return prev;
      }
    });
  }, [steps.length, currentTourRole]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToStep = useCallback((index: number) => {
    setStepIndex(Math.max(0, Math.min(index, steps.length - 1)));
  }, [steps.length]);

  const skipTour = useCallback(() => {
    markTourSeen(currentTourRole);
    setIsOpen(false);
  }, [currentTourRole]);

  const finishTour = useCallback(() => {
    markTourSeen(currentTourRole);
    setIsOpen(false);
  }, [currentTourRole]);

  const showFeatureHelp = useCallback((targetOrItemId: string) => {
    // Find feature in catalog by exact targetId or key
    let found = FEATURE_HELP_CATALOG[targetOrItemId];
    if (!found) {
      // Search values
      found = Object.values(FEATURE_HELP_CATALOG).find(
        (item) => item.targetId === targetOrItemId || item.id === targetOrItemId
      ) as FeatureHelpItem;
    }
    if (found) {
      setActiveHelpItem(found);
    }
  }, []);

  const closeFeatureHelp = useCallback(() => {
    setActiveHelpItem(null);
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        isOpen,
        currentTourRole,
        stepIndex,
        currentStep,
        totalSteps,
        steps,
        startTour,
        triggerLoginTour,
        nextStep,
        prevStep,
        goToStep,
        skipTour,
        finishTour,
        replayTour,
        activeHelpItem,
        showFeatureHelp,
        closeFeatureHelp,
        hasSeenTour,
        openHelpModal,
        setOpenHelpModal,
        selectedHelpRole,
        setSelectedHelpRole,
        isFirstVisitForRole,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
