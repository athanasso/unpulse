export type ExecutionMode = 'auto' | 'shizuku' | 'root' | 'normal';
export type EffectiveMode = 'shizuku' | 'root' | 'normal';

export interface PrivilegeStatus {
  rootAvailable: boolean;
  rootGranted: boolean;
  shizukuAvailable: boolean;
  shizukuGranted: boolean;
  shizukuVersion: number;
}

export type BloatCategory =
  | 'samsung'
  | 'xiaomi'
  | 'google'
  | 'meta'
  | 'carrier'
  | 'telemetry'
  | 'other';

export type BloatRisk = 'safe' | 'caution' | 'danger';

export interface AppInfo {
  packageName: string;
  appName: string;
  versionName: string;
  versionCode: number;
  isSystemApp: boolean;
  isEnabled: boolean;
  isSuspended: boolean;
  isUninstalledForUser: boolean;
  apkPath: string;
  sizeBytes: number;
  installTime: number;
  updateTime: number;
  iconUri?: string;
  isBloatware?: boolean;
  bloatwareCategory?: BloatCategory;
  bloatwareRisk?: BloatRisk;
  bloatwareDescription?: string;
}

export type FilterCategory = 'all' | 'user' | 'system' | 'bloat' | 'frozen' | 'uninstalled';

export type SortOption = 'name' | 'size' | 'date' | 'package';
export type SortDirection = 'asc' | 'desc';

export type ThemeMode = 'midnight' | 'dark' | 'cyberpunk' | 'light';

export interface AppSettings {
  preferredMode: ExecutionMode;
  theme: ThemeMode;
  confirmBeforeUninstall: boolean;
  keepDataOnUninstall: boolean;
  showBloatWarnings: boolean;
  hapticsEnabled: boolean;
}

export interface ActionResult {
  success: boolean;
  message?: string;
  effectiveMode: EffectiveMode;
}

