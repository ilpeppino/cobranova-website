"""Shared production inventory and metadata checks. Uses only Python's standard library and ffprobe."""

import json
import re
import struct
import subprocess
import xml.etree.ElementTree as ET
from fractions import Fraction
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = ROOT / "docs" / "asset-inventory.json"


def load_inventory():
    inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
    if inventory["version"] != 1 or inventory["publicRoot"] != "public":
        raise ValueError("Unsupported inventory version or public root.")
    profiles = inventory["profiles"]
    assets = inventory["assets"]
    ids, paths = set(), set()
    for asset in assets:
        path = PurePosixPath(asset["path"])
        if (not path.is_absolute() or ".." in path.parts or path.suffix != "." + profiles[asset["profile"]]["format"]
                or not re.fullmatch(r"/[a-z0-9/%._-]+", asset["path"]) or str(path) != asset["path"]):
            raise ValueError(f"Invalid asset path: {asset['path']}")
        template = asset["path"].replace("%04d", "") if asset.get("frames") else asset["path"]
        if "%" in template or (asset.get("frames") and (asset["path"].count("%04d") != 1 or asset["frames"] < 1)):
            raise ValueError(f"Invalid frame template: {asset['path']}")
        for relative in delivery_paths(asset):
            if relative in paths:
                raise ValueError(f"Duplicate delivery path: {relative}")
            paths.add(relative)
        if asset["id"] in ids:
            raise ValueError(f"Duplicate asset ID: {asset['id']}")
        ids.add(asset["id"])
    return inventory


def delivery_paths(asset):
    template = asset["path"].removeprefix("/")
    if asset.get("frames"):
        return [template % frame for frame in range(1, asset["frames"] + 1)]
    return [template]


def probe(path):
    process = subprocess.run(
        ["ffprobe", "-v", "error", "-protocol_whitelist", "file",
         "-show_format", "-show_streams", "-of", "json", str(path.resolve())],
        capture_output=True, text=True, timeout=15, check=True,
    )
    return json.loads(process.stdout)


def check_svg(path):
    root = ET.parse(path).getroot()
    if root.tag != "{http://www.w3.org/2000/svg}svg":
        return ["expected a standalone SVG"]
    view_box = re.split(r"[\s,]+", root.get("viewBox", "").strip())
    try:
        dimensions = [float(value) for value in view_box]
    except ValueError:
        dimensions = []
    if len(dimensions) != 4 or min(dimensions[2:]) <= 0 or not all(abs(value) < float("inf") for value in dimensions):
        return ["missing or invalid SVG viewBox"]
    for element in root.iter():
        href = element.get("href") or element.get("{http://www.w3.org/1999/xlink}href")
        if element.tag.endswith("}script") or (href and not href.startswith(("#", "data:"))):
            return ["expected a static SVG with local artwork and no external references"]
    return []


def check_glb(path):
    with path.open("rb") as stream:
        signature, version, byte_length = struct.unpack("<4sII", stream.read(12))
        if signature != b"glTF" or version != 2 or byte_length != path.stat().st_size:
            return ["expected a complete binary glTF 2.0 container"]
        length, kind = struct.unpack("<I4s", stream.read(8))
        if kind != b"JSON" or length > byte_length - 20:
            return ["invalid GLB metadata chunk"]
        model = json.loads(stream.read(length))
    if not isinstance(model, dict) or not isinstance(model.get("asset"), dict) or model["asset"].get("version") != "2.0":
        return ["expected glTF 2.0 metadata"]
    for key in ("buffers", "images"):
        entries = model.get(key, [])
        if not isinstance(entries, list) or not all(isinstance(entry, dict) for entry in entries):
            return [f"invalid GLB {key} metadata"]
        for entry in entries:
            uri = entry.get("uri")
            if uri and (not isinstance(uri, str) or not uri.startswith("data:")):
                return ["GLB references an external buffer or image"]
    return []


def check_media(metadata, profile):
    streams = metadata.get("streams", [])
    container = metadata.get("format", {})
    fmt = profile["format"]
    errors = []

    expected = {"webp": ("video", "webp"), "png": ("video", "png"),
                "mp4": ("video", "h264"), "m4a": ("audio", "aac")}[fmt]
    if len(streams) != 1 or (streams[0].get("codec_type"), streams[0].get("codec_name")) != expected:
        return [f"expected exactly one {expected[1]} {expected[0]} stream in {fmt}"]
    stream = streams[0]
    if "width" in profile:
        dimensions = (stream.get("width"), stream.get("height"))
        expected_dimensions = (profile["width"], profile["height"])
        if dimensions != expected_dimensions:
            errors.append(f"{dimensions[0]}×{dimensions[1]}, expected {expected_dimensions[0]}×{expected_dimensions[1]}")
    if profile.get("alpha") and stream.get("pix_fmt") not in {"rgba", "rgba64be"}:
        errors.append("expected an RGB PNG with an alpha channel")
    if fmt in {"mp4", "m4a"}:
        if "mp4" not in container.get("format_name", "").split(","):
            errors.append("expected an MP4-family container")
        duration = float(container.get("duration", 0))
        if not profile["minSeconds"] <= duration <= profile["maxSeconds"] + 0.06:
            errors.append(f"{duration:.2f} s, expected {profile['minSeconds']}–{profile['maxSeconds']} s")
    if fmt == "mp4":
        rate = stream.get("avg_frame_rate", "0/1")
        if rate == "0/0" or Fraction(rate) != profile["fps"]:
            errors.append(f"{rate} fps, expected {profile['fps']} fps")
        rotated = any(entry.get("rotation", 0) % 360 for entry in stream.get("side_data_list", []))
        if stream.get("pix_fmt") != "yuv420p" or stream.get("sample_aspect_ratio") not in (None, "1:1") or rotated:
            errors.append("expected yuv420p, square pixels and no rotation metadata")
    if fmt == "m4a":
        if int(stream.get("sample_rate", 0)) != profile["sampleRate"] or stream.get("channels") != profile["channels"]:
            errors.append(f"expected {profile['sampleRate']} Hz and {profile['channels']} channel(s)")
    return errors


def problems(path, profile):
    errors = []
    try:
        size = path.stat().st_size
        if size > profile["maxKiB"] * 1024:
            errors.append(f"{size / 1024:.1f} KiB exceeds {profile['maxKiB']} KiB")
            if profile["format"] in {"glb", "svg"}:
                return errors
        if profile["format"] == "svg":
            errors.extend(check_svg(path))
        elif profile["format"] == "glb":
            errors.extend(check_glb(path))
        else:
            errors.extend(check_media(probe(path), profile))
    except (OSError, ValueError, TypeError, struct.error, ET.ParseError, subprocess.SubprocessError) as error:
        detail = getattr(error, "stderr", None) or str(error)
        errors.append(f"cannot inspect file: {detail.strip()}")
    return errors
