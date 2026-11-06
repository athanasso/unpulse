# ⚡ UnPulse

> **Advanced Android App Uninstaller & Debloater with Shizuku & Root Power.**

UnPulse is an uninstaller and system debloater built with **React Native 0.88**, **Expo SDK 58**, and a native **Kotlin Android Module** directly integrating the **Shizuku API** and Superuser daemon.

It enables you to uninstall or freeze pre-installed OEM, carrier, and telemetry bloatware without voiding your warranty (via Shizuku) or with full administrative control (via Root).

---

## ⚡ Execution Modes

| Mode | Privileges | What It Can Do | Requirements |
| :--- | :--- | :--- | :--- |
| **🛡️ Shizuku** | ADB Shell (`pm` / `cmd`) | Uninstall system apps for user 0, freeze/disable apps, restore uninstalled packages, clear app cache | [Shizuku App](https://shizuku.rikka.app/) + Wireless Debugging (No root needed) |
| **⚡ Root** | Superuser (`su` daemon) | Complete system APK deletion, deep app data wipe, disable/freeze, full administrative access | Magisk, KernelSU, or APatch |
| **⚙️ Normal** | Standard Android | Standard app uninstall dialog for regular user apps | None |
| **🪄 Auto** | Smart Dynamic | Automatically uses Root if granted, else Shizuku if active, else Normal fallback | Recommended default |

---

## ✨ Features

- **🛡️ Curated Debloat Database**:
  - Automatically identifies bloatware packages across major OEMs and ecosystems:
    - **Samsung**: Bixby, Samsung Free, AR Emoji, Knox Analytics, Game Optimizing Service (GOS).
    - **Xiaomi / HyperOS / MIUI**: MSA (system ads), Analytics, Joyose, Daemon, Yellow Page, Bug Report.
    - **Meta / Facebook**: Facebook Services, Facebook App Installer, Facebook App Manager.
    - **Google**: Duo/Meet, YouTube Music, Partner Setup, Telemetry stubs.
  - **Risk Indicators**: 🟢 Safe to remove, 🟡 Caution (secondary features), 🔴 Core OS (protected with warnings).
- **❄️ Freeze & Unfreeze**:
  - Temporarily disable apps using `pm disable-user --user 0` to stop battery drain and background tracking without removing files.
- **♻️ Reversible System App Restoration**:
  - System apps uninstalled for user 0 remain safely in the system partition.
  - 1-tap restore via `cmd package install-existing <package>` from the dedicated **Uninstalled** tab.
- **☑️ Batch Operations**:
  - Select multiple apps simultaneously for batch freezing, batch uninstallation, or batch restoration.
- **🧹 App Data & Cache Eraser**:
  - Fast `pm clear <package>` execution to instantly reclaim storage.
- **📦 Base APK Export**:
  - Extract and share any installed `.apk` file using Android's native Share Sheet.
- **🔍 Instant Search & Multi-Sort**:
  - Blazing-fast filtering by name, package, or description.
  - Sort by Size, Installation Date, Package Name, or Alphabetical.
- **🎨 4 Theme Engine**:
  - Midnight, Dark, Cyberpunk, Light with haptic feedback.

---

## 🛠️ Architecture

```
unpulse/
├── android/
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml       # QUERY_ALL_PACKAGES & Shizuku Provider
│   │   │   ├── java/com/athanasso/unpulse/
│   │   │   │   ├── MainActivity.kt
│   │   │   │   ├── MainApplication.kt   # Registers UnPulsePackage
│   │   │   │   ├── UnPulsePackage.kt
│   │   │   │   └── UnPulseNativeModule.kt # Shizuku AIDL & Root command runner
│   │   │   └── res/xml/file_paths.xml    # FileProvider for APK sharing
│   │   └── build.gradle                  # Shizuku 13.1.5 dependencies
│   ├── build.gradle
│   └── settings.gradle
├── src/
│   ├── types/
│   │   └── unpulse.ts                    # AppInfo, PrivilegeStatus, Mode interfaces
│   ├── constants/
│   │   ├── theme.ts                      # Midnight, Dark, Cyberpunk, Light
│   │   └── debloatRules.ts               # OEM & Carrier bloatware signatures
│   ├── native/
│   │   └── UnPulseBridge.ts              # Typed bridge to UnPulseNativeModule
│   ├── components/
│   │   ├── Header.tsx                    # Privilege pills, mode selector, search
│   │   ├── FilterTabs.tsx                # All, User, System, Bloat, Frozen, Uninstalled
│   │   ├── AppListItem.tsx               # App card with icon, size, and risk badges
│   │   ├── AppDetailModal.tsx            # Full package sheet & action buttons
│   │   ├── ModeSelectorModal.tsx         # Auto, Shizuku, Root, Normal picker
│   │   ├── PrivilegeHelpModal.tsx        # Shizuku & Root interactive setup guide
│   │   ├── BatchActionBar.tsx            # Floating multi-select actions
│   │   └── SettingsModal.tsx             # Theme and safety toggles
│   ├── context/
│   │   └── ThemeContext.tsx              # Dynamic theme provider
│   └── screens/
│       └── HomeScreen.tsx                # Main app list dashboard
├── App.tsx
├── app.json
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js `18+` or `20+`
- Android Studio & Android SDK
- Device running Android 8.0+ (Oreo to Android 15)

### Running on Android Device

```bash
cd unpulse
npm install

# Run bare Android build with native Shizuku module
npx expo run:android
```

### Setting Up Shizuku (No Root)

1. Install **Shizuku** from Google Play or GitHub.
2. Go to **Settings > Developer Options > Wireless Debugging**.
3. In Shizuku, tap **Pairing** and enter the 6-digit wireless pairing code from Developer Options.
4. Tap **Start** in Shizuku.
5. Open **UnPulse** and tap **Authorize Shizuku**.

---

## 📄 License

MIT © [Emmanouil Athanasopoulos](https://github.com/athanasso)

