#!/usr/bin/env python3
"""Verify duration and the decoded wrap points of the eight scene loops."""
from array import array
import math
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1] / 'dist/assets/audio'
RATE = 24000
WINDOW = RATE // 20
LOOPS = {
    'music/menu': (16, 8),
    'music/watch': (12, 8),
    'music/battle': (16, 10),
    'music/boss': (16, 10),
    'ambient/wind': (14, 2),
    'ambient/forest': (14, 2),
    'ambient/church': (14, 2),
    'ambient/village': (14, 2),
}


def mean_power(samples):
    return sum(value ** 2 for value in samples) / len(samples)


for name, (seconds, max_level_difference) in LOOPS.items():
    source = ROOT / (name + '.mp3')
    pcm = array('f')
    pcm.frombytes(subprocess.check_output([
        'ffmpeg', '-v', 'error', '-xerror', '-i', str(source), '-f', 'f32le', '-c:a', 'pcm_f32le', 'pipe:1'
    ]))
    if sys.byteorder != 'little':
        pcm.byteswap()
    assert len(pcm) == seconds * RATE * 2, f'{name}: decoded loop length changed'
    assert max(map(abs, pcm)) < 1, f'{name}: decoded peak clips'
    head, tail = pcm[:WINDOW * 2], pcm[-WINDOW * 2:]
    difference = abs(10 * math.log10(mean_power(head) / mean_power(tail)))
    assert difference <= max_level_difference, f'{name}: 50 ms loop-level difference {difference:.2f} dB'
    steps = sorted(abs(sample - edge[index]) for edge in (head, tail) for index, sample in enumerate(edge[2:]))
    boundary = max(abs(head[0] - tail[-2]), abs(head[1] - tail[-1]))
    assert boundary <= steps[int(.99 * (len(steps) - 1))], f'{name}: join introduces a sharp sample step'

print(f'{len(LOOPS)} MP3 loops decoded with their documented length, bounded seam levels and no clipping.')
