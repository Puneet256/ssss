# SSSS Extravaganza

A one-screen, projector-ready slide deck for a Secret Santa gift exchange.
Black and gold, 1920s ballroom, three clues per Santa.

![Title screen](docs/01-title.jpg)

> Every December a room full of swing dancers runs a Secret Santa. Last year it
> was clues read off a spreadsheet. This year it needed to feel like a show.
>
> **Three Clues, One Santa** is the twist: every gift arrives with three
> anonymous clues about the person who bought it. The recipient — and the whole
> room — has to guess who it is before the reveal.

---

## The constraints

The event is one evening, roughly twenty people, one laptop, one projector.
That produced three non-negotiables:

1. **It cannot be fumbled.** No hunting through sheets while a room watches.
   One key advances the show.
2. **It cannot spoil itself.** Only one screen exists, so the Santa's name must
   never exist on screen before the reveal.
3. **It cannot depend on the venue.** No network calls at runtime, no CDN
   fonts, no external services. Build once, run offline.

The result is deliberately small: a static deck, a JSON file, and about a
thousand lines of TypeScript.

## The show

Each round is six slides:

| Slide | What it does |
| --- | --- |
| Round intro | Spins through the names still left, then lands on the next recipient |
| Clue one | The vague one |
| Clue two | Getting warmer — previous clue stays visible, dimmed |
| Clue three | The dead giveaway |
| The guess | All three clues, one question: who is your Santa? |
| The reveal | The Santa's name, in gold |

Nobody is picked twice. The name spin draws from the remaining pool, so the
field narrows visibly as the evening goes on and the room starts doing the
maths out loud.

## Details worth pointing at

**The queue is shuffled once, then persisted.** Refreshing halfway through
round twelve must not reshuffle the night, so the order and the current slide
are written to `localStorage` and restored on load. `?reset` starts clean.

**`G` jumps straight to the reveal.** If someone guesses on the first clue,
pressing `G` skips the remaining clues and lands on the answer. Hosting a game
show means being able to cut to the punchline.

**Enter during the spin snaps to the result.** You should never be held hostage
by a two-second animation while the room waits.

**The data file fails loudly.** Every round is validated on load — three
non-empty clues, a known Santa, nobody assigned to themselves. A bad entry
produces a readable red screen naming the exact participant. Better a clear
error at 6pm than a blank projector at 8pm.

**No animation library.** The spin is a `setTimeout` chain with an easing
delay; everything else is a CSS keyframe. At an event, fewer moving parts wins.

**Sound is synthesised, not sampled.** A short WebAudio tick during the spin
and a four-note chime on the reveal. No audio files, no licensing, no assets to
lose. Off by default, toggled with `M`.

## Tech

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS 4 |
| Data | A single JSON file in `public/` |
| State | `localStorage` — no backend, no database, no auth |
| Type | Limelight + Jost, self-hosted via `next/font` |
| Art | Inline SVG — no image assets except the screenshots |

The whole app is one prerendered route. There is no server logic to break.

## Running it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Press `F` for fullscreen.

For the night itself:

```bash
npm run build
npm start
```

## Editing the show

Everything lives in [`public/data.json`](public/data.json). Edit it and refresh
— no rebuild, no redeploy.

```json
{
  "event": {
    "title": "SSSS Extravaganza",
    "date": "23 December",
    "venue": "Khar Social",
    "host": "Punelf",
    "budget": "₹500–₹1,000",
    "tagline": "What Santa knows, Santa keeps secret."
  },
  "participants": [
    {
      "name": "Prekshaa",
      "santa": "Ananya",
      "clues": [
        "I have a questionable relationship with punctuality.",
        "I've been known to switch languages mid-sentence.",
        "I am almost always the last person to leave a social."
      ]
    }
  ]
}
```

- `santa` is the person **giving** the gift to this participant.
- Each participant needs exactly three clues.
- Names must be unique and nobody can draw themselves.
- The reveal order is shuffled in the browser on first load.

## Keys

| Key | Action |
| --- | --- |
| `Enter` / `Space` / `→` | Next slide |
| `←` / `Backspace` | Previous slide |
| `G` | Someone guessed early — skip to this round's reveal |
| `M` | Sound on / off |
| `F` | Fullscreen |
| `Home` | Back to the title |
| `?reset` | Reshuffle and start over |

## Project structure

```
app/
  layout.tsx            fonts + metadata
  page.tsx              mounts the deck
  globals.css           theme tokens, keyframes
components/
  Deck.tsx              data loading, slide construction, keyboard
  Ornaments.tsx         the static gold line art
  FallingSnow.tsx       title-screen snowflakes
  ProgressRail.tsx      the thin line along the bottom
  slides/
    TitleSlide.tsx
    IntroSlide.tsx      the name spin
    ClueSlide.tsx
    GuessSlide.tsx
    RevealSlide.tsx
    FinaleSlide.tsx
lib/
  deck.ts               validation, shuffle, slide building
  sound.ts              WebAudio tick + chime
  types.ts
public/
  data.json             the script
docs/                   screenshots
```

## Data flow

```
data.json
   │
   ├─ validate() ──► readable error screen if anything is wrong
   │
   ├─ shuffle(names) ──► saved queue in localStorage
   │
   └─ buildSlides(queue) ──► flat Slide[]
                                   │
                            slides[index] ──► one component
```

Because the queue is flattened into a single array up front, rendering is just
`slides[index]` — no nested state, no per-round branching in the UI.

## Design notes

The palette is warm near-black (`#0b0a09`), gold (`#c9a227`), and cream
(`#ede3ce`), with one deliberate pop of red for the word *Santa*. Ornaments are
thin single-weight SVG strokes so they read as printed line art rather than UI
chrome, and they sit at 20–35% opacity so clue text always wins.

The Christmas is implied rather than announced: a bauble, a fir branch, holly,
a small tree, gold snowflakes. No red-and-green takeover.

## Screenshots

![Clue slide](docs/02-clue.jpg)
![Reveal slide](docs/03-reveal.jpg)

## What I'd add next

- CSV import, so the form export goes straight in without hand-editing JSON
- A printable cue sheet as a fallback if the laptop dies
- Per-round timing in the progress rail
- A phone-sized "co-host" view for checking who's up next

---

Built by Puneet — host of the SSSS Extravaganza, better known on the night as
**Punelf**.
