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
    def __init__(self, duration, name, loop=False):
        self.data = np.zeros(round(RATE * duration))
        self.loop = loop
        self.rng = np.random.default_rng(int.from_bytes(hashlib.sha256(name.encode()).digest()[:8]))

    def layer(self, at, duration, volume, frequencies=(150,), noise=None, attack=.006,
              decay=4, bend=0, ratios=(1, 2.01, 3.17), weights=(1, .32, .12)):
        start = round(at * RATE)
        remaining = len(self.data) - start
        if remaining <= 0:
            return
        size = min(round(duration * RATE), len(self.data) if self.loop else remaining)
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
        layer = volume * envelope * signal
        before_end = min(remaining, size)
        self.data[start:start+before_end] += layer[:before_end]
        if self.loop and size > remaining:
            self.data[:size-remaining] += layer[remaining:]

    def write(self, name, stereo=False, peak=.64):
        dry = self.data
        channels = []
        for delays in ((.043, .081, .134), (.033, .097, .149))[:2 if stereo else 1]:
            mix = dry.copy()
            for delay, gain in zip(delays, (.17, .11, .073)):
                offset = round(delay * RATE)
                if self.loop:
                    mix += np.roll(dry, offset) * gain
                else:
                    mix[offset:] += dry[:-offset] * gain
            channels.append(mix)
        pcm = np.stack(channels, axis=1)
        if not self.loop:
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


def towers():
    for kind in ("bow", "cannon", "mage", "rift", "barracks"):
        for event in ("shot", "impact", "recruit") if kind == "barracks" else ("shot", "impact"):
            for variant in range(2):
                name = f"towers/{kind}-{event}" + ("-b" if variant else "")
                sound = Sound(.86 if kind == "cannon" else .62, name)
                if kind == "bow":
                    sound.layer(0, .13, .72, (233 + 21 * variant,), (690, 2500), bend=-.36)
                    sound.layer(.03, .29, .6, (), (1200, 6200), attack=.017 if event == "shot" else .005)
                    if event == "impact":
                        sound.layer(0, .22, .81, (124,), (260, 1450), bend=-.48)
                elif kind == "cannon":
                    shot = event == "shot"
                    if shot:
                        sound.layer(0, .17, .36, (), (1300, 6300), attack=.018)
                    sound.layer(.043 if shot else 0, .56, .98, (53 + 9 * variant,), (80, 460), bend=-.52)
                    sound.layer(.055, .38, 1.1, (), (240, 2600), decay=5)
                    sound.layer(.43, .22, .46, (337, 994), (520, 3600), ratios=(1, 1.49, 2.67))
                elif kind == "mage":
                    if event == "shot":
                        sound.layer(0, .41, .47, (236 + 16 * variant, 345), (850, 3600), attack=.032, bend=.24)
                    for i, dt in enumerate((0, .034, .075, .13, .19)):
                        sound.layer(dt, .28, .36, (580 + 191 * i + 37 * variant,), (2400, 8800),
                                    bend=-.1, ratios=(1, 1.51, 2.76), decay=6)
                elif kind == "rift":
                    sound.layer(0, .31, .75, (142 + 15 * variant, 201), (310, 2700), attack=.016, bend=.52)
                    for dt in ((.05, .13, .21) if event == "impact" else (.10, .17)):
                        sound.layer(dt, .27, .61, (318, 427), (1700, 8100), bend=-.73, decay=7)
                else:
                    if event == "recruit":
                        sound.layer(.04, .27, .52, (121 + 15 * variant, 248), (410, 1000), attack=.032, bend=-.13,
                                    ratios=(1, 1.96, 3.03), weights=(1, .52, .31))
                    for dt in ((0, .041, .081) if event == "impact" else (0, .12, .25)):
                        sound.layer(dt, .38, .56, (324 + 37 * variant, 713, 1454), (900, 6800),
                                    ratios=(1, 1.49, 2.67), decay=6)
                sound.write(name, peak=.64 if kind == "cannon" else .57)


