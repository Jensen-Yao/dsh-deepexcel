#!/usr/bin/env python3
"""Install this skin into the dsh skin-center and refresh its provenance hashes.

The skin-center only runs hooks.mjs when the sha256 values recorded in
dsh-market.provenance.json match the bytes on disk, and those hashes are taken
over raw bytes. A checkout with CRLF line endings therefore yields a skin whose
hooks are refused. This installer is the single source of truth: it normalises
text assets to LF, hashes exactly what it writes, and rewrites the provenance
file to match.

    python tools/install.py                  # install as the published id
    python tools/install.py --id deepcel-dev # install side by side for testing
    python tools/install.py --check          # only report hash mismatches
"""
import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

TEXT_ASSETS = ("skin.json", "skin.css", "patches.css", "hooks.mjs")
COPY_ASSETS = ("LICENSE", "NOTICE", "README.md")
PREVIEW_ASSETS = ("preview/light.webp", "preview/dark.webp")
MARKET_SOURCE = "https://dsh-market.com"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lf(data: bytes) -> bytes:
    return data.replace(b"\r\n", b"\n")


def dsh_home() -> Path:
    return Path(os.environ.get("DSH_HOME") or Path.home() / ".dsh")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--id", help="install under another skin id (the manifest id is rewritten to match)")
    parser.add_argument("--home", default=str(dsh_home()), help="dsh home directory (default: $DSH_HOME or ~/.dsh)")
    parser.add_argument("--check", action="store_true", help="report provenance mismatches in the repo and exit")
    args = parser.parse_args()

    source = Path(__file__).resolve().parent.parent
    manifest = json.loads((source / "skin.json").read_text(encoding="utf-8"))
    target_id = args.id or manifest["id"]

    blobs: dict[str, bytes] = {}
    for name in TEXT_ASSETS:
        blobs[name] = lf((source / name).read_bytes())
    for name in COPY_ASSETS + PREVIEW_ASSETS:
        path = source / name
        if path.exists():
            blobs[name] = path.read_bytes()

    if target_id != manifest["id"]:
        manifest["id"] = target_id
        blobs["skin.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")

    provenance_path = source / "dsh-market.provenance.json"
    provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
    hashed = [name for name in TEXT_ASSETS if name != "dsh-market.provenance.json"] + list(PREVIEW_ASSETS)
    expected = {name: sha256(blobs[name]) for name in hashed if name in blobs}
    mismatches = [name for name, digest in expected.items() if provenance.get("files", {}).get(name) != digest]

    if args.check:
        for name in mismatches:
            print(f"provenance stale: {name} ({provenance.get('files', {}).get(name, 'missing')}) -> {expected[name]}")
        print("provenance is in sync" if not mismatches else f"{len(mismatches)} file(s) out of sync")
        return 1 if mismatches else 0

    if target_id == manifest.get("id") and not args.id:
        # Published id: keep the repo's provenance file authoritative and in sync.
        if provenance.get("id") != manifest["id"] or provenance.get("source") != MARKET_SOURCE or mismatches:
            provenance = {"version": 1, "source": MARKET_SOURCE, "id": manifest["id"], "files": expected}
            provenance_path.write_bytes((json.dumps(provenance, indent=2) + "\n").encode("utf-8"))
            print("provenance rewritten for", ", ".join(mismatches) or "id/source")
        blobs["dsh-market.provenance.json"] = provenance_path.read_bytes()
    else:
        dev = {"version": 1, "source": MARKET_SOURCE, "id": target_id, "files": expected}
        blobs["dsh-market.provenance.json"] = (json.dumps(dev, indent=2) + "\n").encode("utf-8")

    target = Path(args.home) / "skins" / target_id
    target.mkdir(parents=True, exist_ok=True)
    for name, data in blobs.items():
        destination = target / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)

    print(f"installed {len(blobs)} file(s) -> {target}")
    for name in ("skin.json", "hooks.mjs"):
        print(f"  {sha256(blobs[name])[:16]}  {name}")
    print(f"active skin file: {Path(args.home) / 'skin-center-active.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
