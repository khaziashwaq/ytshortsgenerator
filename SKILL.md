---
name: zack-d-alternative
description: Create 35–45 second 3D engineering-comedy Shorts for the "How It Fails" channel, where an everyday machine is built badly and each failure introduces a real safety feature. Fast deadpan narration, recurring crash-test intern Otto, cutaway and X-ray 3D animation, color-coded callouts and a looping ending. Builds with HyperFrames, Three.js, ElevenLabs voiceover (or a ready-to-record script) and Epidemic Sound. Use whenever the user asks for a "How It Fails" video, "zack d alternative", "zack d style", "wemakebuild style", a "how X becomes Y" 3D explainer, or a funny animated engineering short.
---

# Zack D Alternative — 3D Engineering-Escalation Reel Skill

Distilled frame-by-frame from **8 top-performing reels (53.8M combined views, 1.5M–31.9M each)** on `@wemakebuild` (`Deiz8tguWYI` through `DerT445uX57`), measuring every cut, camera optical-flow vector, color palette, audio transient, loudness floor, caption style, 3D shader trick, and script beat.

**Read before building:**
1. `STYLE-GUIDE.md` — full production bible (psychology, narration, SFX, animation physics, 3D design, materials, shaders, camera rigs, color tokens, lighting, captions).
2. `SCRIPT-TEMPLATES.md` — title patterns, default 35–45 s beat sheet with an example, long beat sheet, escalation ladder, analogy bank and QA checklist.
3. `REEL-ANALYSES.md` — quantitative benchmark matrix and individual breakdown of all 8 reference reels (53.8M views).

**Starter templates:** `templates/` (`index.html`, `caption-callout.css`, `stage-3d.js`) — ready for HyperFrames 1080×1920 vertical 60 fps deterministic rendering with Three.js WebGL + synced captions + color-coded callout pops.

> **Originality rule:** Learn the grammar, pacing, and 3D cutaway craft — never copy a reference channel's exact scripts, joke punchlines, or character names verbatim. The crash-test buddy is always **Otto** (see Channel Profile). Write fresh analogies for every topic.

---

## Free Pipeline (use this first)

Everything runs on free tools. No ElevenLabs, Epidemic Sound or Higgsfield. Where this section conflicts with the rest of the skill, follow this section.

1. `npm run setup` once per machine.
2. Read `docs/strategy.md` and follow it. Pick its next topic that is not in `videos.md` and a story shape that is not the previous video's. Shapes are listed in `tools/lib/story.mjs`.
3. Check each claim against two sites. Then write `videos/<date>-<slug>/story.json`: script, shots, sounds, callouts and sources. Copy the layout of `videos/2026-12-30-truck-brakes/`.
4. Write `scene.js` with one function per shot. Reuse `kit/`: `people.js` (Otto, Grandma), `props.js` (town, truck, spring, bursts), `stage.js` (light, camera, materials). Add anything reusable to the kit. Never redesign Otto.
5. `npm run make -- <folder> --draft` makes stills of every shot in seconds. Look at them, fix, repeat.
6. `npm run make -- <folder>` makes `final.mp4` and checks it.
7. No description and no `upload.txt`: the owner wants a title only. Add the video to `videos.md` and `data/history.json`, then post it. On 1 Jan 2027 the owner handed over approval ("I'll not be approving anything. It's all yours now"), so no yes is needed for script or video. In return: watch the contact sheet closely, recheck every fact, post as scheduled at least 3 hours ahead so the owner can still cancel in Studio, and skip a day rather than post something weak.
8. Add it to `data/posting.json` and push. See `docs/posting-setup.md`.

