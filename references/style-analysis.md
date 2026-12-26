# Studying a reference reel

Users often bring a reel they love and say "edit mine like this". The first attempt at this style failed because
the reel was studied at 2 frames a second. At that rate you see the set-ups (what is on screen) but miss the craft
(how it moves and cuts). The craft is what the user is reacting to.

## How to study one

1. **Contact sheets at 2-5 fps for the whole reel**: the structure, the set-ups, how often things change.
   `ffmpeg -ss 0 -t 12 -i ref.mp4 -vf "fps=5,scale=216:-1,tile=10x6" -frames:v 1 d5_0.jpg`
2. **Word timings** (`scripts/transcribe.py`): how fast they talk, where the pauses are trimmed, which word gets
   the big caption.
3. **Every frame (25 or 30 fps) around each moment the user likes** or screenshots, about 2.5 s each, 8 per row:
   `ffmpeg -ss 13.2 -t 2.56 -i ref.mp4 -vf "fps=25,scale=320:-1,tile=8x10" -frames:v 1 b.jpg`
   This shows the 1-2 frame events: negative frames, white rectangles before photos, motion-blur smears, flicker
   patterns, half-finished zooms.
4. **Measure the sound:** pause lengths, the music level under the voice (8-16 dB here), loudness
   (`ebur128`), where the hits land.
5. **Write down numbers, not adjectives:** "white cells fade over 3-4 frames, the sweep takes 0.4 s", not "fast
   grid effect".
6. **Never put the reference's frames in a deliverable or a public repo.** Describe what it does in words.

## What this style's reference does (measured)

A 92 s, 720x400 creator-portfolio reel, told in the third person, ending on a 3-2-1 finger countdown into the
main video.

- **Pace:** about 70 cuts in 92 s, so something changes every 1-2 s. 3.6 words/s while speaking; pauses trimmed
  to a 0.42 s median (0.66 s at most).
- **Base:** full-screen face in a real room, almost all the time. No floating corner cut-out.
- **Captions:** small thin white sans (about 3% of frame height), placed next to the head, one word at a time. One
  key word per line at 8-10% height, medium weight, sometimes under a smaller lead-in line.
- **Signature move: the grid.** It opens on a 3x3 split with tiles slightly out of line and white cells blinking
  in random order. It returns at the main changes and inside cards.
- **Cuts:** one negative frame at nearly every set-up change; one-frame accents of burnt red, cyan negative,
  blur.
- **Pictures** always pop in as white rectangles that fill in, usually with motion blur.
- **Zooms:** the frame shrinks into a card on white or black and grows back; a small portrait card grows while
  the name is spoken.
- **Collage:** photos around and behind the head, at depth (edge ones heavily blurred).
- **Grid build:** cells fill per word ("cutting, color, graphics, sound"), then a big word over all of them; a
  split to a navy panel for "quality".
- **Red:** the only accent colour. Red duotone backgrounds and photos on drama words, red/white frame flicker,
  a black frame between red shots.
- **Glitch:** a teal displaced strip across the eyes.
- **Music** never drops out, sitting 8-16 dB under the voice. Ticks land on grid flashes. -14.2 LUFS, LRA 4.4.
- **Script shape:** a mystery hook ("the creator every editor is afraid of"), the name held back until 11 s, then
  problem, "everyone said impossible", he did it, proof in numbers, an emotional benefit, and the countdown.
