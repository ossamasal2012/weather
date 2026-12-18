package com.osama.weather;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.widget.Toast;
import androidx.appcompat.app.AlertDialog;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * Native in-app APK self-updater bundled strictly in the `github` flavor.
 * Fetches `version.json` (primary: BuildConfig.UPDATE_VERSION_URL, fallback:
 * GitHub latest release), compares `version_code` against BuildConfig.VERSION_CODE,
 * prompts in Arabic RTL, downloads the APK via DownloadManager into the app's
 * external files directory, and invokes the system installer via FileProvider.
 */
final class SelfUpdateManager {

    private static final String FALLBACK_VERSION_URL =
        "https://github.com/ossamasal2012/weather/releases/latest/download/version.json";
    private static final int TIMEOUT_MS = 10_000;
    private static final int MAX_VERSION_JSON_BYTES = 16_384;

    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();
    private static final AtomicBoolean CHECK_STARTED = new AtomicBoolean(false);
    private static final AtomicBoolean DOWNLOADING = new AtomicBoolean(false);
    private static final AtomicBoolean DIALOG_SHOWING = new AtomicBoolean(false);

    private static volatile UpdateInfo pendingUpdate = null;
    private static volatile boolean awaitingInstallPermission = false;

    private SelfUpdateManager() {}

    static void checkOnLaunch(Activity activity) {
        if (!BuildConfig.SELF_UPDATE_ENABLED) {
            return;
        }
        if (!CHECK_STARTED.compareAndSet(false, true)) {
            return;
        }

        EXECUTOR.execute(() -> {
            UpdateInfo info = fetchUpdateInfo(BuildConfig.UPDATE_VERSION_URL);
            if (info == null && !FALLBACK_VERSION_URL.equals(BuildConfig.UPDATE_VERSION_URL)) {
                info = fetchUpdateInfo(FALLBACK_VERSION_URL);
            }
            if (info == null || info.versionCode <= BuildConfig.VERSION_CODE) {
                return;
            }
            if (info.apkUrl == null || !info.apkUrl.startsWith("https://")) {
                return;
            }

            pendingUpdate = info;
            final UpdateInfo found = info;
            activity.runOnUiThread(() -> showUpdateDialog(activity, found));
        });
    }

    static void onActivityResumed(Activity activity) {
        if (!BuildConfig.SELF_UPDATE_ENABLED) {
            return;
        }
        UpdateInfo info = pendingUpdate;
        if (info == null || !awaitingInstallPermission) {
            return;
        }
        awaitingInstallPermission = false;
        if (activity.getPackageManager().canRequestPackageInstalls()) {
            startDownload(activity, info);
        } else if (info.forceUpdate) {
            showUpdateDialog(activity, info);
        }
    }

