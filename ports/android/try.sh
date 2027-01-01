#!/usr/bin/env bash
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
# Tries the app on the phone (or pretend phone) that is connected: does it open, does the page draw, does anything break?
#     bash ports/android/try.sh dist/Lyrics-Android.apk
# What it found is in android.txt. A line that begins with BAD means that this app must not go to people.
app=app.lyrics.show
say() { echo "$*" | tee -a android.txt; }
rm -f android.txt
adb install -r "$1" || { say "BAD It cannot be installed"; exit 0; }
say "It can be installed"
alive=
for try in 1 2 3; do
  adb logcat -c
  adb shell am start -W -n $app/app.lyrics.MainActivity
  for i in $(seq 80); do
    adb logcat -d -s Lyrics:V | grep -q 'alive: the page draws' && { alive=1; break 2; }
    adb logcat -d | grep -q "FATAL EXCEPTION" && adb logcat -d | grep -q "Process: $app" && break
    sleep 1
  done
  adb shell am force-stop $app
done
adb logcat -d > android.log
if [ "$alive" ]; then say "The page draws"; else say "BAD The page did not draw"; fi
sleep 5
adb exec-out screencap -p > phone.png
# sideways, a page of the menu, back, away and back again
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1; sleep 3
adb shell am start -W -a app.lyrics.PAGE --es page Games -n $app/app.lyrics.MainActivity; sleep 3
adb shell input keyevent KEYCODE_BACK; sleep 1
adb shell input keyevent KEYCODE_HOME; sleep 2
adb shell am start -W -n $app/app.lyrics.MainActivity; sleep 3
adb shell settings put system user_rotation 0
adb logcat -d > android.log
if grep -A3 "FATAL EXCEPTION" android.log | grep -q "Process: $app"; then
  say "BAD It crashed"
  grep -A24 "FATAL EXCEPTION" android.log | head -40 | tee -a android.txt
else
  say "It turns, opens a page, goes to the back and comes again without a crash"
fi
if adb shell pidof $app >/dev/null; then say "It still runs"; else say "BAD It does not run anymore"; fi
grep "Lyrics *: page:" android.log | head -5 | tee -a android.txt
exit 0
