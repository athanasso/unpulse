import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Switch,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { AppSettings, ThemeMode } from '../types/unpulse';
import { StorageService } from '../services/StorageService';
import { BorderRadius, Spacing } from '../constants/theme';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
  const { colors, theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>({
    preferredMode: 'auto',
    theme: 'midnight',
    confirmBeforeUninstall: true,
    keepDataOnUninstall: false,
    showBloatWarnings: true,
    hapticsEnabled: true,
  });

  useEffect(() => {
    if (visible) {
      StorageService.getSettings().then(setSettings);
    }
  }, [visible]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    StorageService.saveSettings(updated);
  };

  const themes: { id: ThemeMode; label: string; icon: string }[] = [
    { id: 'midnight', label: 'Midnight', icon: '🌌' },
    { id: 'dark', label: 'Dark', icon: '🌑' },
    { id: 'cyberpunk', label: 'Cyberpunk', icon: '🔮' },
    { id: 'light', label: 'Light', icon: '☀️' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Theme Selector */}
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>THEME</Text>
            <View style={styles.themeGrid}>
              {themes.map((t) => {
                const isSelected = theme === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    style={[
                      styles.themeCard,
                      {
                        backgroundColor: isSelected ? colors.cardHover : colors.card,
                        borderColor: isSelected ? colors.primary : colors.cardBorder,
                      },
                    ]}
                    onPress={() => {
                      setTheme(t.id);
                      updateSetting('theme', t.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.themeIcon}>{t.icon}</Text>
                    <Text
                      style={[
                        styles.themeLabel,
                        { color: isSelected ? colors.primary : colors.text },
                      ]}
                    >
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* General Preferences */}
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PREFERENCES</Text>
            <View style={[styles.settingGroup, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={styles.settingRow}>
                <View style={styles.settingCol}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Confirm Before Uninstall
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                    Ask for confirmation before deleting apps
                  </Text>
                </View>
                <Switch
                  value={settings.confirmBeforeUninstall}
                  onValueChange={(v) => updateSetting('confirmBeforeUninstall', v)}
                  thumbColor={colors.primary}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

              <View style={styles.settingRow}>
                <View style={styles.settingCol}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Keep App Data (-k Flag)
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                    Retain caches and user data upon uninstall
                  </Text>
                </View>
                <Switch
                  value={settings.keepDataOnUninstall}
                  onValueChange={(v) => updateSetting('keepDataOnUninstall', v)}
                  thumbColor={colors.primary}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

              <View style={styles.settingRow}>
                <View style={styles.settingCol}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Bloatware Warnings
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                    Highlight critical and safe debloat packages
                  </Text>
                </View>
                <Switch
                  value={settings.showBloatWarnings}
                  onValueChange={(v) => updateSetting('showBloatWarnings', v)}
                  thumbColor={colors.primary}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

              <View style={styles.settingRow}>
                <View style={styles.settingCol}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Haptic Feedback
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                    Vibrate on touch and actions
                  </Text>
                </View>
                <Switch
                  value={settings.hapticsEnabled}
                  onValueChange={(v) => updateSetting('hapticsEnabled', v)}
                  thumbColor={colors.primary}
                />
              </View>
            </View>

            {/* App Info Footer */}
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textMuted }]}>
                UnPulse v1.0.0 • Root & Shizuku Powered
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    borderWidth: 1,
    maxHeight: '80%',
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  closeText: {
    fontSize: 16,
  },
  body: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  themeGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  themeCard: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 4,
  },
  themeIcon: {
    fontSize: 18,
  },
  themeLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  settingGroup: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  settingCol: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 11,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  footerText: {
    fontSize: 11,
  },
});

