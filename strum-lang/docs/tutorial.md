# Write your first song

In this tutorial you write a whole song in Strum Lang, from an empty file. It is called "Night Bus", lasts 45 seconds, and has a guitar, a bass, drums, a tune and a solo. You need a text editor and a terminal, but not the game, and no knowledge of music or programming.

After each step you check the song with a command. It should print exactly what you see here.

## Get ready

You need [Node](https://nodejs.org/) 26, version 26.15.0 or newer, and a copy of the repository. [Download it](https://github.com/mxthevs/chartbuster/archive/refs/heads/main.zip) and unpack it, or use Git:

```bash
git clone https://github.com/mxthevs/chartbuster.git
```

There is nothing to install. Open a terminal in that folder, and make a new file there called `night-bus.strum`.

## 1. The smallest song

**Write this in the file:**

```strum
strum 1
title "Night Bus"
artist "You"
bpm 132
key E minor

inst gtr = guitar drive 0.7

riff main on gtr { 1 3 4 5 }

section "Verse" x4 {
  play main
}
```

From top to bottom:

- `strum 1` is the version of the language.
- `bpm` is the speed, in beats per minute, and `key` is the set of notes that the song uses.
- `inst` makes an instrument. This one is a guitar called `gtr`, with some distortion.
- `riff` writes a short piece of music for it. The numbers are notes of the key: 1 is its first note, 2 the next one up, and so on.
- `section` is a part of the song. Nothing sounds until a section plays it. `x4` plays this one four times.

A riff is made of bars. A bar lasts four beats, split evenly between what you write in it, so here each note is one beat.

Now check the song:

```bash
node strum-lang/bin/strum.js check night-bus.strum
```

```text
night-bus.strum: OK, 0:07 long. Notes to play: Easy 8, Medium 16, Hard 16, Expert 16
```

The song works. It lasts 7 seconds, and the last part says how many notes the player gets at each level. You never wrote those notes: the language makes them from the music.

## 2. Give it a rhythm

Four even notes are dull. **Replace `riff main` with this:**

```strum
riff main on gtr {
  1p! . 1m 1m  3p . 4p .
  1p! . 1m 1m  5p ~ 4p 3p
}
```

The riff now has two bars, one on each line. Each bar has eight steps, so a step is half a beat. The spaces between them are only there to make it easier to read.

- `.` is a rest.
- `~` holds the note before it.
- `p` makes a power chord, the full sound of a rock guitar.
- `m` mutes the strings with the palm of the hand, for a short, dark sound.
- `!` is an accent: that note is louder.

Marks can stand together, as in `1p!`. Check the song again:

```text
night-bus.strum: OK, 0:15 long. Notes to play: Easy 17, Medium 32, Hard 56, Expert 56
```

## 3. Make a mistake

Everybody makes mistakes, so make one now and see what happens. **Replace `riff main` with this, just for a moment:**

```strum
riff main on gtr {
  1p! . 1m 1m  3p . 4p .
  1p! . 1m 1m  5p ~ 4p 0p
}
```

```text
night-bus.strum:11: I can't read the note “0p”
```

The number after the name of the file is the line: the mistake is on line 11. There is no note 0, because the notes start from 1. The command stops at the first mistake, so if you fix one and see another, that is progress.

**Replace `riff main` with this again:**

```strum
riff main on gtr {
  1p! . 1m 1m  3p . 4p .
  1p! . 1m 1m  5p ~ 4p 3p
}
```

## 4. Add bass and drums

An instrument must stand above the riffs that use it, and a riff above the sections that play it. **Add this above the first section:**

```strum
inst low = bass
inst kit = drums

riff root on low {
  1*4  3 3 4 4
  1*4  5 5 4 3
}
riff beat on kit { k h s h  k+h k s h }
riff fill on kit { k h s h  [s s] [s s] [t t] [f f] }
```

- `1*4` is short for `1 1 1 1`. The bass follows the guitar, but lower.
- Drums have letters instead of numbers: `k` is the kick, `s` the snare, `h` the hat, `t` a tom and `f` the floor tom.
- `k+h` hits two at once.
- `[s s]` squeezes two hits into one step, so they are twice as fast.

**Replace `section "Verse"` with this:**

```strum
section "Verse" x2 {
  play main x2
  play root
  play beat x3, fill
}
```

Everything in a section sounds together. A comma plays riffs in turn: three bars of `beat`, then one of `fill`. That makes four bars, and the section lasts as long as its longest part. `root` has only two bars, so it starts again until the section is full.

```text
night-bus.strum: OK, 0:15 long. Notes to play: Easy 17, Medium 32, Hard 56, Expert 56
```

The number of notes did not change, although the song now has three instruments. The player still plays the guitar. Unless you say otherwise, the chart follows the instrument with the most notes, and leaves bass and drums for when there is nothing else.

## 5. Add a chorus

**Add this above the first section:**

```strum
riff lift on gtr {
  6p! ~ ~ 6p  7p! ~ ~ 7p
  1'p! ~ ~ 1'p  7p! ~ 5p ~
}
riff liftlow on low {
  6*4  7*4
  1'*4  7 7 5 5
}
```

`1'` is note 1 an octave higher. `1,` is an octave lower. The key has seven notes, so `8` is the same as `1'`.

**Add this at the end:**

```strum
section "Chorus" x2 {
  play lift
  play liftlow
  play beat x3, fill
}
```

The verse is short and dark, and the long chords of the chorus make it feel wide. A change like that is what makes a chorus stand out.

```text
night-bus.strum: OK, 0:29 long. Notes to play: Easy 32, Medium 52, Hard 108, Expert 108
```

## 6. Add a tune

A chorus needs something to sing. **Add this above the first section:**

```strum
inst lead = guitar drive 0.6 verb 0.4

riff tune on lead {
  3' . 2' 1'  2' ~ 7 .
  1' . 2' 3'  5' ~ [3' 2'] [1' 7]
}
```

It is a second guitar, with some reverb from `verb`, so that it sounds further away.

**Replace `section "Chorus"` with this:**

```strum
section "Chorus" x2 {
  play tune
  play lift
  play liftlow
  play beat x3, fill
  chart lead
  star 1..2
}
```

- `chart lead` makes the player play the tune in this section. Here the tune also has the most notes, but now that will not change if you add to another part.
- `star 1..2` makes the first two bars a star phrase. A player who hits all of its notes gets star power.

```text
night-bus.strum: OK, 0:29 long. Notes to play: Easy 33, Medium 65, Hard 100, Expert 108
```

## 7. Add a solo for the experts

Look at the four numbers. Each level should have more notes than the one before, or a harder level is no harder. Between Hard and Expert there is little difference, because Hard already gets nearly everything you wrote. Expert needs faster notes.

**Add this above the first section:**

```strum
riff solo on lead {
  [1' 2' 3' 2']*2  [3' 4' 5' 4']*2
  [5' 4' 3' 2']*2  [1' 7 6 7] 1'
}
```

`[1' 2' 3' 2']` puts four notes into one step, and `*2` plays that step twice. Each bar here has four steps, so a step is one beat and its notes are very fast.

**Add this at the end:**

```strum
section "Solo" x2 {
  play solo, solo up 2
  play main x2
  play root
  play beat x3, fill
  chart lead
  ease in 1
}
```

- `solo up 2` plays the riff two notes higher in the key. You can use one riff many times without it sounding the same.
- `ease in 1` gives the player fewer notes in the first bar, so that the solo does not start out of nowhere. The music does not change.

```text
night-bus.strum: OK, 0:44 long. Notes to play: Easy 49, Medium 96, Hard 159, Expert 215
```

Expert now has clearly more notes than Hard, and Easy is still easy.

## 8. Put the song together

Most songs come back to their verse and chorus. You could copy both sections, but `repeat` does it for you.

**Replace `section "Verse"` and `section "Chorus"` with this:**

```strum
repeat 2 {
  section "Verse" {
    play main x2
    play root
    play beat x3, fill
  }
  section "Chorus" {
    play tune x2
    play lift
    play liftlow
    play beat x3, fill
    chart lead
    star 1..2
  }
}
```

**Add this at the end:**

```strum
// One last chord, and silence
riff last on gtr { 1p! ~ ~ . }
riff lastlow on low { 1 ~ ~ . }
riff crash on kit { k+x . . . }

section "End" {
  play last
  play lastlow
  play crash
}
```

`x` is a crash, the big cymbal that ends many songs. Everything after `//` is a comment. It is for people, and the language ignores it.

```text
night-bus.strum: OK, 0:45 long. Notes to play: Easy 49, Medium 97, Hard 161, Expert 216
```

That is a whole song.

## The whole song

This is what your file should say. The order of the riffs may be different, as long as each one stands above the sections that play it.

```strum
strum 1
title "Night Bus"
artist "You"
bpm 132
key E minor

inst gtr = guitar drive 0.7

riff main on gtr {
  1p! . 1m 1m  3p . 4p .
  1p! . 1m 1m  5p ~ 4p 3p
}

inst low = bass
inst kit = drums

riff root on low {
  1*4  3 3 4 4
  1*4  5 5 4 3
}
riff beat on kit { k h s h  k+h k s h }
riff fill on kit { k h s h  [s s] [s s] [t t] [f f] }

riff lift on gtr {
  6p! ~ ~ 6p  7p! ~ ~ 7p
  1'p! ~ ~ 1'p  7p! ~ 5p ~
}
riff liftlow on low {
  6*4  7*4
  1'*4  7 7 5 5
}

inst lead = guitar drive 0.6 verb 0.4

riff tune on lead {
  3' . 2' 1'  2' ~ 7 .
  1' . 2' 3'  5' ~ [3' 2'] [1' 7]
}

riff solo on lead {
  [1' 2' 3' 2']*2  [3' 4' 5' 4']*2
  [5' 4' 3' 2']*2  [1' 7 6 7] 1'
}

repeat 2 {
  section "Verse" {
    play main x2
    play root
    play beat x3, fill
  }
  section "Chorus" {
    play tune x2
    play lift
    play liftlow
    play beat x3, fill
    chart lead
    star 1..2
  }
}

section "Solo" x2 {
  play solo, solo up 2
  play main x2
  play root
  play beat x3, fill
  chart lead
  ease in 1
}

// One last chord, and silence
riff last on gtr { 1p! ~ ~ . }
riff lastlow on low { 1 ~ ~ . }
riff crash on kit { k+x . . . }

section "End" {
  play last
  play lastlow
  play crash
}
```

## What next

- **Hear it and play it.** Open [the game](https://mxthevs.dev/chartbuster/), choose **Open the code**, then **Song > New blank song**, and replace the code with yours. **Listen** plays it, and **Play it** starts the game.
- **Change it.** Try another `bpm`, or `key D dorian`. Move the solo with `up 4`. Write `1?` for a note that is left out half of the time.
- **Let the language write.** `gen idea on lead bars 4 steps 16` writes a riff for you.
- **Look things up.** [The specification](specification.md) has every command, with its exact rules.
- **Share it.** You can [offer your song to the game](../../CONTRIBUTING.md#add-a-song).
