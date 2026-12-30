# Kit and first Short: implementation plan

**Goal:** one command turns `story.json` + `scene.js` into a finished, checked Short.
**Spec:** `docs/superpowers/specs/2026-12-30-shorts-factory-design.md` (parts 1-3). Built in-session, task by task.
**Stack:** Node 22, Three.js, Playwright, esbuild, Python 3 with Kokoro and numpy, ffmpeg.

## Constraints
25-45 s; 1080x1920; 30 fps; two or more source links; title under 60 characters; no paid service; no network at render time.

## Tasks
1. **Story check** (`tools/lib/story.mjs`, `tests/story.test.mjs`): `checkStory(story, history) -> string[]` of problems. Blocks a repeated shape, title pattern, ending type or opening against the previous video; too few sources; bad length; unknown shape.
2. **Voice** (`tools/voice.py`): story lines -> `build/voice.wav` and `build/timing.json` `{duration, lines:[{start,end,words:[{w,start,end}]}]}`. Silence trimmed; each line timed from its own audio.
3. **Sound** (`tools/sound.py`): synthesized effects and music bed, mixed under the voice, normalised to -14 LUFS.
4. **Kit** (`kit/*.js`): characters, stage, props, and `play({canvas, story, timing, shots})`, which maps lines to shots, captions and callouts.
5. **Make** (`tools/make.mjs`): check, voice, sound, bundle, render, mux, then verify size, length, audio and black frames, and write a contact sheet.
6. **First Short** (`videos/2026-12-30-truck-brakes/`), reviewed frame by frame.
7. **Skill and log**: update `SKILL.md`, `videos.md`, `data/history.json`.

## Review focus
- A line with no words or only punctuation: rejected by the check.
- A shot named in the story but missing from the scene: stops before rendering.
- First video ever, with empty history: passes.
- Voice shorter or longer than 25-45 s: stops before rendering.
