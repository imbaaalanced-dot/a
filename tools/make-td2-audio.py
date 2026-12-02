#!/usr/bin/env python3
"""Render original TD2 audio. Requires NumPy, SciPy and FFmpeg with libmp3lame."""
import argparse
import hashlib
import pathlib
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = pathlib.Path(__file__).resolve().parents[1] / "dist/assets/audio"
RATE = 24000


class Sound:
    def __init__(self, duration, name):
        self.data = np.zeros(round(RATE * duration))
        self.rng = np.random.default_rng(int.from_bytes(hashlib.sha256(name.encode()).digest()[:8]))

    def layer(self, at, duration, volume, frequencies=(150,), noise=None, attack=.006,
              decay=4, bend=0, ratios=(1, 2.01, 3.17), weights=(1, .32, .12)):
        start = round(at * RATE)
        size = min(round(duration * RATE), len(self.data) - start)
        if size <= 0:
            return
        t = np.arange(size) / RATE
        envelope = (1 - np.exp(-t / attack)) * np.exp(-decay * t / duration)
        envelope *= np.minimum(1, (size - np.arange(size)) / max(1, RATE * .025))
        signal = np.zeros(size)
        if noise:
            signal += sosfilt(butter(2, noise, btype="bandpass", fs=RATE, output="sos"), self.rng.normal(0, 1, size))
        for frequency in frequencies:
            phase = 2 * np.pi * frequency * (t + .5 * bend * t * t / duration)
            for ratio, weight in zip(ratios, weights):
                signal += weight * np.sin(phase * ratio + self.rng.uniform(-np.pi, np.pi)) * np.exp(-ratio * t / duration)
        self.data[start:start+size] += volume * envelope * signal

    def write(self, name, stereo=False, peak=.64):
        dry = self.data
        channels = []
        for delays in ((.043, .081, .134), (.033, .097, .149))[:2 if stereo else 1]:
            mix = dry.copy()
            for delay, gain in zip(delays, (.17, .11, .073)):
                offset = round(delay * RATE)
                mix[offset:] += dry[:-offset] * gain
            channels.append(mix)
        pcm = np.stack(channels, axis=1)
        fade = min(round(RATE * .045), len(pcm) // 2)
        pcm[:fade] *= np.linspace(0, 1, fade)[:, None] ** .5
        pcm[-fade:] *= np.linspace(1, 0, fade)[:, None]
        pcm *= peak / max(.001, np.max(np.abs(pcm)))
        target = ROOT / (name + ".mp3")
        target.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "s16le",
                        "-ar", str(RATE), "-ac", str(len(channels)), "-i", "pipe:0",
                        "-codec:a", "libmp3lame", "-b:a", "64k" if stereo else "40k",
                        "-map_metadata", "-1", str(target)], input=(pcm * 32767).astype("<i2").tobytes(), check=True)


def heroes():
    durations = dict(step=.27, shot=.44, impact=.55, hurt=.44, dodge=.52, ability=1.15, burst=.85, defeat=1.25)
    for hero in ("marcel", "kim"):
        staff = hero == "marcel"
        for event, duration in durations.items():
            for variant in range(2 if event in {"step", "shot", "impact"} else 1):
                name = f"heroes/{hero}-{event}" + ("-b" if variant else "")
                sound = Sound(duration, name)
                if event == "step":
                    sound.layer(0, .13, .52, (91 if staff else 134,), (180, 640), bend=-.45)
                    sound.layer(.028, .16, 1, (), (480, 2450 + 300 * variant), decay=6)
                    sound.layer(.08, .11, .52, (), (1600, 5100), decay=7)
                elif event == "shot" and not staff:
                    sound.layer(0, .16, .6, (248 + 28 * variant,), (750, 2500), bend=-.5)
                    sound.layer(.025, .32, .93, (), (1000, 5500), attack=.018, decay=4)
                elif event == "shot":
                    sound.layer(0, .24, .52, (183 + variant * 21, 278), (640, 2100), attack=.012, bend=.8)
                    sound.layer(.036, .31, .26, (387, 517), (1700, 4300), bend=-.14)
                elif event == "impact":
                    sound.layer(0, .36, .72, (152, 404) if staff else (116,), (200, 1900), bend=-.48)
                    sound.layer(.025, .27, .61, (), (1800, 6900 if staff else 4100), decay=7)
                elif event in {"hurt", "defeat"}:
                    for delay, pitch in ((0, 102), (.10, 79), (.28, 63))[:3 if event == "defeat" else 2]:
                        sound.layer(delay, duration * .7, .52, (pitch * (1 if staff else 1.38),), (120, 970), bend=-.33)
                    sound.layer(.032, duration * .51, .93, (), (470, 3400), attack=.029)
                elif event == "dodge":
                    sound.layer(0, .30, .65, (), (295, 1540 if staff else 2850), attack=.032)
                    sound.layer(.16, .27, .80, (88 if staff else 127,), (310, 2400), bend=-.45)
                else:
                    for i, pitch in enumerate((146, 219, 293, 349) if staff else (110, 165, 247, 293)):
                        sound.layer(.07 * i, duration * .7, .34, (pitch,), (440, 2900), attack=.04, bend=.16 if staff else -.12)
                    sound.layer(.02, duration * .67, .69, (), (210, 5100), attack=.034)
                sound.write(name, peak=.54 if event == "step" else .62)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("group", choices=["heroes"])
    args = parser.parse_args()
    globals()[args.group]()
