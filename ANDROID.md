# Montra Android

The existing website remains the source of truth. The Android app packages the same
interface with Capacitor; it does not replace the deployed website.

## Requirements

- Node.js 20 or newer
- npm
- Android Studio and an Android SDK
- Java version supported by the installed Android Gradle Plugin

## First setup

```bash
npm install
npm run mobile:prepare
npx cap add android
npx cap sync android
npx cap open android
```

Build and run the Android app from Android Studio.

## Updating the packaged web interface

After changing the root `index.html`, run:

```bash
npm run mobile:sync
```

This copies the current website entry file and favicon into `www/`, then synchronizes
the Android project.

## Important

- Keep the deployed website and its hosting configuration unchanged.
- Keep the existing Supabase project and public client configuration.
- The separate administration panel is not part of this public Android app.
- Do not put Supabase service-role keys or other server secrets in this repository or app.
