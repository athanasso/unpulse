import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { AppInfo, ExecutionMode } from '../types/unpulse';
import { UnPulseBridge } from '../native/UnPulseBridge';
import { BorderRadius, Spacing } from '../constants/theme';

interface AppDetailModalProps {
  app: AppInfo | null;
  mode: ExecutionMode;
  visible: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export const AppDetailModal: React.FC<AppDetailModalProps> = ({
  app,
  mode,
  visible,
  onClose,
  onActionComplete,
}) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [keepData, setKeepData] = useState(false);

  if (!app) return null;

  const formatDate = (timestamp: number) => {
    if (!timestamp || timestamp <= 0) return 'Pre-installed';
    return new Date(timestamp).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatSize = (bytes: number): string => {
    if (bytes <= 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1000) {
      return (mb / 1024).toFixed(1) + ' GB';
    }
    return mb.toFixed(1) + ' MB';
  };

  const handleUninstall = () => {
    Alert.alert(
      'Uninstall App',
      `Are you sure you want to uninstall ${app.appName} (${app.packageName})?${
        app.isSystemApp
          ? '\n\nNote: For system apps, this uninstalls for the current user (user 0) via ' +
            mode.toUpperCase() +
            '. You can restore it later.'
          : ''
      }`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Uninstall',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await UnPulseBridge.uninstallApp(app.packageName, mode, keepData);
              if (res.success) {
                Alert.alert('Success', `Uninstalled ${app.appName} (${res.effectiveMode})`);
                onActionComplete();
                onClose();
              } else {
                Alert.alert('Error', res.message || 'Uninstall failed.');
              }
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Uninstall failed.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleToggleFreeze = async () => {
    setLoading(true);
    try {
      const res = app.isEnabled
        ? await UnPulseBridge.freezeApp(app.packageName, mode)
        : await UnPulseBridge.unfreezeApp(app.packageName, mode);

      if (res.success) {
        Alert.alert('Success', `${app.isEnabled ? 'Frozen' : 'Unfrozen'} ${app.appName}`);
        onActionComplete();
        onClose();
      } else {
        Alert.alert('Error', res.message || 'Freeze/unfreeze failed.');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const res = await UnPulseBridge.restoreSystemApp(app.packageName, mode);
      if (res.success) {
        Alert.alert('Success', `Restored ${app.appName}`);
        onActionComplete();
        onClose();
      } else {
        Alert.alert('Error', res.message || 'Restore failed.');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear App Data',
      `This will wipe all data, cache, and settings for ${app.appName}. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await UnPulseBridge.clearAppData(app.packageName, mode);
              if (res.success) {
                Alert.alert('Success', `Data wiped for ${app.appName}`);
                onActionComplete();
              } else {
                Alert.alert('Error', res.message || 'Failed to clear data');
              }
            } catch (e: any) {
              Alert.alert('Error', e.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleForceStop = async () => {
    setLoading(true);
    try {
      const res = await UnPulseBridge.forceStopApp(app.packageName, mode);
      if (res.success) {
        Alert.alert('Success', `Force stopped ${app.appName}`);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportApk = async () => {
    setLoading(true);
    try {
      await UnPulseBridge.exportApk(app.packageName);
    } catch (e: any) {
      Alert.alert('Export Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.appHeaderRow}>
              <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
                {app.iconUri ? (
                  <Image source={{ uri: app.iconUri }} style={styles.appIcon} />
                ) : (
                  <Text style={[styles.letterText, { color: colors.primary }]}>
                    {app.appName.charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.titleCol}>
                <Text style={[styles.appName, { color: colors.text }]} numberOfLines={1}>
                  {app.appName}
                </Text>
                <Text style={[styles.packageName, { color: colors.textSecondary }]} numberOfLines={1}>
                  {app.packageName}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={[styles.closeText, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Bloatware Banner */}
            {app.isBloatware && (
              <View
                style={[
                  styles.bloatBanner,
                  {
                    backgroundColor:
                      app.bloatwareRisk === 'danger'
                        ? colors.dangerSurface
                        : app.bloatwareRisk === 'caution'
                        ? colors.warningSurface
                        : colors.successSurface,
                    borderColor:
                      app.bloatwareRisk === 'danger'
                        ? colors.danger
                        : app.bloatwareRisk === 'caution'
                        ? colors.warning
                        : colors.success,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.bloatTitle,
                    {
                      color:
                        app.bloatwareRisk === 'danger'
                          ? colors.danger
                          : app.bloatwareRisk === 'caution'
                          ? colors.warning
                          : colors.success,
                    },
                  ]}
                >
                  {app.bloatwareRisk === 'safe'
                    ? '🟢 Safe Debloat Candidate'
                    : app.bloatwareRisk === 'caution'
                    ? '🟡 Caution: Read Description'
                    : '🔴 Critical Core System App'}
                </Text>
                <Text style={[styles.bloatDesc, { color: colors.text }]}>
                  {app.bloatwareDescription}
                </Text>
              </View>
            )}

            {/* Properties Grid */}
            <View style={[styles.infoGrid, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Version</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {app.versionName} ({app.versionCode})
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Type</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {app.isSystemApp ? 'System Application' : 'User Installed'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>APK Size</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{formatSize(app.sizeBytes)}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Status</Text>
                <Text
                  style={[
                    styles.infoValue,
                    { color: app.isEnabled ? colors.success : colors.frozen },
                  ]}
                >
                  {app.isUninstalledForUser
                    ? 'Uninstalled (User 0)'
                    : app.isEnabled
                    ? 'Active'
                    : 'Frozen / Disabled'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Installed</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {formatDate(app.installTime)}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>APK Path</Text>
                <Text style={[styles.infoValueSmall, { color: colors.textMuted }]} numberOfLines={2}>
                  {app.apkPath || 'N/A'}
                </Text>
              </View>
            </View>

            {/* Action Buttons Grid */}
            <View style={styles.actionGrid}>
              {!app.isUninstalledForUser && (
                <>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={() => UnPulseBridge.launchApp(app.packageName)}
                  >
                    <Ionicons name="open-outline" size={18} color={colors.text} style={styles.actionBtnIcon} />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>Launch</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={() => UnPulseBridge.openAppDetails(app.packageName)}
                  >
                    <Ionicons name="information-circle-outline" size={18} color={colors.text} style={styles.actionBtnIcon} />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>System Info</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={handleToggleFreeze}
                  >
                    <Ionicons
                      name={app.isEnabled ? 'snow-outline' : 'sunny-outline'}
                      size={18}
                      color={colors.text}
                      style={styles.actionBtnIcon}
                    />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>
                      {app.isEnabled ? 'Freeze' : 'Unfreeze'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={handleForceStop}
                  >
                    <Ionicons name="stop-circle-outline" size={18} color={colors.danger} style={styles.actionBtnIcon} />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>Force Stop</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={handleClearData}
                  >
                    <Ionicons name="trash-bin-outline" size={18} color={colors.text} style={styles.actionBtnIcon} />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>Clear Data</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    onPress={handleExportApk}
                  >
                    <Ionicons name="archive-outline" size={18} color={colors.text} style={styles.actionBtnIcon} />
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>Export APK</Text>
                  </TouchableOpacity>
                </>
              )}

              {app.isUninstalledForUser && (
                <TouchableOpacity
                  style={[styles.restoreBtn, { backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
                  onPress={handleRestore}
                >
                  <Ionicons name="refresh-outline" size={16} color="#070B14" />
                  <Text style={styles.restoreBtnText}>Restore System App (install-existing)</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Uninstall Section */}
            {!app.isUninstalledForUser && (
              <View style={[styles.uninstallSection, { borderColor: colors.dangerSurface }]}>
                <TouchableOpacity
                  style={[styles.keepDataRow]}
                  onPress={() => setKeepData(!keepData)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.keepDataCheckbox,
                      {
                        backgroundColor: keepData ? colors.primary : 'transparent',
                        borderColor: keepData ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    {keepData && <Text style={styles.keepDataCheckmark}>✓</Text>}
                  </View>
                  <Text style={[styles.keepDataText, { color: colors.textSecondary }]}>
                    Keep app data & cache (-k flag)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.uninstallBtn, { backgroundColor: colors.danger }]}
                  onPress={handleUninstall}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="trash-outline" size={16} color="#FFF" />
                      <Text style={styles.uninstallBtnText}>
                        Uninstall App ({mode.toUpperCase()})
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    borderWidth: 1,
    maxHeight: '88%',
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  appHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    overflow: 'hidden',
  },
  appIcon: {
    width: 48,
    height: 48,
  },
  letterText: {
    fontSize: 20,
    fontWeight: '800',
  },
  titleCol: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
  },
  packageName: {
    fontSize: 11,
  },
  closeButton: {
    padding: Spacing.sm,
  },
  closeText: {
    fontSize: 16,
  },
  body: {
    padding: Spacing.lg,
  },
  bloatBanner: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  bloatTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  bloatDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  infoGrid: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoValueSmall: {
    fontSize: 10,
    maxWidth: '65%',
    textAlign: 'right',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  actionBtn: {
    width: '31%',
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 4,
  },
  actionBtnIcon: {
    fontSize: 18,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  restoreBtn: {
    width: '100%',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  restoreBtnText: {
    color: '#070B14',
    fontSize: 13,
    fontWeight: '700',
  },
  uninstallSection: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  keepDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  keepDataCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepDataCheckmark: {
    color: '#070B14',
    fontSize: 11,
    fontWeight: '800',
  },
  keepDataText: {
    fontSize: 12,
  },
  uninstallBtn: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uninstallBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

