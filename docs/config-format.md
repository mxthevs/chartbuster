<!-- Written by "pnpm generate" from src/config/spec.js, so change that instead. -->

# Chartbuster config format, version 1

- A config is a JSON file. Comments that start with // and trailing commas are fine.
- Only "chartbuster": 1, the format version, is required.
- Leave out "look", "play" or "keys" and the player's own stay as they are.
- Anything left out inside "look" takes its default.
- Colours are "#" and six hex digits.
- Names the game does not know are skipped, and the game lists them.
- Timing, autoplay, song speed, songs and scores are never in a config.

| Name | Value | Default | What it does |
|---|---|---|---|
| name | text | `""` | Shown when someone opens the file. |
| by | text | `""` | Who made it. |
| look.lanes.three | 3 colours | `["#23b551", "#f03a3f", "#ffc91f"]` | Easy and Medium. Left to right. |
| look.lanes.five | 5 colours | `["#23b551", "#f03a3f", "#ffc91f", "#2f78ff", "#ff8a1f"]` | Hard and Expert. Left to right. |
| look.lanes.tint | 0 to 0.5 | `0` | Lane tint. Washes each lane in its colour all the time, so lanes are easier to tell apart. |
| look.lanes.flash | 0 to 0.8 | `0.28` | Lane light on press. How brightly a lane lights up when you press it. 0 turns it off. |
| look.notes.shape | "disc", "bar", "diamond" | `"disc"` | Note shape. Discs are in the Guitar Hero style, bars in the Rock Band style. The pads match. |
| look.notes.size | 0.6 to 1.25 | `1` | Note size. Only changes the drawing. The timing window stays the same. |
| look.notes.trail | 0.5 to 2.5 | `1` | Hold trail width. The tail behind a long note. |
| look.notes.rim | colour | `"#8b8b90"` | Rim. The metal edge under each note. |
| look.notes.cap | colour | `"#ffffff"` | Cap. The button in the middle of each note. |
| look.power.notes | "star", "same" | `"star"` | Star power notes. How notes in a star phrase stand out. |
| look.power.color | colour | `"#4fd8ff"` | Star power colour. Colours the neck and the notes while star power is on. |
| look.neck.color | colour | `"#3a2519"` | Neck. Fades darker towards you. |
| look.neck.edge | colour | `"#efe6d2"` | Edges. The two rails. |
| look.neck.strings | colour | `"#c9c2b8"` | Strings. One line down each lane. |
| look.neck.frets | colour | `"#d9d2c4"` | Frets. The beat lines. The first beat of a bar is thicker. |
| look.neck.opacity | 0.2 to 1 | `1` | Solidity. Lower lets the background show through. |
| look.neck.depth | 0.6 to 4 | `2.4` | Perspective. Low is nearly flat, like a scrolling chart. High leans far back. |
| look.background.scene | "stage", "gradient", "plain" | `"stage"` | Scene. Plain is the least distracting. |
| look.background.color | colour or "song" | `"song"` | Colour. Either one colour for every song, or each song's own. |
| look.background.dim | 0 to 0.9 | `0` | Dim. Darkens everything behind the neck. |
| look.labels.pads | "auto", "always", "never" | `"auto"` | Key names on the pads. The key to press for each lane. |
| look.labels.notes | "none", "key", "number", "shape" | `"none"` | Marks on the notes. Tells lanes apart without relying on colour. On a touch screen, keys show as lane numbers. |
| look.labels.timing | true or false | `true` | Early, Late and No note messages. Shown above the pad you pressed. |
| look.labels.sections | true or false | `true` | Section names. Shown as each part of the song begins. |
| look.effects.sparks | true or false | `true` | Sparks. Fly off the pads when you hit a note. |
| play.noteSpeed | 0.6 to 2.2 | `1` | How fast notes travel. |
| play.booing | true or false | `false` | The crowd can end a bad run. |
| play.vibrate | true or false | `true` | Vibrate on hits (Android). |
| keys.three | 3 keys | `["a", "s", "j"]` | Easy and Medium, left to right. Letters and digits as printed, others by code: "Space", "ArrowLeft", "Semicolon", "ShiftLeft". |
| keys.five | 5 keys | `["a", "s", "d", "j", "k"]` | Hard and Expert, left to right. |
| keys.star | key | `"Space"` | Star power. Cannot also be a lane. |

## Example

```json
{
  "chartbuster": 1,
  "name": "Easy to read",
  "by": "Chartbuster",
  "look": {
    "lanes": {
      "three": ["#009e73", "#e69f00", "#56b4e9"],
      "five": ["#009e73", "#e69f00", "#f0e442", "#56b4e9", "#cc79a7"],
      "tint": 0.15,
      "flash": 0.28
    },
    "notes": {
      "shape": "disc",
      "size": 1,
      "trail": 1.5,
      "rim": "#8b8b90",
      "cap": "#ffffff"
    },
    "power": {
      "notes": "same",
      "color": "#ffffff"
    },
    "neck": {
      "color": "#15151a",
      "edge": "#ffffff",
      "strings": "#6d6d78",
      "frets": "#d9d2c4",
      "opacity": 1,
      "depth": 2.4
    },
    "background": {
      "scene": "plain",
      "color": "#24242c",
      "dim": 0
    },
    "labels": {
      "pads": "auto",
      "notes": "shape",
      "timing": true,
      "sections": true
    },
    "effects": {
      "sparks": false
    }
  }
}
```

## In a code editor

[The JSON Schema](config.schema.json) lets a code editor complete and check a config as you type. Its address is `https://mxthevs.dev/chartbuster/config.schema.json`. In VS Code, add this to your settings, with the name of your own file:

```json
"json.schemas": [
  { "fileMatch": ["my-look.json"], "url": "https://mxthevs.dev/chartbuster/config.schema.json" }
]
```