def enemies():
    materials = {
        "spectral": ((128, 178), (240, 2120), -.32),
        "swift": ((193, 237), (730, 3900), -.46),
        "armored": ((89, 381, 807), (330, 3180), -.18),
        "ranged": ((232, 418), (680, 6100), -.52),
        "air": ((154, 301), (850, 4430), .22),
        "sapper": ((67, 117), (140, 2120), -.60),
    }
    for kind, (pitches, band, bend) in materials.items():
        for event, duration in (("hit", .28), ("attack", .46), ("death", .73)):
            name = f"enemies/{kind}-{event}"
            sound = Sound(duration, name)
            sound.layer(0, duration * .7, .66, pitches, band, attack=.018 if event == "attack" else .003,
                        bend=bend, ratios=(1, 1.94, 2.92))
            sound.layer(.03, duration * .78, .76, (), band, decay=5)
            if event == "death":
                sound.layer(.15, .41, .70, (pitches[0] * .53,), (98, 750), bend=-.35)
            sound.write(name, peak=.55)

    for kind, root in (("besieger", 75), ("uprooted", 57)):
        for event, duration in (("spawn", 1.92), ("warning", .91), ("phase", 1.5), ("death", 2.2), ("attack", .67)):
            name = f"bosses/{kind}-{event}"
            sound = Sound(duration, name)
            rootRatios = (1, 2.03, 3.08) if kind == "besieger" else (1, 1.41, 2.43)
            for i, dt in enumerate((0, .14, .35) if event != "attack" else (0, .07)):
                pitch = root * ((1, 1.25, 1.5)[i] if event in {"warning", "phase"} else (1, .84, .66)[i])
                sound.layer(dt, duration * .76, .68, (pitch, pitch * 1.51), (118, 1300),
                            attack=.022 if event == "attack" else .062, bend=-.33 if event == "death" else .04,
                            ratios=rootRatios, weights=(1, .43, .23), decay=2.7)
            sound.layer(.014, duration * .73, .86, (), (196, 2750), attack=.022, decay=3.5)
            sound.write(name, peak=.68)


def events():
    cues = {
        "game-start": (1.2, (147, 220, 294), (230, 1600), 3),
        "wave-launch": (.85, (67, 55), (85, 870), 2),
        "wave-cleared": (1, (196, 247, 294), (360, 2900), 3),
        "tower-build": (.72, (93, 62, 128), (185, 2100), 3),
        "tower-upgrade": (.85, (155, 281, 430), (410, 4100), 3),
        "tower-sell": (.64, (420, 281, 219), (820, 3900), 3),
        "enemy-die": (.69, (169, 105), (188, 1230), 2),
        "boss-spawn": (1.6, (55, 82, 116), (130, 940), 3),
        "boss-loot": (1.26, (175, 261, 349, 523), (530, 4900), 4),
        "hero-hurt": (.46, (108, 80), (140, 2400), 2),
        "monument-hit": (.76, (64, 46, 67), (130, 1470), 3),
        "loot-pickup": (.29, (376, 581), (1500, 4200), 2),
        "loot-item": (.68, (243, 368, 511), (950, 4900), 3),
        "dodge": (.49, (), (420, 3480), 2),
        "victory": (1.46, (131, 196, 262, 330), (270, 3200), 4),
        "defeat": (1.53, (123, 98, 65), (130, 1400), 3),
        "ui-click": (.19, (258,), (690, 2300), 1),
        "ui-toggle": (.32, (228, 342), (740, 3300), 2),
    }
    for event, (duration, pitches, band, strokes) in cues.items():
        name = f"{'ui' if event.startswith('ui-') else 'combat'}/{event}"
        sound = Sound(duration, name)
        for stroke in range(strokes):
            pitch = (pitches[stroke % len(pitches)],) if pitches else ()
            sound.layer(duration * .14 * stroke, duration * .7, .74 if stroke == 0 else .44, pitch, band,
                        attack=.012 if duration > .4 else .005, decay=4 + stroke * .35,
                        bend=-.3 if stroke == 0 else -.10, ratios=(1, 1.53, 2.67))
        sound.layer(.03, duration * .79, .55, (), band, attack=.018)
        sound.write(name, peak=.53 if event.startswith("ui") else .63)


