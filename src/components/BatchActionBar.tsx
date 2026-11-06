import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FilterCategory } from '../types/unpulse';
import { BorderRadius, Spacing } from '../constants/theme';

interface BatchActionBarProps {
  selectedCount: number;
  activeTab: FilterCategory;
  onBatchFreeze: () => void;
  onBatchUninstall: () => void;
  onBatchRestore: () => void;
  onDeselectAll: () => void;
}

export const BatchActionBar: React.FC<BatchActionBarProps> = ({
  selectedCount,
  activeTab,
  onBatchFreeze,
  onBatchUninstall,
  onBatchRestore,
  onDeselectAll,
}) => {
  const { colors } = useTheme();

  if (selectedCount === 0) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.leftCol}>
        <Text style={[styles.countText, { color: colors.text }]}>
          {selectedCount} Selected
        </Text>
        <TouchableOpacity onPress={onDeselectAll}>
          <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Clear</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsRow}>
        {activeTab === 'uninstalled' ? (
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={onBatchRestore}
          >
            <Text style={styles.btnText}>♻️ Restore</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.frozenSurface, borderColor: colors.frozen, borderWidth: 1 }]}
              onPress={onBatchFreeze}
            >
              <Text style={[styles.btnText, { color: colors.frozen }]}>❄️ Freeze</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.danger }]}
              onPress={onBatchUninstall}
            >
              <Text style={[styles.btnText, { color: '#FFF' }]}>🗑️ Uninstall</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.lg,
    right: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  countText: {
    fontSize: 13,
    fontWeight: '800',
  },
  cancelText: {
    fontSize: 11,
    textDecorationLine: 'underline',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  btn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});

