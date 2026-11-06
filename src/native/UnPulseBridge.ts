import { NativeModules, Platform } from 'react-native';
import {
  AppInfo,
  ActionResult,
  ExecutionMode,
  PrivilegeStatus,
} from '../types/unpulse';
import { findDebloatInfo } from '../constants/debloatRules';

const { UnPulseModule } = NativeModules;

// Mock data for development outside of native Android container (e.g. Expo Go / Web)
const MOCK_APPS: AppInfo[] = [
  {
    packageName: 'com.facebook.katana',
    appName: 'Facebook',
    versionName: '450.0.0.32',
    versionCode: 450000032,
    isSystemApp: true,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/system/app/Facebook/Facebook.apk',
    sizeBytes: 84500000,
    installTime: Date.now() - 86400000 * 30,
    updateTime: Date.now() - 86400000 * 5,
    isBloatware: true,
    bloatwareCategory: 'meta',
    bloatwareRisk: 'safe',
    bloatwareDescription: 'Pre-installed Facebook client.',
  },
  {
    packageName: 'com.facebook.appmanager',
    appName: 'Facebook App Manager',
    versionName: '1.2.0',
    versionCode: 120,
    isSystemApp: true,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/system/priv-app/FBAppManager/FBAppManager.apk',
    sizeBytes: 12400000,
    installTime: Date.now() - 86400000 * 30,
    updateTime: Date.now() - 86400000 * 30,
    isBloatware: true,
    bloatwareCategory: 'meta',
    bloatwareRisk: 'safe',
    bloatwareDescription: 'Tracks installations and updates for Meta ecosystem apps.',
  },
  {
    packageName: 'com.samsung.android.bixby.agent',
    appName: 'Bixby Voice Agent',
    versionName: '3.3.40',
    versionCode: 334000,
    isSystemApp: true,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/system/priv-app/Bixby/Bixby.apk',
    sizeBytes: 42000000,
    installTime: Date.now() - 86400000 * 60,
    updateTime: Date.now() - 86400000 * 10,
    isBloatware: true,
    bloatwareCategory: 'samsung',
    bloatwareRisk: 'safe',
    bloatwareDescription: 'Samsung Bixby voice assistant service.',
  },
  {
    packageName: 'com.google.android.apps.tachyon',
    appName: 'Google Meet',
    versionName: '224.0.0',
    versionCode: 2240000,
    isSystemApp: true,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/product/app/Duo/Duo.apk',
    sizeBytes: 31200000,
    installTime: Date.now() - 86400000 * 45,
    updateTime: Date.now() - 86400000 * 2,
    isBloatware: true,
    bloatwareCategory: 'google',
    bloatwareRisk: 'safe',
    bloatwareDescription: 'Pre-installed video calling app.',
  },
  {
    packageName: 'com.spotify.music',
    appName: 'Spotify',
    versionName: '8.9.12',
    versionCode: 891200,
    isSystemApp: false,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/data/app/com.spotify.music/base.apk',
    sizeBytes: 68400000,
    installTime: Date.now() - 86400000 * 20,
    updateTime: Date.now() - 86400000 * 1,
    isBloatware: false,
  },
  {
    packageName: 'org.telegram.messenger',
    appName: 'Telegram',
    versionName: '10.8.2',
    versionCode: 42800,
    isSystemApp: false,
    isEnabled: true,
    isSuspended: false,
    isUninstalledForUser: false,
    apkPath: '/data/app/org.telegram.messenger/base.apk',
    sizeBytes: 74200000,
    installTime: Date.now() - 86400000 * 90,
    updateTime: Date.now() - 86400000 * 3,
    isBloatware: false,
  },
];

let mockAppStore = [...MOCK_APPS];

export class UnPulseBridge {
  static isNativeAvailable(): boolean {
    return Platform.OS === 'android' && !!UnPulseModule;
  }

  static async getExecutionStatus(): Promise<PrivilegeStatus> {
    if (this.isNativeAvailable()) {
      try {
        return await UnPulseModule.getExecutionStatus();
      } catch (e) {
        console.warn('Native getExecutionStatus failed:', e);
      }
    }
    return {
      rootAvailable: false,
      rootGranted: false,
      shizukuAvailable: true,
      shizukuGranted: true,
      shizukuVersion: 13,
    };
  }

