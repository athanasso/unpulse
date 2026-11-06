import { BloatCategory, BloatRisk } from '../types/unpulse';

export interface DebloatRule {
  packagePattern: string; // Exact package or prefix
  category: BloatCategory;
  risk: BloatRisk;
  label: string;
  description: string;
}

export const DEBLOAT_RULES: DebloatRule[] = [
  // Meta / Facebook
  {
    packagePattern: 'com.facebook.services',
    category: 'meta',
    risk: 'safe',
    label: 'Facebook Services',
    description: 'Background analytics and sync services for Facebook apps.',
  },
  {
    packagePattern: 'com.facebook.katana',
    category: 'meta',
    risk: 'safe',
    label: 'Facebook App',
    description: 'Pre-installed Facebook main client.',
  },
  {
    packagePattern: 'com.facebook.system',
    category: 'meta',
    risk: 'safe',
    label: 'Facebook App Installer',
    description: 'Silent system installer for Facebook-related updates.',
  },
  {
    packagePattern: 'com.facebook.appmanager',
    category: 'meta',
    risk: 'safe',
    label: 'Facebook App Manager',
    description: 'Tracks installations and updates for Meta ecosystem apps.',
  },

  // Xiaomi / HyperOS / MIUI
  {
    packagePattern: 'com.miui.analytics',
    category: 'xiaomi',
    risk: 'safe',
    label: 'Xiaomi Analytics',
    description: 'Collects usage data and metrics on Xiaomi devices.',
  },
  {
    packagePattern: 'com.miui.msa.global',
    category: 'xiaomi',
    risk: 'safe',
    label: 'MIUI System Ads (MSA)',
    description: 'Pushes advertisements into Xiaomi system apps and menus.',
  },
  {
    packagePattern: 'com.xiaomi.joyose',
    category: 'xiaomi',
    risk: 'caution',
    label: 'Joyose Performance / Throttling',
    description: 'Throttles games and apps to manage heat/battery. Safe to disable on many devices.',
  },
  {
    packagePattern: 'com.miui.yellowpage',
    category: 'xiaomi',
    risk: 'safe',
    label: 'MIUI Yellow Page',
    description: 'Caller ID and commercial services directory for China/India.',
  },
  {
    packagePattern: 'com.miui.bugreport',
    category: 'xiaomi',
    risk: 'safe',
    label: 'MIUI Bug Report',
    description: 'Automated crash and diagnostic reporting.',
  },
  {
    packagePattern: 'com.miui.hybrid',
    category: 'xiaomi',
    risk: 'safe',
    label: 'Quick Apps (MIUI Hybrid)',
    description: 'Instant app loader with tracking and embedded ads.',
  },
  {
    packagePattern: 'com.miui.daemon',
    category: 'xiaomi',
    risk: 'safe',
    label: 'MIUI Daemon',
    description: 'Background diagnostic telemetry collector.',
  },

  // Samsung
  {
    packagePattern: 'com.samsung.android.bixby.agent',
    category: 'samsung',
    risk: 'safe',
    label: 'Bixby Voice Agent',
    description: 'Samsung Bixby voice assistant service.',
  },
  {
    packagePattern: 'com.samsung.android.app.spage',
    category: 'samsung',
    risk: 'safe',
    label: 'Samsung Free / Bixby Home',
    description: 'News feed and ad panel on the left home screen.',
  },
  {
    packagePattern: 'com.samsung.android.aremoji',
    category: 'samsung',
    risk: 'safe',
    label: 'AR Emoji',
    description: 'Augmented reality 3D avatar generator.',
  },
  {
    packagePattern: 'com.samsung.android.game.gametools',
    category: 'samsung',
    risk: 'caution',
    label: 'Samsung Game Tools',
    description: 'Game launcher overlay and streaming widgets.',
  },
  {
    packagePattern: 'com.samsung.android.game.gos',
    category: 'samsung',
    risk: 'caution',
    label: 'Game Optimizing Service (GOS)',
    description: 'Throttles GPU/CPU clock in popular apps and games.',
  },
  {
    packagePattern: 'com.samsung.android.kidsinstaller',
    category: 'samsung',
    risk: 'safe',
    label: 'Samsung Kids Installer',
    description: 'Stub installer for parental control launcher.',
  },
  {
    packagePattern: 'com.sec.android.easyMover',
    category: 'samsung',
    risk: 'safe',
    label: 'Smart Switch',
    description: 'Phone-to-phone migration tool (safe to remove after setup).',
  },

  // Google Telemetry & Stubs
  {
    packagePattern: 'com.google.android.apps.tachyon',
    category: 'google',
    risk: 'safe',
    label: 'Google Duo / Meet',
    description: 'Pre-installed video calling app.',
  },
  {
    packagePattern: 'com.google.android.apps.youtube.music',
    category: 'google',
    risk: 'safe',
    label: 'YouTube Music',
    description: 'Pre-installed YouTube Music player.',
  },
  {
    packagePattern: 'com.google.android.apps.wellbeing',
    category: 'google',
    risk: 'caution',
    label: 'Digital Wellbeing',
    description: 'Monitors screen time and app usage; safe to disable for battery savings.',
  },
  {
    packagePattern: 'com.google.android.feedback',
    category: 'telemetry',
    risk: 'safe',
    label: 'Market Feedback Agent',
    description: 'Uploads crash logs and feedback reports to Google.',
  },
  {
    packagePattern: 'com.google.android.partnersetup',
    category: 'google',
    risk: 'safe',
    label: 'Google Partner Setup',
    description: 'Carries initial carrier configuration stubs.',
  },

  // Critical Core OS (Danger Warning)
  {
    packagePattern: 'com.android.systemui',
    category: 'other',
    risk: 'danger',
    label: 'System UI',
    description: 'CRITICAL: Status bar, notification shade, navigation gestures. DO NOT UNINSTALL.',
  },
  {
    packagePattern: 'com.google.android.gms',
    category: 'google',
    risk: 'danger',
    label: 'Google Play Services',
    description: 'CRITICAL: Required for push notifications, location, and Google Play Store.',
  },
  {
    packagePattern: 'com.android.vending',
    category: 'google',
    risk: 'caution',
    label: 'Google Play Store',
    description: 'App store client. Removing prevents standard app updates.',
  },
  {
    packagePattern: 'com.android.phone',
    category: 'other',
    risk: 'danger',
    label: 'Phone Subsystem / Telephony',
    description: 'CRITICAL: Cell radio, dialer backend, SIM management.',
  },
];

export function findDebloatInfo(packageName: string): DebloatRule | undefined {
  const exact = DEBLOAT_RULES.find((r) => r.packagePattern === packageName);
  if (exact) return exact;
  return DEBLOAT_RULES.find((r) => packageName.startsWith(r.packagePattern));
}

