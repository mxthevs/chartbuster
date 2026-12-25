# Strum Lang for VS Code

Colours for `.strum` files in Visual Studio Code. It also closes brackets and quotes as you type, and turns lines into comments with the usual key.

It is not on the marketplace, so install it from a copy of [the repository](https://github.com/mxthevs/chartbuster). You need [Node](https://nodejs.org/). In this folder, `strum-lang/vscode`, pack it into one file:

```bash
npx @vscode/vsce@4.1.1 package --no-dependencies --skip-license
```

Then install that file:

```bash
code --install-extension strum-lang-vscode-0.1.0.vsix
```

If there is no `code` command, run **Extensions: Install from VSIX** in VS Code and choose the file. Open a song, such as one in `songs/`, to see the colours.

## What it does not do

It colours words by how they look, and does not run the song. A riff called `lead` is plain in `play lead`, but one called `up` has the colour of the option. To find mistakes, use [the `strum check` command](../README.md#check-a-song).

## Change it

`strum.tmLanguage.json` is a [TextMate grammar](https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide). A test checks that it knows every word of the language.
