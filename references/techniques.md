# The craft layer, technique by technique

Each technique has three parts: what it looks like (measured from the reference at 25 fps), the numbers, and the
code in `template/film.js`. The GIF for each one is in `docs/`.

## Contents
1. Helpers everything uses (`mv`, `fly`, `wfl`, `camT`, `zoomT`)
2. Grid opening and grid flash
3. Negative cut, blur frame and the one-frame accent
4. White pop-in
5. Motion blur
6. Zoom match cut (zoom out to a card, zoom back in)
7. Tall card that grows while the words push in
8. Collage behind the head, with depth (side) blur
9. Grid build (one cell per word, then a big word)
10. Red flicker, black frame, red duotone
11. Glitch strip across the eyes
12. Punch-in jump cut
13. Neon flicker-on
14. Premium base: blurred room, sharp cut-out, grade, grain, camera that never stops
15. Timing on whole frames (`tq`)

---

## 1. Helpers

```js
// place an element by a pose function of time; blur it along its motion over the last frame
function mv(e, f, t, ex = '') {
  const a = f(t); if (!a) { hide(e); return null; }
  const b = f(t - 1 / 30);
  const m = b ? mbF(a.x - b.x, a.y - b.y, Math.abs((a.r||0) - (b.r||0)) * 7 + Math.abs((a.s??1) - (b.s??1)) * 420) : '';
  T(e, { ...a, f: [ex, a.f || '', m].filter(Boolean).join(' ') });
  return a;
}
// fly in from an offset (ox, oy) and settle in d seconds (ease-out cubic); null before a
const fly = (a, d, o, ox, oy) => t => { if (t < a) return null; const p = eo(k(t, a, d));
  return { x: o.x + ox * (1 - p), y: o.y + oy * (1 - p), r: (o.r || 0) * (0.4 + 0.6 * p), s: (o.s || 1) * (0.92 + 0.08 * p), f: o.f }; };
```

A pose is `{x, y, r, s, o, f}`, in stage pixels, degrees, scale, opacity and an extra CSS filter. Write every moving
thing as a pose function of `u` and draw it with `mv`. You then get motion blur for free, and the element hides
itself before it starts.

`camT(tx, ty, s, rad, f)` places the whole footage frame. `fullT(s, fx, fy)` gives the transform for a full-screen
framing zoomed around a point. `zoomT(t, a, d, A, B, radA, radB)` animates between two framings and blurs by speed.

## 2. Grid opening and grid flash

**Looks like:** thin white lines at the thirds split the frame into 3x3. White cells flash on a few at a time in
random order: each starts near-opaque and fades over 3-4 frames, and the whole sweep takes about 0.4 s. Underneath,
the shot pans and zooms out. The tail is one frame each of burnt orange-red, cyan negative and blur, then clean.

**Numbers (opening):**
- Camera scale from 1.36 to 1.02 in 0.6 s, ease-out, panning from (1260, 290) to the face, with blur from 7 px to
  0 over 0.4 s.
- 8 cell blinks between 0.06 s and 0.46 s; lines fade out at 0.5-0.62 s.
- Accent at 0.56 s: 2 frames `sepia(1) saturate(5) hue-rotate(-30deg) brightness(.82) contrast(1.15)`, then 1 frame
  `invert(1) hue-rotate(180deg)`, then 1 frame `blur(10px)`.

**Grid flash (big section changes only, 3-4 per film plus the end):**
- Lines at 0.8 opacity.
- 3-5 random cells blink, 0.05 s apart, starting 0.1 s before the cut.
- Optional accent 0.12 s after.

A single **cell blink** (one cell) marks a b-roll entry without the full flash.

Code: `gridAt(t)` and the `OPEN`, `FLASH` and `BLINK` tables; `accent(t)`.

## 3. Negative cut

**Looks like:** on a hard cut, the first frame of the new shot is fully inverted (skin turns cyan, white turns
black). Sometimes the next frame is blurred, and then it plays clean. The reference uses this at nearly every cut
between set-ups, and also mid-sentence on a name, as an accent.

**Rules:**
- Use it on cuts into footage or into a set-up that already has content.
- **Never invert an empty white page:** it becomes a flat black frame that reads as a dropout. If the new shot
  builds up from nothing (a card that pops in), skip the negative and let the white pop-in carry the cut.

Code: the `NEG` table `[[time, withBlurFrame]]` and `BLURF` (punch-in blur frames), applied by `rootFx(tq)` to the
whole stage, captions included (the reference inverts its text too).

