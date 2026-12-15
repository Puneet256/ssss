# SSSS Extravaganza

A one-screen Secret Santa game for a room full of people, run from one laptop
and a projector. Black and gold, a bit of Christmas line art, no sound.

![Title screen](docs/01-title.jpg)

Every gift arrives with three anonymous clues. The room has to work out who
bought it before the reveal.

## The show

The opening screen is the full guest list, A–Z. Click a name (or arrow to it and
press `Enter`) and that person's round plays:

| Screen | What it does |
| --- | --- |
| Clue one | The vague one |
| Clue two | Getting warmer — earlier clues stay on screen, dimmed |
| Clue three | The dead giveaway |
| Time to guess | All three clues dim, plus a gold prompt on the same screen |
| The reveal | The Santa's name, in gold |
| Back to the list | The name is greyed out and can't be opened again |

Nobody is picked twice, and the order is yours to choose on the night. The list
remembers who has already been opened in `localStorage`, so a refresh keeps the
greyed-out names greyed out.

## Running it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. For the night itself, `npm run build && npm start`
is a little snappier. The host-only Dirty Santa setup lives at
<http://localhost:3000/dirtysanta>.

## Editing the show

Everything lives in [`public/data.json`](public/data.json). Edit it and refresh
— no rebuild.

```json
{
  "event": {
    "title": "SSSS Extravaganza",
    "subtitle": "Three Clues. One Santa.",
    "date": "16 December",
    "venue": "Studio Airbound",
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

- `santa` is the person **giving** the gift to this participant. The room
  guesses that name from **the Santa's** three clues, not the Santee's, so each
  round shows the clues belonging to `santa`.
- Fill in every `santa` once the real draw is done. Until then, if all of them
  are blank the deck draws a random one at load time — nobody gets themselves,
  everyone gives once — and remembers it in `localStorage` (`ssss.santas`) so a
  refresh doesn't change the answer mid-show. Adding `?reset` draws again.
- `nickname` is optional. When a Santa has one, the reveal shows their name
  struck through with the nickname beside it — e.g. `Rishabh` → `Minty`.
- Each participant needs exactly three clues.
- Names must be unique, and nobody can be their own Santa.

There is no validation and no import step — the data is small enough to check
by hand. If something is wrong the deck will break, so give the file a read
before the event.

## Keys

| Key | Action |
| --- | --- |
| `→` / `↓` / `←` / `↑` | Move through the name list |
| `Enter` / `Space` | Open the highlighted name, or move the round on |
| `←` / `Backspace` | Back one clue |
| `Esc` | Abandon the round and go back to the list |
| `G` | Someone guessed early — skip to this round's reveal |
| `R` | Clear who has been opened and go back to the title |
| `F` | Fullscreen |
| `Home` | Back to the title |

`R` reloads `/?reset`, which clears the progress in `ssss.progress`, the fake
Dirty Santa picks in `ssss.dirty-picks`, and the old `ssss.order` /
`ssss.index` keys. The Dirty Santa setup is left alone.

## Dirty Santa

Open <http://localhost:3000/dirtysanta> on the same laptop. Tick everyone who
is getting a dirty gift on the day and write their three vague clues there.
Ticks and text save automatically to this browser; there is no backend.

On the night, a ticked person is indistinguishable from anyone else on the
list. The first time you open them, the deck plays their three dirty clues in
the normal clue layout, then reveals one of eight fake names from the dirty
pool — in exactly the same reveal layout as a real Santa, so it looks like the
real thing:

`Tanooj`, `Pooja`, `Karan`, `Shyon`, `Mayur`, `Cindy`, `Pallavi`, `Shilpa`

The pool lives in `model.ts` (`DIRTY_SANTAS`). Names are picked without repeats;
once all eight have been shown, the pool loops for any extra dirty rounds. The
name is assigned per person and remembered, so aborting a round before the
reveal doesn't spend a name and reopening the same person replays the same
reveal. The next time you open a dirty person, their real clues play and the
round finishes with the usual reveal.

A ticked person with fewer than three clues is skipped and plays their real
round, so a blank envelope never reaches the screen. Clearing site data wipes
the setup; fill it in on the laptop that will run the show.

## How it's put together

It's split roughly model / view / controller, without much ceremony:

```
model.ts                 types, draw, alphabetical list, localStorage
components/
  Deck.tsx               controller: loading, keys, list/round switching
  NameList.tsx           the A–Z board
  PersonRound.tsx        picks a dirty, real, or reveal screen
  Doodles.tsx            line art and falling snow
  slides/                clue, reveal, title
app/
  layout.tsx             fonts + metadata
  page.tsx               mounts the deck
  dirtysanta/page.tsx    the host-only setup screen
  globals.css            theme tokens and the snow keyframe
public/data.json         the script
```

The art is inline SVG, so there are no image assets to lose.

## Screenshots

![Clue slide](docs/02-clue.jpg)
![Reveal slide](docs/03-reveal.jpg)
