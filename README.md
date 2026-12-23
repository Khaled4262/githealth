# GitHealth

A GitHub-style contribution graph for your health. Each day you're **locked in**
(you ate well, trained, slept, whatever "locked in" means to you), hold the
square and it fills up green. Over time you get a year of green squares, your
streaks, and your lifting PRs next to them.

Everything stays in your browser. There is no account, no server and no tracking.
The only optional network use is the weather, for a city you choose.

![GitHealth dashboard, light theme](docs/screenshots/dashboard-light.png)

![GitHealth dashboard, dark theme](docs/screenshots/dashboard-dark.png)

## Features

- **Hold to lock in.** The bar under the header has one empty square. Hold it
  until it fills and today counts: the square pops, shines and sends out a
  ring so you know it took. Click a full square to undo (it empties
  instantly). Enter or Space toggles it too.
- **Date and weather** in the same bar. Pick a city in Settings to see its
  current temperature and conditions (°C or °F).
- **The Drill Sergeant.** A runner on the bar, running along its top edge or
  inside it (your choice in Settings). Every 90 seconds he says a random line; hover
  over him (or focus him) to hear one. His lines live in `src/components/Runner/lines.js`.
- **Widgets** beside the lion panel:
  - **Streak cube:** your longest streak. Double-click to turn it and see the
    dates it ran, e.g. Nov 12 → Dec 1.
  - **Last 7 days:** one dot per day.
  - **PR cube:** your bench press PR with its date, sets × reps and how it
    compares with your bodyweight. Double-click to turn it to your deadlift PR.
  - **Consistency:** the share of the last year you were locked in, plus your
    all-time total.
- **Photo cube.** The lion, then up to 3 photos you add. The whole card turns
  top to bottom every 7.5 seconds (can be turned off in Settings); double-click,
  swipe or use the arrow keys to turn it yourself.
- **Calendar:** the last 12 calendar months, each month named once. Click a
  square to toggle that day, or Tab in and use the arrow keys.
- **Theme toggle:** click it and it widens to show sun | moon, the thumb
  slides across, the theme switches, and it shrinks back.
- **Getting started:** a guided tour the first time you open the app,
  narrated by the Drill Sergeant (he introduces himself, then GitHealth). Each
  step lights up the part of the page it explains (including where to delete
  everything), ending with the privacy & terms (Continue unlocks once you scroll to the
  end). Replay it from Settings → More or Ctrl K.
- **Command palette:** **Ctrl K** (⌘ K on a Mac) or the Ctrl K button to lock
  in today, switch theme, switch kg/lb or export a backup.
- **Settings** (the gear), which stretches and springs back when you scroll
  past either end:
  - **Add PR:** pick bench press or deadlift, switch kg/lb, enter the weight,
    your bodyweight, the date (from a built-in calendar), sets and reps, then
    hold **Update PR**.
  - **Drill Sergeant:** on top of the bar or inside it.
  - **Photos:** **Add photos** (up to 3), and automatic photo changes on/off.
  - **Weather:** find your city, pick °C or °F.
  - **More:** Getting started, hold to import a backup (it replaces your
    calendar, and a bad file changes nothing), hold to export one,
    **Privacy & terms** (opens in a box that grows out of the button), and
    **Hold to delete from this device** (wipes everything, then confirms it).
- **Browser extension:** a toolbar popup with the date, weather, the Drill
  Sergeant, the last 13 weeks and the lock-in square, plus the full tracker in
  a tab. The extension keeps its own data, separate from the web version
  (browsers give each site its own storage), so set your city in the
  extension's tracker. "Set your city" in the popup takes you there. Use a
  backup to move days between them. Installing the extension opens the
  tracker once so the tour runs; until then the popup button says "Start
  here".
- **Accessible:** 44px targets, full keyboard control, visible focus and
  reduced-motion support.

![Settings with Add PR open](docs/screenshots/settings-add-pr.png)

---

## Getting started