    private static UpdateInfo fetchUpdateInfo(String urlString) {
        if (urlString == null || !urlString.startsWith("https://")) {
            return null;
        }
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URI(urlString).toURL().openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(TIMEOUT_MS);
            connection.setReadTimeout(TIMEOUT_MS);
            connection.setInstanceFollowRedirects(true);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Cache-Control", "no-cache");

            int code = connection.getResponseCode();
            if (code != HttpURLConnection.HTTP_OK) {
                return null;
            }

            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8)
            )) {
                char[] buffer = new char[1024];
                int read;
                while ((read = reader.read(buffer)) != -1) {
                    if (body.length() + read > MAX_VERSION_JSON_BYTES) {
                        return null;
                    }
                    body.append(buffer, 0, read);
                }
            }

            JSONObject json = new JSONObject(body.toString());
            int versionCode = json.optInt("version_code", -1);
            String versionName = json.optString("version_name", "").trim();
            String apkUrl = json.optString("apk_url", "").trim();
            boolean forceUpdate = json.optBoolean("force_update", false);
            String releaseNotes = json.optString("release_notes", "").trim();
            if (versionCode <= 0 || apkUrl.isEmpty()) {
                return null;
            }
            if (versionName.isEmpty()) {
                versionName = String.valueOf(versionCode);
            }
            return new UpdateInfo(versionCode, versionName, apkUrl, forceUpdate, releaseNotes);
        } catch (Exception ignored) {
            return null;
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    private static void showUpdateDialog(Activity activity, UpdateInfo info) {
        if (activity.isFinishing() || activity.isDestroyed() || DOWNLOADING.get()) {
            return;
        }
        if (!DIALOG_SHOWING.compareAndSet(false, true)) {
            return;
        }

        StringBuilder message = new StringBuilder();
        message.append("يتوفر إصدار جديد من تطبيق الطقس (").append(info.versionName).append(").");
        if (!info.releaseNotes.isEmpty()) {
            message.append("\n\n").append(info.releaseNotes);
        }

        AlertDialog.Builder builder = new AlertDialog.Builder(activity)
            .setTitle("تحديث جديد متوفر")
            .setMessage(message.toString())
            .setCancelable(!info.forceUpdate)
            .setPositiveButton("تحديث الآن", (dialog, which) -> {
                DIALOG_SHOWING.set(false);
                beginInstallFlow(activity, info);
            });

        if (!info.forceUpdate) {
            builder.setNegativeButton("لاحقاً", (dialog, which) -> {
                DIALOG_SHOWING.set(false);
                pendingUpdate = null;
            });
        }

        AlertDialog dialog = builder.create();
        dialog.setOnCancelListener(d -> DIALOG_SHOWING.set(false));
        dialog.setOnDismissListener(d -> DIALOG_SHOWING.set(false));
        dialog.show();

        Window dialogWindow = dialog.getWindow();
        if (dialogWindow != null) {
            dialogWindow.getDecorView().setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        }
    }

    private static void beginInstallFlow(Activity activity, UpdateInfo info) {
        if (!activity.getPackageManager().canRequestPackageInstalls()) {
            awaitingInstallPermission = true;
            Toast.makeText(
                activity,
                "يرجى السماح بتثبيت التحديثات لتطبيق الطقس ثم العودة.",
                Toast.LENGTH_LONG
            ).show();
            try {
                Intent settingsIntent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + activity.getPackageName())
                );
                activity.startActivity(settingsIntent);
            } catch (Exception ignored) {
                awaitingInstallPermission = false;
                if (info.forceUpdate) {
                    showUpdateDialog(activity, info);
                }
            }
            return;
        }
        startDownload(activity, info);
    }

    private static void startDownload(Activity activity, UpdateInfo info) {
        if (!DOWNLOADING.compareAndSet(false, true)) {
            return;
        }

        Context appContext = activity.getApplicationContext();
        File downloadsDir = appContext.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        DownloadManager manager =
            (DownloadManager) appContext.getSystemService(Context.DOWNLOAD_SERVICE);

        if (downloadsDir == null || manager == null) {
            DOWNLOADING.set(false);
            Toast.makeText(
                appContext,
                "تعذّر بدء تنزيل التحديث على هذا الجهاز.",
                Toast.LENGTH_LONG
            ).show();
            return;
        }

        String fileName = "weather-update-" + info.versionCode + ".apk";
        File targetFile = new File(downloadsDir, fileName);
        if (targetFile.exists()) {
            //noinspection ResultOfMethodCallIgnored
            targetFile.delete();
        }

        try {
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(info.apkUrl))
                .setTitle("تحديث تطبيق الطقس")
                .setDescription("جارٍ تنزيل الإصدار " + info.versionName)
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                )
                .setDestinationInExternalFilesDir(
                    appContext,
                    Environment.DIRECTORY_DOWNLOADS,
                    fileName
                );

            final long downloadId = manager.enqueue(request);
            Toast.makeText(appContext, "جارٍ تنزيل التحديث…", Toast.LENGTH_SHORT).show();

            BroadcastReceiver receiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    long completedId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L);
                    if (completedId != downloadId) {
                        return;
                    }
                    try {
                        appContext.unregisterReceiver(this);
                    } catch (IllegalArgumentException ignored) {
                        // Already unregistered.
                    }
                    DOWNLOADING.set(false);
                    if (isDownloadSuccessful(manager, downloadId) && targetFile.exists()) {
                        launchInstaller(appContext, targetFile);
                    } else {
                        Toast.makeText(
                            appContext,
                            "فشل تنزيل التحديث، يرجى المحاولة لاحقاً.",
                            Toast.LENGTH_LONG
                        ).show();
                    }
                }
            };

            ContextCompat.registerReceiver(
                appContext,
                receiver,
                new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE),
                ContextCompat.RECEIVER_EXPORTED
            );
        } catch (Exception ignored) {
            DOWNLOADING.set(false);
            Toast.makeText(
                appContext,
                "تعذّر تنزيل التحديث، تحقّق من الاتصال بالإنترنت.",
                Toast.LENGTH_LONG
            ).show();
        }
    }

    private static boolean isDownloadSuccessful(DownloadManager manager, long downloadId) {
        DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
        try (Cursor cursor = manager.query(query)) {
            if (cursor != null && cursor.moveToFirst()) {
                int statusIdx = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS);
                if (statusIdx >= 0) {
                    return cursor.getInt(statusIdx) == DownloadManager.STATUS_SUCCESSFUL;
                }
            }
        } catch (Exception ignored) {
            return false;
        }
        return false;
    }

    private static void launchInstaller(Context appContext, File apkFile) {
        try {
            Uri contentUri = FileProvider.getUriForFile(
                appContext,
                appContext.getPackageName() + ".fileprovider",
                apkFile
            );
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
            installIntent.addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION
            );
            appContext.startActivity(installIntent);
        } catch (Exception ignored) {
            Toast.makeText(
                appContext,
                "تعذّر فتح مثبّت التحديث.",
                Toast.LENGTH_LONG
            ).show();
        }
    }

    private static final class UpdateInfo {
        final int versionCode;
        final String versionName;
        final String apkUrl;
        final boolean forceUpdate;
        final String releaseNotes;

        UpdateInfo(
            int versionCode,
            String versionName,
            String apkUrl,
            boolean forceUpdate,
            String releaseNotes
        ) {
            this.versionCode = versionCode;
            this.versionName = versionName;
            this.apkUrl = apkUrl;
            this.forceUpdate = forceUpdate;
            this.releaseNotes = releaseNotes;
        }
    }
}
