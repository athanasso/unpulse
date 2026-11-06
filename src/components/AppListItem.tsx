import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { AppInfo } from '../types/unpulse';
import { BorderRadius, Spacing } from '../constants/theme';

interface AppListItemProps {
  app: AppInfo;
  onPress: (app: AppInfo) => void;
  batchMode: boolean;
  isSelected: boolean;
  onToggleSelect: (app: AppInfo) => void;
}

export const AppListItem: React.FC<AppListItemProps> = ({
  app,
  onPress,
  batchMode,
  isSelected,
  onToggleSelect,
}) => {
  const { colors } = useTheme();

  const formatSize = (bytes: number): string => {
    if (bytes <= 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1000) {
      return (mb / 1024).toFixed(1) + ' GB';
    }
    return mb.toFixed(1) + ' MB';
  };

  const getRiskColor = () => {
    switch (app.bloatwareRisk) {
      case 'danger':
        return colors.danger;
      case 'caution':
        return colors.warning;
      case 'safe':
        return colors.success;
      default:
        return colors.primary;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isSelected ? colors.surface : colors.card,
          borderColor: isSelected ? colors.primary : colors.cardBorder,
        },
      ]}
      onPress={() => {
        if (batchMode) {
          onToggleSelect(app);
        } else {
          onPress(app);
        }
      }}
      onLongPress={() => onToggleSelect(app)}
      activeOpacity={0.7}
    >
      {/* Batch Select Checkbox */}
      {batchMode && (
        <TouchableOpacity
          style={[
            styles.checkbox,
            {
              backgroundColor: isSelected ? colors.primary : 'transparent',
              borderColor: isSelected ? colors.primary : colors.cardBorder,
            },
          ]}
          onPress={() => onToggleSelect(app)}
        >
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>
      )}

      {/* App Icon */}
      <View style={[styles.iconContainer, { backgroundColor: colors.surface }]}>
        {app.iconUri ? (
          <Image source={{ uri: app.iconUri }} style={styles.appIcon} />
        ) : (
          <View style={[styles.letterFallback, { backgroundColor: colors.cardHover }]}>
            <Text style={[styles.letterText, { color: colors.primary }]}>
              {app.appName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      {/* Main Info */}
      <View style={styles.infoCol}>
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.appName,
              { color: app.isEnabled ? colors.text : colors.textMuted },
            ]}
            numberOfLines={1}
          >
            {app.appName}
          </Text>
          <Text style={[styles.sizeText, { color: colors.textSecondary }]}>
            {formatSize(app.sizeBytes)}
          </Text>
        </View>

        <Text style={[styles.packageName, { color: colors.textSecondary }]} numberOfLines={1}>
          {app.packageName}
        </Text>

        {/* Badges Row */}
        <View style={styles.badgeRow}>
          {app.isSystemApp && (
            <View style={[styles.badge, { backgroundColor: colors.cardHover }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>System</Text>
            </View>
          )}

          {!app.isEnabled && (
            <View style={[styles.badge, { backgroundColor: colors.frozenSurface, borderColor: colors.frozen }]}>
              <Text style={[styles.badgeText, { color: colors.frozen }]}>❄️ Frozen</Text>
            </View>
          )}

          {app.isUninstalledForUser && (
            <View style={[styles.badge, { backgroundColor: colors.warningSurface, borderColor: colors.warning }]}>
              <Text style={[styles.badgeText, { color: colors.warning }]}>♻️ Uninstalled</Text>
            </View>
          )}

          {app.isBloatware && (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    app.bloatwareRisk === 'danger'
                      ? colors.dangerSurface
                      : app.bloatwareRisk === 'caution'
                      ? colors.warningSurface
                      : colors.successSurface,
                  borderColor: getRiskColor(),
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: getRiskColor() }]}>
                {app.bloatwareRisk === 'safe'
                  ? '🟢 Safe Debloat'
                  : app.bloatwareRisk === 'caution'
                  ? '🟡 Caution'
                  : '🔴 Core OS'}
              </Text>
            </View>
          )}

          <Text style={[styles.versionText, { color: colors.textMuted }]}>
            v{app.versionName}
          </Text>
        </View>
      </View>

      {/* Action Chevron */}
      {!batchMode && (
        <View style={styles.chevronCol}>
          <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    marginHorizontal: Spacing.lg,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  checkmark: {
    color: '#070B14',
    fontSize: 12,
    fontWeight: '800',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
  },
  letterFallback: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontSize: 18,
    fontWeight: '800',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  appName: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    marginRight: Spacing.sm,
  },
  sizeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  packageName: {
    fontSize: 11,
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  versionText: {
    fontSize: 10,
    marginLeft: 2,
  },
  chevronCol: {
    paddingLeft: Spacing.sm,
  },
  chevron: {
    fontSize: 20,
    fontWeight: '300',
  },
});