def music():
    # A shared D-minor motif, arranged as chamber plucks, low strings, horn and hide drum.
    scores = {
        "watch": (12, 1.5, (146.83, 220, 174.61, 130.81, 146.83, 196, 155.56, 110)),
        "menu": (16, 1, (146.83, 174.61, 220, 261.63, 220, 174.61, 130.81, 146.83)),
        "battle": (16, .5, (146.83, 220, 155.56, 174.61, 146.83, 196, 130.81, 220)),
        "boss": (16, .5, (73.42, 110, 77.78, 103.83, 73.42, 116.54, 87.31, 77.78)),
        "victory": (5.5, .52, (146.83, 220, 261.63, 293.66, 349.23, 293.66, 220, 293.66)),
        "defeat": (6, .59, (146.83, 130.81, 116.54, 110, 98, 87.31, 73.42, 73.42)),
    }
    for cue, (duration, beat, notes) in scores.items():
        name = "music/" + cue
        sound = Sound(duration, name, loop=cue not in {"victory", "defeat"})
        combat = cue in {"battle", "boss"}
        for n in range(round(duration / beat)):
            root = notes[n % len(notes)]
            sound.layer(n * beat, 1.32 if combat else 2.1, .27, (root, root * 1.498),
                        attack=.014, decay=4.5, ratios=(1, 2.001, 3.009, 4.12), weights=(1, .49, .19, .06))
            if n % 4 == 0:
                sound.layer(n * beat, 3.1, .39, (root * .50, root * .749),
                            (115, 690), attack=.29, decay=1.5, ratios=(1, 2.01, 3.04), weights=(1, .28, .17))
            if combat and n % 2 == 0:
                sound.layer(n * beat, .51, .51 if cue == "boss" else .36, (57,), (95, 530),
                            attack=.006, decay=5.1, bend=-.24)
            if combat and n % 4 == 3:
                sound.layer(n * beat, .35, .39, (), (390, 3200), decay=5)
        if sound.loop:
            # A sustained tonic carries the end of the phrase into the next downbeat.
            sound.layer(duration - .95, 2.1, .48 if combat else .312, (notes[0] * .5,),
                        attack=.24, decay=.55, ratios=(1, 2, 3), weights=(1, .2, .08))
        sound.write(name, stereo=True, peak=.56)


def ambient():
    for scene, band in (("wind", (75, 920)), ("forest", (220, 2650)),
                        ("church", (130, 1700)), ("village", (210, 1920))):
        duration = 14
        name = "ambient/" + scene
        sound = Sound(duration, name, loop=True)
        for i in range(7):
            sound.layer(2 * i, 4.2, .60 if scene in {"wind", "forest"} else .45, (), band,
                        attack=.85, decay=1.6)
            if scene == "forest":
                sound.layer(2 * i + .47, 1.26, .31, (), (1250, 6700), attack=.24, decay=2.8)
        if scene == "church":
            for at in (3.4, 6.7, 10.1):
                sound.layer(at, 3.5, .47, (168,), (340, 1070), attack=.06, decay=2.4,
                            ratios=(1, 1.51, 2.32, 2.96, 4.18), weights=(1, .53, .42, .24, .12))
        if scene == "village":
            for at in (3.2, 3.8, 4.5, 9.1, 10.0):
                sound.layer(at, .56, .42, (122, 318, 542), (650, 3100),
                            attack=.023, decay=5.7, ratios=(1, 1.58, 2.36))
        sound.write(name, stereo=True, peak=.44)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("group", choices=["heroes", "towers", "enemies", "events", "music", "ambient"])
    args = parser.parse_args()
    globals()[args.group]()
