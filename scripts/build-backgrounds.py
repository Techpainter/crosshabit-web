#!/usr/bin/env python3
"""Achtergronden van bekende personen bouwen uit scripts/backgrounds.json.

Per persoon twee lijsten in vaste volgorde:
  l  liggend (tablet en computer): [bron, focus], focus = left, center of right
  p  staand (telefoon): bron
Een bron is een bestandsnaam in de bronmap (--bron), of "repo:pad" voor een beeld dat al in public/ staat.

Uitvoer in public/imageviewer/img/:
  liggend  <persoon>-l<n>-<hash>.webp, 1200 hoog (breedte volgt de verhouding, 16:10 of 16:9)
  staand   <persoon>-p<n>-<hash>-1080.webp en -1440.webp (breedte 1080 en 1440)
Daarna src/core/famous-bg.ts en public/imageviewer/manifest.json opnieuw, en beelden die niet meer gebruikt
worden, gaan weg (de testbeelden "testkaart" en "transparant" blijven).

Gebruik: python3 scripts/build-backgrounds.py --bron MAP
Nodig: Pillow.
"""
import argparse, hashlib, io, json, os, re, shutil, sys
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
IMG = os.path.join(PUB, 'imageviewer', 'img')
KEEP = ('testkaart', 'transparant')
LAND_H, PORT_W, QUALITY = 1200, (1080, 1440), 80


def webp(im, size):
    out = io.BytesIO()
    im.resize(size, Image.LANCZOS).save(out, 'WEBP', quality=QUALITY, method=6)
    return out.getvalue()


def load(src, bron):
    if src.startswith('repo:'):
        return None, os.path.join(PUB, src[5:])
    path = os.path.join(bron, src)
    im = Image.open(path)
    im = im.convert('RGB') if im.mode != 'RGB' else im
    return im, path


def short(data):
    return hashlib.sha1(data).hexdigest()[:8]


def build(spec, bron):
    out, used = {}, set()
    for key, lists in spec.items():
        land, port = [], []
        for n, (src, focus) in enumerate(lists['l'], 1):
            assert focus in ('left', 'center', 'right'), (key, src, focus)
            im, path = load(src, bron)
            data = open(path, 'rb').read() if im is None else webp(im, (round(im.width * LAND_H / im.height), LAND_H))
            name = f'{key}-l{n}-{short(data)}.webp'
            open(os.path.join(IMG, name), 'wb').write(data); used.add(name)
            w, h = Image.open(io.BytesIO(data)).size
            land.append({'src': 'imageviewer/img/' + name, 'focus': focus, 'w': w, 'h': h, 'from': src})
        for n, src in enumerate(lists['p'], 1):
            im, path = load(src, bron)
            if im is None:
                small = open(path, 'rb').read(); big = open(re.sub(r'-1080\.webp$', '-1440.webp', path), 'rb').read()
            else:
                small = webp(im, (PORT_W[0], round(im.height * PORT_W[0] / im.width)))
                big = webp(im, (PORT_W[1], round(im.height * PORT_W[1] / im.width)))
            base = f'{key}-p{n}-{short(small + big)}'
            for data, size in ((small, 1080), (big, 1440)):
                open(os.path.join(IMG, f'{base}-{size}.webp'), 'wb').write(data); used.add(f'{base}-{size}.webp')
            w, h = Image.open(io.BytesIO(small)).size
            port.append({'src': f'imageviewer/img/{base}-1080.webp', 'w': w, 'h': h, 'from': src})
        out[key] = {'l': land, 'p': port}
        print(f'{key}: {len(land)} liggend, {len(port)} staand')
    return out, used


