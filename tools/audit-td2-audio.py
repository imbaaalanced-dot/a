#!/usr/bin/env python3
"""Check all shipped audio, and write its byte-, duration- and source inventory."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "dist/assets/audio"
INVENTORY = ROOT / "docs/AUDIO-ASSETS.csv"
GROUPS = {"towers", "heroes", "enemies", "bosses", "combat", "ambient", "music", "ui"}
USES = {
    "towers": "Turmkampf und Rekrutierung",
    "heroes": "Heldenanimation und Kampf",
    "enemies": "Gegnerangriff, Treffer oder Tod",
    "bosses": "Bosskampf und priorisierte Warnung",
    "combat": "Spiel-, Kampf- und Beuteereignis",
    "ambient": "Ortsatmosphäre",
    "music": "Musikszene",
    "ui": "Menüinteraktion",
}
PROJECT_VOICES = {
    "heroes/voice/chapter3.mp3": "Kapitel 3, historischer Dialog",
    "heroes/voice/ultimate.mp3": "Seelenruf, historischer Dialog",
}


def inspect(path):
    rel = path.relative_to(AUDIO).as_posix()
    group = rel.split("/")[0]
    assert group in GROUPS and path.suffix == ".mp3", f"Unbekannter Assetpfad {rel}"
    output = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
        "stream=codec_name,channels,sample_rate:format=duration",
        "-of", "json", str(path),
    ])
    metadata = json.loads(output)
    audio = metadata["streams"][0]
    duration = float(metadata["format"]["duration"])
    size = path.stat().st_size
    stereo = group in {"music", "ambient"}
    assert audio["codec_name"] == "mp3" and audio["sample_rate"] == "24000", rel
    assert audio["channels"] == (2 if stereo else 1), rel
    assert 0 < duration <= (18 if stereo else 15), rel
    assert size <= (150_000 if stereo else 70_000), rel
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    use = PROJECT_VOICES.get(rel, f"{USES[group]} · {path.stem}")
    source = ("Projektbestand f17bc41, Freigabe 18.11.2026 laut docs/asset-matrix-2026-11-18.md"
              if rel in PROJECT_VOICES else "TD2-Eigenproduktion, tools/make-td2-audio.py, ohne Fremdmaterial")
    return [rel, size, f"{duration:.3f}", "MP3", audio["channels"], use, source, digest]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Inventar aus den Runtime-Dateien erzeugen")
    parser.add_argument("--decode", action="store_true", help="Zusätzlich alle Dateien vollständig dekodieren")
    args = parser.parse_args()
    paths = sorted(path for path in AUDIO.rglob("*") if path.is_file())
    assert paths, "Keine Runtime-Audiodateien gefunden"
    records = [inspect(path) for path in paths]
    assert len({item[-1] for item in records}) == len(records), "Binäre Audio-Duplikate"
    size = sum(item[1] for item in records)
    assert size <= 1_600_000, f"Audio-Transferbudget überschritten ({size} Bytes)"
    if args.decode:
        for path in paths:
            subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-f", "null", "-"], check=True)
    table = io.StringIO(newline="")
    writer = csv.writer(table, lineterminator="\n")
    writer.writerow(["Datei unter dist/assets/audio", "Bytes", "Sekunden", "Format", "Kanäle", "Verwendung", "Herkunft", "SHA-256"])
    writer.writerows(records)
    if args.write:
        INVENTORY.write_text(table.getvalue(), encoding="utf-8")
    else:
        assert INVENTORY.read_text(encoding="utf-8") == table.getvalue(), "Audio-Inventar ist veraltet"
    print(f"{len(paths)} Audio-Dateien, {size} Bytes, {sum(float(item[2]) for item in records):.3f} s, Voll-Decodierung {args.decode}")


if __name__ == "__main__":
    main()
