# SSSS Extravaganza

A one-screen slide deck for a Secret Santa gift exchange, run like a game show.
Black and gold, a bit of Christmas line art, press Enter to move on.

![Title screen](docs/01-title.jpg)

Every gift arrives with three anonymous clues. The room has to work out who
bought it before the reveal. The host drives the whole thing from one laptop
with one key.

## The show

Each person gets six slides:

| Slide | What it does |
| --- | --- |
| Round intro | Spins through the names still left, then lands on the next recipient |
| Clue one | The vague one |
| Clue two | Getting warmer — earlier clues stay on screen, dimmed |
| Clue three | The dead giveaway |
| The guess | All three clues, one question: who is your Santa? |
| The reveal | The Santa's name, in gold |

Nobody is picked twice — the spin only draws from the people still to come.

## Running it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. For the night itself, `npm run build && npm start`
is a little snappier.

## Editing the show

Everything lives in [`public/data.json`](public/data.json). Edit it and refresh
— no rebuild.

```json
{
  "event": {
    "title": "SSSS Extravaganza",
    "subtitle": "Three Clues. One Santa.",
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
- Names must be unique, and nobody can be their own Santa.

There is no validation and no import step — the data is small enough to check
by hand. If something is wrong the deck will break, so give the file a read
before the event.

The reveal order is shuffled in the browser on first load and kept in
`localStorage`, so refreshing mid-event resumes exactly where you were. Add
`?reset` to the URL to reshuffle and start from the top.

## Keys

| Key | Action |
| --- | --- |
| `Enter` / `Space` / `→` | Next slide |
| `←` / `Backspace` | Back one slide |
| `G` | Someone guessed early — skip to this round's reveal |
| `M` | Sound on / off (off by default) |
| `F` | Fullscreen |
| `Home` | Back to the title |

Enter during the name spin snaps straight to the result.

## How it's put together

It's split roughly model / view / controller, without much ceremony:

```
model.ts                 types, shuffle, localStorage, slide building
components/
  Deck.tsx               controller: loading, keys, sound, slide switching
  Doodles.tsx            line art, falling snow, progress line
  slides/                one component per slide type
app/
  layout.tsx             fonts + metadata
  page.tsx               mounts the deck
  globals.css            theme tokens and the snow keyframe
public/data.json         the script
```

`model.ts` builds one flat list of slides up front, so the controller only has
to render `slides[index]`. Sound is a few lines of WebAudio — no audio files.
The art is inline SVG, so there are no image assets to lose.

## Screenshots

![Clue slide](docs/02-clue.jpg)
![Reveal slide](docs/03-reveal.jpg)
