# Park My Car (mobile)

Expo + React Native port of the web app in the parent folder. Same two Skopje
providers, same wizard, plus an active-session screen and local reminders.

## What it does

1. Pick a vehicle (stored on device; the first run opens the add form), or add one by name and plate.
2. Pick a provider: POC (141414, prepaid 1 to 4 hours) or Gradski Parking
   (144144, start/stop billing).
3. Pick a zone (Gradski zones are grouped A to D), and a duration for POC.
4. **SMS** opens the system compose sheet pre-filled with `<zone> <plate> [hours]`.
   Nothing is sent without you tapping Send. iOS reports back whether you sent
   or cancelled. Android cannot, so the app asks.
5. The session is saved and reminders are scheduled:
   - POC: a notification 10 minutes before the paid time ends and one when it ends.
   - Gradski: an hourly "still parked?" notification with a **Stop parking**
     action. Tapping it opens the app and the compose sheet with the stop command.
6. The active-session screen shows elapsed or remaining time and has **Stop**
   (compose the stop SMS) or **End without SMS**.
7. For Gradski sessions, two optional **leaving detection** triggers post the
   same stop reminder the moment you probably left the spot (see below). The
   active-session screen shows which ones are armed.

## Leaving detection (Gradski only)

Both triggers post the "stop?" notification with the **Stop parking** action,
so the flow after the tap is the same as the hourly nag. Configure them under
**Поставки** (top-right link on the vehicle and active-session screens).

### Android: car Bluetooth connects

`modules/car-bluetooth/` is a local Expo module with a manifest-declared
`BroadcastReceiver` for `android.bluetooth.device.action.ACL_CONNECTED`. That
broadcast is on Android's implicit-broadcast exemption list, so the receiver
runs even when the app process is dead. When the connecting device is the one
picked as "the car" and a session is armed, the receiver builds the
notification through expo-notifications' own `NotificationsService`, so it
lands in the `parking` channel with the `parkingstop` category and the tap
reaches the JS response listener like any other reminder.

- Pick the car in Settings. Listing paired devices asks for `BLUETOOTH_CONNECT`
  on Android 12+; the receiver needs that grant too, so pick the car once
  before relying on it.
- The JS side mirrors the armed state into SharedPreferences (`arm` /
  `disarm` in `src/services/carBluetooth.ts`) when a session starts or ends.
  The receiver never touches AsyncStorage.
- A 2-minute debounce stops the several profile connections (A2DP, HFP...)
  from posting several reminders.

### Both platforms: geofence

`src/services/geofence.ts` defines an `expo-task-manager` task at module
scope. Arming records the current position (high accuracy, 15 s timeout, last
known fix as fallback) and registers one exit geofence with a 150 m radius.
On exit it posts the reminder once and stops watching; the hourly nag keeps
going if that is ignored.

- Needs background location ("Always" on iOS, "Allow all the time" on
  Android). The toggle requests foreground then background permission and
  explains where to change it when only foreground was granted. Nothing is
  requested until the toggle is turned on.
- It can false-fire if you walk 150 m away from the car, which the UI says.
- Android does not restart a force-stopped app for geofence events; iOS does.

### iOS: zero-code alternative with Shortcuts

iOS does not let apps see which Bluetooth device connected, so the Bluetooth
trigger is Android-only. The Shortcuts app can do it without this app:

1. Shortcuts > **Automation** > **+** > **Bluetooth** (or **CarPlay**).
2. Pick the car's device, choose **Is Connected**, and **Run Immediately**.
3. Action: **Send Message**, text `s`, recipient `144144`.

That sends the stop SMS whenever the car connects, parked or not. Gradski
ignores a stop with no active session, so the cost is one wasted SMS per
drive. A less blunt variant: action **Show Notification** instead, and stop
from the app.

## Assumptions to confirm

- Gradski's stop command is `s` sent to 144144 (`stopCommand` in
  `src/data/providers.ts`). POC is treated as prepaid with no stop message.
- The nag interval for start/stop sessions is 60 minutes (`STOP_NAG_SECONDS`
  in `src/services/reminders.ts`).

## Running

Notifications and SMS are native modules, so Expo Go will not work. Use a
development build:

```bash
npx expo run:ios
```

```bash
npx expo run:android
```

Other commands: `npm run typecheck`, `npx expo lint`, `npx expo-doctor`.

The iOS simulator has no SMS, so the compose step reports "unavailable" there.
Test the SMS flow on a real device. Geofencing can be tested in the simulator
with Features > Location > Custom Location.

