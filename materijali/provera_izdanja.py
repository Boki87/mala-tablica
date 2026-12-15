"""Poređenje štampanih strana i sadržaja svih izdanja po razredima."""
from zbirka import OUT,KINDS
from zipfile import ZipFile
from pypdf import PdfReader
from pathlib import Path
import hashlib
def fingerprints(p):
    d=PdfReader(p)
    return [hashlib.sha256(page.get_contents().get_data()).digest() for page in d.pages]

def verify():
    full=OUT.parent/'razredi-prosireno'
    basic=OUT.parent/'razredi'
    with ZipFile(full/'mala-tablica-1-4.zip') as z, ZipFile(basic/'matematika-1-4.zip') as orig, ZipFile(OUT/'biblioteka-sa-pretragom.zip') as bundle:
     assert all(zf.testzip() is None for zf in [z,orig,bundle])
     assert len(z.namelist())==42 and len(orig.namelist())==16
     for name in z.namelist():assert z.read(name)==(full/name).read_bytes()
     for f in OUT.rglob('*.pdf'):assert bundle.read(str(f.relative_to(OUT)))==f.read_bytes(),f
     for name in orig.namelist():assert orig.read(name)==(basic/Path(name).name).read_bytes()
    with ZipFile(OUT/'knjizice-i-kontrolne.zip') as printable:
        expected={str(p.relative_to(OUT)) for p in OUT.rglob('*.pdf') if 'listovi' not in p.parts}
        assert len(printable.namelist())==len(expected)==222 and set(printable.namelist())==expected
        for name in expected: assert printable.read(name)==(OUT/name).read_bytes()
    for script in ['latinica','cirilica']:
     merged=[[],[]]
     for grade in range(1,5):
      sub=Path(script)/f'{grade}-razred'
      for i,k in enumerate(KINDS):
        short=fingerprints(full/sub/(k+'.pdf'))
        reference=fingerprints(OUT/sub/(k+'.pdf'))
        assert len(short)==16 and short==reference[:16],(sub,k)
        if i in [1,2]:
            label=['zadaci','resenja'][i-1]
            pages=fingerprints(basic/f'{grade}-razred-{label}-{script}.pdf')
            assert len(pages)==8 and pages==short[:8],(sub,k)
            merged[i-1]+=pages
        for n,hash_ in enumerate(reference,1):
            assert [hash_]==fingerprints(OUT/sub/'listovi'/f'{grade}-{n}-{k}.pdf')
     if script=='latinica':
        for label,seq in zip(['zadaci','resenja'],merged):assert fingerprints(basic/(label+'-1-4.pdf'))==seq
    assert fingerprints(full/'primer-nejednacine.pdf')==[fingerprints(OUT/'latinica'/'3-razred'/(k+'.pdf'))[4] for k in KINDS]
    print('OK',len(list(OUT.rglob('*.pdf'))),len(list(full.rglob('*.pdf'))),len(list(basic.rglob('*.pdf'))))

if __name__=="__main__": verify()
