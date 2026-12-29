# Working on KISS

Plain HTML, CSS and JavaScript modules. No framework, no build step, and nothing to install to run it.

```sh
npm run serve   # http://localhost:8080
npm test
```

| To change | Look in |
| --- | --- |
| The starting list, ideas and reminders, or when the day turns | `js/config.js` |
| What the animals say and what they're called | `js/ui/words.js` |
| The animals. Add one to `KINDS`, then open `test/zoo.html` to see them all | `js/ui/animals.js` |
| The rules: habits, days, months | `js/model.js` |
| When reminders ring | `js/reminders.js` |
| The pages, and the slips that pop up | `js/views/` |
| Paper, ink and spacing | `css/app.css` |
| The Android wrapper | `tools/android.mjs` |
| The icon. Edit `icons/logo.svg`, then run `node tools/pictures.mjs` | `icons/` |

Every push builds the Android app and tries its reminders on an emulator (`test/device.sh`). A push to `main` also publishes the website and the APK.

The key in `tools/kiss.keystore` is public on purpose. It only gives every build the same signature so updates install over each other. Get the APK from this repo's releases and nowhere else.

[![Website](https://github.com/FilthyL/KISS/actions/workflows/pages.yml/badge.svg)](https://github.com/FilthyL/KISS/actions/workflows/pages.yml) [![Android app](https://github.com/FilthyL/KISS/actions/workflows/android.yml/badge.svg)](https://github.com/FilthyL/KISS/actions/workflows/android.yml)
