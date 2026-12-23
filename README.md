# Center of Balance Calculator

### ▶ Open the app: **[michaelm9267.github.io/center-of-balance-calculator](https://michaelm9267.github.io/center-of-balance-calculator/)**

Works on phones, tablets and computers. Install it to your home screen and it also works **offline**.

---

A calculator for the **center of balance (CB)** and **gross vehicle weight (GVW)** of military air cargo. It follows the
**Defense Transportation Regulation (DTR) 4500.9-R, Part III (Mobility), Appendix P: "Center of Balance (CB)
Determination"** (June 2016).

You enter what you weighed and measured. The app shows the CB, the full worksheet in Appendix P notation, and the exact
"T" marking to put on the vehicle.

> **Disclaimer:** This is a helper tool, not an official Air Force or DoD product. Load planning decisions remain the
> responsibility of qualified personnel. Always follow the current DTR and your unit's procedures.

---

## Contents

1. [What it does](#what-it-does)
2. [Quick start](#quick-start)
3. [Wheeled vehicles and trailers](#wheeled-vehicles-and-trailers)
4. [Tracked vehicles and skid-mounted cargo](#tracked-vehicles-and-skid-mounted-cargo)
5. [How the CB is calculated](#how-the-cb-is-calculated)
6. [Results and marking](#results-and-marking)
7. ["Double-check" warnings](#double-check-warnings)
8. [How to measure (in-app guide)](#how-to-measure-in-app-guide)
9. [Install on your phone / offline use](#install-on-your-phone--offline-use)
10. [Accuracy and testing](#accuracy-and-testing)
11. [Privacy and security](#privacy-and-security)
12. [For developers](#for-developers)
13. [Reference](#reference)

---

## What it does

- Calculates **GVW** and **CB** (inches aft of the reference datum line) exactly as Appendix P does, rounded to the
  nearest whole inch.
- Handles **wheeled vehicles and trailers** (axle by axle) and **tracked vehicles / skid-mounted cargo** (platform scale
  plus measured balance point).
- Shows every value in Appendix P notation: **D1, D2…** (distances), **W1, W2…** (axle weights), **M1, M2…**
  (moments), **GVW** and **ΣM**.
- Draws a to-scale vehicle that matches what you entered, with weight tags, dimension lines and the CB.
- Produces the CB **"T" marking** and a marking checklist, and can print a marking sheet.
- Flags likely **typos** (out-of-order axles, an extra or missing zero) without blocking the result.
- Includes an illustrated **"How to measure"** field guide for newer Airmen.
- Installs as an app and works **without a signal** on the flight line.

---

## Quick start

1. Open the app and pick a tab: **Wheeled vehicle / trailer** or **Tracked / skid-mounted**.
2. Tap an axle on the drawing (or use **Data entry** for a table), and enter its distance **D** and weight **W**.
3. Press **Enter / Next** to move to the next axle. On the last axle the button becomes **Submit ✓**.
4. **Submit** jumps to the results: GVW, CB, the full computation and the marking.
5. Press **+ New item** to clear everything and start the next vehicle.

Want to see it work first? Tap **Load App. P example 1, 2 or 3** to load the regulation's own worked examples.

---

## Wheeled vehicles and trailers

### Two ways to enter data

| Method | Best for |
| --- | --- |
| **Live vehicle** (default) | Tap an axle on the drawing and fill in D and W. Good on a phone, standing next to the vehicle. |
| **Data entry** | A plain table with D, W and the moment for every axle. Good for copying from a weight ticket. |

Both methods edit the same data, so you can switch at any time.

### The vehicle drawing follows the axle count

| Axles | Drawn as |
| --- | --- |
| 2 | Utility vehicle (HMMWV-type, 4×4) |
| 3 | Cargo truck (MTV-type, 6×6): front axle + rear tandem |
| 4 or more | Heavy truck (HEMTT-type, 8×8): front tandem + rear tandem |
| Trailer | Tongue stand (lunette end) + one or more axles |

- **+ Add axle** adds another axle. **Remove axle** removes the selected one.
- If you remove axles down to **one**, the item automatically becomes a **trailer**: a stand plus one axle, since a
  single axle can't hold a vehicle up on its own.
- For a **trailer**, the first point is the **tongue stand** (lunette end), weighed at towing height. It can't be
  removed.

### The Submit / New item button

- On the last axle, **Next** becomes **Submit ✓**. If anything is missing, it tells you which axle and takes you there.
- After a successful submit, the button becomes **+ New item**.
- If you go back with **Previous** and **change** any value, it turns back into **Submit ✓** so you can resubmit.
  Just looking (Previous/Next without changes) keeps **+ New item**.

---

## Tracked vehicles and skid-mounted cargo

Tracked vehicles and skid-mounted items aren't weighed axle by axle (Appendix P Examples 4 and 5):

1. Weigh the **whole item** on a platform scale. That is the **GVW**.
2. Find the balance point:
   - **Tracked vehicle:** drive it slowly onto a wooden beam or pole until it tips forward.
   - **Skid-mounted cargo:** balance it on a pipe.
3. Mark the point and measure **from the front forward edge (FFE) to the mark**. That is **D**.

Choose **Tracked** or **Skid-mounted** at the top of the drawing. The item is drawn resting on the beam or pipe at the
distance you entered. The CB is D rounded to the nearest whole inch, and the results note the rounding (for example
*141.5" → 142"*).

---

## How the CB is calculated

Appendix P uses the moment method. For each axle *i*:

```
Moment   Mᵢ  = Dᵢ × Wᵢ                      (inch-pounds)
GVW          = W₁ + W₂ + … + Wₙ             (pounds)
CB           = (M₁ + M₂ + … + Mₙ) ÷ GVW     (inches aft of the RDL)
```

- **RDL (reference datum line):** the vertical line through the item's **front forward edge**, its forward-most point
  (bumper, winch, pintle…). Every distance is measured aft from it.
- **D** is measured along the ground to the point **directly under the center of the axle** (hub center).
- **Rounding:** the CB is rounded to the **nearest whole inch**, with **.5 rounding up** (e.g. 214.5 → 215,
  214.49 → 214).

### Worked example (Appendix P, Example 3: three-axle truck)

| Axle | D (in) | W (lbs) | M = D × W (in-lbs) |
| --- | ---: | ---: | ---: |
| 1 | 70 | 12,500 | 875,000 |
| 2 | 222 | 12,900 | 2,863,800 |
| 3 | 276 | 12,700 | 3,505,200 |
| **Total** | | **GVW 38,100** | **ΣM 7,244,000** |

CB = 7,244,000 ÷ 38,100 = 190.13 → **190 inches** aft of the RDL.

The app shows this same breakdown for your own numbers under **Computation**.

### Why the math is exact

Ordinary computer arithmetic can be off by a tiny fraction, and a CB sitting right on .5 could then round the wrong
way. The app avoids this: it converts every entry to exact whole numbers before multiplying, adding and dividing. A
**.5 is always a true .5**, and it always rounds up.

---

## Results and marking

The **Result** panel shows:

- **GVW** and **CB**, large and easy to read.
- **Computation:** each D, W and moment, the totals, and each step of the formula.
- **Marking:** a picture of the CB "T" to tape on the vehicle:
  - Top bar: **gross weight** (e.g. `38,100 LBS.`)
  - Stem: **C/B**, the **inches**, an **arrow pointing to the FFE**, and **FFE**
- A **marking checklist** from Appendix P:
  - Mark the "T" on **both sides**, with weather-resistant masking tape and grease pencil or marker.
  - Mark each **axle weight above its axle**, on both sides.
  - For load-carrying vehicles, note **empty** or **loaded**.
  - Include all secondary cargo before weighing. Any change means reweighing.
  - Trailers and prime movers are marked **individually**.
  - Don't put masking tape on AGE that has permanent CB markings (TO 35-1-3).

**Print marking sheet** prints the results on paper.

On phones, a bar at the bottom always shows the current **GVW** and **CB**. Tap it to jump to the results.

---

## "Double-check" warnings

The app watches for numbers that are **possible but suspicious**. It shows an amber **⚠ Double-check** note, outlines
the field and puts ⚠ on that axle's button. **It never blocks the result**: unusual numbers can be correct.

| Warning | Why |
| --- | --- |
| An axle is closer to the RDL than the axle before it | Axles entered out of order, or a mistyped distance |
| Two axles at the same distance | A copy/paste or typing slip |
| One axle about **6× heavier or lighter** than the others | An extra or missing zero (e.g. 129,000 instead of 12,900) |
| An axle over **60,000 lbs** or under **100 lbs** | Beyond any real single axle |
| A distance over **720 in (60 ft)** | Probably not measured in inches |
| D1 = 0 on a vehicle (not a trailer) | An axle can't sit exactly at the front forward edge |
| Tracked/skid: over **150,000 lbs**, under **50 lbs**, or D = 0 or over 720 in | Same idea for single-weight items |

A trailer's tongue-stand weight is naturally much lighter than its axles, so it is **not** compared against them.

Some values are **rejected outright**, because they can't be real cargo: a distance over **12,000 in (1,000 ft)**, a
weight over **2,000,000 lbs**, a negative distance, or a weight of zero or less.

---

## How to measure (in-app guide)

Tap **How to measure** (next to the instructions) for an illustrated, step-by-step guide:

1. **Get ready:** secondary cargo loaded and secured, calibrated scales, level ground, empty or loaded noted.
2. **Find the RDL:** the forward-most point. Drop a plumb line to the ground and mark it.
3. **Weigh one axle at a time:** only that axle on the scale, the other wheels on blocks the same height.
4. **Measure to each axle's center:** along the ground, from the RDL mark to the point under the hub center.
5. **Tandem axles:** weigh and measure each separately. If a walking-beam tandem can only be weighed as one unit, use the
   combined weight and the **midpoint** between the two axles.
6. **Tracked and skid-mounted items:** platform scale, then the beam or pipe balance point.
7. **Mark it:** the "T" on both sides, and the axle weights above each axle.

---

## Install on your phone / offline use

Tap **Install app** in the header. The app detects your device and shows the right steps:

| Device | How |
| --- | --- |
| **Android (Chrome, Edge, Samsung Internet)** | The browser's own **Install** prompt appears |
| **iPhone / iPad (Safari)** | **Share** button → **Add to Home Screen** (the app points to the Share button) |
| **Computer (Chrome / Edge)** | Install prompt, or the install icon in the address bar |
| **Other browsers** | Step-by-step instructions for that browser |

Once installed, the app opens full screen from the home screen and **works offline**. When you're back online, it
automatically picks up the newest version.

> Installing requires the app to be served over **https://** (any normal hosting service provides this).

---

## Accuracy and testing

The math is checked by automated tests (`npm test`):

- **All Appendix P worked examples:** every moment, total, GVW and CB matches the regulation.
- **Rounding rules:** exact .5 ties round up, including cases that trip up ordinary computer arithmetic.
- **20,000 random vehicles:** each checked against a separate exact-arithmetic reference.
- **5,000 constructed .5 ties:** all must round up.
- **Validation and warnings:** the typo warnings fire when they should and stay quiet on normal vehicles (including the
  Appendix P examples, a HEMTT with an uneven axle split, and a trailer's light tongue stand).

The app's screens are also tested end to end in a real browser: entering data, Submit / New item, the marking, phone
layouts in portrait and landscape, and installing.

---

## Privacy and security

- **Everything stays on your device.** There are no accounts, no servers, no tracking and no analytics. Nothing you type
  is sent anywhere or saved.
- **Strict Content Security Policy:** the app may only load its own files, so even injected text could not run code or
  send data.
- **Security headers** (when hosted on Netlify) block other sites from embedding the app, and switch off camera, microphone and
  location access.
- **Offline cache safety:** only a genuine copy of the app is stored for offline use, never an error or Wi-Fi login page.
- Dependencies are checked with `npm audit` (0 known vulnerabilities at the time of writing).

---

## For developers

Built with **React 19** and **Vite 8**: plain CSS and hand-drawn SVG, with no other runtime dependencies.

### Run it

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm test           # math and warning tests (Node's built-in test runner)
npm run lint       # oxlint
npm run build      # production build in dist/
npm run preview    # serve the production build locally
```

To test on a phone on the same Wi-Fi: `npx vite --host`, then open the "Network" address it prints. Stop it when you're
done, because anyone on that network can reach it.

### Deploy (GitHub Pages)

The live site deploys **automatically on every push to `main`**, via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Installs dependencies and runs **`npm test`**. If the CB math tests fail, nothing is published.
2. Builds with `BASE_PATH=/center-of-balance-calculator/`, because GitHub Pages serves the site from that sub-folder.
3. Publishes `dist/` to GitHub Pages.

To deploy a change, just push it:

```bash
git add -A
git commit -m "describe the change"
git push
```

Progress shows in the repo's **Actions** tab. The site updates about a minute after the run turns green.

- **One-time setup** (once per repo): **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- After changing the app's look or files, bump `CACHE` in `public/sw.js` so installed copies refresh their offline
  cache.
- **Other hosts:** it's a static site, so `npm run build` and upload `dist/` anywhere. On Netlify, `public/_headers`
  also adds the security headers; GitHub Pages ignores that file, but the Content Security Policy is built into the page
  itself.

### Project layout

| File | What it does |
| --- | --- |
| `src/cb.js` | **The math:** moments, GVW, CB with exact arithmetic and DTR rounding; input validation; the Appendix P examples |
| `src/warnings.js` | The "Double-check" typo warnings |
| `src/App.jsx` | Page layout, tabs, data table, results, CB marker, Submit / New item logic |
| `src/LiveVehicle.jsx` | The interactive wheeled-vehicle / trailer drawing and axle editor |
| `src/BalanceVehicle.jsx` | The tracked / skid-mounted drawing and inputs |
| `src/vehicles.jsx` | The 3-D-style vehicle bodies, wheels and paint |
| `src/vehicleProfiles.js` | Vehicle sizes and default axle positions |
| `src/drawing.js` | To-scale drawing geometry (inches → screen) |
| `src/Worksheet.jsx` | The Computation table and step-by-step formula |
| `src/MeasureGuide.jsx` | The illustrated "How to measure" guide |
| `src/InstallButton.jsx`, `src/install.js` | Install / Add to Home Screen, with device detection |
| `public/sw.js` | Service worker for offline use |
| `public/manifest.webmanifest` | App name, icons and colors for installing |
| `public/_headers` | Security headers for Netlify |
| `src/*.test.js` | Automated tests |

---

## Reference

**Defense Transportation Regulation (DTR) 4500.9-R, Part III: Mobility, Appendix P, "Center of Balance (CB)
Determination"** (June 2016). United States Transportation Command:
<https://www.ustranscom.mil/dtr/>

Related: TO 35-1-3 (AGE markings). Always use the current edition of the DTR.
