"""Find sudden picture jumps in a rendered film (glitch scan). Every jump should be a planned cut, flash or pop.

  python spikes.py <film.mp4> [--k 4]

Decodes at 160x90 grey, measures the mean change between frames, and prints frames whose change is k times
the local median. Go through the list: a spike you did not plan (a stray layer, an empty frame, a card that
pops a frame late) is a bug. Fast hand gestures in the footage also show up; those are fine.
"""
import argparse, subprocess
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('film'); ap.add_argument('--k', type=float, default=4.0); a = ap.parse_args()
W, H = 160, 90
fps = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', a.film]).decode().strip()
n_, d_ = fps.split('/'); fps = float(n_) / float(d_)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', a.film, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
out = []
for i, v in enumerate(d):
    loc = np.median(d[max(0, i - 15):i + 16]) + 0.5
    if v > a.k * loc and v > 6: out.append((i + 1, v, loc))
for f, v, loc in out: print(f'  t={f / fps:6.2f}s  frame {f:4d}  change {v:5.1f} vs local {loc:4.1f}')
print(len(out), 'spikes in', len(fr), 'frames')
