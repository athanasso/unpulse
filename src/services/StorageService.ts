import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types/unpulse';

const STORAGE_KEY = '@unpulse_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  preferredMode: 'auto',
  theme: 'midnight',
  confirmBeforeUninstall: true,
  keepDataOnUninstall: false,
  showBloatWarnings: true,
  hapticsEnabled: true,
};

export class StorageService {
  private static cachedSettings: AppSettings | null = null;

  static async getSettings(): Promise<AppSettings> {
    if (this.cachedSettings) return this.cachedSettings;
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const loaded: AppSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
        this.cachedSettings = loaded;
        return loaded;
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
    const fallback: AppSettings = { ...DEFAULT_SETTINGS };
    this.cachedSettings = fallback;
    return fallback;
  }

  static async saveSettings(settings: AppSettings): Promise<void> {
    this.cachedSettings = settings;
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }
}