The Kotlin in `modules/car-bluetooth/` has not been compiled yet: the machine
it was written on had no Android SDK. The first `npx expo run:android` is the
real check.

## TestFlight

Builds are made in the cloud with EAS and uploaded to App Store Connect.
`eas.json` has a `production` profile (store build, build number
auto-incremented on the EAS side, `cli.appVersionSource` is `remote`) and a
`development` profile (dev client for the simulator). `app.json` carries the
bundle id `com.stevan.parkmycar` and `usesNonExemptEncryption: false`, so
TestFlight does not stop on the export-compliance question.

You need, one time only:

- An Expo account (free): `npx eas-cli@latest login`.
- A paid Apple Developer Program membership on the Apple ID you will use.
  TestFlight needs it; a free Apple ID can only sideload with Xcode.
- Native builds run in the cloud, but the EAS CLI runs here. If a step
  shells out to CocoaPods, set the locale first:
  `export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.

Then, from `mobile/`:

```bash
npx eas-cli@latest init
```

Links the folder to an EAS project and writes `extra.eas.projectId` into
`app.json` (commit that). Only needed the first time.

```bash
npx eas-cli@latest build --platform ios --profile production
```

The first run signs in to Apple, registers the bundle id, and creates the
distribution certificate and provisioning profile on Expo's servers (say yes
when it offers to generate them). The build takes 10 to 20 minutes; the CLI
prints a link to follow it. Nothing is downloaded to the Mac.

```bash
npx eas-cli@latest submit --platform ios
```

Picks the latest build and uploads it. Apple processes it for about 5 to 10
minutes and emails when done. The first submit (2026-11-24) created the App
Store Connect record (ASC app id 6838751909, team CVR6Y3WQNL, both now in the
`submit.production.ios` profile), an App Store Connect API key stored on EAS,
and a TestFlight internal group "Team (Expo)" with stevcooo@gmail.com in it.
Install TestFlight on the phone, accept the invite, and later builds reach
that group on their own. The App Store Connect name is "Park My Car (16b04a)"
because "Park My Car" was taken; it only matters for a store listing.

`npx eas-cli@latest build --platform ios --profile production --auto-submit`
does both steps in one go.

Related:

- `npx eas-cli@latest build:version:sync` copies the remote build number into
  `app.json` when a local Xcode build needs to match.
- `npx eas-cli@latest build --platform ios --profile development` makes a
  simulator dev client without a local Xcode build.
- If Apple emails about missing privacy-manifest reasons after an upload, add
  `ios.privacyManifests` to `app.json` (see
  https://docs.expo.dev/guides/apple-privacy.md). Today every installed package
  that touches a required-reason API ships its own `PrivacyInfo.xcprivacy`.

## App Store

Version 1.0.0 went live on 2026-12-08: <https://apps.apple.com/mk/app/id6838751909>
(App Store Connect app id 6838751909). It is available only on the North
Macedonia storefront, so links use the `/mk/` form; the price is Free and
release is manual, so each approved version waits for "Release This Version".

The store listing lives in `store.config.json` (EAS Metadata, beta) and is
pushed with:

```bash
npx eas-cli@latest metadata:push
```

It uses the App Store Connect API key EAS stored at the first submit. The
listing name is "Park My Car Skopje" because "Park My Car" is taken. The
version there is 1.0.0, matching the build. `release.automaticRelease` is
false, so a build approved by Apple waits for a manual "Release" click.
`metadata:lint` validates the file; `metadata:pull` overwrites it with what
App Store Connect holds, so edit in the dashboard only what the config cannot
carry (below) and pull before pushing again.

The privacy policy URL points at `PRIVACY.md` in the repo root (the repo is
public, so GitHub renders it). Keep it true: the app collects nothing and
sends nothing anywhere.

`store/screenshots/raw-6.9/` holds 1320x2868 captures from an iPhone 17 Pro
Max simulator with demo vehicles (real plates do not belong in public
screenshots); `store/tools/compose_screenshots.py` turns them into the
captioned store images in `store/screenshots/ios-6.9/` (1320x2868) and
`store/screenshots/ios-6.3/` (1206x2622). App Store Connect's default upload
slot, "iPhone with Dynamic Island (medium display)", only takes the 6.3" size
and scales it for the other iPhones; the 6.9" files are for Media Manager if
a size-specific set is ever wanted. The app icon family (`assets/icon.png`, the Android adaptive
layers, the favicons and the web `public/logo*.png`) comes from
`store/tools/make_icons.py`; edit the script, not the PNGs.
To retake the raw captures: `npx expo run:ios --device <udid>`, set the
status bar with `xcrun simctl status_bar <udid> override --time 9:41 ...`,
and capture with `xcrun simctl io <udid> screenshot file.png`. The
active-session screen cannot be reached in the simulator (no SMS), so seed an
`activeSession` key into the app's AsyncStorage manifest
(`Library/Application Support/com.stevan.parkmycar/RCTAsyncLocalStorage_V1/manifest.json`
under the app data container) and relaunch; grant `location-always` with
`xcrun simctl privacy` so the geofence row reads "активно".

EAS Metadata cannot do these, so they are dashboard steps at
https://appstoreconnect.apple.com/apps/6838751909/appstore for each new
version:

- **Screenshots**: upload the six PNGs from `store/screenshots/ios-6.3/` into
  the default iPhone slot (Apple scales them for the other sizes).
- **Age rating**: answer "None"/"No" to every question (4+). Apple's form has
  newer questions (social media, messaging, user-generated content) that
  eas-cli 28 cannot set, which is why `advisory` is not in the config.
- **App Privacy**: "Data Not Collected". Location is used on the device and
  never leaves it, which is not "collection" in Apple's definition.
- **App Review contact**: a phone number is required and is not in the repo.
  Either enter it there with the notes below, or add an `apple.review` block
  to `store.config.json` with `firstName`, `lastName`, `email`, `phone`
  (`+389...`), `demoRequired: false` and `notes`, then push again. Do not
  commit the phone number.
- **Build**: pick the processed TestFlight build, then **Add for Review** and
  **Submit**.

Review notes to paste (Apple reviewers cannot send SMS to Macedonian short
numbers, so the notes tell them what to expect):

> The app helps drivers in Skopje, North Macedonia pay street parking through
> the city's official SMS parking services (short numbers 141414 and 144144).
> It needs no account. The interface is in Macedonian.
>
> How to try it: tap a vehicle, tap a provider, tap a zone (and a duration for
> the first provider), then tap the SMS button. The app opens the system
> Messages compose sheet with the text pre-filled; the user sends it
> themselves. Cancelling the compose sheet is fine. After that the
> active-session screen shows the timer and the reminder settings.
>
> Location: the optional "leaving detection" toggle on the active-session
> screen asks for Always location so an exit geofence (150 m) can post a local
> notification reminding the user to send the stop SMS after they walk away
> from the car. The position is used only on the device and never leaves it.
> The app works with the toggle off.
>
> Bluetooth is used only on Android. No data is collected or transmitted.

Possible review friction: Apple sometimes questions "Always" location. The
permission string and the notes above explain the geofence; if asked, point
at the toggle being off by default.

## Layout

```
App.tsx                      wizard state machine, session start/stop
src/data/providers.ts        providers, zones, durations, SMS text
src/storage/vehicles.ts      vehicle list (AsyncStorage)
src/storage/session.ts       the active parking session (AsyncStorage)
src/services/sms.ts          compose sheet with sms: deep-link fallback
src/services/reminders.ts    notification channel, category, scheduling
src/services/geofence.ts     exit geofence task, background permission flow
src/services/carBluetooth.ts JS side of the Android Bluetooth trigger
src/services/leaveTriggers.ts arm/disarm both triggers, status for the UI
src/storage/settings.ts      car device and geofence toggle (AsyncStorage)
src/storage/lastSessions.ts  last provider/zone/duration per vehicle, for "park the same"
src/theme.ts                 colours, Inter type scale, zone colours
src/components/ui.tsx        chips, plate, buttons, cards, list rows, SMS preview
src/components/              Screen (header, context chips, footer), ContextChips
src/screens/                 one file per wizard step, ActiveSessionScreen, SettingsScreen
modules/car-bluetooth/       local Expo module: ACL_CONNECTED receiver (Android)
```

## Not done yet (later tiers)

- Compile and try the Android Bluetooth receiver on a real phone (no Android
  SDK on the authoring machine); confirm the stop action tap reaches JS when
  the app was not running.
- Try the geofence on a real walk-away; tune the 150 m radius.
- CarPlay (needs Apple's parking entitlement) and Android Auto via
  `react-native-carplay`.
- Editing a vehicle in place (today: delete in Settings and re-add).
- Android builds for sideloading or Play internal testing (EAS or local).
- Google Play listing (EAS Metadata has no Play support yet).
