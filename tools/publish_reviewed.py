#!/usr/bin/env python3
"""Prepare an isolated, reviewable Pages commit; publish only that exact export.

The production branch contains restricted raw measurements and must never be
pushed to public main. This helper builds a fresh commit on public main from the
same allowlist used by the ZIP exporter. --publish never rebuilds the candidate.
"""
import argparse
import hashlib
import json
import pathlib
import shutil
import subprocess
import sys
from check_release import ROOT, validate

REMOTE = 'https://github.com/Xiyuche/GeoV2V.git'
STATE = ROOT / '.site-release'
CHECKOUT = STATE / 'public'
RECEIPT = STATE / 'prepared.json'

def command(args, cwd=ROOT):
    return subprocess.check_output(args, cwd=cwd, text=True, timeout=120).strip()

def digest(report):
    return hashlib.sha256(json.dumps(report['files'], sort_keys=True).encode()).hexdigest()

def remote_state():
    remote = command(['git', 'remote', 'get-url', 'origin'])
    if remote not in {REMOTE, 'git@github.com:Xiyuche/GeoV2V.git'}:
        sys.exit('Unexpected production origin; inspect before preparing a publication.')
    main = command(['gh', 'api', 'repos/Xiyuche/GeoV2V/commits/main', '--jq', '.sha'])
    pages = json.loads(command(['gh', 'api', 'repos/Xiyuche/GeoV2V/pages']))
    source = pages.get('source', {})
    if pages.get('build_type') != 'legacy' or source.get('branch') != 'main' or source.get('path') != '/':
        sys.exit('Pages source changed. Inspect current settings before publishing.')
    return main

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--prepare', action='store_true', help='Create a local candidate commit and review receipt, without pushing')
    action.add_argument('--publish', action='store_true', help='Publish the already-reviewed candidate, without rebuilding it')
    args = parser.parse_args()
    report, files = validate()
    if report['errors']:
        sys.exit('\n'.join(report['errors']))
    current_main = remote_state()
    print('Destination:', REMOTE, '→ main → https://xiyuche.github.io/GeoV2V/')
    print('Public export:', report['file_count'], 'files;', round(report['total_bytes']/1024**2, 1), 'MiB')
    if args.prepare:
        if command(['git', 'status', '--porcelain']):
            sys.exit('Commit the reviewed production changes before preparing the candidate.')
        STATE.mkdir(exist_ok=True)
        if CHECKOUT.exists():
            # This path is tool-owned and disposable; the production checkout is untouched.
            shutil.rmtree(CHECKOUT)
        CHECKOUT.mkdir()
        command(['git', 'init', '-q'], CHECKOUT)
        command(['git', 'remote', 'add', 'origin', REMOTE], CHECKOUT)
        command(['git', '-c', 'http.version=HTTP/1.1', 'fetch', '--depth=1', 'origin', 'main'], CHECKOUT)
        fetched = command(['git', 'rev-parse', 'FETCH_HEAD'], CHECKOUT)
        if fetched != current_main:
            sys.exit('Public main advanced during preparation. Rerun --prepare.')
        command(['git', 'checkout', '-q', '-b', 'codex/reviewed-pages', fetched], CHECKOUT)
        for path in CHECKOUT.iterdir():
            if path.name != '.git':
                if path.is_dir() and not path.is_symlink():
                    shutil.rmtree(path)
                else:
                    path.unlink()
        for path in files:
            destination = CHECKOUT / path.relative_to(ROOT)
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, destination)
        for key in ('user.name', 'user.email'):
            command(['git', 'config', key, command(['git', 'config', key])], CHECKOUT)
        command(['git', 'add', '--all'], CHECKOUT)
        command(['git', 'commit', '-q', '--allow-empty', '-m', 'Publish GeoV2V signature project page and research film'], CHECKOUT)
        candidate = command(['git', 'rev-parse', 'HEAD'], CHECKOUT)
        paths = command(['git', 'ls-tree', '-r', '--name-only', 'HEAD'], CHECKOUT).splitlines()
        if set(paths) != {str(p.relative_to(ROOT)) for p in files}:
            sys.exit('Prepared tree differs from export allowlist; publication blocked.')
        receipt = {'status': 'prepared-not-published', 'production_commit': command(['git', 'rev-parse', 'HEAD']),
                   'parent_public_main': fetched, 'candidate_commit': candidate,
                   'export_sha256': digest(report), 'file_count': len(files), 'bytes': report['total_bytes'],
                   'checkout': str(CHECKOUT), 'destination': REMOTE, 'public_url': 'https://xiyuche.github.io/GeoV2V/'}
        RECEIPT.write_text(json.dumps(receipt, indent=2) + '\n')
        print('Prepared candidate:', candidate)
        print('Review receipt:', RECEIPT)
        print('No public write performed. After final approval, run with --publish.')
        return
    if args.publish:
        if not RECEIPT.is_file():
            sys.exit('No reviewed candidate. Run --prepare and inspect the exported page first.')
        receipt = json.loads(RECEIPT.read_text())
        if digest(report) != receipt['export_sha256']:
            sys.exit('Public assets changed after preparation. Prepare and review a new candidate.')
        if current_main != receipt['parent_public_main']:
            sys.exit('Public main changed after preparation. Prepare and review a new candidate.')
        if command(['git', 'rev-parse', 'HEAD'], CHECKOUT) != receipt['candidate_commit'] or command(['git', 'status', '--porcelain'], CHECKOUT):
            sys.exit('Prepared checkout changed; publication blocked.')
        push_urls = command(['git', 'remote', 'get-url', '--push', '--all', 'origin'], CHECKOUT).splitlines()
        if push_urls != [REMOTE]:
            sys.exit('Prepared checkout push destination changed; publication blocked.')
        subprocess.run(['git', '-c', 'http.version=HTTP/1.1', 'push', 'origin', receipt['candidate_commit'] + ':refs/heads/main'], cwd=CHECKOUT, check=True, timeout=180)
        receipt['status'] = 'pushed-awaiting-pages-build'
        RECEIPT.write_text(json.dumps(receipt, indent=2) + '\n')
        print('Published approved candidate. Check the GitHub Pages build and public URL.')
        return
    print('Read-only check passed. Use --prepare to assemble the exact local approval candidate.')
    if RECEIPT.exists():
        print('Existing candidate:', json.loads(RECEIPT.read_text())['candidate_commit'])

if __name__ == '__main__':
    main()
