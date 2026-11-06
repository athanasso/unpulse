import { ThemeMode } from '../types/unpulse';

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  cardBorder: string;
  cardHover: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  accent: string;
  danger: string;
  dangerSurface: string;
  warning: string;
  warningSurface: string;
  success: string;
  successSurface: string;
  info: string;
  infoSurface: string;
  frozen: string;
  frozenSurface: string;
  navBackground: string;
  navBorder: string;
  inputBackground: string;
  inputBorder: string;
  statusBar: 'light' | 'dark';
}

export const THEMES: Record<ThemeMode, ThemeColors> = {
  midnight: {
    background: '#070B14',
    surface: '#0B132B',
    card: '#0E172E',
    cardBorder: '#1A294A',
    cardHover: '#142244',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    primary: '#38BDF8',
    primaryHover: '#0284C7',
    accent: '#818CF8',
    danger: '#F43F5E',
    dangerSurface: 'rgba(244, 63, 94, 0.12)',
    warning: '#F59E0B',
    warningSurface: 'rgba(245, 158, 11, 0.12)',
    success: '#10B981',
    successSurface: 'rgba(16, 185, 129, 0.12)',
    info: '#06B6D4',
    infoSurface: 'rgba(6, 182, 212, 0.12)',
    frozen: '#67E8F9',
    frozenSurface: 'rgba(103, 232, 249, 0.12)',
    navBackground: '#090F1F',
    navBorder: '#1E293B',
    inputBackground: '#0F172A',
    inputBorder: '#334155',
    statusBar: 'light',
  },
  dark: {
    background: '#0F172A',
    surface: '#1E293B',
    card: '#1E293B',
    cardBorder: '#334155',
    cardHover: '#283548',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    primary: '#60A5FA',
    primaryHover: '#3B82F6',
    accent: '#A78BFA',
    danger: '#EF4444',
    dangerSurface: 'rgba(239, 68, 68, 0.12)',
    warning: '#EAB308',
    warningSurface: 'rgba(234, 179, 8, 0.12)',
    success: '#22C55E',
    successSurface: 'rgba(34, 197, 94, 0.12)',
    info: '#38BDF8',
    infoSurface: 'rgba(56, 189, 248, 0.12)',
    frozen: '#38BDF8',
    frozenSurface: 'rgba(56, 189, 248, 0.12)',
    navBackground: '#131D31',
    navBorder: '#1E293B',
    inputBackground: '#1E293B',
    inputBorder: '#334155',
    statusBar: 'light',
  },
  cyberpunk: {
    background: '#0A0612',
    surface: '#170E28',
    card: '#1D1233',
    cardBorder: '#381E66',
    cardHover: '#2A1A4A',
    text: '#F5F3FF',
    textSecondary: '#C4B5FD',
    textMuted: '#8B5CF6',
    primary: '#F43F5E',
    primaryHover: '#E11D48',
    accent: '#06B6D4',
    danger: '#FF0055',
    dangerSurface: 'rgba(255, 0, 85, 0.16)',
    warning: '#FACC15',
    warningSurface: 'rgba(250, 204, 21, 0.16)',
    success: '#10E396',
    successSurface: 'rgba(16, 227, 150, 0.16)',
    info: '#00F0FF',
    infoSurface: 'rgba(0, 240, 255, 0.16)',
    frozen: '#00F0FF',
    frozenSurface: 'rgba(0, 240, 255, 0.16)',
    navBackground: '#0F091C',
    navBorder: '#2E1954',
    inputBackground: '#1A0F2E',
    inputBorder: '#4C2882',
    statusBar: 'light',
  },
  light: {
    background: '#F8FAFC',
    surface: '#F1F5F9',
    card: '#FFFFFF',
    cardBorder: '#E2E8F0',
    cardHover: '#F1F5F9',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    primary: '#0284C7',
    primaryHover: '#0369A1',
    accent: '#6366F1',
    danger: '#E11D48',
    dangerSurface: 'rgba(225, 29, 72, 0.08)',
    warning: '#D97706',
    warningSurface: 'rgba(217, 119, 6, 0.08)',
    success: '#059669',
    successSurface: 'rgba(5, 150, 105, 0.08)',
    info: '#0891B2',
    infoSurface: 'rgba(8, 145, 178, 0.08)',
    frozen: '#0284C7',
    frozenSurface: 'rgba(2, 132, 199, 0.08)',
    navBackground: '#FFFFFF',
    navBorder: '#E2E8F0',
    inputBackground: '#F8FAFC',
    inputBorder: '#CBD5E1',
    statusBar: 'dark',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
};

