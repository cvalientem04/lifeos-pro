# LifeOS Mobile

This Capacitor project wraps the existing LifeOS web app and adds the native
HealthKit / Health Connect plugin. The web source remains in the repository
root; `npm run build` copies it into the generated `www/` directory.

## Setup

```powershell
npm install
npm run cap:sync
```

Android builds require Android Studio and the Android SDK. iOS builds require
macOS with Xcode. On a Mac, run `npm run cap:sync:ios` and enable the HealthKit
capability on the app target in Xcode before requesting step access.

Health Connect requires a publicly reachable privacy-policy URL. Before
requesting permissions, copy `native-config/healthfitness.config.json` to
`android/healthfitness.config.json` and add the published policy URL. Only
read access to steps is declared; background synchronization and the
permission flow still need to be connected to the app UI.

## Distribution

The existing web app can be hosted separately as a free GitHub Pages site.
Store distribution is separate: Google Play charges a one-time developer
registration fee, while Apple Developer Program membership is annual.
