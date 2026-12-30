// Builds kiss.apk: wraps the site with Capacitor, then makes the wrapper ours.
//   npm ci && npm run android      (needs Node 24, Java 21 and the Android SDK)
//
// The android/ folder is generated from scratch every time and never committed,
// so everything that's special about the app is in this file.
import { execFileSync } from 'node:child_process';
import { copyFileSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);
const run = (cmd, args, cwd = '.') => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
const edit = (file, changes) => {
  let s = readFileSync(file, 'utf8');
  for (const [from, to] of changes) {
    if (!s.includes(from)) throw new Error(`${file} no longer contains "${from}". Capacitor's template changed; update tools/android.mjs.`);
    s = s.replace(from, to);
  }
  writeFileSync(file, s);
};

run('node', ['tools/site.mjs']);
rmSync('android', { recursive: true, force: true });
run('npx', ['cap', 'add', 'android']);

const main = 'android/app/src/main', res = `${main}/res`;
edit(`${main}/AndroidManifest.xml`, [
  // The book is private: keep it out of cloud backups.
  ['android:allowBackup="true"', 'android:allowBackup="false"'],
  // Installing an update clears the alarms. The plugin sets them again after a
  // restart; this has it do the same after an update.
  ['    </application>', `        <receiver android:name="com.capacitorjs.plugins.localnotifications.LocalNotificationRestoreReceiver" android:exported="false">
            <intent-filter><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter>
        </receiver>
    </application>`],
  // Reminders ring on the minute. Android 13+ grants this one without asking.
  ['<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />'],
]);

// Every build has the same signature and a higher number than the last, so a
// new APK installs over the old one and the book stays. The key is only there
// for that. It's public, so it proves nothing about who built an APK.
edit('android/app/build.gradle', [
  ['versionCode 1', `versionCode ${Number(process.env.BUILD_NUMBER) || 1}`],
  ['versionName "1.0"', `versionName "${process.env.KISS_VERSION || JSON.parse(readFileSync('package.json')).version}"`],
  ['    buildTypes {\n        release {\n            minifyEnabled true', `    signingConfigs {
        kiss { storeFile file('../../tools/kiss.keystore'); storePassword 'android'; keyAlias 'kiss'; keyPassword 'android' }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.kiss
            minifyEnabled false`],
]);

// Icon, opening screen and status bar icon.
for (const f of [...globSync(`${res}/mipmap-*dpi/*.png`), ...globSync(`${res}/drawable*/splash.png`)]) rmSync(f);
mkdirSync(`${res}/mipmap-xxxhdpi`, { recursive: true });
copyFileSync('icons/android-foreground.png', `${res}/mipmap-xxxhdpi/ic_launcher_foreground.png`);
copyFileSync('icons/ic_stat_kiss.xml', `${res}/drawable/ic_stat_kiss.xml`);
mkdirSync(`${res}/drawable-nodpi`, { recursive: true });
copyFileSync('icons/icon-192.png', `${res}/drawable-nodpi/logo.png`); // the picture on a reminder
edit(`${res}/values/ic_launcher_background.xml`, [['#FFFFFF', '#FEFEFC']]);
edit(`${res}/values/styles.xml`, [
  ['Theme.AppCompat.DayNight.NoActionBar', 'Theme.AppCompat.Light.NoActionBar'], // paper is white at night too
  ['<item name="android:background">@drawable/splash</item>', `<item name="windowSplashScreenBackground">@color/ic_launcher_background</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`],
]);

run('./gradlew', ['assembleRelease', '--no-daemon'], 'android');
copyFileSync('android/app/build/outputs/apk/release/app-release.apk', 'kiss.apk');
console.log('Built kiss.apk');
