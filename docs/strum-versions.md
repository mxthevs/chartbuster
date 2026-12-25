# Strum Lang versions

A song can start with the version of the language it is written in:

```
strum 1
title "My Song"
```

- Only comments may stand above it.
- A song without the line is version 1, now and in the future.
- A game that is too old for a song refuses it and says so. It does not try to play part of it.

The current version is 1. [Its specification](../strum-lang/docs/specification.md) says exactly what a song means.

## The promise

A song that works today keeps the same notes, timing and charts, at every level, for as long as the game exists. This includes random choices: the same seed always gives the same song.

A new version of the language never changes songs written for an older one. The game keeps reading every version it has ever supported.

## What may change within a version

- Error messages.
- Speed.
- Songs that used to crash or be refused by mistake may start to work.
- Limits may go up. They may go down only when a song could otherwise freeze the game, and never below what a real song needs.
- How an instrument sounds may be improved, as long as the pitch, timing and length of the notes stay the same.

## What needs a new version

- Anything that changes the notes, timing or chart of a song that works, even to fix a bug.
- Any new command, option, instrument, scale or symbol. An older game cannot read it, and the version line lets that game say why.

## How this is checked

`tests/unit/strum/songs.snapshot.json` holds a fingerprint of the music and the four charts of every built-in song, and of the songs that came with the game before. If that test fails, a promise has been broken, unless a built-in song itself was changed on purpose.
