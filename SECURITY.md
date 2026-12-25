# Security

Chartbuster runs in the browser, has no accounts and sends nothing anywhere. Its main risk is that songs and config files come from strangers.

## Report a problem

Report it in private with GitHub's form: [Report a vulnerability](https://github.com/mxthevs/chartbuster/security/advisories/new). Please do not open a public issue, so that there is time for a fix before others learn about it.

Include the song or config file, what it does, and your browser. One person looks after this project in their free time, so an answer may take some days.

## What counts

- A song or a config file whose text becomes part of the page, or runs code.
- A song or a config file that reads or damages other songs, scores or settings.
- A song that freezes the game or the browser. The language has limits to stop this, so any way around them counts.
- The game asking anything of another website.
- The local server, `pnpm start`, giving out anything but the game's own files, or answering other computers.

A song that only sounds bad, or that is refused by mistake, is a [normal problem](https://github.com/mxthevs/chartbuster/issues/new/choose).

## Which versions

Only the newest version gets fixes.
