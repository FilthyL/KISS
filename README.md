<p align="center">
  <img src="docs/banner.png" alt="KISS: keep it simple, stupid." width="100%">
</p>

<h3 align="center">
  <a href="https://github.com/FilthyL/KISS/releases/latest/download/kiss.apk">Get it on Android</a> &nbsp;·&nbsp;
  <a href="https://filthyl.github.io/KISS/">Open it in your browser</a>
</h3>

**KISS is a little notebook for your day.** Make the bed, brush your teeth, read a book, play some chess, work on your goals. Do a thing, put an x in the box. That's all there is to it.

<p align="center">
  <img src="docs/today-phone.png" alt="Today's page" width="24%">
  <img src="docs/month-phone.png" alt="Your month in x's" width="24%">
  <img src="docs/stickers-phone.png" alt="All your stickers" width="24%">
  <img src="docs/reminders-phone.png" alt="Your reminders" width="24%">
</p>

## What you get

**A fresh page every day.** It already has the basics on it. Write on the empty line to add your own, for every day or just for today.

**A new animal friend every morning.** Stuck to the page to say something nice, sometimes dressed as a pirate, a chef or a bee. When you finish everything, it's delighted. You keep them all.

**The sun and the moon.** A little one crosses the top of your page as the day goes by.

**The sound of a pen.** Cross something off and you hear it. You can turn it off under Reminders.

**Gentle reminders.** Time to drink some water, time to go to sleep. You pick when. They never bring up what you missed.

**Your month at a glance.** A row of x's for each habit. No scores and no streaks to lose.

<p align="center"><img src="docs/desktop.png" alt="On a computer it opens like a real notebook" width="100%"></p>

## Getting it

**On an Android phone:** [download KISS](https://github.com/FilthyL/KISS/releases/latest/download/kiss.apk) and open the file. Your phone will ask if it's okay to install it. Say yes, and allow notifications so the reminders can reach you. When there's a new version, KISS tells you.

**On anything else:** [open KISS](https://filthyl.github.io/KISS/) in your browser and add it to your home screen. It works without internet too. Reminders only show up there while it's open.

## It's yours alone

What you write stays on your own phone or computer. There's no account, no ads, and nobody can see it, not even whoever shared this with you. The Android app goes online for one thing: once a day it asks GitHub if there's a new version. Nothing you wrote is sent. Everyone who opens KISS gets their own blank notebook.

Getting a new phone? Go to **Reminders**, then **Back up my book**.

## For developers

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
| Costumes, and what fits in whose paws | `js/ui/costumes.js`, `js/ui/props.js` |
| The sun and moon | `js/ui/sky.js` |
| The pen's sound | `js/ui/sound.js` |
| The rules: habits, days, months | `js/model.js` |
| When reminders ring | `js/reminders.js` |
| The pages, and the slips that pop up | `js/views/` |
| Paper, ink and spacing | `css/app.css` |
| The Android wrapper | `tools/android.mjs` |
| The icon. Edit `icons/logo.svg`, then run `node tools/pictures.mjs` | `icons/` |

Every push builds the Android app and tries its reminders and updating on an emulator (`test/device.sh`). A push to `main` also publishes the website.

**To release a new version of the app:** write what's new at the top of `CHANGELOG.md`, run `npm version 1.2.0 --no-git-tag-version` with the new number, and push to `main`. Once the checks pass it becomes a [release](https://github.com/FilthyL/KISS/releases), and phones with KISS hear about it within a day (`js/update.js`).

The key in `tools/kiss.keystore` is public on purpose. It only gives every build the same signature so updates install over each other. Get the APK from this repo's releases and nowhere else.

[![Website](https://github.com/FilthyL/KISS/actions/workflows/pages.yml/badge.svg)](https://github.com/FilthyL/KISS/actions/workflows/pages.yml) [![Android app](https://github.com/FilthyL/KISS/actions/workflows/android.yml/badge.svg)](https://github.com/FilthyL/KISS/actions/workflows/android.yml)

## Credits

**Drawings.** The animals, costumes, sun, moon and logo were made for KISS with the help of Claude, an AI. They're drawn by the code in `js/ui/`, and no one else's artwork was copied or traced.

**Lettering.** The handwriting is [Zen Kurenaido](https://github.com/googlefonts/zen-kurenaido) and the small labels are [Zen Kaku Gothic New](https://github.com/googlefonts/zen-kakugothic), by their project authors, under the [Open Font License](fonts/OFL.txt).

**Android app.** Wrapped with [Capacitor](https://capacitorjs.com).

## License

[MIT](LICENSE)
