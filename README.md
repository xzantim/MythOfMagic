# Myth of Magic

A quiet game about herbs, runes and a very old ritual. You found the book in a crate of unsold
almanacs, and it wants to be finished.

**[Play it in your browser](https://xzantim.github.io/MythOfMagic/)**. It’s free, there’s nothing to
sign up for, and it works on a phone as well as on a computer.

![The story screen, with a painting of an old house under a grassy mound at night](docs/story.jpg)

## The game

Myth of Magic is an incremental game. You start by picking herbs, one at a time, and turn them into
mana. Mana pays for upgrades and buildings that do some of the work for you, and those pay for
better ones. All the while you’re getting ready for the Waking, the ritual in the middle of the book.

- **Skills:** forage, chop and mine, then turn what you find into planks, bars, potions, runes
  and equipment.
- **Exploring:** dig up old ruins, send familiars on trips, take on quests and join a guild.
- **Story:** a new chapter opens as you go, each with its own painting.
- **Rewriting:** start the story again with permanent bonuses, and get further each time.
- **Passing the book on:** after the Waking, leave the book for yourself on the day you found it, and
  begin again with divinity to spend on help.
- **Time away:** while the game is closed, your work goes on at 70% speed, for up to 12 hours.

<p>
  <img src="docs/gather.jpg" width="32%" alt="The Gather screen on a phone, with plants to forage">
  <img src="docs/buildings.jpg" width="32%" alt="The Buildings screen, with a small valley and its first tower">
  <img src="docs/dig.jpg" width="32%" alt="The Explore screen, with a ruin to dig up">
</p>

### Your save

The game saves itself in your browser, on your own device. If you clear the browser’s data, the save
goes with it, so make a backup now and then under **Settings**. You can also use a backup to move
your game to another device.

You can install the game from **Settings** too. After that it has its own icon and works without a
connection.

## Running it on your own computer

The game is made with [Angular](https://angular.dev). You need [Node.js](https://nodejs.org) 24,
which comes with `npm`.

```bash
npm ci      # installs exactly the packages in package-lock.json
npm start   # the same as ng serve
```

Then open <http://localhost:4200>. The page reloads by itself when you save a file.

| Command                       | What it does                                             |
| ----------------------------- | -------------------------------------------------------- |
| `npm start`                   | Runs the game on your computer                           |
| `npm test`                    | Runs the tests, and runs them again when you save a file |
| `npm test -- --watch=false`   | Runs the tests once, like GitHub does                    |
| `npm run build`               | Makes the finished game in `dist/myth-of-magic/browser`  |
| `npx prettier --write <file>` | Tidies up the layout of a file                           |

## Finding your way around the code

Everything is in `src/app`. The end of a file’s name says what kind of file it is.

| File           | What’s in it                                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `*.data.ts`    | Content: items, prices, texts and pictures. To change what something costs or says, start here            |
| `*.service.ts` | Rules, and what the game remembers while it runs                                                          |
| `*.spec.ts`    | Tests                                                                                                     |
| Other `.ts`    | Mostly components, which are the parts of the screen. Some have an `.html` and a `.css` file next to them |

Good places to start:

- `game.data.ts` has the materials, tasks, upgrades and buildings.
- `game.service.ts` is the heart of the game. It keeps the amounts and moves time forward.
- `app.ts` and `app.html` are the frame around every screen: the title, the tabs and the log.
- `story.data.ts` has the chapters and what finishes them, and `chapter-texts.data.ts` has their
  words. They give the ending away.
- `src/styles.css` has the colours and everything that all screens share.

## Feedback from testers

The **Feedback** button sends a note to the maker of the game by email, through
[Web3Forms](https://web3forms.com). If you publish a copy of your own, put your own access key in
`tester-note.service.ts`, or your players’ notes will come here.

Each note says how long the tester has played, which chapter they’re working on and how far they got in
the tutorial. Time only counts while the game is open in front of them.

A tester can add their save to a note. It’s the long text after “Save”, which starts with `packed:`.
Put it in a `.txt` file and choose **Load a backup** under **Settings**. That replaces your own game,
so make a backup first.

## How a change goes live

[`deploy.yml`](.github/workflows/deploy.yml) tells GitHub what to do:

1. A pull request to `main` gets a build and all the tests. The result is at the bottom of the pull
   request.
2. A merge to `main` gets both again. If they pass, the new version goes live on GitHub Pages. If
   either one fails, the version that’s already there stays.

Players who have been here before start with the copy on their own device. The game fetches the new
version in the background, says so at the top, and uses it from the next start.

### A new version number

Not every change needs one. When there’s something to tell the players:

1. Raise `VERSION` in `src/app/version.ts`, and put the same number in `package.json`.
2. Add what’s new at the top of the list in `src/app/releases.data.ts`.

A test checks that the three agree. Players who had an older version get a line at the top of the
game that leads to the news. Settings also shows which commit the game was built from.

## Licence

Copyright © 2026 xzantim. The game is under the [MIT licence](LICENSE): its code, text, pictures,
sounds and music. You may use, change and share any of it, even in something you sell, as long as you
keep the copyright line and the licence with it.

Some parts were made by other people and have licences of their own:

- The [Alegreya](https://github.com/huertatipografica/Alegreya) font is by the Alegreya Project
  Authors, and the Almendra font is by Ana Sanfelippo. Both are under the
  [SIL Open Font License](https://openfontlicense.org).
- [Angular](https://angular.dev), [RxJS](https://rxjs.dev) and
  [tslib](https://github.com/microsoft/tslib) run the game.

Their full notices are [published with the game](https://xzantim.github.io/MythOfMagic/3rdpartylicenses.txt).
