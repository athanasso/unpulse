import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ExecutionMode, PrivilegeStatus } from '../types/unpulse';
import { BorderRadius, Spacing } from '../constants/theme';

interface ModeSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  currentMode: ExecutionMode;
  status: PrivilegeStatus;
  onSelectMode: (mode: ExecutionMode) => void;
  onRequestRoot: () => void;
  onRequestShizuku: () => void;
}

export const ModeSelectorModal: React.FC<ModeSelectorModalProps> = ({
  visible,
  onClose,
  currentMode,
  status,
  onSelectMode,
  onRequestRoot,
  onRequestShizuku,
}) => {
  const { colors } = useTheme();

  const options: {
    mode: ExecutionMode;
    title: string;
    desc: string;
    badge: string;
    granted: boolean;
    onAction?: () => void;
    actionLabel?: string;
  }[] = [
    {
      mode: 'auto',
      title: 'Auto (Recommended)',
      desc: 'Automatically picks Root if granted, otherwise Shizuku, otherwise Normal.',
      badge: status.rootGranted ? 'Root Active' : status.shizukuGranted ? 'Shizuku Active' : 'Normal Active',
      granted: true,
    },
    {
      mode: 'shizuku',
      title: 'Shizuku Mode (ADB Shell)',
      desc: 'Uninstalls or freezes system apps for user 0 without requiring root or voiding warranty.',
      badge: status.shizukuGranted ? 'Granted' : status.shizukuAvailable ? 'Authorize' : 'Not Running',
      granted: status.shizukuGranted,
      onAction: !status.shizukuGranted ? onRequestShizuku : undefined,
      actionLabel: !status.shizukuGranted ? 'Grant Permission' : undefined,
    },
    {
      mode: 'root',
      title: 'Root Mode (su Daemon)',
      desc: 'Full administrative access. Can completely remove system APKs and clear all private app data.',
      badge: status.rootGranted ? 'Granted' : 'Request Root',
      granted: status.rootGranted,
      onAction: !status.rootGranted ? onRequestRoot : undefined,
      actionLabel: !status.rootGranted ? 'Request Root' : undefined,
    },
    {
      mode: 'normal',
      title: 'Normal Mode (System Fallback)',
      desc: 'Standard Android uninstall dialog. Cannot uninstall system apps.',
      badge: 'Always Available',
      granted: true,
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Execution Mode</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {options.map((opt) => {
              const isSelected = currentMode === opt.mode;
              return (
                <TouchableOpacity
                  key={opt.mode}
                  style={[
                    styles.card,
                    {
                      backgroundColor: isSelected ? colors.cardHover : colors.card,
                      borderColor: isSelected ? colors.primary : colors.cardBorder,
                    },
                  ]}
                  onPress={() => {
                    onSelectMode(opt.mode);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{opt.title}</Text>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: opt.granted
                            ? colors.successSurface
                            : colors.warningSurface,
                          borderColor: opt.granted ? colors.success : colors.warning,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: opt.granted ? colors.success : colors.warning },
                        ]}
                      >
                        {opt.badge}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
                    {opt.desc}
                  </Text>

                  {opt.onAction && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                      onPress={opt.onAction}
                    >
                      <Text style={styles.actionBtnText}>{opt.actionLabel}</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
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
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  container: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    maxHeight: '85%',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  closeText: {
    fontSize: 14,
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
  actionBtn: {
    marginTop: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#070B14',
    fontSize: 11,
    fontWeight: '700',
  },
});