**Look:** comic. Black outlines and flat, bold colour come from `kit/stage.js`. This replaces the daylight toy look described further down. **Audience: children** (the owner's answer, 1 Jan 2027; videos are set as made for kids). Use things children meet themselves, short words and gentle slapstick. Never show Otto doing something dangerous that a child could copy, such as riding outside a vehicle or playing with fuel, fire, electricity or medicine. No adult jokes about bills or jobs. No comments, so no pinned comment and no "tell us below". On red scenes use white callouts, because red ones disappear.

Every shot must be a pure function of time: no running totals, no `Math.random()`. Use `rnd(n)`.

---

## One-Line Mode
When I give a short idea such as "submarine no power deep in the ocean", make the finished Short without asking questions. This replaces the normal approval step. In this mode, these steps win wherever they conflict with the rest of this skill, including the Channel Profile.

1. RESEARCH: find the real danger and the engineering that saves people. Check every claim against two reliable sources and save them in sources.md. If my idea is misleading, fix the angle and tell me.
2. SCRIPT: 150-170 words. Put "you" in danger in the first line, leave a question open until the middle, use 3-4 "but what if" fixes, then relief, one joke and a loop. Use a different title pattern, opening and ending from my last 3 videos.
3. VOICE: if the project has a vo.wav, use it. Otherwise use "npx hyperframes tts" with voice bm_george, speed 1.15.
4. BUILD: reuse Otto (and Grandma when she fits the story), the captions and the sounds. Build a new machine and setting. Change something on screen every 2-3 seconds.
5. SAFETY: no blood, bodies or real disasters. Survival advice must match official safety sources.
6. CHECK: run the checks, inspect 10 stills including the first 3 seconds, and fix the problems.
7. DELIVER: a new folder with final.mp4, script.txt, sources.md and upload.txt (3 titles, description with sources, hashtags, pinned comment). Then list anything weak or uncertain.

Log each finished video in videos.md with its topic, title, opening and ending, and read that log before writing a new one.
Stop only if something costs money, needs a login, or a key fact can't be confirmed.

---

## Channel Profile: "How It Fails" (overrides everything else in this skill)

If any instruction or benchmark in the other files conflicts with this section, follow this section.

- **Promise:** every video shows how an everyday machine fails and what real engineering saves you.
- **Platform and length:** YouTube Shorts, 1080×1920, **35–45 s, 150–190 words, 3–4 escalation cycles**. Make a 95–125 s version only when asked.
- **Character:** Otto, an original, unlucky crash-test intern. Round face, big worried eyes, messy black hair, orange jumpsuit, white gloves, grey boots. Keep him identical in every video.
- **Hook:** the failure is already happening in frame 0. Say one surprising line, then raise a question and leave it open until mid-video.
- **Variety:** never use the same title pattern, opening line or ending in consecutive videos. Use the authority twist in about 1 of every 3.
- **Accuracy:** check every engineering claim against two reliable sources and list the links before building. Mark joke numbers as jokes.
- **Safety:** slapstick only. No gore, and no steps for defeating a safety device.
- **Originality:** the reference reels are for studying pacing. Never reuse their characters, titles, jokes or lines.
- **Approval:** show the script, sources and scene list, and wait for a yes before building or spending credits.

---

## End-to-End Build Workflow

### 1. Concept & Script (target: 35–45 s, 150–190 words)
1. Use the formula in `SCRIPT-TEMPLATES.md`:
   - **Title:** a specific surprise under 60 characters, e.g. `This Elevator Is Falling Up`. Vary the pattern every time.
   - **Hook (0–5 s):** `"This [machine] is [doing the opposite of what you expect]. And [the helpful part] is to blame. To see why, let's build one badly."`
   - **3–4 Escalation Cycles** (every ~6–8 s; 6–8 cycles of ~10–14 s in the long version):
     `Real engineering limitation → Buddy suffers absurd slapstick consequence → Deadpan quip / analogy → Real engineering solution (named aloud + visual upgrade) → Brief "Now it works…"`
   - **Original-Object Easter Egg:** Keep the tiny starting object visibly embedded in the final mega-structure (e.g., the wooden tree trunk inside the skyscraper lobby, the bathtub perched on top of the cruise ship, the wicker basket as the floor of the cable car).
   - **Reveal (~75–82% mark):** the finished, safe machine in a pull-back shot. `"Congratulations!"` belongs here, not in the hook.
   - **Ending (final 5–8 s):** a short kicker that leads back to frame 0. In about 1 of every 3 videos, use an authority twist: an everyday authority figure (grandma, store clerk, city council, landlord animal, original owner) arrives with a receipt/contract/fine and ruins the victory, optionally looping visually right back to frame 0 for seamless auto-replays.
2. Check script stats before rendering:
   - **Word count:** 150–190 words for 35–45 s (450–520 words only for the 95–125 s version).
   - **Real terms taught:** 3–4 (4–7 in the long version) accurate engineering terms introduced naturally (`"This is called [X]"`).
   - **Reading speed check:** ~245–265 WPM (target **~255 WPM** — punchy, crisp, zero dead air).

### 2. Choose Your Visual Pacing Mode
**Default for this channel: Mode A.** Safety mechanisms are easiest to follow in one continuous cutaway. Treat the view comparison below as a clue, not proof: only one of the eight reels used Mode A.

Our analysis revealed **two winning modes**:
- **Mode A — Continuous Cross-Section Stage** *(highest viral ceiling — the 31.9M-view Bridge used only **3 hard cuts** in 98 s!)*: One locked side-cutaway world (earth strata below, water/structure center, sky/trees above). Camera dollies in/out and pans smoothly as parts fly in, bend, break, and upgrade in place. Best for structural/civil/layered builds (bridges, dams, tunnels, houses, subways).
- **Mode B — Fast Multi-Angle Story Cuts** *(median **1.3 s/shot**, 80–116 cuts in 95–140 s; highest comment engagement at **9.15%**)*: Rapid shot-reverse-shot between wide diorama establishing shots, macro mechanical close-ups, X-ray cutaway diagrams, interior POVs, and extreme buddy facial reactions. Best for vehicles, rides, aviation, and comedy-heavy character skits.

*Rule:* **Never leave the camera static** (measured average: **0.2% static** across all 8 reels — 33% dolly-in, 25% tracking, 13% dolly-out, 8% drift, 6% orbit/roll, 9% pan).

### 3. Build the Project (HyperFrames + Three.js)
1. Load `/hyperframes` for the render contract.
2. Scaffold: `npx hyperframes init <dir> --skip-skills --skill=hyperframes`.
3. Copy `templates/index.html`, `templates/caption-callout.css`, and `templates/stage-3d.js` into the project.
4. Set canvas to **1080×1920 vertical**, **60 fps** (or 30 fps if rendering complex scenes faster — both work, 60 fps preferred for smooth physics/dolly moves).
5. Build modular reusable scene assets in `stage-3d.js`:
   - **Daylight toy-diorama environment** (overcast sky gradient `#9da4b1` → `#babdc1`, striped mowed lawn `#586f4c` / `#789a5a`, simple white-box/red-roof houses, matte clay trees).
   - **Layered geological cutaway slab** when underground or underwater (`topsoil → clay → sand → bedrock`, or translucent cyan water `#39728a` with animated caustics).
   - **Buddy character rig** with swappable 2D CanvasTexture comic face states (`happy`, `scream`, `dizzy`, `sick_green`, `no_air_purple`, `angry`, `deadpan`, `sweating`) + persistent damage accessories (bandage, helmet, scorch marks).
   - **Color-coded engineering shaders**:
     - Solid **X-ray / ghost cyan** (`rgba(140,215,245,0.28)`) to reveal internal gears, driveshafts, beams, cabins, or ballast tanks.
     - **Emissive red glow** on failing/stressed/overloaded parts (sagging cables, buckling beams, crushing hulls).
     - **Emissive yellow glow** on newly upgraded/explained components.
     - **3D directional force arrows** (orange/yellow for load & lift, white/red for external wind/water pressure).
   - **Particle bursts**: Sparkle pops on upgrades, confetti at the reveal (`"Congratulations!"`), impact starburst + dust puffs on crashes, fireworks at the grand reveal.
   - **Weather/lighting beat shifts**: Darken sky + rain streaks during storm/failure beats; dive to deep navy + volumetric headlight cones for underwater/night beats.
6. Wire **every animation strictly to `renderAt(t)`** inside the paused GSAP timeline (`window.__timelines["main"]`) so `hyperframes snapshot` and renders are 100% deterministic.

### 4. Narration, Voiceover & Sound Design

#### Connector Routing Rules (Always Check First)
1. **Voiceover — ElevenLabs Connector (auto-detect):**
   - **If the ElevenLabs connector is connected** in this Claude session: **automatically generate the narration voiceover** directly via ElevenLabs (`assets/audio/vo.mp3`). Pick an energetic, deadpan, slightly wry storytelling voice, set brisk pacing targeting **~250–265 WPM** (trim dead silences > `0.35 s` between clauses), then obtain word-level timestamps (from ElevenLabs alignment or `faster-whisper`) so captions, 3D beats, and SFX snap to the real spoken words.
   - **If ElevenLabs is NOT connected:** Do **not** fake or skip narration. Instead, **output the complete, ready-to-record / ready-to-paste narration script** cleanly formatted with beat-by-beat timestamps, estimated WPM/duration check, tone/delivery cues, and keyword highlight markers (`[YELLOW]`, `[RED]`, `[GREEN]`) so the user can generate or record `vo.mp3` and drop it into `assets/audio/`. Still wire the planned `<audio id="vo">` slot and word-timing table into the project so swapping in the real `vo.mp3` works seamlessly.
2. **Sound Effects & Background Music — Epidemic Sound Connector:**
   - **Always use the Epidemic Sound connector** (`SearchRecordings`, `SearchSoundEffects`, then `DownloadRecording` / `DownloadSoundEffect` → download into `assets/audio/`) for both the continuous background music bed and every SFX hit.
   - If the Epidemic Sound connector is unavailable in a session, tell the user clearly and list the exact SFX/music cues needed so they can connect it or supply local files — never silently drop sound design.

#### Measured Broadcast Mastering Targets (Across All 8 Reels)
- **Overall loudness:** **`-17.1` to `-17.4 dB RMS`** (peak `-0.03` to `-1.1 dB`, dynamic range **`11.5–12.7 dB`**).
- **Narration delivery:** Energetic, deadpan, slightly wry storyteller — **zero slow pauses** (~10 pauses/min, avg pause `0.3–0.36 s`).
- **Music bed:** Continuous light quirky/upbeat sneaky-plucked or curious background bed from Epidemic Sound sitting **`~9–11 dB` below voice** (`p10` floor around `-25 dB` to `-26 dB`).
- **SFX density:** **~6.0–6.5 hits per 10 s** (~1 SFX every 1.6 s!), **14–25 bass impacts per reel** — all sourced from Epidemic Sound (`SearchSoundEffects` / `DownloadSoundEffect`):
  - *Hook (0–5 s):* whoosh + thunk + a sudden cut in the music on the surprising line
  - *Failure beats:* cartoon stretch/creak → **snap/crack/crash** → splash/thud + comic boing/slide whistle
  - *Upgrade beats:* quick ratchet/hammer/hydraulic zap + **bright sparkle chime**
  - *Callout pops:* crisp short UI pop timed 1 frame before the label pops
  - *Reveal (~80%):* short riser → deep boom + fireworks crackle + crowd cheer
  - *Authority twist:* record scratch / dramatic dun-dun / receipt rip / cash register cha-ching
- Give every `<audio>` tag an `id`, `class="clip"`, `data-start`, `data-duration`, and align `moments.peak` (`npx hyperframes audio <file> --json`) to 1 frame after the visual hit.

### 5. Kinetic Captions & Color-Coded Callouts
Use `templates/caption-callout.css`:
- **Center Word-by-Word Captions:** Placed dead-center horizontally at **`y ≈ 52–56%`** (right in the action sweet spot, clear of the YouTube Shorts buttons). Bold rounded sans (Montserrat ExtraBold / Poppins Black / Fredoka Bold), **48–58 px** at 1080×1920, `#ffffff` fill with heavy `#111111` stroke (`paint-order: stroke fill`) + drop shadow. Show **1 word at a time** (rarely 2 for short pairs). Turn the caption word **yellow (`#ffd62e`)** on key engineering terms and punchlines.
- **Pop-Up Callout Labels** (upper-third around `y ≈ 22–34%`, slight ±3° tilt on comedy stamps, 0° on technical labels):
  - **YELLOW (`#ffd62e`)** = Engineering terms, upgrades, time jumps (`LIFT HILL`, `ABUTMENTS`, `TUNED MASS DAMPER`, `6 HOURS`).
  - **RED (`#ff3b30`)** = Failures, hazards, absurd problems, authority bombshells (`CRACK!`, `WET NOODLE`, `NO STEERING`, `PRESSURE`, `REPOSSESSED`).
  - **GREEN (`#39e653`)** = Dollar amounts, costs, fines, revenue (`$6,000,000`, `$400,000`, `$500 FINE`).
- **Props/Overlays:** Yellow `CRIME SCENE - DO NOT CROSS` tape across the frame on dangerous hooks, comic starburst decals on impacts, sweat drops/exclamation pops on characters.

### 6. QA & Render Gates
1. `npx hyperframes check --json` — fix any layout, font, or audio warnings.
2. Snapshot **at least 10 key beats** (for a 40 s video: `--at 0,0.5,2,5,9,15,21,27,32,end`) and inspect visually:
   - Frame `0.0–0.5 s` already mid-action with motion?
   - Hook text readable on mute in frame 0, and the hook question still open at 5 s?
   - Original object still clearly visible inside the final mega-build?
   - Subtitles crisp & readable against both sky AND bright ground/water?
   - Zero overlapping labels, zero clipping through cutaway walls?
   - Ending loops cleanly back toward frame 0?
3. Render `renders/final.mp4` at 1080×1920; optionally run an `ffmpeg` CRF 20–21 share encode (`-c:v libx264 -pix_fmt yuv420p -movflags +faststart`).

---

## Pitfalls to Avoid (Learned from the Data)
- **Dead intro:** Never spend 0–2 s on a title card. Frame `0.0 s` must be mid-motion (a whip-pan into the buddy being pushed/dropped/hammered).
- **Static camera:** Even during a held explanation, keep a slow `dolly_in` or gentle floating drift so the eye stays locked.
- **Unreadable X-ray:** Use low opacity (`0.22–0.32`) and `depthWrite: false` on translucent outer shells so internal glowing parts pop cleanly without z-fighting.
- **Muddy dark lighting:** Unlike moody editorial videos, **this style is bright daylight-first** (`brightness 120–161/255`). Reserve darkness strictly for storm beats or deep-ocean/night zones so the bright contrast shift tells the story.
- **Over-long silences:** Pauses > `0.5 s` kill retention at 250+ WPM. Trim TTS silence strictly between clauses.
- **Forgetting the comedy payoff:** Pure engineering lectures drop retention fast. Never go more than ~10 seconds without either a buddy fail, a deadpan analogy, or a visual gag.
- **Heavy per-frame canvas rebuilds:** Cache face `CanvasTexture`s once at startup and swap `material.map` references — never redraw textures every frame.
