#!/usr/bin/env bash
# Tries kiss.apk on a running emulator: do reminders ring at their time, ring
# again the next day on a phone that's asleep, and survive a restart?
set -euo pipefail
APP=io.github.filthyl.kiss
say() { echo "::notice title=Emulator::$*"; }
fail() { adb logcat -d | grep -iE 'capacitor|chromium|AndroidRuntime' | grep -v handshake | tail -40 || true; adb shell date; adb shell dumpsys alarm | grep -A4 -E "RTC.*$APP" || true; adb shell dumpsys notification --noredact | grep -E "NotificationRecord|android.title" || true; shot failed; echo "::error title=Emulator::$*"; exit 1; }
# Saved as an artifact, and printed so the log alone is enough to see it.
shot() { adb exec-out screencap -p > "$1.png" || true; echo "PNG $1 $(base64 -w0 "$1.png")"; }
alarms() { adb shell dumpsys alarm | tr -d '\r' | grep -cE "^ +(RTC|RTC_WAKEUP) #[0-9]+: .*$APP" || true; }
# grep -c, not -q: -q hangs up early, and pipefail would call that a failure.
showing() { [ "$(adb shell dumpsys notification --noredact | tr -d '\r' | sed '/Archive/,$d' | grep -A60 "NotificationRecord.*pkg=$APP" | grep -c "$1")" -gt 0 ]; }
until_true() { for _ in $(seq "$1"); do "${@:2}" && return 0; sleep 2; done; return 1; }
eight() { [ "$(alarms)" = 8 ]; }
clock() { adb shell "date $1" >/dev/null; adb shell am broadcast -a android.intent.action.TIME_SET >/dev/null; }
boot() { adb wait-for-device; until_true 60 sh -c '[ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]'; }

adb root; sleep 3; boot
adb shell settings put global auto_time 0
clock 061812002026.00
adb install -r kiss.apk
adb shell pm grant $APP android.permission.POST_NOTIFICATIONS
adb shell am start -W -n $APP/.MainActivity
until_true 30 eight || fail "expected 8 reminders set, found $(alarms)"
sleep 3; shot first-open
say "First open sets all 8 daily reminders"

adb shell input keyevent HOME
clock 061822592026.50
until_true 30 showing 'Go to sleep' || fail 'the bedtime reminder did not ring'
adb shell cmd statusbar expand-notifications; sleep 2; shot bedtime; adb shell cmd statusbar collapse
until_true 10 eight || fail "after ringing, $(alarms) of 8 reminders are still set"
say "Bedtime rang at 23:00 and is set again for tomorrow"

adb shell service call notification 1 >/dev/null
showing 'Go to sleep' && fail 'could not clear the shade before the second night'
clock 061922592026.00
adb shell input keyevent SLEEP
adb shell dumpsys battery unplug
adb shell dumpsys deviceidle force-idle
until_true 60 showing 'Go to sleep' || fail 'the bedtime reminder did not ring on a sleeping phone the next night'
say "It rang again the next night with the phone in deep sleep"

adb shell dumpsys battery reset
adb reboot; sleep 5; boot
until_true 45 eight || fail "after a restart, $(alarms) of 8 reminders are set"
say "All 8 are still set after a restart"
