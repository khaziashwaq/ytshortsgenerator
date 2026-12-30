# YouTube Shorts research: what earns, what gets blocked (30 Dec 2026)

View counts are public counts read on 30 Dec 2026. YouTube's thresholds use *qualified* views, which are lower.

## 1. The money rules change on 1 February 2027

| | Until 31 Jan 2027 | From 1 Feb 2027 |
|---|---|---|
| Join for ad revenue | 1,000 subs + 10M Shorts views in 90 days, or 4,000 watch hours in 12 months | 1,000 subs + **20M** Shorts views in 90 days, or **8,000** watch hours in 12 months |
| Keep earning Shorts ads each month | no rolling minimum | **10M** Shorts views in the last 90 days |
| Fan funding and Shopping | 500 subs + 3M Shorts views in 90 days, or 3,000 watch hours | unchanged |

- 20M in 90 days is about 222,000 a day: an average of 111,000 per Short at 2 a day, or 74,000 at 3 a day.
- Review typically takes about a month. Views from before you accept the Shorts terms earn nothing.
- Shorts watch time does not count toward the watch-hours route. At 4 minutes watched per view, 8,000 hours is 120,000 long-form views.

Sources: [2027 changes](https://support.google.com/youtube/answer/12843009), [eligibility](https://support.google.com/youtube/answer/72851), [Shorts monetization](https://support.google.com/youtube/answer/12504220)

## 2. What Shorts pay

Creators keep 45% of their Creator Pool allocation. YouTube publishes no average rate. One network's figures per 1,000 engaged views ([AIR Media-Tech](https://air.io/en/monetization/what-rpm-can-you-expect-from-shorts-in-2026)):

US $0.328 · UK $0.166 · Canada $0.165 · Brazil $0.045 · India $0.008

So 10M engaged views is roughly $3,280 if all are American and $80 if all are Indian. Real audiences are mixed. [vidIQ](https://vidiq.com/blog/post/youtube-shorts-monetization/) puts the usual range at $0.03-$0.10. **Audience country matters more than view count.**

## 3. What gets a channel refused

[Monetization policy](https://support.google.com/youtube/answer/1311392), "Generic or Repetitive Content":

- Not allowed: "Videos where characters are put in the same situation over and over again with the same outcome (i.e., using a highly similar storyline template across multiple videos)".
- Not allowed: AI content from generic templates "giving the impression of mass production without adding the creator's original, authentic insights or perspective".
- Allowed: "a series following a set of characters across episodes ... in which each video has a distinct storyline, focus, or concept".
- Allowed: "using AI to visualize a unique character and narrative you invented".

What this means for Otto: the character is fine. Reusing "Otto builds it badly, 3-4 fixes, Grandma joke, loop" every time is the risk. All five logged videos end on Grandma or a loop.

## 4. What YouTube's leaders have said

- **Neal Mohan, CEO, Sept 2026** ([Big Technology](https://www.youtube.com/watch?v=telFEyDmAgE)): AI is not penalised as such; the test is "the quality of the content and what's resonating with an audience". On the algorithm: "It's the audience that is choosing."
- **Mohan, Jan 2026** ([letter](https://blog.youtube/inside-youtube/the-future-of-youtube-2026/)): YouTube is "reducing the spread of low quality, repetitive content".
- **Todd Sherman, then Shorts product lead, 2023** ([video](https://www.youtube.com/watch?v=n3jsYK_-aRU), quotes via [OutlierKit](https://outlierkit.com/resources/youtube-shorts-algorithm/)): each Short goes to a seed audience, then widens or tapers. No ideal length. Time of day is not optimised for. Do not delete and repost.
- **Sherman on volume:** "There is nothing in our systems that's like when you hit the five video or 10 short threshold per day that you somehow unlock a secret."
- **Jenny Hoyos, with Sherman, Jan 2025** ([YouTube blog](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/)): "you have one second to hook someone".
- **Number to watch:** "How many chose to view" in Studio, compared across your own Shorts.

These come from published pages, quotes and excerpts. The full interviews were not watched.

## 5. Channels measured

**WeMakeBuild, the reference channel, on YouTube:** 27 Shorts, 11.5M views, 27.1K subs.
- First 13 uploads: median 606K. Last 14: median 45K. Every title is "How a X Becomes a Y". Template fatigue is a plausible cause, not a proven one.
- *Bridge*, 31.9M on Instagram, has 512K on YouTube. *Roller Coaster* is its best on YouTube at 2.1M. The "single continuous shot wins" lesson in `REEL-ANALYSES.md` does not carry over.

**Aevora 3D, same niche, Hindi:** joined 2 Nov 2026, 16.8K subs.
- 29 Shorts listed since 1 Dec, about **one a day**, 47.5M views. Median 213K; 8 passed 1M; two videos made 62% of all views.
- Best: a bridge pillar built in a flowing river (15.0M) and why a half-full tanker is more dangerous (14.4M).
- At the India rate above, 47.5M views is only about $380.

**Zack D. Films:** 30.1M subs, 85.9B views, 4,445 videos, currently 2-5 Shorts a day.
- His top 25 mostly run 24-35 s. Titles name one odd, familiar thing: "How Stitches Work", "Saws That Stop For Fingers", "Why Airplane Bathrooms Have Ashtrays".

**New small channels:** most recent 3D-explainer Shorts returned by search had under 30K views. Search is not a random sample. "What if the elevator cable snaps" had a dozen near-copies in ten days; avoid it.

## 6. Rules to adopt

1. One question the viewer already half-wonders about, using an object they have touched or seen.
2. The visual problem is on screen in the first second.
3. 25-45 seconds.
4. Rotate at least four story shapes. Never use the same shape, title pattern or ending twice running.
5. Expect a few hits to make most of the views. Follow a hit with a new question in the same topic, not a remake.
6. English, aimed at US/UK/Canada viewers, because of section 2.
7. Judge by "chose to view" and average percentage viewed, not by upload count.

## 7. Automated upload

Since 2 Nov 2026, uploads from unaudited API projects are no longer locked to private ([revision history](https://developers.google.com/youtube/data/revision_history)). The default limit is 100 uploads a day ([docs](https://developers.google.com/youtube/data/reference/rest/v3/videos/insert)).