## 4. White pop-in

**Looks like:** every photo, card or cell appears first as a pure white rectangle with slightly soft edges for 2
frames. It then fades to the picture over 2-3 frames. With a fly-in, the white rectangle is also motion-blurred.

```js
function wfl(W, t, a) { const d = t - a; if (d < 0) return '';
  W.fl.style.opacity = d < 2 / 30 ? 1 : Math.exp(-(d - 2 / 30) / 0.05);
  return d < 2 / 30 ? 'blur(3px)' : ''; }
// use: const ex = wfl(W, t, a); if (mv(W.c, fly(a, 0.2, pose, ox, oy), t, ex)) setImg(W.im, src);
```

`mkWin(w, h, cls, tag)` makes a picture box with an `.flash` white layer on top. A caption tag goes before the flash
in the DOM; re-append the flash after adding one.

## 5. Motion blur

CSS has no directional blur, so the template builds SVG filters (`feGaussianBlur stdDeviation="v 0"` for x and
`"0 v"` for y, v in 2-34) and picks one from the distance moved in the last frame:

```js
function mbF(dx, dy, extra = 0) { const m = (Math.hypot(dx, dy) + extra) * 0.42; if (m < 1.5) return '';
  const v = MB_LV.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
  return `url(#mb${Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'}${v})`; }
```

- Rotation and scale changes count as motion too (`|dr| * 7`, `|ds| * 420`).
- The camera's zooms use isotropic `blur()` scaled by speed (`zoomT`), up to 12-14 px at the fastest frame.
- A phone feed that scrolls gets `url(#mby11)` while it moves.
- The renderer also blends 2 sub-frames per frame, which softens all fast motion a little more.

Give every entrance a fly-in of 200-640 px in 0.2-0.26 s with ease-out. The first frames move fast and blur, and
the last ones settle sharp. That speed curve is a large part of why it reads as "edited", not "animated".

## 6. Zoom match cut

**Looks like:** the full-screen shot shrinks into a card on white (or a dark wall) in about 0.2 s, and later grows
back to full screen. The face stays roughly in place, so the eye doesn't jump, and that is the match. The
reference also cuts from a small card on white straight to full screen at the same face position.

```js
// full screen (scale 1.06) into a card at (110, 230) at scale 0.54 with 16 px corners, in 0.24 s
if (t < 2.32) zoomT(t, 2.08, 0.24, fullT(1.06), [110, 230, 0.54], 0, 16);
else camT(110, lerp(230, 210, eio(k(t, 2.32, 2.38))), lerp(0.54, 0.52, eio(k(t, 2.32, 2.38))), 16); // keep drifting
```

- The pose where the zoom ends must equal where the next move starts. A 0.004 scale jump is visible.
- When zooming back in, anything beside the card (a phone, floating reels) must **fly off** during the zoom
  (`feedBits(t, F, out)`), not vanish on the frame the zoom starts.
- Card corners: 16-20 px on screen. Shadow: `0 50px 120px rgba(0,0,0,.28), 0 8px 24px rgba(0,0,0,.18)`.

## 7. Tall card

**Looks like:** after a cut to white, a small portrait card of the speaker appears in the middle and grows fast.
The first words arrive on its left and the line grows as it speaks, like the reference's "His name's / Johannes".

```js
const sAt = u => 0.30 + 0.17 * eo(k(u, a, 0.35)) + 0.03 * k(u, a + 0.35, len - 0.35);
camT(cx - 960 * s, 540 * (1 - s), s, 0, speedBlur);
frame.style.clipPath = `inset(0px 580px 0px 580px round ${18 / s}px)`;   // 760 px wide portrait crop
pshadow: a div in #bg at the card rect carries the shadow (clip-path would clip a box-shadow)
```

The caption is right-aligned (`al: 'r'`) at the card's left edge minus about 50 px, in dark text. Leave it by
zooming back to full screen: the clip opens from 580 px to 0 while the scale rises to full.

## 8. Collage behind the head

**Looks like:** while the speaker talks, photos pop in around them one per word or two (white pop-in, short
fly-in), at varied sizes and slight tilts (±3-7°). They sit **behind** the cut-out head, in front of the blurred
room. Near ones are big and sharp; far or edge ones are smaller and blurred. That depth is the "side blur".

Layout used (stage px, 6 pictures, words at the bottom centre):

| x, y | w×h | tilt | blur | enters |
|---|---|---|---|---|
| 150, 110 | 300×533 | -5 | 0 | from the left |
| 1470, 90 | 280×498 | 6 | 0 | from the right |
| 560, 40 | 190×338 | 3 | 4 | from the top |
| 1240, 560 | 230×409 | -4 | 2 | from the bottom right |
| 300, 640 | 220×391 | 4 | 5 | from the bottom left |
| 1660, 620 | 200×356 | -7 | 7 | from the right |

The pictures live in `#behind` inside `#frame`, so they zoom with the camera. Keep them off the face and off the
caption area. Hold the collage 1-2.5 s, then leave on a negative cut or punch-in.

## 9. Grid build

**Looks like:** on a dark wall of blurred thumbnails, a 3x3 grid fills one cell per spoken word, row by row. Each
cell arrives as a white rectangle, then the picture, with a small label bottom-left. On the key word, all cells dim
(brightness 0.4, blur 2 px) and one big white word lands in the middle. Sometimes the right half splits off into a
coloured panel with a second word, as in "quantity or quality".

Numbers: cells 628x348 at `(c*640+6, r*360+6)`, 0.13 s apart. The dim takes 0.15 s, starting on the key word. Leave
the bottom row empty (wall showing) unless the list is long.

## 10. Red flicker, black frame, duotone

**Red flicker:** when the bad news lands (a red ✕ on a result), the page flickers red, white, red, white, then holds
red, one frame each. Pictures turn dark-red duotone:

```js
const DUO = 'grayscale(1) contrast(1.35) brightness(.62) sepia(1) saturate(7) hue-rotate(-38deg)';
const red = tq >= T0 && !(on(tq, T0 + 2/30, T0 + 3/30) || on(tq, T0 + 5/30, T0 + 6/30));
```

**Black frame:** cutting to the cut-out on red, the first frame has a black background, then red.

On red, a red ✕ badge becomes a white circle with a red ✕. Dark-red duotone pictures pop in behind the head.

## 11. Glitch strip

A horizontal strip about 300-360 px wide and 58 px tall across the eyes. It shows the raw frame shifted sideways by
±35 px and tinted teal (`grayscale(.5) sepia(.6) hue-rotate(140deg) saturate(1.8)`). Its position, width and shift
jitter per frame (from `hash(F)`), and it skips about 1 frame in 5. It lasts about 0.5 s on the key word. It sits
in `#slice` inside `#frame`, so it follows the camera. Use it once or twice per film.

## 12. Punch-in jump cut

Mid-section, on a new phrase, jump to a tighter framing (for example scale 1.05 to 1.17, focus 30-60 px lower)
with 1 blur frame (`BLURF`). Moving pictures stay with the frame. Use 2-4 per film on long face sections; it does
the job of "fast cut editing" without extra graphics.

## 13. Neon flicker-on

Neon text (Anton, yellow `#fff36b`, layered glows) turns on like a tube: opacity 1, .15, 1, .35, 1 over its first 5
frames. The second line, set larger, gets the same flicker plus a 1.1 to 1.0 scale settle.

## 14. Premium base

- **Room:** the raw frame at `blur(9px) brightness(.95)`, scaled 1.05.
- **Speaker:** the RVM cut-out at full sharpness on top.
- **Grade:** `saturate(.8) contrast(1.05) sepia(.08) brightness(.98)`, a warm soft-light wash at 7%, a radial
  vignette (dark 0.42 at the edges) and 7.5% overlay grain that shifts every frame.
- **Camera:** a slow push inside each section (`slow(t, a, b, s0, s1)`, about 4% per 2 s), with a new framing on
  each cut.
- **Cut-out on a flat colour** (white `#f4f3f0`, red `#c4001a`): `cutOn(color)` hides the room and adds a soft drop
  shadow under the speaker.

## 15. Timing on whole frames

`render.mjs` draws 2 sub-frames per output frame (at f ± 1/120 s) and averages them. Any effect that should cover
exactly one output frame, and any hard scene change, must be decided on the output frame:

```js
const tq = Math.round(t * FPS) / FPS + 1e-4;     // in draw(t)
if (tq < 2.08) { … } else if (tq < 4.70) { … }   // scenes
root.style.filter = rootFx(tq);                  // negative / blur / accent frames
```

Without this, a negative frame renders as a flat grey frame and a hard cut as a one-frame dissolve. Snapshots
(`snap.mjs`) won't show it, because they draw a single sub-frame. Check a rendered slice instead:
`node scripts/render.mjs 1 <a> <b> build/slice.mp4`, then tile its frames.
