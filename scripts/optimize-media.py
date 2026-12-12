#!/usr/bin/env python3
"""Create one web-ready CobraNova deliverable from a local master."""

import argparse
import os
import shlex
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from asset_inventory import ROOT, delivery_paths, load_inventory, probe, problems

IMAGE_SOURCES = {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp", ".bmp"}
VIDEO_SOURCES = {".mp4", ".mov", ".mxf", ".mkv", ".webm"}
AUDIO_SOURCES = {".wav", ".aiff", ".aif", ".flac", ".m4a", ".mp3"}


def commands(source, output, profile, quality, directory):
    base = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-n",
            "-protocol_whitelist", "file", "-i", str(source), "-map_metadata", "-1", "-map_chapters", "-1"]
    mode = profile["optimize"]
    if mode == "audio":
        bitrate = "96k" if profile["channels"] == 1 else "112k"
        return [base + ["-map", "0:a:0", "-ar", str(profile["sampleRate"]), "-ac", str(profile["channels"]),
                        "-c:a", "aac", "-b:a", bitrate, "-movflags", "+faststart", str(output)]]

    width, height = profile["width"], profile["height"]
    scale = f"scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height},setsar=1"
    if mode == "image":
        still = directory / "scaled.png"
        return [
            base + ["-map", "0:v:0", "-vf", scale, "-frames:v", "1", "-c:v", "png", "-update", "1", str(still)],
            ["cwebp", "-quiet", "-q", str(quality if quality is not None else 79), "-metadata", "none",
             str(still), "-o", str(output)],
        ]

    fps = profile["fps"]
    gop = str(fps // 2)
    return [base + ["-map", "0:v:0", "-vf", f"{scale},fps={fps},format=yuv420p", "-c:v", "libx264",
                    "-preset", "medium", "-profile:v", "high", "-level:v", "4.0", "-crf",
                    str(quality if quality is not None else 23), "-g", gop, "-keyint_min", gop, "-sc_threshold", "0",
                    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                    "-movflags", "+faststart", str(output)]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("asset", metavar="ASSET_ID")
    parser.add_argument("source", type=Path)
    parser.add_argument("--output-root", type=Path, default=ROOT / "graphics" / "review")
    parser.add_argument("--frame", type=int, help="1-based frame number for an optional sequence asset")
    parser.add_argument("--quality", type=int, help="WebP quality 1–100 or H.264 CRF 18–34")
    parser.add_argument("--dry-run", action="store_true", help="print commands without creating or changing any files")
    args = parser.parse_args()

    inventory = load_inventory()
    asset = next((entry for entry in inventory["assets"] if entry["id"] == args.asset), None)
    if not asset:
        parser.error("unknown asset ID")
    profile = inventory["profiles"][asset["profile"]]
    mode = profile.get("optimize")
    if not mode:
        parser.error("this asset is a renderer or branding deliverable. Use the original authoring tool")
    if args.quality is not None:
        bounds = {"image": (1, 100), "video": (18, 34)}.get(mode)
        if not bounds or not bounds[0] <= args.quality <= bounds[1]:
            parser.error("--quality is only supported for WebP (1–100) and H.264 (18–34)")
    if args.frame is not None or asset.get("frames"):
        if not asset.get("frames") or args.frame is None or not 1 <= args.frame <= asset["frames"]:
            parser.error(f"expected --frame between 1 and {asset.get('frames', 0)} for a sequence target")
    source = args.source.resolve()
    extensions = {"image": IMAGE_SOURCES, "video": VIDEO_SOURCES, "audio": AUDIO_SOURCES}[mode]
    if not source.is_file() or source.suffix.lower() not in extensions:
        parser.error(f"expected a local {mode} master with one of: {', '.join(sorted(extensions))}")

    output_root = args.output_root.resolve()
    destination = output_root / delivery_paths(asset)[(args.frame or 1) - 1]
    if not destination.resolve().is_relative_to(output_root):
        parser.error("delivery path escapes the output root")
    if destination.exists() or destination.is_symlink():
        parser.error(f"destination exists: {destination}")

    print(f"Deliverable: {destination}", flush=True)
    if args.dry_run:
        work = destination.parent / "<temporary>"
        for command in commands(source, work / destination.name, profile, args.quality, work):
            print(shlex.join(command))
        return 0

    tools = ("ffmpeg", "ffprobe", "cwebp") if mode == "image" else ("ffmpeg", "ffprobe")
    missing = [tool for tool in tools if not shutil.which(tool)]
    if missing:
        parser.error(f"required local tools not found: {', '.join(missing)}")
    try:
        if mode in {"video", "audio"}:
            duration = float(probe(source).get("format", {}).get("duration", 0))
            if not profile["minSeconds"] <= duration <= profile["maxSeconds"]:
                parser.exit(1, f"Trim the master to {profile['minSeconds']}–{profile['maxSeconds']} s before encoding. "
                               f"Input duration is {duration:.2f} s.\n")
        destination.parent.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(prefix=".cobranova-", dir=destination.parent) as temp:
            work = Path(temp)
            encoded = work / destination.name
            for command in commands(source, encoded, profile, args.quality, work):
                subprocess.run(command, check=True)
            issues = problems(encoded, profile)
            if issues:
                parser.exit(1, "Output rejected: " + "; ".join(issues) + "\n")
            # Publishing via a same-filesystem link refuses replacement even if another run won the race.
            os.link(encoded, destination)
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        parser.exit(1, f"Optimization failed: {error}\n")
    print(f"Validated {destination.stat().st_size / 1024:.1f} KiB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
