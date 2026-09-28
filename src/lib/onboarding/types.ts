export type AccountRole = 'EXPORTER' | 'IMPORTER' | 'ADMIN' | 'VISITOR';

export interface TourStep {
  id: string;
  targetId: string; // DOM ID (without #)
  role: AccountRole;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  proTipEn?: string;
  proTipAr?: string;
  icon?: string;
  route?: string;
  badgeEn?: string;
  badgeAr?: string;
  actionTextEn?: string;
  actionTextAr?: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
}

export interface FeatureHelpItem {
  id: string;
  targetId: string;
  role: AccountRole;
  nameEn: string;
  nameAr: string;
  categoryEn: string;
  categoryAr: string;
  purposeEn: string;
  purposeAr: string;
  capabilitiesEn: string[];
  capabilitiesAr: string[];
  proTipEn: string;
  proTipAr: string;
  route: string;
  badgeEn?: string;
  badgeAr?: string;
}
