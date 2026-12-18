# الطقس

تطبيق طقس عربي (RTL) مبني بـ **React + Vite + TypeScript + Tailwind CSS** ومغلّف كـ **تطبيق أندرويد (APK)** عبر **Capacitor 8** بنفس معرّف التطبيق الأصلي **`com.osama.weather`**، مع خط **Cairo** المضمّن محلياً وبيانات **Open-Meteo** المباشرة بدون مفتاح API.

جميع الحقوق محفوظة لتطبيق الطقس من المطوّر العراقي أسامة 🇮🇶

---

## نظام خلفيات الطقس (WebP)

يعتمد التطبيق على **52 خلفية فوتوغرافية واقعية** بصيغة **WebP** بدقة **`1440×3200`** (نسبة `9:20`) تغطي 13 حالة طقس × 4 أوقات (`dawn`، `day`، `sunset`، `night`) داخل `src/assets/backgrounds/` مع تحميل عند الطلب وانتقال تدريجي سلس عبر جميع الشاشات.

---

## بناء أندرويد ونظام التحديث الذاتي

يوجد مشروع أندرويد داخل مجلد `android/` وتُدار النسخ من `android/app/build.gradle.kts` بنفس معرّف التطبيق **`com.osama.weather`**:

- **`github`**: ينتج `weather.apk` ويحتوي على نظام التحديث الذاتي (`SelfUpdateManager`) وصلاحيتي `REQUEST_INSTALL_PACKAGES` و`POST_NOTIFICATIONS`.
- **`uptodown`**: ينتج `weather-uptodown.apk` بدون كود التحديث الذاتي أو صلاحياته (جاهز للرفع اليدوي على Uptodown).

عند كل إصدار جديد، ارفع `versionCode` بمقدار `+1` وحدّث `versionName` في `android/app/build.gradle.kts` (وكذلك `src/config/constants.ts`)، ثم ادفع التغييرات إلى `main` أو `master` ليعمل سير العمل `.github/workflows/main.yml` تلقائياً وينشر الإصدار `latest` متضمناً `weather.apk` و`weather-uptodown.apk` و`version.json`.

### إعداد التوقيع

أضف الأسرار الأربعة التالية في **Settings → Secrets and variables → Actions**:

- `KEYSTORE_BASE64`
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS`
- `KEY_PASSWORD`

كما يمكنك إضافة السر الاختياري `UPDATE_VERSION_URL` لتخصيص رابط فحص `version.json` (الافتراضي: `https://weather-apk-download.ossamasal2012.workers.dev/version.json` مع بديل تلقائي من إصدار GitHub `latest`).

---

## التشغيل المحلي

```bash
npm install
npm run dev
npm run build
npx cap sync android
npm run lint
```
