#!/usr/bin/env python3
"""Check CobraNova delivery files against the production inventory."""

import argparse
import shutil
from pathlib import Path

from asset_inventory import ROOT, delivery_paths, load_inventory, problems


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT / "public", help="delivery root to inspect")
    parser.add_argument("--strict", action="store_true", help="fail if any required asset is missing")
    parser.add_argument("--existing-only", action="store_true", help="check the inventory files marked existing")
    parser.add_argument("--asset", action="append", default=[], metavar="ID", help="check only the given ID, repeatable")
    args = parser.parse_args()
    inventory = load_inventory()
    selected = [asset for asset in inventory["assets"] if not args.asset or asset["id"] in args.asset]
    if set(args.asset) - {asset["id"] for asset in selected}:
        parser.error("unknown --asset ID")
    if args.existing_only:
        selected = [asset for asset in selected if asset.get("existing")]
    if not selected:
        parser.error("no inventory entries selected")
    if not args.root.is_dir():
        parser.error(f"delivery root is not a directory: {args.root}")
    if not shutil.which("ffprobe"):
        parser.error("ffprobe is required to inspect local media")
    available = invalid = missing = required_missing = optional_skipped = 0

    for asset in selected:
        paths = delivery_paths(asset)
        present = [relative for relative in paths if (args.root / relative).is_file()]

        if not present and asset.get("optional"):
            optional_skipped += 1
            continue
        if len(present) != len(paths):
            missing += 1
            required_missing += int(not asset.get("optional") or bool(present))
            if len(paths) == 1:
                print(f"MISSING   {paths[0]}")
            else:
                present_set = set(present)
                absent = [relative for relative in paths if relative not in present_set]
                print(f"MISSING   {asset['path']} ({len(absent)} frames, first: {absent[0]})")

        issues = False
        for relative in present:
            for problem in problems(args.root / relative, inventory["profiles"][asset["profile"]]):
                print(f"INVALID   {relative}: {problem}")
                issues = True
        if issues:
            invalid += 1
        elif len(present) == len(paths):
            available += 1
            tag = "PLACEHOLDER" if asset.get("placeholder") else "AVAILABLE"
            suffix = f" ({len(paths)} frames)" if len(paths) > 1 else ""
            print(f"{tag:<11} {asset['path']}{suffix}")

    print(f"{available} valid, {invalid} invalid, {missing} missing or incomplete, "
          f"{optional_skipped} optional sequences absent.")
    active_missing = any(asset.get("existing") and
                         not all((args.root / file).is_file() for file in delivery_paths(asset))
                         for asset in selected)
    return int(bool(invalid or active_missing or (args.strict and required_missing)))


if __name__ == "__main__":
    raise SystemExit(main())
