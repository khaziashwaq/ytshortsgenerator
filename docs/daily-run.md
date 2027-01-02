# Daily run: make and schedule one Short

The owner handed over the channel on 1 January 2027: one Short a day, no approval step, title only. Work only in this repository, on branch `claude/beautiful-fermi-sgy06m`. No pull request. Never print, ask for or store a password, token or key: the YouTube sign-in lives in GitHub secrets and only the Actions run uses it.

## 1. Start
1. Pull the branch. Read `SKILL.md` (Free Pipeline section), `docs/strategy.md`, `videos.md` and `data/posting.json`.
2. **Find the day.** Shorts go public at 16:00 UTC, one a day. Take the first day that has no post in `data/posting.json` and whose 16:00 UTC is at least 3 hours away. If that day is more than 2 days ahead, stop: enough is waiting.
3. Look at earlier posts. If `signIn` is not `working`, or any post has an `error` or `warning`, or a past scheduled post is not `public`, tell the owner first. If the sign-in is broken, stop there.
4. **Get today's numbers.** Run `date -u > data/numbers-ask.txt`, commit and push. Within about a minute GitHub updates `data/numbers.json`. Pull, then run `npm run numbers`. Use the weekly table in `docs/strategy.md`. If it fails, say so in the report and carry on: numbers never block a Short.
5. Run `npm run setup`.

## 2. Make it
1. Next unused topic in `docs/strategy.md`. If the list is used up, choose a new one by its rules. Check the facts on two reliable sites and save the links in `story.json`. If a fact is disputed, use the version both sites support, or take another topic.
2. Write `story.json` and `scene.js`. Start from the newest folder in `videos/`. Use a different shape, title pattern and ending from the previous Short.
3. Make `--draft`, look at `build/sheet.png`, fix, and repeat until every shot reads at a glance. Check: Otto's face is in frame, nothing floats or pokes through, captions do not hide the important thing, and the drawing shows what the words say.
4. Make the full video. Look at a sheet taken from `final.mp4` itself. Loudness should be close to -14 LUFS.

Commands stop after 10 minutes, so run long ones in the background.

## 3. Check before posting
Post only if all are true. Otherwise fix it, or skip the day and say why.
- Every claim matches its sources.
- Nothing a child could copy and get hurt. No adult jokes, brands, real people or music.
- The first line is 14 words or fewer and the funny problem is on screen from the first frame.
- It is not a near copy of an earlier Short.
- `npm test` passes.

## 4. Post it
1. Add rows to `videos.md` and `data/history.json`, and write `script.txt`.
2. Add `{ "id": "<folder>", "state": "approved", "publishAt": "<day>T16:00:00Z" }` to `data/posting.json`. Commit and push everything together. That push starts the GitHub run, so push it only when the video is final.
3. Wait for the run (about 10 minutes), pull, and read `data/posting.json`. It worked only if the new post says `scheduled` with a `videoId` and no `error` or `warning`.
4. If it failed, read the run's log and fix the cause. Never change a post that already has a `videoId`.

## 5. Report
Three or four plain sentences: the title, when it goes public, the link, and anything the owner should know. Say that the sound was measured, not heard. Give subscribers, total views and the best Short so far, with the change since yesterday. Never ask the owner for views, likes or subscribers. Every seventh Short, ask for one Studio screenshot showing Stayed to watch and average percentage viewed, because this sign-in cannot read those. After the 14th Short in the plan, say that the 1-or-2-a-day decision is due.
