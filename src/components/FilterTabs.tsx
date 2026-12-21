import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { FilterCategory, SortOption, SortDirection } from '../types/unpulse';
import { BorderRadius, Spacing } from '../constants/theme';

interface FilterTabsProps {
  activeTab: FilterCategory;
  onTabChange: (tab: FilterCategory) => void;
  counts: Record<FilterCategory, number>;
  sortBy: SortOption;
  sortDirection: SortDirection;
  onToggleSort: () => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  activeTab,
  onTabChange,
  counts,
  sortBy,
  sortDirection,
  onToggleSort,
}) => {
  const { colors } = useTheme();

  const tabs: { key: FilterCategory; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'all', label: 'All', icon: 'apps-outline' },
    { key: 'user', label: 'User', icon: 'person-outline' },
    { key: 'system', label: 'System', icon: 'settings-outline' },
    { key: 'bloat', label: 'Bloatware', icon: 'shield-outline' },
    { key: 'frozen', label: 'Frozen', icon: 'snow-outline' },
    { key: 'uninstalled', label: 'Uninstalled', icon: 'refresh-outline' },
  ];

  const getSortLabel = () => {
    const dir = sortDirection === 'asc' ? '↑' : '↓';
    switch (sortBy) {
      case 'size':
        return `Size ${dir}`;
      case 'date':
        return `Date ${dir}`;
      case 'package':
        return `Pkg ${dir}`;
      default:
        return `Name ${dir}`;
    }
  };

  return (
    <View style={[styles.container, { borderBottomColor: colors.cardBorder }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const count = counts[tab.key] || 0;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabChip,
                {
                  backgroundColor: isActive ? colors.primary : colors.surface,
                  borderColor: isActive ? colors.primary : colors.cardBorder,
                },
              ]}
              onPress={() => onTabChange(tab.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={tab.icon}
                size={13}
                color={isActive ? '#070B14' : colors.textSecondary}
                style={styles.tabIcon}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? '#070B14' : colors.text },
                ]}
              >
                {tab.label}
              </Text>
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isActive ? 'rgba(7, 11, 20, 0.2)' : colors.card,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    { color: isActive ? '#070B14' : colors.textSecondary },
                  ]}
                >
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sort toggle button */}
      <TouchableOpacity
        style={[styles.sortButton, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
        onPress={onToggleSort}
        activeOpacity={0.7}
      >
        <Text style={[styles.sortText, { color: colors.textSecondary }]}>
          {getSortLabel()}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  scrollContent: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingRight: Spacing.md,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: 6,
  },
  tabIcon: {
    fontSize: 12,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: BorderRadius.full,
  },
  countText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sortButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  sortText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

