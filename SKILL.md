---
name: grid-cut-intro
description: >-
  Edit a raw talking-head take (YouTube intro, tutorial opener, creator reel, hook) into a premium "grid-cut"
  intro, built as an HTML/JS film and rendered to MP4 with Playwright. The look is a 3x3 grid-flash opening, a
  sharp cut-out speaker over a soft background, word-by-word captions with a big key word, and one b-roll set-up
  per sentence (cards on white, a collage behind the head, a grid build, chat bubbles, a REC frame, neon). The
  craft layer on top makes it look professional: negative-frame cuts, white pop-ins, motion blur, zoom match cuts,
  red flicker, a glitch strip and punch-ins. Use it whenever someone wants their own talking-head footage edited
  into an intro or hook with motion graphics: "edit my intro", "make it look premium", "grid transition", "edit
  it like this reference reel", "add b-roll and captions". It applies even when they never say "grid", or only
  hand over a raw .mp4 of themselves talking.
---

# Grid-cut intro

This skill turns one raw take of a person talking to camera into a 20-40 s intro that feels expensive. It keeps the
person's own voice and footage and adds everything around it. See `docs/hero.gif` for the result and
`docs/storyboard.jpg` for a whole film at a glance.

The film is a web page animated by code (`template/index.html` + `template/film.js`): a stateless `FILM.seek(t)`
draws the frame for any time `t`, and `scripts/render.mjs` screenshots it 30 times a second into an MP4. Because
every frame is a pure function of `t`, you can check any moment before rendering, and the render is reproducible.

## What the look is, in one paragraph

The speaker's own room stays as the base. The room is blurred, with the cut-out speaker sharp on top, a warm muted
grade, a vignette and light grain, and a camera that never stops moving. The film opens on the signature move: the
frame splits into a 3x3 grid while it pans and zooms out, white cells blink on one by one, then come two burnt-orange
frames, one negative frame and one blur frame. Each sentence gets one b-roll set-up that pictures what is being
said, held for 1.5-3 s, with rests of plain face and small captions in between. Captions appear one word at a time:
small thin white words, with one key word per line set big. Everything that moves has motion blur. Hard cuts get
one negative frame. Pictures arrive as soft white rectangles that fill in. Neutral greys, white and black carry it,
and red is the only accent.

## What went wrong before (read this first)

These came from a real user across six versions of one intro. Each line cost a rejected render, so take it as it stands:

- **Too much is worse than too little, but "too little" was also rejected.** v1 put a new graphic on nearly every
  second: phone mockups, tile walls, pills, ten grid flashes. It was called "cognitive overload… doesn't look premium".
  v2 swung to restraint with almost no b-roll and was rejected for that. What worked: **one set-up per sentence**,
  each clean and composed, with plain-face rests between them, and grid flashes only at the opening and the 3-4
  big section changes.
- **Ideas were fine; execution was the problem.** "Your ideation was great, but the execution was not so great…
  executed very randomly." The craft layer (below and `references/techniques.md`) is what fixed it. Do not ship
  set-ups without it.
- **The user named the craft they missed:** motion blur, side blur, zoom in and zoom out, fast cuts, match cuts,
  artistic b-roll and image placement, blending difference, transitions. If one of these is missing from a cut,
  you are not done.
- **No synthesised sound effects.** The user called them bad and adds their own. Deliver voice + music, and also
  a voice-only file. Add effects only if they ask.
- **Keep every version.** Never overwrite a delivered file. A new version gets a new name (`_v6b`), and the source
  of each version is copied too (`film_v6.js`).
- **Users pick scenes across versions** ("this was good in v1, this in v2…"). Keep old set-ups reusable so you can
  combine them.

## Inputs to collect

1. **The take**: a talking-head .mp4, plus which part is the intro. Ask the user if it isn't clear.
2. **Format**: 16:9 (YouTube) by default. For 9:16, keep key content out of the bottom ~25% and away from the
   right-edge buttons.
