import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { PrivilegeStatus, ExecutionMode } from '../types/unpulse';
import { BorderRadius, Spacing } from '../constants/theme';

interface HeaderProps {
  status: PrivilegeStatus;
  mode: ExecutionMode;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenModeSelector: () => void;
  onOpenPrivilegeHelp: () => void;
  onOpenSettings: () => void;
  batchMode: boolean;
  onToggleBatchMode: () => void;
  selectedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  mode,
  searchQuery,
  onSearchChange,
  onOpenModeSelector,
  onOpenPrivilegeHelp,
  onOpenSettings,
  batchMode,
  onToggleBatchMode,
  selectedCount,
}) => {
  const { colors } = useTheme();

  const getModeLabel = () => {
    switch (mode) {
      case 'root':
        return 'ROOT';
      case 'shizuku':
        return 'SHIZUKU';
      case 'normal':
        return 'NORMAL';
      default:
        return 'AUTO';
    }
  };

  const getModeColor = () => {
    switch (mode) {
      case 'root':
        return colors.danger;
      case 'shizuku':
        return colors.primary;
      case 'normal':
        return colors.warning;
      default:
        return colors.accent;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.navBackground, borderBottomColor: colors.navBorder }]}>
      {/* Top Bar */}
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <Text style={[styles.brandTitle, { color: colors.text }]}>
            ⚡ Un<Text style={{ color: colors.primary }}>Pulse</Text>
          </Text>
          <TouchableOpacity
            style={[styles.modeChip, { borderColor: getModeColor(), backgroundColor: colors.surface }]}
            onPress={onOpenModeSelector}
            activeOpacity={0.7}
          >
            <View style={[styles.modeDot, { backgroundColor: getModeColor() }]} />
            <Text style={[styles.modeChipText, { color: getModeColor() }]}>{getModeLabel()}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          {/* Shizuku Badge */}
          <TouchableOpacity
            style={[
              styles.privilegePill,
              {
                backgroundColor: status.shizukuGranted
                  ? colors.successSurface
                  : colors.surface,
                borderColor: status.shizukuGranted ? colors.success : colors.cardBorder,
              },
            ]}
            onPress={onOpenPrivilegeHelp}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.privilegeText,
                { color: status.shizukuGranted ? colors.success : colors.textMuted },
              ]}
            >
              🛡️ {status.shizukuGranted ? 'Shizuku' : 'No Shizuku'}
            </Text>
          </TouchableOpacity>

          {/* Root Badge */}
          <TouchableOpacity
            style={[
              styles.privilegePill,
              {
                backgroundColor: status.rootGranted
                  ? colors.dangerSurface
                  : colors.surface,
                borderColor: status.rootGranted ? colors.danger : colors.cardBorder,
              },
            ]}
            onPress={onOpenPrivilegeHelp}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.privilegeText,
                { color: status.rootGranted ? colors.danger : colors.textMuted },
              ]}
            >
              ⚡ {status.rootGranted ? 'Root' : 'No Root'}
            </Text>
          </TouchableOpacity>

          {/* Batch Mode Toggle */}
          <TouchableOpacity
            style={[
              styles.iconButton,
              {
                backgroundColor: batchMode ? colors.primary : colors.surface,
                borderColor: batchMode ? colors.primary : colors.cardBorder,
              },
            ]}
            onPress={onToggleBatchMode}
            activeOpacity={0.7}
          >
            <Text style={[styles.iconButtonText, { color: batchMode ? '#000' : colors.text }]}>
              {batchMode ? `✓ (${selectedCount})` : '☑'}
            </Text>
          </TouchableOpacity>

          {/* Settings */}
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            onPress={onOpenSettings}
            activeOpacity={0.7}
          >
            <Text style={[styles.iconButtonText, { color: colors.text }]}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Input */}
      <View style={[styles.searchBox, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search by app name or package (e.g. bixby, facebook)..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => onSearchChange('')} style={styles.clearSearch}>
            <Text style={[styles.clearSearchText, { color: colors.textMuted }]}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: 4,
  },
  modeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  modeChipText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  privilegePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  privilegeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
  },
  clearSearch: {
    padding: Spacing.xs,
  },
  clearSearchText: {
    fontSize: 12,
  },
});

