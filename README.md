<p align="center">
  <img src="docs/banner.png" alt="KISS: keep it simple, stupid." width="100%">
</p>

<p align="center">
  <a href="https://filthyl.github.io/KISS-/"><b>Open the web app</b></a> ·
  <a href="https://github.com/FilthyL/KISS-/releases/download/android/kiss.apk"><b>Download for Android</b></a>
</p>

<p align="center">
  <a href="https://github.com/FilthyL/KISS-/actions/workflows/pages.yml"><img alt="Website" src="https://github.com/FilthyL/KISS-/actions/workflows/pages.yml/badge.svg"></a>
  <a href="https://github.com/FilthyL/KISS-/actions/workflows/android.yml"><img alt="Android app" src="https://github.com/FilthyL/KISS-/actions/workflows/android.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-2546c8"></a>
</p>

**KISS** is a notebook with one page a day. The page has the few things worth doing every day on it: make the bed, brush your teeth, read, play some chess, move the goals along. Do one, put an x in the box. That's the whole app.

<p align="center">
  <img src="docs/today-phone.png" alt="Today's page" width="24%">
  <img src="docs/month-phone.png" alt="The month in x's" width="24%">
  <img src="docs/stickers-phone.png" alt="Every sticker so far" width="24%">
  <img src="docs/reminders-phone.png" alt="Daily reminders" width="24%">
</p>

## What's in it

- **Today.** Tap a line to put an x on it. Things you do twice get two boxes, and things you do more often get tally marks. Write on the next empty line to add something, every day or just for today. The dots on the right change a line.
- **An animal, every day.** A new one is stuck to the page each morning, drawn from scratch: 17 kinds with their own coats, hats, scarves and things to hold. It says something nice. It gets happier when the page is full.
- **Month.** A row of x's for each habit. No streaks to break and no score.
- **Reminders.** Bedtime (with when you'll be up), water through the day, and whatever else you add. They ring at the same time every day and never look at your list, so they can't nag about what you missed.
- **The page turns at 4 am**, so brushing your teeth after midnight still counts for the day you're finishing.

<p align="center"><img src="docs/desktop.png" alt="On a computer the book lies open: today on the left, the month on the right" width="100%"></p>

## Install

| Where | How |
| --- | --- |
| **Android** | Download [kiss.apk](https://github.com/FilthyL/KISS-/releases/download/android/kiss.apk) on your phone and open it. Android asks once to allow installs from your browser. Reminders ring even when the app is closed. |
| **Any browser** | Open [filthyl.github.io/KISS-](https://filthyl.github.io/KISS-/) and choose *Install app* or *Add to Home Screen*. It works offline, but reminders only ring while it's open. |

## Private

Your book stays on your device. There's no account, no server and no analytics, the fonts are in the app, and a content security policy stops it from connecting anywhere else. The Android app keeps itself out of cloud backups too, so to move phones use **Reminders → Make a copy**.

Anyone using the web app gets their own empty book. Sharing this repo shares the notebook, not what's written in yours.

## Changing it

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

## Credits

Handwriting: [Zen Kurenaido](https://github.com/googlefonts/zen-kurenaido). Printed labels: Zen Kaku Gothic New. Both are under the [Open Font License](fonts/OFL.txt). The Android app is wrapped with [Capacitor](https://capacitorjs.com).

## License

[MIT](LICENSE)