3. **Pictures for the b-roll**: the user's own examples (their reels, screenshots, product screens, a thumbnail).
   Real material beats generic mock UI every time.
4. **A reference reel, if they have one.** Study it at 25 fps (every frame) around the moments they like before
   building anything (`references/style-analysis.md` shows how). Never put another creator's frames in the
   deliverable.
5. **Music**: a licensed track (for example Mixkit), sitting 8-16 dB under the voice.

## Workflow

Run all commands from the film folder (`films/<name>/`). Setup and troubleshooting are in `references/pipeline.md`.

**1. Probe and transcribe.** `ffprobe` the take, then
`python scripts/transcribe.py take.mp4 build/take --model small --lang hi` (use any language code). This gives word
timings (`build/take.words.txt`) and an SRT file. Automatic transcripts get names, brands and slang wrong, so write
the caption words yourself from the timings and list the lines you're unsure of in your reply.

**2. Cut out the speaker.** `python scripts/matte.py take.mp4 rvm_mobilenetv3_fp32.torchscript assets` writes
`assets/raw/NNNN.jpg` and `assets/cut/NNNN.webp` (about 0.3 s per frame on CPU, so run it in the background).
Extract each showcase clip to `assets/reels/<name>/001.jpg…090.jpg` (see pipeline.md). Find where the face sits
on the 1920x1080 stage: that point (between the eyes) is `HX, HY`.

**3. Make the beat map before writing any code.** List the sentences with their times. For each one, decide:
- **The set-up** that pictures it. The catalogue is in `references/setups.md`: what each set-up is for, its
  layout numbers, and the template block that draws it.
- **How you enter it**: a zoom match cut, a negative-frame cut, a grid flash, or a plain cut on a beat.
- **The key word** that goes big.

Rules of thumb:
- Open on the product or the payoff (the examples fanning out), never on text alone.
- Each set-up gets 1.5-3 s, and one idea per set-up.
- After every 2-3 set-ups, rest on plain face and captions.
- Use the grid flash only at the opening, the 3-4 biggest section changes and the end.
- Close on the promise, then a grid flash.

Write the map into the reply or a note, because the user will refer to scenes by what they show.

**4. Build the film from the template.** Copy `template/` to the film folder and set the CONFIG at the top of
`film.js`: `DUR`, `NV`, `HX/HY`, the caption table `PH`, the scene times, and the pictures each set-up uses. The
template is a finished, approved 28.6 s intro, so every set-up and every piece of craft in it is working code you
can copy, re-time and recombine. Keep its helpers as they are (`mv`, `fly`, `wfl`, `camT`, `zoomT`, `gridAt`,
`rootFx`), and the rule that one-frame effects use `tq`, not `t` (explained below).

**5. Check every frame before rendering.** Run `node scripts/snap.mjs build/f15 0.2 range:0:<DUR>:0.0667`, tile the
frames with `sh scripts/sheet.sh`, and look at all of them (about 48 per sheet). Look for:
- empty frames or empty containers;
- something popping in a frame late, or vanishing a frame early (make it fly off instead);
- text clipped or sitting under the head;
- a caption or card overlapping the face;
- an inverted frame of an empty page, which shows as a black frame;
- smeared copies of elements (from CSS `backdrop-filter`: don't use it);
- stray cursors or half-finished moves.

Fix what you find and snap again. Checking one frame per beat is not enough: glitches live between the beats.

**6. Mix the audio.** Mix the voice (a high-pass at 80 Hz, gentle compression, then levelled) with the music, ducked
under the voice by a sidechain compressor, into `build/final.wav`, at about -14 LUFS with a peak below -1 dBFS. Also
make a voice-only track. Commands are in pipeline.md. Don't add effects unless the user asks.

**7. Render.** `node scripts/render.mjs 2` writes `build/film.mp4`, with `final.wav` muxed in. A 30 s film takes
about 9 minutes with 2 workers. Start it as its own process (PowerShell `Start-Process`, or `nohup … &`), not a job
inside the agent session, or it dies when the session does. On laptops, watch the temperature and stop above 90 °C.

**8. Scan and measure.** `python scripts/spikes.py build/film.mp4` lists every sudden picture jump. Each one must
be a planned cut, flash, pop or fast hand gesture; anything else is a bug. Measure loudness with
`ffmpeg -i film.mp4 -af ebur128=peak=true -f null -`.

**9. Deliver and report.** Copy the files to `deliver/<name>_vN_16x9.mp4` and `_vN_voice-only_16x9.mp4`, plus a
storyboard sheet and `CREDITS.txt`. In the reply, say plainly:
- what you checked (frames at 15 fps, the scan, loudness) and what you didn't (you can't hear the audio);
- everything invented: labels, handles, chat text, "Part 1-6" tags, mock results. Put these in CREDITS.txt too.

