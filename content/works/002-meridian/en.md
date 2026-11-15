---
title: Meridian
tagline: A time tracker that shows the day and keeps its opinions to itself.
summary: An offline Android app that draws the day as a 24-hour ring. One tap starts an activity. It has no scores, streaks or goals.
---

Meridian answers one question: where did the day go? It draws today as a ring of 24 hours with midnight at the top. Tracked time appears as coloured arcs, and untracked time stays bare ring. The app gives no scores, streaks, goals or warnings.

::shots 2-days 6-alarms 7-widget

## How it works

Tapping an activity starts it. Tapping another one switches, and the first ends at the same second. Forgotten starts can be fixed afterwards: tap the middle of the dial and set the start 5, 15 or 30 minutes earlier, or pick a time.

**Moments** are events without a duration, such as a coffee or a short break. One tap logs a moment, and it appears as a dot outside the ring.

**Patterns** shows a week as seven stacked day strips, which makes routines visible at a glance. A month view shows a small ring for each day. Totals use honest denominators, such as "on 3 of 4 tracked days".

Quick access without opening the app: a notification with a live timer, a Quick Settings tile, two home screen widgets and launcher shortcuts.

## Alarms and timers

Alarms are the part where reliability matters most, so their failure cases are handled explicitly. If the phone was off when an alarm was due, Meridian rings late (up to 30 minutes) or shows a plain "didn't ring" notice. It never moves an alarm to the next day without saying so. The Alarms tab warns when notifications, exact alarms or the alarm volume are switched off.

## Versions

Version 1.0 was built in one session. Versions 1.1 and 1.2 came out of a week of daily use. They added moments, the month view, timers, a sound per alarm, a second widget and optional merging of consecutive entries. They also fixed the dial, which had shown only the next alarm.

## Limitations

- Nothing is tracked automatically. This is by design.
- On the two days a year when the clocks change, the ring is drawn up to an hour off. Totals are correct.
- How reliably alarms ring depends on the phone maker's battery management. It was tested on one phone only.

## Install

Android 8 or newer. No account and no internet connection are needed, and all data stays on the phone. Android warns that the developer is unknown, which is expected for apps outside the Play Store.
