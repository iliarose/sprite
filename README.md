# Word Works

A touch-first construction game for early readers, about ages 4–7. Kids run cute machines to **build** and **knock down** a town, and learn Edward Fry’s first 100 instant sight words along the way.

The game is a static site. It speaks every word with the device’s own voice, saves progress in the browser, and can be installed so it keeps working offline.

## Play

Landscape works best — turn a tablet sideways. A phone in landscape works too, and so does a desktop browser.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:8741](http://127.0.0.1:8741).

The hosted game is [Word Works on GitHub Pages](https://iliarose.github.io/sprite/). That address starts working after the Pages workflow on `main` finishes. A push to `main` publishes it again.

- Tap the big yellow button, then tap the glowing job.
- The game says a word and shows it on the sign. Find that same word.
- Tap any word to hear it again.
- Jobs stay locked until the one before them is passed. A job is passed when each of its 10 words has been matched solidly (two correct matches, and a miss means a little more practice).
- Passed jobs add a building to the town. The town is a reward you can look at and tap. It is not a free-play sandbox.
- There is no timer and no fail state. A miss just asks for the word again.

### Machines

| Job | Machine | What you do |
| --- | --- | --- |
| 1, 8 | Crane | Drag the word onto the building |
| 2 | Dump truck | Drive the truck to the word |
| 3, 9 | Wrecking ball | Pull the ball onto the word |
| 4 | Cement mixer | Pour cement on the word |
| 5 | Bulldozer | Drive into the word |
| 6 | Excavator | Dig up the word |
| 7, 10 | Dynamite | Tap the word, then the handle |

Jobs 7–10 show four choices. Earlier jobs show three.

## Grown-up settings

Press and hold the hard hat (about a second) on the title screen or the job map.

- **Effects** — machine sounds
- **Voice** — the spoken words. The list is the device default and Google voices. Tap Test, and choose a speed. The tablet remembers that choice.
- **Starting job** — open a later job. Earlier jobs are marked done so the path stays in order. Word practice on the progress screen still shows what your child has actually learned.
- **Reset** — clears saved words and job progress. Sound, voice, and speed stay as they are.

## Install for offline play

```bash
npm run build
npm run preview
```

Open the preview, then use the browser’s install / Add to Home Screen command. The service worker caches the app after the first visit. Speech uses the tablet’s built-in voice, so it does not need a network.

## Words

Ten levels of ten words, in Fry’s Instant Words order: *the, of, and, a, to…* through *may, part*. Missed words are offered again sooner than words that are already solid. Progress is stored in `localStorage` under `wordworks.v1`.
