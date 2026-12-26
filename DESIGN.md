# DESIGN.md: DJ's home training app

The look and feel for the app at https://marv2008.github.io/Training/.
Anyone changing the app, person or AI, should read this first and follow it.

It borrows two ideas from the unofficial [Nike-style DESIGN.md](https://www.shadcn.io/design/nike): big bold headlines and pill-shaped buttons. Everything else is DJ's own: the green pitch, the orange #6 jersey, XP and trophies.

## 1. The idea

**Match-day poster on top, simple checklist underneath.**

- DJ opens it on his phone, often in the garage or basement, with a ball or a weight in the other hand.
- In two seconds he should know what today is, how long it takes, and where to tap.
- One big thing per screen. Everything else stays quiet.

## 2. Colors

### Same in light and dark

| Name | Color | Use |
|---|---|---|
| Pitch | `#14713f` | Light mowing stripes, finished ticks in light mode |
| Deep pitch | `#0f5c33` | Dark mowing stripes, main hero color |
| Jersey orange | `#ff7a1a` | The jersey, the main button, the XP bar, pop-up messages, "trained" dots |
| Black | `#111111` | Text on orange, the Beat your best band |
| White | `#ffffff` | Text on the pitch and on black |
| Gold / Silver / Bronze | `#d9a400` / `#8a97a3` / `#b0703a` | Medals only |

### Changes with the phone's setting

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#f1f4f1` | `#1d2621` | Page, unselected pills, input boxes |
| `--card` | `#ffffff` | `#111613` | List areas, bottom menu |
| `--ink` | `#111111` | `#f3f7f4` | Main text |
| `--soft` | `#55605a` | `#a9b6ae` | Small helper text |
| `--line` | `#dbe2dd` | `#334039` | Thin lines, empty part of a bar |
| `--pick` | `#111111` | `#f3f7f4` | Selected day or pill |
| `--onpick` | `#ffffff` | `#111111` | Text on a selected day or pill |
| `--go` | `#14713f` | `#2f9d62` | Finished tick |

### Color rules

- Orange means "go" or "you earned this". Do not use it for decoration or plain links.
- Text on orange is black, never white. White on orange is too hard to read (contrast 2.6, and small text needs 4.5). The number on the jersey is the one exception, because it is a picture.
- A selected pill is black in light mode and near-white in dark mode. It is not green or orange.
- No gradients and no drop shadows. Use flat blocks of color.

## 3. Type

| Style | Font | Size / line height | Use |
|---|---|---|---|
| Poster | Barlow Condensed 800, capitals | 58px / 0.9 | Today's session, one part per line |
| Clock | Barlow Condensed 800, equal-width numbers | 112px / 0.9 | Timer and stopwatch |
| Section | Barlow Condensed 800, capitals | 34px / 1 | Section titles, rank |
| Score | Barlow Condensed 800 | 28px | Numbers DJ types in |
| Button | Inter 700 | 18px | Main button |
| Item | Inter 700 | 17px / 1.25 | Exercise and test names |
| Body | Inter 400 | 16px / 1.45 | Normal text |
| Pill | Inter 600 | 15px | Small buttons and tabs |
| Helper | Inter 400 | 14px / 1.35 | Sets, reps and goals |
| Tiny | Inter 600 | 13px | Day names and menu labels. Nothing goes smaller |

- Both fonts are free on Google Fonts. Fallback for Barlow Condensed: `'Arial Narrow', Impact, sans-serif`. Fallback for Inter: `system-ui, sans-serif`.
- Capitals are only for the Barlow Condensed poster and section titles. Buttons and exercise names use normal sentence case.

## 4. Space and shape

- Spacing steps: 4, 8, 12, 16, 24px. Side margin is always 16px.
- Color blocks run edge to edge. Do not put every section in its own bordered card.
- Buttons and pills: fully round (`999px`).
- Input boxes: 16px corners. How-to boxes and the notes box: 20px corners.
- Lists use a 1px `--line` between rows.
- Smallest tap area: 44px. Main button: 60px tall. Exercise row: at least 68px.
- Must work from 360px wide. On a big screen, stop at 480px wide and center it.

## 5. Parts

**Pitch hero.** Deep pitch with lighter stripes and a white center circle and halfway line at 34% strength. Orange #6 jersey top right (116px). Day, then today's session in Poster type, then the total time, then the main button. Keep the white pitch lines away from the small text in the top row.

**Main button.** Orange pill, full width, black text. Label on the left, progress on the right ("3 of 18"). It says Start workout, then Keep going, then All done. Great work! Only one per area.

**Outline pill.** 2px border, no fill, for a second choice such as Hard mode or Stopwatch. Hard mode fills in when it is on.

**Something different today?** The app picks the workout; DJ does not have to plan. One small underlined link sits under the main button. It opens a sheet from the bottom with only the choices that fit that day:

| Choice | Shows on | What he gets |
|---|---|---|
| Game today | Every day | Game day, no gym |
| Gym today | Saturday | Gym A, stretch |
| Practice is cancelled | Practice days | Gym C, basement circuit |
| Short on time | Every day | 15 minutes: a quick mix on Gym A and B days, Gym C on the other days |
| Sore or tired | Every day | Stretch only, and "If something hurts, stop and tell Dad." |

After he picks, the link changes to the choice and Undo. Ticks he already made are kept. The short and sore choices still count for the streak and 10 XP a tick, but not the 50 XP full session bonus. Picking exact parts by hand belongs in Setup, for a parent.

**Week strip.** Seven days. The selected day is a filled circle. An orange dot underneath means DJ trained that day.

**Rank bar.** Rank name in Section type, XP to the next rank on the right, 14px orange bar below.

**Session tabs.** One pill for each part of the day with its count ("Gym A 3/8"). Show one part's list at a time so the page stays short. The row scrolls sideways when it does not fit.

**Exercise row.** 34px round tick on the left, name and sets in the middle, How on the right. Tapping the tick or the name marks it done. A finished tick is filled green. The text stays easy to read and is not crossed out.

**How box.** Opens under its row, one at a time. The 3D figure first, then the floor drawing if the drill follows a path, and up to 4 short steps. No video clips of DJ (removed December 2026).

**3D figure.** `figure.js`, loaded before the page's own script. Orange-red on the body is the muscle that works, and the line under it says so. Green floor for ball and speed drills. An exercise with several parts gets a pill for each. `FIG.DEMO` at the end of the file says which figures each exercise shows, by its exact name, so change it when an exercise is renamed or added. Raise the number in `figure.js?v=1` in index.html after changing the file. Without WebGL the older flat figures show instead.

**Beat your best.** Black band, giant clock, orange Start pill. The timer and the stopwatch share the same clock. Scores go underneath with the bronze, silver and gold targets next to each one.

**Bottom menu.** Today, Trophies, Log, Setup. Always in reach of a thumb. Line icons with labels. The current page is darker and has a thicker icon.

**Pop-up message.** Orange pill above the menu for about 2.6 seconds: rank up, new badge, session complete.

**Trophies.** Round badges in flat color. Locked ones are gray, with how to earn them written underneath.

## 6. Movement

- Keep it quick: 0.2 to 0.5 seconds.
- Save confetti for real wins: new badge, rank up, personal best, full session.
- If the phone is set to reduce motion, turn off all movement and confetti.

## 7. Words

- Short and plain, for a 13-year-old. "5 left to do", not "Remaining exercises".
- Say what to do, then how much: "Goblet squat", "3 x 10".
- Encourage without shouting. One exclamation mark at most, and only for a win.
- Never make him feel bad about a missed day.
- No emoji. Use the drawn icons.

## 8. Never

- No Nike logo, swoosh, slogan or shoe pictures. The app is public.
- No photos of the inside of the home, and never DJ's face. This covers clips, badges and backgrounds too.
- No clips of other kids.
- No family code or family link in the code or in any picture.
- Clips stay cropped, silent, small, and with the file details removed.

## 9. When you change the app

- Add new exercises at the END of a list, never in the middle. Ticks are saved by position, so moving items would mix up DJ's history.
- Keep everything the app does today: How steps, family sync, scores, badges, backup code, reminders and Hard mode.
- Show the full time for the day by adding up its parts: Gym A or B 45, Gym C 15, circuit 22 (Hard 32), ball mastery 15, rebounder 15, light circuit 10, speed 20, stretch 10 minutes.
- Check it at 360px and 390px wide, in light and dark, before it goes live.
- DJ uses an iPhone and opens the app from a home screen icon made from the family link. Keep the web address and its ending as they are. Do not add a web app manifest, because it could open the app without the family link.
- Leave room for the iPhone clock at the top and the home bar at the bottom (`env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`). Text boxes stay at 16px or bigger, so the iPhone does not zoom in.
- A home screen app can stay open for days, so it must reload when the date changes.
- Publish to both places: the GitHub repo and the copy on Claude.
