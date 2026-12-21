package com.athanasso.unpulse

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.net.Uri
import android.os.Build
import androidx.core.content.FileProvider
import com.facebook.react.bridge.*
import com.facebook.react.module.annotations.ReactModule
import rikka.shizuku.Shizuku
import java.io.BufferedReader
import java.io.File
import java.io.FileOutputStream
import java.io.InputStreamReader

@ReactModule(name = UnPulseNativeModule.NAME)
class UnPulseNativeModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  companion object {
    const val NAME = "UnPulseModule"
    const val SHIZUKU_REQ_CODE = 4021
    private var pendingShizukuPromise: Promise? = null

    fun handlePermissionResult(requestCode: Int, grantResults: IntArray) {
      if (requestCode == SHIZUKU_REQ_CODE) {
        val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
        pendingShizukuPromise?.resolve(granted)
        pendingShizukuPromise = null
      }
    }
  }

  override fun getName(): String = NAME

  private fun isRootGranted(): Boolean {
    return try {
      val process = Runtime.getRuntime().exec(arrayOf("su", "-c", "id"))
      val reader = BufferedReader(InputStreamReader(process.inputStream))
      val line = reader.readLine()
      process.waitFor()
      line != null && line.contains("uid=0")
    } catch (e: Exception) {
      false
    }
  }

  private fun isShizukuAvailable(): Boolean {
    return try {
      Shizuku.pingBinder()
    } catch (e: Exception) {
      false
    }
  }

  private fun isShizukuGranted(): Boolean {
    return try {
      if (!isShizukuAvailable()) return false
      if (Shizuku.isPreV11()) {
        false
      } else {
        Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED
      }
    } catch (e: Exception) {
      false
    }
  }

  @ReactMethod
  fun getExecutionStatus(promise: Promise) {
    try {
      val map = Arguments.createMap()
      val root = isRootGranted()
      val shizukuAvail = isShizukuAvailable()
      val shizukuPerm = isShizukuGranted()
      val shizukuVersion = try {
        if (shizukuAvail) Shizuku.getVersion() else -1
      } catch (e: Exception) {
        -1
      }

      map.putBoolean("rootAvailable", root)
      map.putBoolean("rootGranted", root)
      map.putBoolean("shizukuAvailable", shizukuAvail)
      map.putBoolean("shizukuGranted", shizukuPerm)
      map.putInt("shizukuVersion", shizukuVersion)
      promise.resolve(map)
    } catch (e: Exception) {
      promise.reject("STATUS_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun requestRootPermission(promise: Promise) {
    Thread {
      try {
        val granted = isRootGranted()
        promise.resolve(granted)
      } catch (e: Exception) {
        promise.resolve(false)
      }
    }.start()
  }

  @ReactMethod
  fun requestShizukuPermission(promise: Promise) {
    try {
      if (!isShizukuAvailable()) {
        promise.resolve(false)
        return
      }
      if (isShizukuGranted()) {
        promise.resolve(true)
        return
      }
      pendingShizukuPromise = promise
      Shizuku.requestPermission(SHIZUKU_REQ_CODE)
    } catch (e: Exception) {
      promise.reject("SHIZUKU_REQUEST_ERROR", e.message, e)
    }
  }

  private fun executeShizukuCommand(command: String): Pair<Boolean, String> {
    return try {
      // Shizuku.newProcess is private in Shizuku API 13+; invoke via reflection until migrated to UserService
      val newProcessMethod = Shizuku::class.java.getDeclaredMethod(
        "newProcess",
        Array<String>::class.java,
        Array<String>::class.java,
        String::class.java
      )
      newProcessMethod.isAccessible = true
      val process = newProcessMethod.invoke(null, arrayOf("sh", "-c", command), null, null) as Process
      val output = process.inputStream.bufferedReader().use { it.readText() }
      val error = process.errorStream.bufferedReader().use { it.readText() }
      val exitCode = process.waitFor()
      val combined = (output + "\n" + error).trim()
      Pair(exitCode == 0, combined)
    } catch (e: Exception) {
      Pair(false, e.message ?: "Unknown Shizuku execution error")
    }
  }

  private fun executeRootCommand(command: String): Pair<Boolean, String> {
    return try {
      val process = Runtime.getRuntime().exec(arrayOf("su", "-c", command))
      val output = process.inputStream.bufferedReader().use { it.readText() }
      val error = process.errorStream.bufferedReader().use { it.readText() }
      val exitCode = process.waitFor()
      val combined = (output + "\n" + error).trim()
      Pair(exitCode == 0, combined)
    } catch (e: Exception) {
      Pair(false, e.message ?: "Unknown Root execution error")
    }
  }

  private fun resolveEffectiveMode(requestedMode: String): String {
    if (requestedMode != "auto") return requestedMode
    if (isRootGranted()) return "root"
    if (isShizukuGranted()) return "shizuku"
    return "normal"
  }

  private fun drawableToBitmap(drawable: Drawable): Bitmap {
    if (drawable is BitmapDrawable && drawable.bitmap != null) {
      return drawable.bitmap
    }
    val width = if (drawable.intrinsicWidth > 0) drawable.intrinsicWidth else 96
    val height = if (drawable.intrinsicHeight > 0) drawable.intrinsicHeight else 96
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    drawable.setBounds(0, 0, canvas.width, canvas.height)
    drawable.draw(canvas)
    return bitmap
  }

  private fun cacheAppIcon(context: Context, packageName: String, drawable: Drawable): String? {
    return try {
      val iconDir = File(context.cacheDir, "app_icons")
      if (!iconDir.exists()) iconDir.mkdirs()
      val iconFile = File(iconDir, "$packageName.png")
      if (!iconFile.exists()) {
        val bitmap = drawableToBitmap(drawable)
        FileOutputStream(iconFile).use { out ->
          bitmap.compress(Bitmap.CompressFormat.PNG, 90, out)
        }
      }
      "file://" + iconFile.absolutePath
    } catch (e: Exception) {
      null
    }
  }

  @ReactMethod
  fun getInstalledApps(includeSystem: Boolean, promise: Promise) {
    Thread {
      try {
        val pm = reactContext.packageManager
        val packages: List<PackageInfo> = pm.getInstalledPackages(PackageManager.GET_META_DATA)
        val resultList = Arguments.createArray()

        for (pkg in packages) {
          val appInfo = pkg.applicationInfo ?: continue
          val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
          if (!includeSystem && isSystem) continue

          val appMap = Arguments.createMap()
          val appName = try {
            pm.getApplicationLabel(appInfo).toString()
          } catch (e: Exception) {
            pkg.packageName
          }

          val iconUri = try {
            val icon = pm.getApplicationIcon(appInfo)
            cacheAppIcon(reactContext, pkg.packageName, icon)
          } catch (e: Exception) {
            null
          }

          val sizeBytes = try {
            if (appInfo.sourceDir != null) File(appInfo.sourceDir).length() else 0L
          } catch (e: Exception) {
            0L
          }

          val isSuspended = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
              (appInfo.flags and ApplicationInfo.FLAG_SUSPENDED) != 0
            } catch (e: Exception) {
              false
            }
          } else {
            false
          }

          appMap.putString("packageName", pkg.packageName)
          appMap.putString("appName", appName)
          appMap.putString("versionName", pkg.versionName ?: "1.0")
          appMap.putInt("versionCode", if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) pkg.longVersionCode.toInt() else pkg.versionCode)
          appMap.putBoolean("isSystemApp", isSystem)
          appMap.putBoolean("isEnabled", appInfo.enabled)
          appMap.putBoolean("isSuspended", isSuspended)
          appMap.putBoolean("isUninstalledForUser", false)
          appMap.putString("apkPath", appInfo.sourceDir ?: "")
          appMap.putDouble("sizeBytes", sizeBytes.toDouble())
          appMap.putDouble("installTime", pkg.firstInstallTime.toDouble())
          appMap.putDouble("updateTime", pkg.lastUpdateTime.toDouble())
          if (iconUri != null) {
            appMap.putString("iconUri", iconUri)
          }

          resultList.pushMap(appMap)
        }

        promise.resolve(resultList)
      } catch (e: Exception) {
        promise.reject("APP_LIST_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun getUninstalledSystemApps(mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val command = "pm list packages -u -s"
        val (success, output) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(command)
          "root" -> executeRootCommand(command)
          else -> Pair(false, "Uninstalled system apps query requires Shizuku or Root.")
        }

        if (!success) {
          promise.resolve(Arguments.createArray())
          return@Thread
        }

        val pm = reactContext.packageManager
        val installedPackages = pm.getInstalledPackages(0).map { it.packageName }.toSet()
        val allSystemFromCmd = output.lines()
          .map { it.removePrefix("package:").trim() }
          .filter { it.isNotEmpty() }

        val uninstalledList = Arguments.createArray()
        for (pkgName in allSystemFromCmd) {
          if (!installedPackages.contains(pkgName)) {
            val map = Arguments.createMap()
            map.putString("packageName", pkgName)
            map.putString("appName", pkgName.substringAfterLast("."))
            map.putString("versionName", "System")
            map.putInt("versionCode", 1)
            map.putBoolean("isSystemApp", true)
            map.putBoolean("isEnabled", false)
            map.putBoolean("isSuspended", false)
            map.putBoolean("isUninstalledForUser", true)
            map.putString("apkPath", "")
            map.putDouble("sizeBytes", 0.0)
            map.putDouble("installTime", 0.0)
            map.putDouble("updateTime", 0.0)
            uninstalledList.pushMap(map)
          }
        }

        promise.resolve(uninstalledList)
      } catch (e: Exception) {
        promise.reject("UNINSTALLED_LIST_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun uninstallApp(packageName: String, mode: String, keepData: Boolean, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        when (effectiveMode) {
          "shizuku" -> {
            val keepDataFlag = if (keepData) "-k " else ""
            val cmd = "pm uninstall $keepDataFlag--user 0 $packageName"
            val (success, out) = executeShizukuCommand(cmd)
            resultMap.putBoolean("success", success && !out.contains("Failure"))
            resultMap.putString("message", out)
            promise.resolve(resultMap)
          }
          "root" -> {
            val keepDataFlag = if (keepData) "-k " else ""
            val cmd = "pm uninstall $keepDataFlag$packageName"
            val (success, out) = executeRootCommand(cmd)
            resultMap.putBoolean("success", success && !out.contains("Failure"))
            resultMap.putString("message", out)
            promise.resolve(resultMap)
          }
          else -> {
            // Normal Android Uninstall via Intent
            val intent = Intent(Intent.ACTION_DELETE).apply {
              data = Uri.parse("package:$packageName")
              addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
            resultMap.putBoolean("success", true)
            resultMap.putString("message", "Triggered system uninstall dialog.")
            promise.resolve(resultMap)
          }
        }
      } catch (e: Exception) {
        promise.reject("UNINSTALL_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun freezeApp(packageName: String, mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        val cmd = "pm disable-user --user 0 $packageName"
        val (success, out) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(cmd)
          "root" -> executeRootCommand(cmd)
          else -> Pair(false, "Freezing apps requires Shizuku or Root privileges.")
        }

        resultMap.putBoolean("success", success && !out.contains("Failure"))
        resultMap.putString("message", out)
        promise.resolve(resultMap)
      } catch (e: Exception) {
        promise.reject("FREEZE_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun unfreezeApp(packageName: String, mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        val cmd = "pm enable $packageName"
        val (success, out) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(cmd)
          "root" -> executeRootCommand(cmd)
          else -> Pair(false, "Unfreezing apps requires Shizuku or Root privileges.")
        }

        resultMap.putBoolean("success", success && !out.contains("Failure"))
        resultMap.putString("message", out)
        promise.resolve(resultMap)
      } catch (e: Exception) {
        promise.reject("UNFREEZE_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun restoreSystemApp(packageName: String, mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        val cmd = "cmd package install-existing $packageName"
        val (success, out) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(cmd)
          "root" -> executeRootCommand(cmd)
          else -> Pair(false, "Restoring system apps requires Shizuku or Root privileges.")
        }

        resultMap.putBoolean("success", success && !out.contains("Failure"))
        resultMap.putString("message", out)
        promise.resolve(resultMap)
      } catch (e: Exception) {
        promise.reject("RESTORE_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun clearAppData(packageName: String, mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        val cmd = "pm clear $packageName"
        val (success, out) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(cmd)
          "root" -> executeRootCommand(cmd)
          else -> Pair(false, "Clearing app data requires Shizuku or Root privileges.")
        }

        resultMap.putBoolean("success", success && !out.contains("Failure"))
        resultMap.putString("message", out)
        promise.resolve(resultMap)
      } catch (e: Exception) {
        promise.reject("CLEAR_DATA_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun forceStopApp(packageName: String, mode: String, promise: Promise) {
    Thread {
      try {
        val effectiveMode = resolveEffectiveMode(mode)
        val resultMap = Arguments.createMap()
        resultMap.putString("effectiveMode", effectiveMode)

        val cmd = "am force-stop $packageName"
        val (success, out) = when (effectiveMode) {
          "shizuku" -> executeShizukuCommand(cmd)
          "root" -> executeRootCommand(cmd)
          else -> Pair(false, "Force-stopping apps requires Shizuku or Root privileges.")
        }

        resultMap.putBoolean("success", success)
        resultMap.putString("message", out)
        promise.resolve(resultMap)
      } catch (e: Exception) {
        promise.reject("FORCE_STOP_ERROR", e.message, e)
      }
    }.start()
  }

  @ReactMethod
  fun openAppDetails(packageName: String, promise: Promise) {
    try {
      val intent = Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        data = Uri.parse("package:$packageName")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactContext.startActivity(intent)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("SETTINGS_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun launchApp(packageName: String, promise: Promise) {
    try {
      val intent = reactContext.packageManager.getLaunchIntentForPackage(packageName)
      if (intent != null) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactContext.startActivity(intent)
        promise.resolve(true)
      } else {
        promise.resolve(false)
      }
    } catch (e: Exception) {
      promise.reject("LAUNCH_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun exportApk(packageName: String, promise: Promise) {
    Thread {
      try {
        val pm = reactContext.packageManager
        val appInfo = pm.getApplicationInfo(packageName, 0)
        val sourceApk = File(appInfo.sourceDir)
        if (!sourceApk.exists()) {
          promise.reject("APK_NOT_FOUND", "Base APK file not found at ${appInfo.sourceDir}")
          return@Thread
        }

        val exportDir = File(reactContext.cacheDir, "exported_apks")
        if (!exportDir.exists()) exportDir.mkdirs()
        val destFile = File(exportDir, "$packageName.apk")

        sourceApk.inputStream().use { input ->
          destFile.outputStream().use { output ->
            input.copyTo(output)
          }
        }

        val uri = FileProvider.getUriForFile(
          reactContext,
          "${reactContext.packageName}.provider",
          destFile
        )

        val shareIntent = Intent(Intent.ACTION_SEND).apply {
          type = "application/vnd.android.package-archive"
          putExtra(Intent.EXTRA_STREAM, uri)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        val chooser = Intent.createChooser(shareIntent, "Export APK: $packageName").apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactContext.startActivity(chooser)
        promise.resolve(destFile.absolutePath)
      } catch (e: Exception) {
        promise.reject("EXPORT_ERROR", e.message, e)
      }
    }.start()
  }
}

