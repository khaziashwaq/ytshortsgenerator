# Shorts factory: design

**Why:** earn money from YouTube Shorts on "How It Fails". Evidence is in `RESEARCH.md`.
**Approved by the owner (30 Dec 2026):** free tools only, 2 Shorts a day, the owner approves each one before it posts.

## Goals
- Claude writes a script and one scene file; free tools do the rest.
- 2 finished Shorts a day, 25-45 s, English, 1080x1920.
- A repeated plot shape, title pattern, opening or ending is blocked by a check, not by memory.

## Non-goals and anti-goals
- No paid services. No AI-generated video clips. No posting without the owner's yes.
- Failure even if it runs: videos that feel interchangeable, or that use another channel's jokes or characters.

## Approaches considered
| | Trade-off |
|---|---|
| **Three.js + HyperFrames (chosen)** | Free, exact, same Otto every time. About 7 min per simple Short with no graphics card. |
| Blender | Softer light, but about 7 hours per Short here. |
| Open AI video models | Need a 24 GB graphics card; characters drift. |

## Parts
1. **Kit** (`kit/`): Otto, Grandma, faces, stage, props, captions, callouts, synthesized sound effects.
2. **Video folder** (`videos/<date>-<slug>/`): `story.json` (script, shape, title, sources) and `scene.js`.
3. **Tools** (`tools/`): check the story, make the voice, bundle, render, check the result.
4. **Posting:** a GitHub Actions workflow holds the YouTube sign-in as repository secrets and uploads only videos marked approved.
5. **Daily run:** a scheduled Claude session makes the day's Shorts and sends them for a yes or no.
6. **Learning:** a weekly stats pull. "Chose to view" is read from Studio if the API does not provide it.
7. **Weekly longer video.**

Order: 1-3 with one real Short, then 4, then 5-6, then 7. Each is its own plan.

## Rules
- Four or more story shapes; no shape, title pattern or ending twice running.
- At least two source links per video. Joke numbers are marked.
- The owner's approval of the finished video replaces the script approval in `SKILL.md`.

## Claude's calls, open to correction
- Otto is rebuilt from the description in `SKILL.md`, in one file, so the original can replace him.
- Sound effects are synthesized in code; music is optional and comes from YouTube's Audio Library.
- 30 fps rather than 60, to halve render time.
- Frames are captured directly from the browser. HyperFrames' own renderer was still unfinished after 4.5 minutes on the first Short; the page still follows its format.
- `final.mp4` stays out of git because two a day would swell the repository. Any video can be remade from its folder.
