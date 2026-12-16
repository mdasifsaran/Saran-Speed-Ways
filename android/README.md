# Saran Connect Android

Signed Android application for the existing Saran Speed Ways service.

- Application ID: `com.saranspeedways.connect`
- Minimum OS: Android 8.0 (API 26)
- Entry: `https://saran-speed-ways.vercel.app/app`
- Customer, employee and admin credentials use the same Supabase-backed accounts.
- Customer accounts open shipment tracking; staff open their authorized dashboard.
- Includes Android Back, pull-to-refresh, refresh button, connection retry, file picker and authenticated document downloads.
- Public navigation is omitted for app requests; the marketing homepage redirects to the app workspace.
- This is an online WebView application. Business data and authentication run on the hosted backend, not offline inside the APK.
- Firebase push notifications are deferred. Customers can read their in-app updates.
- Existing provider-dependent services (email recovery, payments, SMS, GPS) still require their provider setup; packaging does not enable them.

## Build

Install JDK 17 and Android SDK platform 36/build tools, and set the SDK path in
ignored `android/local.properties` (`sdk.dir=...`) or `ANDROID_HOME`.

Run `npm run android:build`. This generates a private signing key on first use,
runs Android unit tests and lint, then builds `artifacts/Saran-Connect-1.0.0.apk`
and a SHA-256 checksum. Set `JAVA_HOME` when using a different JDK location.

Back up `artifacts/saran-connect-release.jks` and `artifacts/android-signing.json`
privately. Updates must use the same signing key and a higher `versionCode`.
Neither signing secrets nor login/database credentials are bundled or committed.
The APK itself is an installation package, not a Google Play publication.

## Verification

- Android URL-policy tests reject HTTP, lookalike hosts, unexpected ports, embedded credentials and executable/local URL schemes.
- Android lint and signed release build must pass before the artifact is copied.
- Web production build and unit tests cover routing and authorization logic.
- `SMOKE_ORIGIN=https://saran-speed-ways.vercel.app node --env-file=.env scripts/smoke-people.mjs --live --native` verifies native entry and customer/admin routing, employee account creation, role restrictions, password resets and session revocation. Only its own test accounts are removed.
- Verify the final APK signature with the Android SDK `apksigner verify --verbose`.
- A physical Android installation, touch/back gestures, download opening and device share/clipboard behavior still need device testing when a phone or emulator is available.

## Installation

Transfer the APK to the Android device, open it, and permit installation from the
app used to open the file if Android asks. Sign in using your existing credentials.
For admin access, open **People and Sharing** to create employee accounts.
Keep account details private; they are not prefilled in the APK.
