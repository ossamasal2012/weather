package com.osama.weather;

import android.app.Activity;

/**
 * No-op implementation bundled in the `uptodown` flavor so zero downloader or
 * package-installer code is compiled into store-distributed APKs.
 */
final class SelfUpdateManager {

    private SelfUpdateManager() {}

    static void checkOnLaunch(Activity activity) {
        // Intentionally disabled in the uptodown flavor.
    }

    static void onActivityResumed(Activity activity) {
        // Intentionally disabled in the uptodown flavor.
    }
}
