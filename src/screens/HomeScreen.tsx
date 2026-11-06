import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  Text,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import {
  AppInfo,
  ExecutionMode,
  FilterCategory,
  PrivilegeStatus,
  SortDirection,
  SortOption,
} from '../types/unpulse';
import { UnPulseBridge } from '../native/UnPulseBridge';
import { Header } from '../components/Header';
import { FilterTabs } from '../components/FilterTabs';
import { AppListItem } from '../components/AppListItem';
import { AppDetailModal } from '../components/AppDetailModal';
import { ModeSelectorModal } from '../components/ModeSelectorModal';
import { PrivilegeHelpModal } from '../components/PrivilegeHelpModal';
import { SettingsModal } from '../components/SettingsModal';
import { BatchActionBar } from '../components/BatchActionBar';
import { Spacing } from '../constants/theme';

export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();

  const [apps, setApps] = useState<AppInfo[]>([]);
  const [uninstalledApps, setUninstalledApps] = useState<AppInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [status, setStatus] = useState<PrivilegeStatus>({
    rootAvailable: false,
    rootGranted: false,
    shizukuAvailable: false,
    shizukuGranted: false,
    shizukuVersion: -1,
  });

  const [mode, setMode] = useState<ExecutionMode>('auto');
  const [activeTab, setActiveTab] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Batch Selection
  const [batchMode, setBatchMode] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState<Set<string>>(new Set());

  // Modals
  const [detailApp, setDetailApp] = useState<AppInfo | null>(null);
  const [modeModalVisible, setModeModalVisible] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [privStatus, installed, uninstalled] = await Promise.all([
        UnPulseBridge.getExecutionStatus(),
        UnPulseBridge.getInstalledApps(true),
        UnPulseBridge.getUninstalledSystemApps(mode),
      ]);
      setStatus(privStatus);
      setApps(installed);
      setUninstalledApps(uninstalled);
    } catch (e) {
      console.warn('Error loading apps:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleRequestRoot = async () => {
    const granted = await UnPulseBridge.requestRootPermission();
    if (granted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Root Granted', 'Superuser administrative access is active.');
      loadData();
    } else {
      Alert.alert('Root Denied', 'Superuser request was denied or device is not rooted.');
    }
  };

  const handleRequestShizuku = async () => {
    const granted = await UnPulseBridge.requestShizukuPermission();
    if (granted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Shizuku Granted', 'Shizuku ADB shell access is active.');
      loadData();
    } else {
      Alert.alert(
        'Shizuku Not Ready',
        'Could not connect to Shizuku. Ensure the Shizuku app is running with Wireless Debugging enabled.'
      );
    }
  };

  const handleToggleSelect = (app: AppInfo) => {
    Haptics.selectionAsync();
    setSelectedPackages((prev) => {
      const next = new Set(prev);
      if (next.has(app.packageName)) {
        next.delete(app.packageName);
      } else {
        next.add(app.packageName);
      }
      return next;
    });
    if (!batchMode) {
      setBatchMode(true);
    }
  };

  const toggleSort = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (sortBy === 'name') {
      setSortBy('size');
      setSortDirection('desc');
    } else if (sortBy === 'size') {
      setSortBy('date');
      setSortDirection('desc');
    } else if (sortBy === 'date') {
      setSortBy('package');
      setSortDirection('asc');
    } else {
      setSortBy('name');
      setSortDirection('asc');
    }
  };

  // Filter & Search
  const filteredApps = useMemo(() => {
    const sourceList = activeTab === 'uninstalled' ? uninstalledApps : apps;

    let result = sourceList.filter((app) => {
      // Tab filter
      if (activeTab === 'user' && app.isSystemApp) return false;
      if (activeTab === 'system' && !app.isSystemApp) return false;
      if (activeTab === 'bloat' && !app.isBloatware) return false;
      if (activeTab === 'frozen' && app.isEnabled) return false;

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = app.appName.toLowerCase().includes(query);
        const matchesPkg = app.packageName.toLowerCase().includes(query);
        const matchesDesc = app.bloatwareDescription?.toLowerCase().includes(query);
        if (!matchesName && !matchesPkg && !matchesDesc) return false;
      }

      return true;
    });

    // Sorting
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'size':
          cmp = a.sizeBytes - b.sizeBytes;
          break;
        case 'date':
          cmp = a.updateTime - b.updateTime;
          break;
        case 'package':
          cmp = a.packageName.localeCompare(b.packageName);
          break;
        default:
          cmp = a.appName.localeCompare(b.appName);
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [apps, uninstalledApps, activeTab, searchQuery, sortBy, sortDirection]);

  // Tab counts
  const counts = useMemo(
    () => ({
      all: apps.length,
      user: apps.filter((a) => !a.isSystemApp).length,
      system: apps.filter((a) => a.isSystemApp).length,
      bloat: apps.filter((a) => a.isBloatware).length,
      frozen: apps.filter((a) => !a.isEnabled).length,
      uninstalled: uninstalledApps.length,
    }),
    [apps, uninstalledApps]
  );

  // Batch Actions
  const handleBatchFreeze = async () => {
    const list = Array.from(selectedPackages);
    Alert.alert('Batch Freeze', `Freeze ${list.length} selected applications?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Freeze All',
        onPress: async () => {
          setLoading(true);
          for (const pkg of list) {
            await UnPulseBridge.freezeApp(pkg, mode);
          }
          setSelectedPackages(new Set());
          setBatchMode(false);
          loadData();
        },
      },
    ]);
  };

  const handleBatchUninstall = async () => {
    const list = Array.from(selectedPackages);
    Alert.alert(
      'Batch Uninstall',
      `Uninstall ${list.length} selected applications via ${mode.toUpperCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Uninstall All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            for (const pkg of list) {
              await UnPulseBridge.uninstallApp(pkg, mode, false);
            }
            setSelectedPackages(new Set());
            setBatchMode(false);
            loadData();
          },
        },
      ]
    );
  };

  const handleBatchRestore = async () => {
    const list = Array.from(selectedPackages);
    Alert.alert('Batch Restore', `Restore ${list.length} system packages?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Restore All',
        onPress: async () => {
          setLoading(true);
          for (const pkg of list) {
            await UnPulseBridge.restoreSystemApp(pkg, mode);
          }
          setSelectedPackages(new Set());
          setBatchMode(false);
          loadData();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        status={status}
        mode={mode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenModeSelector={() => setModeModalVisible(true)}
        onOpenPrivilegeHelp={() => setHelpModalVisible(true)}
        onOpenSettings={() => setSettingsModalVisible(true)}
        batchMode={batchMode}
        onToggleBatchMode={() => {
          setBatchMode(!batchMode);
          if (batchMode) setSelectedPackages(new Set());
        }}
        selectedCount={selectedPackages.size}
      />

      <FilterTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          Haptics.selectionAsync();
          setActiveTab(tab);
        }}
        counts={counts}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onToggleSort={toggleSort}
      />

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Scanning installed packages...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredApps}
          keyExtractor={(item) => item.packageName}
          renderItem={({ item }) => (
            <AppListItem
              app={item}
              onPress={(app) => setDetailApp(app)}
              batchMode={batchMode}
              isSelected={selectedPackages.has(item.packageName)}
              onToggleSelect={handleToggleSelect}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No applications found</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                {searchQuery
                  ? `No results matching "${searchQuery}"`
                  : activeTab === 'uninstalled'
                  ? 'No uninstalled system packages detected'
                  : 'Pull to refresh package list'}
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Batch Action Bar */}
      <BatchActionBar
        selectedCount={selectedPackages.size}
        activeTab={activeTab}
        onBatchFreeze={handleBatchFreeze}
        onBatchUninstall={handleBatchUninstall}
        onBatchRestore={handleBatchRestore}
        onDeselectAll={() => {
          setSelectedPackages(new Set());
          setBatchMode(false);
        }}
      />

      {/* Modals */}
      <AppDetailModal
        app={detailApp}
        mode={mode}
        visible={!!detailApp}
        onClose={() => setDetailApp(null)}
        onActionComplete={loadData}
      />

      <ModeSelectorModal
        visible={modeModalVisible}
        onClose={() => setModeModalVisible(false)}
        currentMode={mode}
        status={status}
        onSelectMode={(m) => {
          setMode(m);
          loadData();
        }}
        onRequestRoot={handleRequestRoot}
        onRequestShizuku={handleRequestShizuku}
      />

      <PrivilegeHelpModal
        visible={helpModalVisible}
        onClose={() => setHelpModalVisible(false)}
        onRequestRoot={handleRequestRoot}
        onRequestShizuku={handleRequestShizuku}
      />

      <SettingsModal
        visible={settingsModalVisible}
        onClose={() => setSettingsModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: Spacing.md,
    paddingBottom: 90,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    marginTop: 60,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 13,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
});

