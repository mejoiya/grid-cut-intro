# grid-cut-intro

**A Claude skill that edits a raw talking-head take into a premium, fast-cut intro**: a 3x3 grid-flash opening,
a sharp cut-out speaker over a soft background, word-by-word captions, one b-roll set-up per sentence, and the craft
that makes it look professional. That means negative-frame cuts, white pop-ins, motion blur, zoom match cuts, red
flicker, a glitch strip and punch-ins.

You give Claude your clip. It writes the edit as code (an HTML/JS film), checks every frame, and renders an MP4.

![The opening: grid flash, pan and zoom-out, the examples fan out like cards behind the speaker, then a zoom out to a card with a phone scrolling the feed](docs/hero.gif)

<sub>Every visual on this page is from one 28.6 s intro made with this skill: a Hinglish opener for a tutorial on making AI horror reels.</sub>

---

## The whole intro at a glance

![Timeline: 16 set-ups across 28.6 s, with markers for grid flashes, zoom match cuts, negative-frame cuts, punch-ins and flickers](docs/anatomy.png)

![Storyboard: one frame per beat of the finished film](docs/storyboard.jpg)

## The techniques

| | |
|---|---|
| ![grid opening](docs/grid-open.gif) | **Grid opening.** The frame splits into thirds while the camera pans and zooms out. White cells blink on one by one, then come two burnt-orange frames, one negative frame and one blur frame. |
| ![zoom match cut](docs/zoom-match-cut.gif) | **Zoom match cut.** The full shot shrinks into a card in 0.24 s with speed blur, the face stays put, and the phone slides in with motion blur. |
| ![tall card](docs/tall-card.gif) | **Tall card.** A portrait card grows fast on white while the words push in from its side, then it zooms back to full screen. |
| ![collage](docs/collage.gif) | **Collage behind the head.** Pictures pop in white and fly in behind the speaker: near ones sharp, edge ones blurred (side blur). |
| ![glitch strip](docs/glitch-strip.gif) | **Glitch strip + punch-in.** A teal, sideways-shifted strip jitters across the eyes on the key word, after a jump cut to a tighter framing. |
| ![red flicker](docs/red-flicker.gif) | **Result card + red flicker.** A card pixelates, the ✕ lands, the page flickers red, white, red, then a black frame before the cut-out on red. |
| ![neon](docs/neon-flicker.gif) | **Neon flicker-on.** Glow text turns on like a tube over a soft face. |
| ![grid build](docs/grid-build.gif) | **Grid build.** One cell per word on a dark wall of thumbnails, then the cells dim and the big word lands. |

**One-frame details, frame by frame:**

Negative-frame cut: the red set-up, one fully inverted frame, then the new shot.
![negative cut frames](docs/negative-cut.jpg)

White pop-in: the picture on the right arrives as a soft white rectangle, then fills.
![white pop-in frames](docs/white-popin.jpg)

Red flicker: red, white, red, white, red, one frame each.
![red flicker frames](docs/red-flicker-frames.jpg)

## What's inside

```
SKILL.md                     the method: workflow, the craft layer, captions, lessons from rejected versions
references/techniques.md     every technique with numbers and code
references/setups.md         16 b-roll set-ups: what each is for, layout, the code block that draws it
references/pipeline.md       install, commands (transcribe, cut-out, render, audio mix), troubleshooting
references/style-analysis.md how to study a reference reel frame by frame, and what this style's reference does
template/                    the working film: index.html + film.js (a finished, approved intro) + fonts
scripts/                     matte.py (cut-out), transcribe.py, snap.mjs, sheet.sh, render.mjs, spikes.py
docs/                        the visuals on this page
```

## Install

For Claude Code, clone into your skills folder:

```bash
git clone https://github.com/mejoiya/grid-cut-intro ~/.claude/skills/grid-cut-intro
# or for one project: <project>/.claude/skills/grid-cut-intro
```

For the Claude apps, download the repo as a zip and upload it where you manage your skills.

**Requirements** (on the machine that renders):
- Node 18+ with Playwright (`npm i playwright && npx playwright install chromium`)
- ffmpeg
- Python 3.10+ with `faster-whisper torch numpy pillow`
- The Robust Video Matting model `rvm_mobilenetv3_fp32.torchscript` (download it from
  [PeterL1n/RobustVideoMatting](https://github.com/PeterL1n/RobustVideoMatting); it is not bundled)

## Use

Just ask:

> Edit the intro of `~/Downloads/my_take.mp4` (the first 30 seconds) in the grid-cut style. My example reels are in `~/Downloads/examples/`. 16:9 for YouTube.

> Here's a reel I love (`ref.mp4`). Study its editing frame by frame and make my intro like it.

Claude will:
1. transcribe the take and cut out the speaker;
2. plan one set-up per sentence and show you the plan;
3. build the film and check every frame at 15 fps;
4. render it, scan for glitches and measure loudness;
5. hand you a version with music and a voice-only version (add your own sound effects).

Earlier versions are kept, and anything invented (labels, chat text, mock results) is listed in `CREDITS.txt`.

## Notes

- One render of a 30 s 1080p film takes about 9 minutes on a laptop with 2 workers. Renders run as their own
  process, and the skill tells Claude to watch the temperature.
- The style was learned from a creator-portfolio reel. No frames from it are included here; only measurements
  and descriptions are.
- Licence: MIT for the code and text. The fonts are OFL. The footage in `docs/` is the author's own and is here only
  to show what the skill does.
