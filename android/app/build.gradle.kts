plugins {
    id("com.android.application")
}

// ---------------------------------------------------------------------------------
// Release signing configuration.
//
// GitHub Actions supplies the keystore + credentials as repository secrets and
// exports them as environment variables before running assemble*Release (see
// .github/workflows/main.yml). For local development, if these environment
// variables are not present, release builds automatically fall back to the
// debug keystore so `./gradlew assembleGithubRelease` still works locally.
// ---------------------------------------------------------------------------------
val keystorePath: String? = System.getenv("KEYSTORE_FILE")
val keystorePasswordEnv: String? = System.getenv("KEYSTORE_PASSWORD")
val keyAliasEnv: String? = System.getenv("KEY_ALIAS")
val keyPasswordEnv: String? = System.getenv("KEY_PASSWORD")
val hasReleaseSigning = !keystorePath.isNullOrBlank() &&
    !keystorePasswordEnv.isNullOrBlank() &&
    !keyAliasEnv.isNullOrBlank() &&
    !keyPasswordEnv.isNullOrBlank() &&
    file(keystorePath).exists()

// Optional override via GitHub repository secret/env UPDATE_VERSION_URL.
// Defaults to the Cloudflare Worker endpoint alongside /download; SelfUpdateManager
// also falls back to the GitHub "latest" release download URL when unreachable.
val rawUpdateVersionUrl: String = System.getenv("UPDATE_VERSION_URL")
    ?.takeIf { it.isNotBlank() }
    ?: "https://weather-apk-download.ossamasal2012.workers.dev/version.json"
val safeUpdateVersionUrl: String = rawUpdateVersionUrl
    .replace("\\", "\\\\")
    .replace("\"", "\\\"")

android {
    namespace = "com.osama.weather"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.osama.weather"
        minSdk = 26
        targetSdk = 36

        // ---------------------------------------------------------------------
        // versionCode / versionName — THE two numbers the update system compares.
        // Bump versionCode by exactly +1 on every release you push (and keep
        // APP_VERSION_NAME / APP_VERSION_CODE in src/config/constants.ts synced).
        // ---------------------------------------------------------------------
        versionCode = 13
        versionName = "1.2.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    androidResources {
        // Omit VCS/OS metadata from the packaged Capacitor web assets directory.
        ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~"
    }

    // ---------------------------------------------------------------------
    // Two build flavors of the exact same app, same versionCode/versionName:
    //
    //  - "github"   -> full app with native in-app self-update system
    //                  (src/github/java/com/osama/weather/SelfUpdateManager.java,
    //                  REQUEST_INSTALL_PACKAGES + POST_NOTIFICATIONS).
    //                  Published as weather.apk on the GitHub "latest" release.
    //  - "uptodown" -> exact same app with the self-update system completely
    //                  removed (no-op SelfUpdateManager, BuildConfig flag false,
    //                  and REQUEST_INSTALL_PACKAGES / POST_NOTIFICATIONS
    //                  stripped in src/uptodown/AndroidManifest.xml).
    //                  Published as weather-uptodown.apk for manual store upload.
    //
    // Both flavors share applicationId = "com.osama.weather" and the same
    // release signing key so existing installs update cleanly in place.
    // ---------------------------------------------------------------------
    flavorDimensions += "distribution"
    productFlavors {
        create("github") {
            dimension = "distribution"
            buildConfigField("boolean", "SELF_UPDATE_ENABLED", "true")
            buildConfigField("String", "UPDATE_VERSION_URL", "\"$safeUpdateVersionUrl\"")
        }
        create("uptodown") {
            dimension = "distribution"
            buildConfigField("boolean", "SELF_UPDATE_ENABLED", "false")
            buildConfigField("String", "UPDATE_VERSION_URL", "\"\"")
        }
    }

    signingConfigs {
        if (hasReleaseSigning) {
            create("release") {
                storeFile = file(keystorePath!!)
                storePassword = keystorePasswordEnv
                keyAlias = keyAliasEnv
                keyPassword = keyPasswordEnv
                enableV1Signing = true
                enableV2Signing = true
                enableV3Signing = true
            }
        }
    }

    buildTypes {
        getByName("release") {
            // The React/Vite frontend bundle is already minified in dist/.
            // Keep R8 disabled here per Capacitor guidance so WebView bridge
            // reflection classes are never stripped.
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = if (hasReleaseSigning) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
        }
        getByName("debug") {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_21
        targetCompatibility = JavaVersion.VERSION_21
    }

    buildFeatures {
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
            excludes += "/META-INF/DEPENDENCIES"
            excludes += "/META-INF/*.version"
        }
    }
}

val androidxAppCompatVersion = rootProject.extra["androidxAppCompatVersion"].toString()
val androidxCoordinatorLayoutVersion = rootProject.extra["androidxCoordinatorLayoutVersion"].toString()
val androidxCoreVersion = rootProject.extra["androidxCoreVersion"].toString()
val coreSplashScreenVersion = rootProject.extra["coreSplashScreenVersion"].toString()
val junitVersion = rootProject.extra["junitVersion"].toString()
val androidxJunitVersion = rootProject.extra["androidxJunitVersion"].toString()
val androidxEspressoCoreVersion = rootProject.extra["androidxEspressoCoreVersion"].toString()

// Safety net: keep core/activity pinned below releases that require compileSdk 37 / AGP 9.x.
configurations.all {
    resolutionStrategy {
        force(
            "androidx.core:core:1.17.0",
            "androidx.core:core-ktx:1.17.0",
            "androidx.activity:activity:1.11.0",
            "androidx.activity:activity-ktx:1.11.0"
        )
    }
}

dependencies {
    implementation(fileTree(mapOf("dir" to "libs", "include" to listOf("*.jar"))))
    implementation("androidx.appcompat:appcompat:$androidxAppCompatVersion")
    implementation("androidx.coordinatorlayout:coordinatorlayout:$androidxCoordinatorLayoutVersion")
    implementation("androidx.core:core:$androidxCoreVersion")
    implementation("androidx.core:core-splashscreen:$coreSplashScreenVersion")
    implementation(project(":capacitor-android"))
    implementation(project(":capacitor-cordova-android-plugins"))
    testImplementation("junit:junit:$junitVersion")
    androidTestImplementation("androidx.test.ext:junit:$androidxJunitVersion")
    androidTestImplementation("androidx.test.espresso:espresso-core:$androidxEspressoCoreVersion")
}

apply(from = "capacitor.build.gradle")
