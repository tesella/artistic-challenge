# What should I draw?

A small art-prompt generator. Pick the things you're drawn to — plants, doodles,
still life, abstract, liminal spaces, Y2K, cursed combos and a dozen more — and
it hands you something to make.

- **One prompt at a time.** No twists, no rules to follow. Just the thing to draw.
- **Optional timer.** Start it if you want to know how long a piece takes you.
- **Daily streak.** Mark a challenge finished and the day is logged. Come back
  tomorrow to extend it.
- **Light and dark.** Follows your system by default; the toggle overrides it.

## Running it

```sh
npm install
npm run dev      # http://localhost:5173
```

```sh
npm run build    # production build to dist/
npm run preview  # serve the built output
npm run lint     # oxlint
```

## Notes

There is no account system, so the streak and theme preference are stored in the
browser's `localStorage` — they're tied to one browser and won't follow you to
another device.

Built with React and Vite. See `CLAUDE.md` for how the pieces fit together.
