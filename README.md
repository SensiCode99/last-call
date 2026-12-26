![Last Call](assets/banner.svg)

**▶ [Play free](https://games.sensicode99.com/last-call/)** · 📱 Mobile ready · [All SensiCode99 games](https://games.sensicode99.com) · [MIT License](LICENSE)

# Last Call 🍸

**The bar is packed and you are behind the stick.** Fourteen real-recipe drinks, a 17-ingredient shelf, and a rail of thirsty regulars — build every drink in recipe order, serve it fast, and stop the flair marker in the gold right after a serve for bonus tips. New drinks hit the menu as the shift heats up, patience is always draining, and three walk-outs ends your night.

**▶ Play it: https://games.sensicode99.com/last-call/**

## How to play

- Tap a customer to take their order, then tap the ingredients **in recipe order** to build the drink. The serve is automatic the moment the build is finished.
- Wrong bottle? It spills — the build resets, the customer's patience drops, and they will not look happy about it.
- Right after a serve, the flair bar appears: tap (or hit SPACE) while the marker is in the gold zone (0.42–0.58) for a flair bonus that scales with your combo.
- Tips scale with how much patience is left when you serve — fast is money. Combos build across consecutive serves and reset on a spill or a walk-out.
- **Three walk-outs ends your shift.** Your best shift (tips) is saved on the device.
- **The shift runs three minutes.** When the clock runs out it's **last call**: the door closes, you finish whoever is still at the rail, and the shift wraps up with a final tally.
- **Pause any time** with the ⏸ button or P/Esc — patience meters freeze solid. The shift also auto-pauses if you switch tabs or the window loses focus, because the rail shouldn't punish you for a phone call.

## The menu

The rail opens with the classics; the rest unlock as the shift clock runs.

| Drink | Price | Recipe | On the menu |
|---|---|---|---|
| Screwdriver | $8 | Vodka · Orange | Open |
| Bloody Mary | $9 | Vodka · Tomato · Lemon · Hot Sauce | Open |
| Bloody Maria | $9 | Tequila · Tomato · Lemon · Hot Sauce | 1:20 in |
| Mojito | $10 | Rum · Mint · Lime · Soda | Open |
| Daiquiri | $10 | Rum · Lime · Sugar | Open |
| Margarita | $11 | Tequila · Triple Sec · Lime · Salt Rim | Open |
| Whiskey Sour | $11 | Bourbon · Lemon · Sugar | 0:35 in |
| Lemon Drop | $11 | Vodka · Triple Sec · Lemon · Sugar | 0:50 in |
| Old Fashioned | $12 | Bourbon · Bitters · Sugar · Orange | Open |
| Mint Julep | $12 | Bourbon · Mint · Sugar | 1:05 in |
| Whiskey Smash | $12 | Bourbon · Mint · Lemon · Sugar | 1:35 in |
| Spicy Margarita | $12 | Tequila · Triple Sec · Lime · Hot Sauce · Salt Rim | 1:50 in |
| Espresso Martini | $13 | Vodka · Espresso · Coffee Liqueur | 0:25 in |
| Mai Tai | $13 | Rum · Triple Sec · Lime · Orange | 2:05 in |

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Take order / pick ingredient | Mouse click | Tap |
| Start shift | Click the button, or SPACE | Tap the button |
| Flair bonus (stop the marker in the gold) | SPACE, or click while the flair bar is up | Tap while the flair bar is up |
| Pause / resume | P or Esc, or the ⏸ button | ⏸ button (top right) |
| Mute | M | 🔊 button |

Touch is first-class: the game runs on pointer events, carries a touch-event fallback for older mobile browsers, and blocks scroll/pull-refresh gestures on the canvas so a shift never gets swiped away.

## Features

- **A real rail**: 14 drinks built from a 17-ingredient shelf (spirits, citrus, bitters, soda, espresso…), every recipe plausible enough to pour.
- **A living bar**: string lights, pendant lamps, a flickering neon sign, pour streams as you build, spark bursts on serves, and customers whose faces sour as their patience drains.
- **Generative lounge soundtrack**: a 100%-synthesized WebAudio groove at 70 BPM (Cmaj7–Am7–Dm7–G7) with per-ingredient pour sounds, a service bell, and a flair chime — no audio files. Part of the series-wide audio rollout; the context only starts on a user gesture and the game plays fine if audio is blocked.
- **Leaderboards**: scores post to the shared SENSICODE99 tracker — crack the Top 10 and the game asks for your name for the [leaderboards](https://games.sensicode99.com/leaderboards.html) page.
- **Zero dependencies**: one self-contained `index.html`. No downloads, no sign-ups, no build step.

## Development

Open `index.html` in a browser — that's the whole setup. A headless test suite (Node vm + DOM stubs; boots the real game script, plays shifts, verifies pause freezes the timers, and exercises the touch fallback) lives in `test-headless.js`:

```
node test-headless.js
```

## About

Part of **The Hospitality Series** by [SensiCode99](https://sensicode99.com) — mini-games about the service-industry grind, written by a working bartender. Remastered December 2026 (pause, a 14-drink menu, presentation pass, touch hardening) from the [Remaster Program audit](https://github.com/SensiCode99/last-call/issues/3).

## License

MIT — see [LICENSE](LICENSE).
