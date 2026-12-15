"""Provera teksta, fizičkih margina i QR kodova. Zahteva Poppler i zavisnosti iz scripts/requirements-printables.txt."""
from io import BytesIO
import subprocess
from zipfile import ZipFile
from pypdf import PdfReader
from PIL import Image, ImageOps
import zxingcpp
from zbirka import data, convert, OUT, KINDS, TXT

def norm(s):
    return ''.join(s.replace('□','').split())

def check(path, expected):
    pdf=PdfReader(path)
    assert len(pdf.pages)==len(expected)
    for j,page in enumerate(pdf.pages):
        text=norm(page.extract_text())
        assert abs(float(page.mediabox.width)-595.28)<.1 and abs(float(page.mediabox.height)-841.89)<.1
        for value in expected[j]:
            assert norm(value) in text,(path,j+1,value)
        buf=subprocess.check_output(['pdftoppm','-f',str(j+1),'-l',str(j+1),'-gray',
                                     '-scale-to-x','1240','-scale-to-y','-1','-singlefile',str(path)])
        image=Image.open(BytesIO(buf))
        box=ImageOps.invert(image).getbbox()
        assert min(box[0],box[1],image.width-box[2],image.height-box[3])>=70
        qr=zxingcpp.read_barcode(image.crop((1000,1510,1240,image.height)))
        assert qr and qr.text=='https://tablica.rs/',(path,j+1)

def verify():
    docs=[data(g) for g in range(1,5)]
    ids=[q['id'] for d in docs for s in d['sheets'] for q in s['tasks']+s['test']]
    assert len(ids)==len(set(ids))==8*sum(len(d['sheets']) for d in docs)
    paths=[]
    total=0
    for script in ['latinica','cirilica']:
        t,source=(TXT,docs) if script=='latinica' else convert([TXT,docs])
        root=OUT/script
        paths.append(root/'00-vodic.pdf')
        total+=len(PdfReader(paths[-1]).pages)
        check(paths[-1],[[t['guide'].upper()]+[v for pair in t['steps'] for v in pair]]+
              [[s['title'] for s in d['sheets'][j:j+16]] for d in source for j in range(0,len(d['sheets']),16)])
        for d in source:
            g=d['grade']
            for i,kind in enumerate(KINDS):
                paths.append(root/f'{g}-razred'/(kind+'.pdf'))
                expected=[]
                for s in d['sheets']:
                    content=[s['title'],s['id'].replace('-',' · ')]
                    if i==0: content.extend(s[f] for f in ['rule','example','worked'])
                    else:
                        for task in s['test' if i>=3 else 'tasks']:
                            content.extend([task['question']] if i%2 else [task['answer'],task['why']])
                    if i==2: content.append(s['tip'])
                    if i==4: content.append(s['grading'])
                    expected.append(content)
                check(paths[-1],expected)
                total+=len(expected)
            print(script,g,flush=True)

    with ZipFile(OUT/'mala-tablica-1-4.zip') as z:
        assert z.testzip() is None and len(z.namelist())==42
        for path in paths:
            assert z.read(str(path.relative_to(OUT)))==path.read_bytes()
    print('Provereno',len(ids),'zadataka i',total,'strana i sadržaj arhive.')
if __name__=='__main__': verify()
