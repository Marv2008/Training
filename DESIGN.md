# DESIGN.md: DJ's home training app

The look and feel for the app at https://marv2008.github.io/Training/.
Anyone changing the app, person or AI, should read this first and follow it.

It shares one quiet look with the family's other two apps: full-width tiles, one blue for every button, and one big picture. What is DJ's own is the green pitch, the orange #6 jersey, XP and trophies.

## 1. The idea

**One big picture on top, simple checklist underneath.**

- DJ opens it on his phone, often in the garage or basement, with a ball or a weight in the other hand.
- In two seconds he should know what today is, how long it takes, and where to tap.
- One big thing per screen. Everything else stays quiet.

## 2. Colors

| Token | Light | Dark | Use |
|---|---|---|---|
| `--card` | `#ffffff` | `#000000` | List tiles |
| `--bg` | `#f5f5f7` | `#1d1d1f` | The tile in between, input boxes |
| `--ink` | `#1d1d1f` | `#ffffff` | Main text |
| `--soft` | `#6a6a6f` | `#b8b8bd` | Small helper text |
| `--line` | `#e0e0e0` | `#3a3a3d` | Thin lines, empty part of a bar |
| `--edge` | `#85858a` | `#7f7f85` | Outline of inputs and unselected pills |
| `--acc`, `--pick`, `--go` | `#0066cc` | `#0071e3` | Main button, selected, ticked, XP bar |
| `--link` | `#0066cc` | `#2997ff` | Links, outlined buttons, current tab |

- The week strip and Beat your best are always `#272729` with white text. The top line is black.
- Pitch `#14713f` and `#0f5c33`, jersey `#ff7a1a`: only in the hero card. Gold `#d9a400`, silver `#8a97a3`, bronze `#b0703a`: medals only.
- Blue means "you can tap this" or "done". No second button color. White text on blue.
- No gradients. No shadows, except the soft one under the jersey.

## 3. Type

One font: the iPhone's own, and Inter on other phones. `inter.woff2` sits beside index.html, and iPhones never download it. Weights 400 and 600. Sentence case everywhere, headlines slightly tight.

| Style | Size / line height | Use |
|---|---|---|
| Hero | 40px / 1.1, 600 | Today's session, one part per line |
| Clock | 96px / 1, 600, equal-width numbers | Timer and stopwatch |
| Section | 28px / 1.14, 600 | Section titles, rank |
| Main button | 17 to 20px | Start |
| Item | 17px / 1.25, 600 | Exercise and test names |
| Body | 17px / 1.47 | Normal text |
| Pill | 15px | Small buttons and tabs |
| Helper | 14px / 1.35 | Sets, reps and goals |
| Tiny | 13px | Day names and menu labels. Nothing goes smaller |

## 4. Space and shape

- Spacing steps: 4, 8, 12, 16, 24, 32, 40px. Side margin is always 16px. Tiles have 40px above and below.
- Tiles run edge to edge with no gaps. The change of color is the divider.
- Buttons and pills: fully round. Input boxes: 11px corners. Boxes: 18px corners. Buttons shrink to 95% when pressed.
- Smallest tap area: 44px. Exercise row: at least 68px.
- Must work from 320px wide. On a big screen, stop at 480px wide and center it.

## 5. Parts

**Hero.** Black top line with the name and streak. Then the week strip on dark. Then one card on the green pitch, centered: day, today's session, total time, the main button and the second choice. The orange jersey sits in the same card, with no line or change of background between them. Words are white, and the main button has a white edge so it stands out on the green. Everything from the dates to the whole jersey fits on one screen without scrolling: the jersey sits under the buttons and takes the height that is left, and on screens shorter than 740px (or with the browser bars showing) it moves beside the words.

**Main button.** Blue pill, white text, with the progress beside the words ("3 of 18"). It says Start workout, then Keep going, then All done. Great work! Only one per area.

**Outline pill.** 1px blue border (white on the pitch), no fill, for a second choice such as Hard mode or Stopwatch. Hard mode fills in when it is on.

**Something different today?** The app picks the workout; DJ does not have to plan. One outlined pill sits under the main button. It opens a sheet from the bottom with only the choices that fit that day:

| Choice | Shows on | What he gets |
|---|---|---|
| Game today | Every day | Game day, no gym |
| Gym today | Saturday | Gym A, stretch |
| Practice is cancelled | Practice days | Gym C, basement circuit, stretch |
| Short on time | Every day | 15 minutes: a quick mix on Gym A and B days, Gym C on the other days |
| Sore or tired | Every day | Stretch only, and "If something hurts, stop and tell Dad." |

After he picks, the link changes to the choice and Undo. Ticks he already made are kept. The short and sore choices still count for the streak and 10 XP a tick, but not the 50 XP full session bonus. Picking exact parts by hand belongs in Setup, for a parent.

**Week strip.** Seven days, at the top of the hero and above the workout they change. Start must still show without scrolling. The selected day is a filled circle. A blue dot underneath means DJ trained that day.

**Rank bar.** Rank name in Section type, XP to the next rank on the right, 8px blue bar below.

**Daily stretch.** A tile under the rank bar, on every day. Stretch is part of every day's plan except Game today and Short on time, where it is a bonus: it still counts and earns 10 XP. Seven circles show the days he stretched, Monday to Sunday, with no red and no words about missed days. Start stretching opens a timer: 6 stretches, 30 seconds each side, with beeps, so he does not have to touch the phone. Already did it ticks it by hand. It is the same tick as Stretch in the list (`mob:0`). Its badges count stretch days in total, or one full week, so a missed day never takes anything away.

**Session tabs.** One pill for each part of the day with its count ("Gym A 3/8"). Show one part's list at a time so the page stays short. The row scrolls sideways when it does not fit.

**Exercise row.** 34px round tick on the left, name and sets in the middle, How on the right. Tapping the tick or the name marks it done. A finished tick is filled blue. The text stays easy to read and is not crossed out.

**How box.** Opens under its row, one at a time. The 3D figure first, then the floor drawing if the drill follows a path, and up to 4 short steps. No video clips of DJ (removed December 2026).

**3D figure.** `figure.js`, loaded before the page's own script. Orange-red on the body is the muscle that works, and the line under it says so. Green floor for ball and speed drills. An exercise with several parts gets a pill for each. `FIG.DEMO` at the end of the file says which figures each exercise shows, by its exact name, so change it when an exercise is renamed or added. Raise the number in `figure.js?v=2` in index.html after changing the file. Without WebGL the older flat figures show instead.

**Beat your best.** Dark tile, giant clock, blue Start pill. The timer and the stopwatch share the same clock. Scores go underneath with the bronze, silver and gold targets next to each one.

**Bottom menu.** Today, Trophies, Log, Setup. Always in reach of a thumb. Line icons with labels. The bar is frosted. The current page is blue.

**Pop-up message.** Blue pill above the menu for about 2.6 seconds: rank up, new badge, session complete.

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

- No brand logos, slogans or product pictures. The app is public.
- No photos of the inside of the home, and never DJ's face. This covers clips, badges and backgrounds too.
- No clips of other kids.
- No family code or family link in the code or in any picture.
- Clips stay cropped, silent, small, and with the file details removed.

## 9. When you change the app

- Add new exercises at the END of a list, never in the middle. Ticks are saved by position, so moving items would mix up DJ's history.
- Keep everything the app does today: How steps, family sync, scores, badges, backup code, reminders and Hard mode.
- Show the full time for the day by adding up its parts: Gym A or B 45, Gym C 15, circuit 22 (Hard 32), ball mastery 15, rebounder 15, light circuit 10, speed 20, stretch 10 minutes.
- Check it at 320px, 360px and 390px wide, in light and dark, before it goes live.
- DJ uses an iPhone and opens the app from a home screen icon made from the family link. Keep the web address and its ending as they are. Do not add a web app manifest, because it could open the app without the family link.
- Leave room for the iPhone clock at the top and the home bar at the bottom (`env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`). Text boxes stay at 16px or bigger, so the iPhone does not zoom in.
- A home screen app can stay open for days, so it must reload when the date changes.
- Publish to both places: the GitHub repo and the copy on Claude.
