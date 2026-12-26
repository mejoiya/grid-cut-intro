# Pipeline: install, layout, commands, troubleshooting

## Install (once)

| Need | How |
|---|---|
| Node 18+ and Playwright | `npm i playwright` then `npx playwright install chromium` (or set `CHROME_PATH` to any Chromium/Chrome headless shell) |
| ffmpeg + ffprobe | on PATH |
| Python 3.10+ | `pip install faster-whisper torch numpy pillow` |
| Matting model | `rvm_mobilenetv3_fp32.torchscript` from github.com/PeterL1n/RobustVideoMatting releases (GPL-3.0; download it, don't bundle it) |

The scripts look for `playwright`, then `playwright-core`, resolving from the skill's `scripts/` folder upwards.
Install it somewhere above that folder, or in the film folder and run the scripts from there.

## Film folder layout

```
films/<name>/
  index.html  film.js          <- copied from template/, then edited
  assets/fonts/                <- Inter + Anton (OFL), shipped in template/
  assets/raw/0000.jpg…         <- matte.py: the plain frames (background, blurred in the film)
  assets/cut/0000.webp…        <- matte.py: the speaker with alpha
  assets/reels/<name>/001.jpg… <- showcase clips, 90 frames each, 360x640 for vertical clips
  assets/thumb/…               <- single pictures (background-swap image etc.)
  build/                       <- snapshots, sheets, final.wav, film.mp4 (scratch)
  deliver/                     <- the files you hand over + CREDITS.txt
```

Keep the frames of the part you use only. Trim the take first if the intro is a slice of a longer recording:
`ffmpeg -ss <start> -to <end> -i take.mp4 -c:v libx264 -crf 14 -c:a copy intro.mp4`.

## Commands

```bash
# 1 words + srt (use small on CPU; medium can stall for many minutes)
python scripts/transcribe.py intro.mp4 build/take --model small --lang hi

# 2 cut-out (background job; prints progress every 30 frames)
python scripts/matte.py intro.mp4 /path/rvm_mobilenetv3_fp32.torchscript assets

#   showcase clips -> 90 frames each
ffmpeg -i reel1.mp4 -vf "fps=30,scale=360:-1" -frames:v 90 assets/reels/r1/%03d.jpg

# 5 every frame at 15 fps, 48 per sheet
node scripts/snap.mjs build/f15 0.2 range:0:28.6:0.0667
#   split into folders of 48 and tile each:
n=0; for f in $(ls build/f15/*.png | sort); do d=build/f15s$((n/48)); mkdir -p $d; cp $f $d/; n=$((n+1)); done
for d in build/f15s*; do sh scripts/sheet.sh $d $d.jpg 8 300; done

#   a rendered slice, to check one-frame effects for real (snapshots don't blend sub-frames)
node scripts/render.mjs 1 16.9 17.2 build/slice.mp4
ffmpeg -i build/slice.mp4 -vf "trim=end_frame=9,scale=300:-1,tile=9x1" -frames:v 1 build/slice.jpg

# 6 audio: voice + ducked music -> build/final.wav ; voice only -> build/voice_only.wav
ffmpeg -i intro.mp4 -vn -ac 1 -ar 48000 build/voice.wav
ffmpeg -i build/voice.wav -i music.mp3 -filter_complex \
 "[0:a]volume=-9dB,highpass=f=80,acompressor=threshold=-22dB:ratio=2.5:attack=5:release=120:makeup=1.5,asplit=2[v][vsc];\
  [1:a]volume=-14dB[m];[m][vsc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[md];\
  [v][md]amix=inputs=2:normalize=0,volume=2dB,alimiter=limit=0.85[o]" -map "[o]" -t 28.6 -ar 48000 build/final.wav
ffmpeg -i build/voice.wav -af "volume=-9dB,highpass=f=80,acompressor=threshold=-22dB:ratio=2.5:attack=5:release=120:makeup=1.5,volume=2dB,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85" -ar 48000 build/voice_only.wav

# 7 render (own process!)
#   PowerShell: Start-Process node -ArgumentList 'scripts/render.mjs','2' -WorkingDirectory <film> -RedirectStandardOutput build\render.log -WindowStyle Hidden
#   bash:       nohup node scripts/render.mjs 2 > build/render.log 2>&1 &

# 8 scan + loudness
python scripts/spikes.py build/film.mp4
ffmpeg -i build/film.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary

# 9 voice-only deliverable from the same picture, without re-rendering
ffmpeg -i deliver/x_v1_16x9.mp4 -i build/voice_only.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 256k -t 28.6 deliver/x_v1_voice-only_16x9.mp4
```

Use `-af apad -t <DUR>` rather than `-shortest` when muxing. `-shortest` cut a 28.6 s film to 28.53 s.

If the take's voice was recorded hot (peaks at 0 dBFS on phones), keep the `volume=-9dB` before the compressor.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| A negative frame renders grey, a hard cut renders as a dissolve | One-frame effects or scene switches timed on `t`: use `tq` (techniques §15). |
| Smeared copies of cards or phones below them | CSS `backdrop-filter` in headless Chromium. Don't use it; blur the pictures themselves. |
| A picture shows solid white in every frame | Its `.flash` layer defaults to opacity 1: set `W.fl.style.opacity = 0` when it isn't popping. |
| The phone screen is black on its first frame | The feed index is below 0 before the first scroll: clamp with `Math.max(0, …)`. |
| `REEL()` returns a broken path | Fractional frame numbers: round (`F + Math.round(a * 30)`). |
| ffmpeg `drawtext` segfaults / "Fontconfig error" | Some Windows builds: skip drawtext on sheets, or point it at a font file explicitly. |
| ffmpeg `-pattern_type glob` unknown | Windows builds: copy frames to numbered names first (`sheet.sh` does). |
| Whisper "medium" hangs for 10+ minutes | Use "small" with `vad_filter=True, condition_on_previous_text=False`. |
| The render dies halfway | It was started inside the agent session: start it as its own process. |
| The laptop overheats | 2 workers, not 4; check the GPU/CPU temperature every 20 s and stop above 90 °C. |
