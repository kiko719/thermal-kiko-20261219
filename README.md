# ♨ THERMAL — Ride the Invisible River

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/kiko719/thermal-kiko-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/kiko719/thermal-kiko-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A complete, original flight game for the make.fun
["Make the best flight game" bounty](https://make.fun/bounty/best-flight-game-20261219-1200).
You fly an **engineless glider** over an alpine lake valley. Altitude is
money, speed is change — and golden **thermals**, columns of rising air
marked by spirals and circling birds, are the only income.

![Riding a thermal](screenshots/1-play.jpg)

## How to play

- **Energy is everything:** diving trades altitude for speed, climbing
  bleeds speed, turning costs sink, and below ~54 km/h you **stall**.
- **Thermals** (gold columns, +4.6…+6.2 m/s) are the only way back up:
  bank and circle in the core while the vario sings green.
- Thread **5 rings** (+250 each) on the 6.2 km run north, then land
  **slow and level** on the lake runway. Too fast, too banked, or off
  the strip and the valley keeps you.
- HUD + lit instrument panel show **ALT / SPD / VARIO / HDG**; the
  minimap tracks thermals, rings, runway and you.

**Controls:** `←`/`→` bank, `↑`/`↓` pitch, mouse-drag steer, `Space`
flap-brake, `R` restart, `M` sound (WebAudio vario beeps).

## Run it

Static files, no build step, no network requests:

```sh
cd game && python3 -m http.server 8080   # open http://localhost:8080
```

Screenshot states: `game/index.html?screen=title|play|win|loss`.
Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`
via `vendor/makefun-game.ts` (kit copy, unchanged). MIT license.
