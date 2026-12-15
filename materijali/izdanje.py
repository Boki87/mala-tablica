"""Prepare the static web release from the validated local collection."""
import hashlib
import json
from pathlib import Path
from shutil import copyfile
from zipfile import ZipFile
from pypdf import PdfReader
from katalog import catalog, checks_catalog, data, HERE, OUT, KINDS

DEST = HERE.parent / 'printables' / 'matematika'
BUNDLE = 'knjizice-i-kontrolne.zip'


def publish():
    records = catalog()
    checks = checks_catalog()
    files = {}
    documents = {}

    def add(name, pages):
        source = OUT / name
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        files[name] = dict(bytes=source.stat().st_size, pages=pages, sha256=digest)
        target = DEST / name
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(source, target)

    def pair(base):
        documents[base] = {}
        for script, folder in [('latn', 'latinica'), ('cyrl', 'cirilica')]:
            name = f'{folder}/{base}.pdf'
            documents[base][script] = name
            add(name, len(PdfReader(OUT / name).pages))

    pair('00-vodic')
    for grade in range(1, 5):
        for kind in KINDS:
            pair(f'{grade}-razred/{kind}')
    for r in records:
        r['tip'] = data(r['grade'])['sheets'][r['page'] - 1]['tip']
        r['docs'] = [f"{r['grade']}-razred/listovi/{r['id']}-{kind}" for kind in KINDS]
        for key in r['docs']:
            pair(key)
    for t in checks:
        slug = t['id'].removeprefix('oblast-')
        t['slug'] = slug.split('-', 1)[1]
        t['docs'] = [f"{t['grade']}-razred/oblasti/{slug}-{kind}" for kind in ('kontrolna', 'resenja')]
        for key in t['docs']:
            pair(key)
    with ZipFile(OUT / BUNDLE) as z:
        expected = {n for n in files if '/listovi/' not in n}
        assert len(expected) == len(z.namelist()) == 222 and expected == set(z.namelist())
        for name in expected:
            assert hashlib.sha256(z.read(name)).hexdigest() == files[name]['sha256'], name
    add(BUNDLE, sum(files[n]['pages'] for n in expected))
    release = dict(records=records, checks=checks, files=files, documents=documents,
                   kinds=KINDS, bundle=BUNDLE)
    (HERE / 'izdanje.json').write_text(json.dumps(release, ensure_ascii=False, indent=2) + '\n')
    print(len(records), 'lekcija,', len(checks), 'oblasti,', len(files) - 1, 'PDF i 1 ZIP')


if __name__ == '__main__':
    publish()
