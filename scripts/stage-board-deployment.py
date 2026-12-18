#!/usr/bin/env python3
"""Stage a committed board package with an explicit public asset allowlist."""
import io
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
ASSETS = ("public/images/brand/cobranova-logo.svg",)
INPUTS = (
    "src", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "next.config.ts",
    "tsconfig.json", "docs/asset-inventory.json", *ASSETS,
)
PUBLIC_ROUTES = {
    "src/app/(entry)/page.tsx",
    "src/app/icon.svg",
}

ref = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
commit = subprocess.check_output(
    ["git", "rev-parse", "--verify", "--end-of-options", ref + "^{commit}"], cwd=REPO, text=True,
).strip()
archive = subprocess.check_output(["git", "archive", commit, "--", *INPUTS], cwd=REPO)

with tarfile.open(fileobj=io.BytesIO(archive)) as bundle:
    members = [
        member for member in bundle
        if member.isfile() and member.name not in PUBLIC_ROUTES
        and not member.name.startswith("src/app/[locale]/(public)/")
    ]
    names = {member.name for member in members}
    if not set(ASSETS).issubset(names) or "src/members/board-package.ts" not in names:
        raise SystemExit("The selected revision is missing board deployment files.")
    if {name for name in names if name.startswith("public/")} != set(ASSETS):
        raise SystemExit("The deployment contains an asset outside the allowlist.")
    output = Path(tempfile.mkdtemp(prefix="cobranova-board-"))
    bundle.extractall(output, members=members)

(output / "src/members/board-package.ts").write_text("export const boardPackage: boolean = true;\n")
print(output)