  static async requestRootPermission(): Promise<boolean> {
    if (this.isNativeAvailable()) {
      try {
        return await UnPulseModule.requestRootPermission();
      } catch (e) {
        console.warn('Native requestRootPermission failed:', e);
        return false;
      }
    }
    return true;
  }

  static async requestShizukuPermission(): Promise<boolean> {
    if (this.isNativeAvailable()) {
      try {
        return await UnPulseModule.requestShizukuPermission();
      } catch (e) {
        console.warn('Native requestShizukuPermission failed:', e);
        return false;
      }
    }
    return true;
  }

  static async getInstalledApps(includeSystem: boolean = true): Promise<AppInfo[]> {
    let rawList: AppInfo[] = [];
    if (this.isNativeAvailable()) {
      try {
        rawList = await UnPulseModule.getInstalledApps(includeSystem);
      } catch (e) {
        console.warn('Native getInstalledApps failed:', e);
        rawList = mockAppStore;
      }
    } else {
      rawList = mockAppStore;
    }

    // Enrich with debloat classification
    return rawList.map((app) => {
      const debloat = findDebloatInfo(app.packageName);
      if (debloat) {
        return {
          ...app,
          isBloatware: true,
          bloatwareCategory: debloat.category,
          bloatwareRisk: debloat.risk,
          bloatwareDescription: debloat.description,
        };
      }
      return app;
    });
  }

  static async getUninstalledSystemApps(mode: ExecutionMode = 'auto'): Promise<AppInfo[]> {
    if (this.isNativeAvailable()) {
      try {
        const list: AppInfo[] = await UnPulseModule.getUninstalledSystemApps(mode);
        return list.map((app) => {
          const debloat = findDebloatInfo(app.packageName);
          return {
            ...app,
            isBloatware: !!debloat,
            bloatwareCategory: debloat?.category,
            bloatwareRisk: debloat?.risk,
            bloatwareDescription: debloat?.description,
          };
        });
      } catch (e) {
        console.warn('Native getUninstalledSystemApps failed:', e);
      }
    }
    return [];
  }

  static async uninstallApp(
    packageName: string,
    mode: ExecutionMode = 'auto',
    keepData: boolean = false
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.uninstallApp(packageName, mode, keepData);
    }
    // Mock simulation
    mockAppStore = mockAppStore.filter((a) => a.packageName !== packageName);
    return { success: true, effectiveMode: 'shizuku', message: 'Success (Mock)' };
  }

  static async freezeApp(
    packageName: string,
    mode: ExecutionMode = 'auto'
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.freezeApp(packageName, mode);
    }
    // Mock simulation
    mockAppStore = mockAppStore.map((a) =>
      a.packageName === packageName ? { ...a, isEnabled: false } : a
    );
    return { success: true, effectiveMode: 'shizuku', message: 'Disabled package (Mock)' };
  }

  static async unfreezeApp(
    packageName: string,
    mode: ExecutionMode = 'auto'
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.unfreezeApp(packageName, mode);
    }
    // Mock simulation
    mockAppStore = mockAppStore.map((a) =>
      a.packageName === packageName ? { ...a, isEnabled: true } : a
    );
    return { success: true, effectiveMode: 'shizuku', message: 'Enabled package (Mock)' };
  }

  static async restoreSystemApp(
    packageName: string,
    mode: ExecutionMode = 'auto'
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.restoreSystemApp(packageName, mode);
    }
    return { success: true, effectiveMode: 'shizuku', message: 'Restored system package (Mock)' };
  }

  static async clearAppData(
    packageName: string,
    mode: ExecutionMode = 'auto'
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.clearAppData(packageName, mode);
    }
    return { success: true, effectiveMode: 'shizuku', message: 'Success' };
  }

  static async forceStopApp(
    packageName: string,
    mode: ExecutionMode = 'auto'
  ): Promise<ActionResult> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.forceStopApp(packageName, mode);
    }
    return { success: true, effectiveMode: 'shizuku', message: 'Success' };
  }

  static async openAppDetails(packageName: string): Promise<boolean> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.openAppDetails(packageName);
    }
    return true;
  }

  static async launchApp(packageName: string): Promise<boolean> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.launchApp(packageName);
    }
    return true;
  }

  static async exportApk(packageName: string): Promise<string> {
    if (this.isNativeAvailable()) {
      return await UnPulseModule.exportApk(packageName);
    }
    return '/mock/path/' + packageName + '.apk';
  }
}