def write_ts(out):
    lines = []
    for key in sorted(out):
        l = ',\n'.join(f'      {{ src: {json.dumps(x["src"])}, focus: {json.dumps(x["focus"])} }}' for x in out[key]['l'])
        p = ',\n'.join(f'      {json.dumps(x["src"])}' for x in out[key]['p'])
        lines.append(f'  {key}: {{\n    l: [\n{l},\n    ],\n    p: [\n{p},\n    ],\n  }},')
    open(os.path.join(ROOT, 'src', 'core', 'famous-bg.ts'), 'w').write(
        '/* Gegenereerd door scripts/build-backgrounds.py uit scripts/backgrounds.json. Niet met de hand wijzigen. */\n'
        "/** Welke kant van een liggend beeld zichtbaar blijft als het scherm smaller is dan het beeld. */\n"
        "export type BgFocus = 'left' | 'center' | 'right'\n"
        '/** Eén liggend beeld (tablet en computer). */\n'
        'export interface BgShot { src: string; focus: BgFocus }\n'
        '/** Per bekende persoon: [l] liggende beelden en [p] staande (telefoon, 1080 breed; de 1440-versie heeft dezelfde naam met -1440), in vaste volgorde. */\n'
        'export interface FamousBg { l: BgShot[]; p: string[] }\n'
        'export const FAMOUS_BG: Record<string, FamousBg> = {\n' + '\n'.join(lines) + '\n}\n')


def write_manifest(out):
    path = os.path.join(PUB, 'imageviewer', 'manifest.json')
    keep = [e for e in json.load(open(path)) if e['id'].startswith(KEEP)]
    entries = []
    for key in sorted(out):
        for n, x in enumerate(out[key]['p'], 1):
            big = x['src'].replace('-1080.webp', '-1440.webp')
            entries.append({'id': f'{key}-p{n}', 'name': f'{key} staand {n}', 'original': x['from'], 'alpha': False, 'quality': QUALITY,
                            'variants': [v for v in (
                                {'tag': 'l', 'file': big[len('imageviewer/'):], 'w': 1440, 'h': round(x['h'] * 1440 / 1080), 'bytes': os.path.getsize(os.path.join(PUB, big))},
                                {'tag': 'm', 'file': x['src'][len('imageviewer/'):], 'w': x['w'], 'h': x['h'], 'bytes': os.path.getsize(os.path.join(PUB, x['src']))})]})
        for n, x in enumerate(out[key]['l'], 1):
            entries.append({'id': f'{key}-l{n}', 'name': f'{key} liggend {n} (focus {x["focus"]})', 'original': x['from'], 'alpha': False, 'quality': QUALITY,
                            'variants': [{'tag': 'm', 'file': x['src'][len('imageviewer/'):], 'w': x['w'], 'h': x['h'], 'bytes': os.path.getsize(os.path.join(PUB, x['src']))}]})
    json.dump(entries + keep, open(path, 'w'), ensure_ascii=False, indent=1)
    open(path, 'a').write('\n')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--bron', required=True, help='map met de nieuwe bronbeelden')
    a = ap.parse_args()
    spec = json.load(open(os.path.join(ROOT, 'scripts', 'backgrounds.json')))
    out, used = build(spec, a.bron)
    write_ts(out); write_manifest(out)
    # een oud beeld ("repo:") kan een nieuwe naam gekregen hebben (andere plek in de rij): de lijst wijst daarna naar de nieuwe naam
    for key, lists in spec.items():
        for n, item in enumerate(lists['l']):
            if item[0].startswith('repo:'): item[0] = 'repo:' + out[key]['l'][n]['src']
        lists['p'] = [('repo:' + out[key]['p'][n]['src']) if src.startswith('repo:') else src for n, src in enumerate(lists['p'])]
    json.dump(spec, open(os.path.join(ROOT, 'scripts', 'backgrounds.json'), 'w'), ensure_ascii=False, indent=1)
    gone = [f for f in os.listdir(IMG) if f not in used and not f.startswith(KEEP)]
    for f in gone: os.remove(os.path.join(IMG, f))
    print(f'{len(used)} bestanden, {len(gone)} oude weg')


if __name__ == '__main__':
    sys.exit(main())
