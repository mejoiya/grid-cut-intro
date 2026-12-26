# B-roll set-ups

One set-up pictures one sentence. Pick it by what the sentence is doing, not by what looks cool. Times below are
from the template film (a 28.6 s Hinglish intro about AI-made horror reels). Each entry names the `draw()` block
(the letter in its comment) that draws it.

| Sentence is… | Set-up | Block |
|---|---|---|
| the hook: "these are going viral" | Cards fan out behind the hero | A |
| "you've seen these in your feed" | Shot as a card + phone scrolling the feed | C |
| a turn: "and the best part…" | Letterbox punch | D |
| a reveal about the subject | Background swap behind the cut-out | E |
| a list of steps or tools | Text list beside the shot as a card | F |
| introducing a name, tool or brand | Tall card that grows, words from its side | G |
| "you'd upload / collect / try these" | Collage behind the head | H1 |
| what someone types or asks | Chat bubbles beside the head | H2 |
| the bad result | Result card, pixelating, red ✕, red flicker | I |
| the verdict word ("bad", "never") | Cut-out on red with duotone pictures | J |
| "in this video I'll show you" | REC viewfinder frame | K |
| "step by step" | Shot as a card on the dark wall + step notes | L |
| the hype line ("and it's free") | Neon text over a soft face | M |
| many items / a series / quantity | Grid build on the dark wall | N |
| reassurance ("even if you're a beginner") | Rest: plain face + captions, one punch-in | O |
| the promise / ending | Cut-out on white, slow pull back, highlighted key word | P |

Rest between set-ups: plain face with small captions, for 1-3 s. The rests are what stop it feeling cluttered.

---

### A: Cards fan out behind the hero (0-2.08 s)
The opening. The examples (4 vertical reel frames, 470x836) start stacked behind the speaker's head, rise 150 px
and fan open like a hand of cards: tilts -36, -12, 12 and 36°, staggered 45 ms, on a spring, with a slight drift
outwards. They sit in `#behind` (between the blurred room and the cut-out) with `transform-origin: 50% 150%`, so
they pivot from below like held cards. Run the grid opening over it, and the key word ("viral") lands as the fan
settles. The user explicitly asked for this opening and asked for the cards to be big.

### C: Shot as a card + phone feed (2.08-4.70)
Zoom out (0.24 s) into a card at (110, 230), scale 0.54, on the warm white page `#f3f2ef`. A 360x740 phone slides in
from the right (640 px in 0.26 s) and scrolls real reels every 0.62 s, with y motion blur while moving. Two
floating reels (220x391 tilted 8°, 200x356 tilted -7°) pop in white and fly in from the edges, the edge one blurred
3 px. Captions sit under the card in dark text, with the key word ("feed"). Leave by zooming back in while the
phone and reels fly off right.

### D: Letterbox punch (4.70-5.68)
Back to full screen, with black bars sliding to 120 px top and bottom in 0.18 s and the camera pushing from 1.04 to
1.09. A breath before the reveal ("and the best part…").

### E: Background swap (5.68-7.62)
The room behind the cut-out becomes the subject's world: here, a horror-character image, masked in from the
right, on a dark red radial gradient, drifting slowly. It enters on a grid flash plus the accent frames. On the key
phrase ("AI ne"), punch in to scale 1.17 with the glitch strip across the eyes. The key word sits left of the head.

### F: Text list beside the shot as a card (7.62-10.76)
Zoom out into a card at (745, 270), scale 0.555, on white. The list builds on the left at x=120, one item per
mention (72 px, Inter 400, dark): each item slides 90 px in from the left with motion blur. After the items comes
a small grey lead-in ("tak sab", 40 px), then the big conclusion ("AI ne kiya.", 112 px, weight 600).

### G: Tall card (10.76-12.18)
See techniques §7. Use it for the name of a tool, a person or a brand ("ChatGPT"). Show other companies as a typed
word only, with no logos.

### H1: Collage (12.18-13.14)
Zoom from the tall card back to full screen (the clip opens), then 6 pictures land behind the head (techniques §8).
Words at the bottom centre.

### H2: Chat bubbles (13.14-14.52)
Negative cut to a tighter framing (scale 1.14 to 1.19). Blue iMessage-style bubbles (`#2b8cff`, 38 px, corners
34/34/10/34) slide in from the right at (1210, 300) and (1210, 450): a file bubble with a thumbnail and filename,
then the typed request.

### I: Result card (14.52-15.58)
White page. A 380x676 card pops in white and pixelates: the frame is drawn into a canvas at 1/10 to 1/34 of its
size and scaled up without smoothing, with a "Result" pill dropping in above. On the verdict, a red ✕ badge springs
in (scale and -40° rotation) and the page does the red flicker; the card goes duotone. Note in CREDITS that the
result is a degraded frame you made, not a real tool output.

### J: Cut-out on red (15.58-17.04)
One black frame, then the cut-out on `#c4001a`, with 3 dark-red duotone pictures popping in behind (left, bottom
and right corners). The key word ("ganda") goes right of the head. A punch-in on the second phrase.

### K: REC frame (17.04-18.28)
Negative cut. Four white corner brackets (90 px, 4 px stroke, 56 px in), a running timecode top-left and a
blinking red-dot "REC" top-right, over the full shot. It means "in this video I'll show you".

### L: Shot as a card on the dark wall + notes (18.28-20.58)
Zoom out into a card at (557, 110), scale 0.42, over the dark wall: 21 reel frames at blur 5 px, brightness 0.34.
Numbered white notes ("1 Idea", "2 Script"…) fly in alternately from left and right, 0.22 s apart, around the card.
The key words ("step by step") go under the card.

### M: Neon (20.58-21.62)
The face, blurred 14 px and darkened. The neon line builds word by word ("WOH BHI" then "WOH BHI BILKUL"), then
the big word ("FREE.", 330 px), each flickering on.

### N: Grid build (21.62-23.42)
See techniques §9. Six cells labelled "Part 1" to "Part 6", then "series" over them. Labels like these are
invented, so list them in CREDITS.

### O: Rest (23.42-26.28)
Negative + blur cut to the plain face (scale 1.12 to 1.16), small captions, then one punch-in (1.30) on the
second phrase. No graphics: the contrast makes the next beat land.

### P: Cut-out on white (26.28-28.6)
Negative cut to the cut-out on `#f4f3f0`, pulling back slowly from 1.16 to 1.04. Dark captions right of the head.
On the last key word, a dark highlight box fills behind it, and the film ends on a grid flash at 28.30.

---

## More set-ups seen in the reference (not in the template yet)

- **Split screen:** the grid on the left, then a solid navy panel on the right that flashes white, light blue,
  then navy, with a serif word ("quantity or quality").
- **Big number counting up** behind the cut-out head (followers, views).
- **Background swap with devil horns and glowing eyes** for "the person everyone fears".
- **Editor-note pills** around a card ("The cut, the graphics, the color grade").
- **Blur-to-sharp thumbnail wall** under one big word in a dark highlight box.
- **Finger countdown 3-2-1** into the video, with big numbers by the hand.
- **Nature b-roll** as the emotional payoff ("getting their weekend back").