Requires [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

| Script                    | What it does                                       |
| ------------------------- | -------------------------------------------------- |
| `npm run dev`             | Start the web version with hot reload              |
| `npm run build`           | Build the web version into `dist/`                 |
| `npm run preview`         | Serve the web build locally                        |
| `npm run build:extension` | Build the browser extension into `dist-extension/` |
| `npm run icons`           | Build all logo images from `assets/logo.jpg`       |
| `npm test`                | Run the unit tests (Vitest)                        |

Run `npm install` again whenever `package.json` changes (for example after
pulling new fonts or dependency updates).

---

## Browser extension

![The extension's toolbar popup](docs/screenshots/extension-popup.png)

- **Toolbar popup:** the GitHealth top bar with the theme toggle, the last 13
  weeks, and the hold-to-fill square to lock in today.
- **Full tracker:** click **Go to your page** to get the whole app in a tab.

The popup and the full tracker share the same data.

### Install or update it (Chrome or Edge)

1. Build it:
   ```bash
   npm run build:extension
   ```
2. Go to `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. First time: click **Load unpacked** and pick the `dist-extension` folder.
   After that: click the circular **Reload** arrow on the GitHealth card.
5. Close the popup and open it again.

Pin it from the puzzle-piece menu so it's always one click away. The browser
keeps running the last build until you rebuild and reload, so repeat steps 1,
4 and 5 after every code change.

### Where your data lives

| Where you use it                       | Data                        |
| -------------------------------------- | --------------------------- |
| Extension popup + full tracker         | Shared (the same data)      |
| `npm run dev` / `npm run preview` site | Separate from the extension |

**Removing the extension deletes its data.** Export a backup from
**Settings → More** to keep a copy.

---

## Privacy and security

GitHealth is a static app with no backend. A security review (December 2026)
checked dependencies, untrusted input and page lockdown. What's in place:

- **Collects nothing about you.** No analytics, IDs or cookies. Fonts are
  bundled. The only request ever made is the weather, and only once you set a
  city: the city name goes to Open-Meteo's geocoder, then its coordinates
  (rounded to ~1 km) to its forecast, without cookies or referrer, at most
  every 30 minutes.
- **Strict Content Security Policy** on the web build and the extension: only
  the app's own scripts run (plus the hash of the one inline theme script on
  the web build), the only allowed connections are the two Open-Meteo hosts,
  with no plugins, no `<base>` hijacking and no form posts.
- **No extension permissions,** so it can't read the sites you visit.
- **Imported backups are untrusted.** Files over 1 MB are refused; every day
  must be a real date; PRs are rebuilt field by field (numbers checked, counts
  clamped to 1–99, weights over 1000 kg dropped), so unknown or malicious
  fields are ignored. Weather and city responses are size-limited and
  validated the same way.
- **Photos are re-encoded.** Only images up to 25 MB and 50 megapixels are
  accepted; each is redrawn as a JPEG (max 1200px), which strips
  metadata such as GPS location. Only these JPEGs are shown back.
- **No HTML injection paths.** No `innerHTML`, `dangerouslySetInnerHTML` or
  `eval`.
- **Dependencies:** `npm audit` reports 0 vulnerabilities.
- **Limits:** `localStorage` isn't encrypted and backups are plain JSON, so
  keep them private. **Hold to delete from this device** removes every
  `githealth:` key from this browser and confirms it. The extension and the
  web version keep separate data, so delete in each.

Please report security issues privately to the repository owner.

---

## Project structure

```
githealth/
├── index.html                  # Web version: HTML shell + inline theme script
├── vite.config.js              # Web build (adds the Content Security Policy)
├── vite.extension.config.js    # Extension build (popup + tracker pages)
├── docs/screenshots/           # Images used in this README
├── assets/logo.jpg             # The original logo photo (input for `npm run icons`)
├── scripts/generate-icons.mjs  # Crops the photo into round icons at every size (sharp)
└── src/
    ├── main.jsx                # Web entry point
    ├── App.jsx                 # The full tracker: layout + state wiring
    ├── constants.js            # Storage keys, labels, tunable values
    ├── extension/              # Popup + tracker pages, manifest.json, icons
    ├── hooks/
    │   ├── useLockedDays.js    # Locked-in days (Set) + saving, importing
    │   ├── useLifts.js         # PRs and the kg/lb unit
    │   ├── usePhotos.js        # Your photos for the lion panel (max 3)
    │   ├── usePreferences.js   # Runner spot, weather city, °C/°F, tutorial seen
    │   ├── useWeather.js       # Current weather, cached 30 min
    │   ├── useHold.js          # Press-and-hold to confirm (with keyboard fallback)
    │   ├── useTheme.js         # Light/dark theme
    │   └── useToday.js         # Today's date, refreshed at midnight
    ├── utils/                  # Pure functions, unit-tested (*.test.js)
    │   ├── date.js             # Date keys, day math, the calendar grid
    │   ├── stats.js            # Streaks, counts, consistency
    │   ├── lifts.js            # PR data, kg/lb conversion, validation
    │   ├── photos.js           # Photo shrinking + storage
    │   ├── storage.js          # Locked-in days, backups, delete-all
    │   ├── localStore.js       # Safe localStorage JSON reads/writes
    │   ├── preferences.js      # Preferences validation
    │   ├── weather.js          # Open-Meteo requests, caching, formatting
    │   ├── random.js           # Unbiased crypto random numbers
    │   ├── range.js, keyboard.js, text.js
    ├── styles/                 # tokens.css (colors, sizes), base.css, fonts.css
    └── components/             # One folder per component: JSX + CSS side by side
        ├── Header/             # Name, theme toggle, settings, Ctrl K
        ├── ThemeToggle/        # Expanding segmented toggle
        ├── TodayCard/ TodayInfo/ LockSquare/ Runner/
        ├── Overview/           # Lion panel + the 2×2 widgets
        ├── LionCard/           # Photo slideshow with cube turns
        ├── Cube/               # Two-faced widget turned by double-click
        ├── Widgets/ LiftCube/ StatTile/ Odometer/
        ├── ContributionGraph/  # The calendar
        ├── SettingsMenu/       # Panel, Add PR, Drill Sergeant, Photos, Weather, privacy, backup
        ├── Tutorial/           # First-launch walkthrough
        ├── CommandPalette/ HoldButton/ CountStepper/ UnitToggle/ SegmentedControl/
        └── Icons/
```

> **Windows note:** Windows treats `Popup.jsx` and `popup.jsx` as the same file.
> Never give two files in one folder names that differ only by capitalization.

---

## How it works

![How GitHealth works: you interact with components, hooks hold the state and save it to localStorage, utils compute stats](docs/how-it-works.svg)