Never post or upload the film anywhere unless the user asks.

## The craft layer (summary; full detail with code in `references/techniques.md`)

| Technique | Rule |
|---|---|
| Negative cut | 1 inverted frame on a hard cut, sometimes followed by 1 blur frame. Never on an empty page. |
| White pop-in | Each picture shows 2 frames as a soft white rectangle, then fades to the image over about 0.1 s. |
| Motion blur | Directional blur matched to how far a thing moved since the last frame; camera zooms blur with their speed. |
| Zoom match cut | The full frame shrinks into a card (or grows back) in 0.2-0.24 s with ease-in-out, and the face stays put. |
| Tall card | A portrait card grows fast on white (0.30 to 0.47 scale in 0.35 s) while words push in from its side. |
| Collage | Pictures land behind the cut-out head at different depths: near ones big and sharp, edge ones small and blurred. |
| Grid build | On a dark wall of blurred thumbnails, one 3x3 cell fills per word (labelled), then the cells dim and a big word lands. |
| Red flicker | Red, white, red, white, then red, one frame each, then hold. Pictures go dark-red duotone. A black frame before a red cut-out. |
| Glitch strip | A teal, sideways-shifted strip of the frame across the eyes, jittering for about 0.5 s on a key word. |
| Punch-in | A jump cut to a tighter framing (scale ×1.12-1.15) mid-section, with 1 blur frame. |
| Grid flash | Thin third-lines plus 3-5 white cells blinking in random order over about 0.4 s, at big changes only. |
| Side blur | Blur the edge pictures themselves (2-7 px by distance from the centre). CSS backdrop-filter leaves smeared copies in headless renders. |

**Time one-frame effects on the output frame.** The renderer blends two sub-frames per output frame, which gives a
little natural motion blur. An effect that lasts exactly one frame (a negative frame, a black frame, a flicker) or a
hard scene change, timed on raw `t`, covers only one of the two sub-frames. It then renders as a grey half-blend or
a one-frame cross-fade. The template computes `tq = Math.round(t * FPS) / FPS + 1e-4` and uses it for those effects
and for picking the scene. Keep `t` for continuous motion.

## Captions

- Write the words yourself from the timings, one phrase per sentence chunk: `{ a, b, x, y, al, dark, w: [[word, time, key?]] }`.
- Small words (40 px, Inter 400) go before the key word on one line. The key word (112 px, Inter 500) sits under them,
  and the rest follow under the key word. Each word springs up and unblurs over about 0.15 s, starting at its spoken time.
- Place captions next to the head or over a calm area, not always at the bottom. Use dark text on white set-ups and
  white text with a soft shadow on footage.
- One key word per sentence at most. On the last line, the key word gets a dark highlight box.

## References

- `references/techniques.md`: every craft technique, with timings, numbers and the code that does it.
- `references/setups.md`: the b-roll set-up catalogue, what each is for, its layout, and the template block.
- `references/pipeline.md`: install, folder layout, every command, audio mix, troubleshooting.
- `references/style-analysis.md`: how to study a reference reel, and what this style's reference does, measured.
- `template/`: the working film (index.html, film.js, fonts). `scripts/`: matte, transcribe, snap, sheet, render, spikes.
