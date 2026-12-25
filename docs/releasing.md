# Publishing strum-lang

How to put the language on npm. The game is a website, and is never on npm. `strum-lang` is not there yet either: `"private": true` in its `package.json` keeps it from being published by accident.

You need an npm account with two-factor sign-in. npm shows the email address of the account to everyone who looks up the package, so use one that may be public.

## Before the first time

In a pull request:

1. Remove `"private": true` from `strum-lang/package.json`.
2. In `strum-lang/README.md`, replace what "Use it" says about downloading the repository with `npm install strum-lang`.

## Each time

1. In a pull request, set the version in `strum-lang/package.json` and list the changes in `CHANGELOG.md`. This version is not that of the language, which has [rules of its own](strum-versions.md).
2. After the merge, start from a clean copy of `main`, and check everything:

   ```bash
   pnpm install && pnpm check
   ```

3. Look at what would be published: `bin/`, `src/`, `types/`, the README, the license and `package.json`. npm makes `types/` at this point, from the comments in the code.

   ```bash
   cd strum-lang && npm publish --dry-run
   ```

4. Publish it. A version can never be used twice, not even after it is taken down.

   ```bash
   npm publish
   ```
