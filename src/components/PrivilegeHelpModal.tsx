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
import { BorderRadius, Spacing } from '../constants/theme';

interface PrivilegeHelpModalProps {
  visible: boolean;
  onClose: () => void;
  onRequestShizuku: () => void;
  onRequestRoot: () => void;
}

export const PrivilegeHelpModal: React.FC<PrivilegeHelpModalProps> = ({
  visible,
  onClose,
  onRequestShizuku,
  onRequestRoot,
}) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Privileges & Debloating Guide</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Shizuku Section */}
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.primary }]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionEmoji}>🛡️</Text>
                <View>
                  <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                    Shizuku (No Root Required)
                  </Text>
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    Safe, reversible system app manager via ADB
                  </Text>
                </View>
              </View>

              <Text style={[styles.desc, { color: colors.text }]}>
                Shizuku runs an on-device ADB shell daemon. It grants UnPulse permissions to
                freeze and uninstall OEM & carrier bloatware without unlocking the bootloader or
                voiding warranty.
              </Text>

              <View style={styles.steps}>
                <Text style={[styles.stepItem, { color: colors.textSecondary }]}>
                  1. Install the <Text style={{ color: colors.primary, fontWeight: '700' }}>Shizuku</Text> app from Play Store or GitHub.
                </Text>
                <Text style={[styles.stepItem, { color: colors.textSecondary }]}>
                  2. Enable <Text style={{ color: colors.text, fontWeight: '600' }}>Developer Options</Text> and <Text style={{ color: colors.text, fontWeight: '600' }}>Wireless Debugging</Text>.
                </Text>
                <Text style={[styles.stepItem, { color: colors.textSecondary }]}>
                  3. Open Shizuku, pair via notification code, and tap <Text style={{ color: colors.text, fontWeight: '600' }}>Start</Text>.
                </Text>
                <Text style={[styles.stepItem, { color: colors.textSecondary }]}>
                  4. Return here and tap Authorize Shizuku.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  onRequestShizuku();
                  onClose();
                }}
              >
                <Text style={styles.actionBtnText}>Authorize Shizuku Permission</Text>
              </TouchableOpacity>
            </View>

            {/* Root Section */}
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.danger }]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionEmoji}>⚡</Text>
                <View>
                  <Text style={[styles.sectionTitle, { color: colors.danger }]}>
                    Root Access (su Daemon)
                  </Text>
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    Full system administrative access
                  </Text>
                </View>
              </View>

              <Text style={[styles.desc, { color: colors.text }]}>
                Works with Magisk, KernelSU, or APatch. Allows direct package removal, complete data
                wipe, and system modification.
              </Text>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.danger }]}
                onPress={() => {
                  onRequestRoot();
                  onClose();
                }}
              >
                <Text style={[styles.actionBtnText, { color: '#FFF' }]}>
                  Request Superuser Access
                </Text>
              </TouchableOpacity>
            </View>

            {/* Safety & Restoration Note */}
            <View style={[styles.faqCard, { backgroundColor: colors.cardHover }]}>
              <Text style={[styles.faqTitle, { color: colors.success }]}>
                ♻️ Safe Restoration Guarantee
              </Text>
              <Text style={[styles.faqDesc, { color: colors.textSecondary }]}>
                When uninstalling a system app via Shizuku or Root user 0, the underlying APK in
                `/system/app` is never lost. You can reinstall and restore any debloated app at any
                time from the <Text style={{ color: colors.text, fontWeight: '700' }}>Uninstalled</Text> tab.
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
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    borderWidth: 1,
    maxHeight: '85%',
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
  section: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  sectionEmoji: {
    fontSize: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  sectionSubtitle: {
    fontSize: 11,
  },
  desc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: Spacing.sm,
  },
  steps: {
    gap: 4,
    marginBottom: Spacing.md,
  },
  stepItem: {
    fontSize: 11,
    lineHeight: 16,
  },
  actionBtn: {
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '700',
  },
  faqCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  faqTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  faqDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
});

