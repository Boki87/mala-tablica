"""Samostalna lokalna biblioteka. Pokrenuti posle zbirka.py."""
import json, sys, shutil, subprocess
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from pypdf import PdfReader,PdfWriter
from zbirka import data, OUT, HERE, KINDS, convert
from lekcije import B,R,G,M,T,F,E
from oblasti import topics,BUNDLE

# Oblasti i alternativni školski nazivi za listove iz prvog izdanja
core=[
[(B,'prva stotina desetice jedinice upoređivanje'),(R,'prelazak preko desetice dopuna sabiranje'),(R,'bez prelaska desetice'),(E,'nepoznati broj sabirak umanjilac umanjenik'),(G,'levo desno iznad ispod položaj tela'),(M,'novac dinari nestandardne jedinice'),(T,'tekstualni zadaci za toliko više manje'),(T,'brojevni niz slika dijagram'),(B,'prva desetica brojanje do deset nula'),(R,'sabiranje i oduzimanje do 10'),(R,'prelazak preko desetice do 20'),(B,'redni brojevi mesto u redu'),(M,'merenje nestandardne jedinice dužina'),(G,'prave krive otvorene zatvorene izlomljene linije'),(G,'sastavljanje rastavljanje tela valjak kvadrat pravougaonik'),(G,'preslikavanje kvadratna mreža')],
[(R,'sabiranje oduzimanje sa prelazom preko desetice'),(R,'tablica množenja i deljenja veza množenja i deljenja jednake grupe'),(E,'jednačine zagrade redosled operacija'),(F,'polovina trećina četvrtina petina razlomci'),(G,'obim trougla obim pravougaonika obim kvadrata izlomljene linije'),(M,'vreme rimski brojevi novac sati'),(T,'tekstualni zadaci dve operacije puta više puta manje'),(T,'dijagram podaci piktogrami'),(R,'množenje nulom i jedinicom deljenje nule'),(R,'svojstva množenja zamena mesta združivanje činilaca'),(E,'nepoznati deljenik delilac'),(B,'zaokruživanje najbliža desetica brojevni niz'),(G,'tačka prava poluprava duž lenjir'),(G,'osna simetrija podudarne figure simetrične figure'),(M,'časovnik analogni sat vreme čas minut mesec godina dan trajanje'),(M,'novac apoeni cene dinari')],
[(B,'čitanje upoređivanje hiljada prva hiljada rimski brojevi'),(R,'računske operacije procena rezultata vrednost izraza'),(R,'deljenje sa ostatkom deljenje s ostatkom količnik tekstualni zadaci'),(E,'jednačine tekstualni zadaci nepoznati broj'),(E,'nejednačine skup rešenja tekstualni zadaci sabiranje oduzimanje'),(T,'tekstualni zadaci više koraka suvišni podaci duži tekst'),(F,'razlomci jedinice mere decimalni zapis litri masa'),(G,'ugao uglovi obim pravougaonika kvadrata trougla'),(G,'uzajamni položaj pravih paralelnost normalnost prave koje se seku'),(G,'konstrukcija trougla šestar kružnica krug poluprečnik prečnik'),(R,'zavisnost rezultata od promene komponenti sabiraka razlike proizvod količnik'),(M,'merenje površine zadatom merom kvadrat pravougaonik'),(M,'merenje vremena decenija vek sekunda minut sat trajanje'),(T,'dijagram podaci tabele grafikon'),(M,'merenje dužine kilometar milimetar zapremina tečnosti masa'),(F,'poređenje razlomaka istih imenilaca jednaki imenioci')],
[(B,'dekadni sistem prirodni brojevi čitanje pisanje klasa miliona hiljade'),(R,'pismeno pisano sabiranje oduzimanje množenje deljenje višecifrenih brojeva'),(E,'složene jednačine nejednačine rešavanje zadataka'),(F,'sabiranje oduzimanje poređenje razlomaka'),(F,'decimalni brojevi dužina'),(M,'obim površina pravougaonika i kvadrata'),(G,'mreža kocke površina i zapremina kvadra'),(T,'tabela čitanje podataka tekstualni zadaci'),(G,'pogledi na telo iz više pravaca odozgo spreda izgled tela'),(G,'crtanje mreža kvadar'),(M,'kubni metar decimetar centimetar litar pretvaranje jedinica zapremine'),(M,'zemljište hektari ari kvadratni kilometar pretvaranje jedinica površine'),(T,'različiti načini rešavanja problema svojstva operacija'),(T,'crtanje stubičastog dijagrama grafički prikaz podataka'),(R,'promenljiva izrazi sa promenljivom brojevni niz pravilo'),(T,'složeni tekstualni zadaci više koraka procena vrednosti izraza')]
]
def catalog():
    records=[]
    for g in range(1,5):
        for j,s in enumerate(data(g)['sheets']):
            area,aliases=core[g-1][j] if j<16 else (s['area'],s['aliases'])
            if s['id']=='2-43': aliases+=' tabelarni prikaz tablica'
            if s['id']=='2-37': aliases+=' sadrzioci'
            if s['id']=='3-30': aliases+=' zavisnost razlike od promene umanjioca'
            if s['id']=='3-31': aliases=aliases.replace('zavisnost sabiraka i razlike','stalnost sabiraka')
            text=[s[f] for f in ['title','goal','rule','example','worked']]+[area]
            records.append(dict(id=s['id'],grade=g,page=j+1,aliases=aliases,lat=text))
    for row,cy in zip(records,convert([r['lat'] for r in records])): row['cyr']=cy
    return records

def singles():
    for script in ('latinica','cirilica'):
        for g in range(1,5):
            d=OUT/script/f'{g}-razred'
            sub=d/'listovi'
            sub.mkdir(exist_ok=True)
            for kind in KINDS:
                doc=PdfReader(d/(kind+'.pdf'))
                assert len(doc.pages)==len(data(g)['sheets'])
                for n,page in enumerate(doc.pages,1):
                    dest=sub/f'{g}-{n}-{kind}.pdf'
                    w=PdfWriter()
                    w.add_page(page)
                    w.add_metadata({'/Title':doc.metadata.title+f' · {g} · {n}'})
                    w.write(dest)
                    reader=PdfReader(dest)
                    assert len(reader.pages)==1 and reader.pages[0].get_contents().get_data()==page.get_contents().get_data()

def checks_catalog():
    checks=[]
    for e in topics():
        checks.append(dict(id='oblast-'+e['id'],grade=e['grade'],pages=e['lessons'],
                           lat=[e['title'],e['goal'],e['area']]))
    for r,cy in zip(checks,convert([i['lat'] for i in checks])):
        r['cyr']=cy
    return checks

def generator_files(records,checks):
    source=HERE/'generator'
    dest=OUT/'generator'
    paths=[]
    for path in sorted(source.rglob('*')):
        if path.suffix not in {'.js','.css','.txt','.html'}: continue
        target=dest/path.relative_to(source)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(path,target)
        paths.append(target)
    # Use the same Serbian script switch as the main application.
    text=dest/'text.js'
    text.write_bytes(subprocess.check_output(['node','-p',"require('./scripts/site.cjs').textScript"],cwd=HERE.parent))
    # Keep measurement symbols and Roman numerals in Latin script.
    text.write_text(text.read_text().replace('(?:PostHog|','(?:[IVXLCDM]+|(?<=[0-9_] )a|mm|cm|dm|km|m|kg|g|ml|dl|l|ha|h|min|s|PostHog|'))
    book=dest/'book.js'
    index={'names':{r['id']:r['lat'][0] for r in records},
           'topics':[dict(id=t['id'],grade=t['grade'],pages=t['pages'],name=t['lat'][0]) for t in checks]}
    assert set(index['names'])=={f"{c['grade']}-{page}" for c in checks for page in c['pages']}
    book.write_text('globalThis.SchoolBook='+json.dumps(index,ensure_ascii=False)+';')
    return paths+[text,book]

def export():
    records=catalog()
    checks=checks_catalog()
    html=(HERE/'pretraga.html').read_text().replace('/*SEARCH*/', (HERE/'search.js').read_text())
    (OUT/'index.html').write_text(html.replace('/*DATA*/null',json.dumps(dict(records=records,kinds=KINDS,checks=checks),ensure_ascii=False).replace('</','<\\/')))
    assert len(records)==len({r['id'] for r in records})
    generator=generator_files(records,checks)
    # Jedan komplet za štampu, bez aplikacije i duplih pojedinačnih listova.
    with ZipFile(OUT/'knjizice-i-kontrolne.zip','w',ZIP_DEFLATED) as printable:
        for name in ('mala-tablica-1-4.zip',BUNDLE):
            with ZipFile(OUT/name) as source:
                for entry in source.namelist():
                    assert entry.endswith('.pdf')
                    printable.writestr(entry,source.read(entry))
    with ZipFile(OUT/'biblioteka-sa-pretragom.zip','w',ZIP_DEFLATED,compresslevel=2) as z:
        z.write(OUT/'index.html','index.html')
        for path in generator: z.write(path,path.relative_to(OUT))
        for row in records:
            for script in ('latinica','cirilica'):
                for kind in KINDS:
                    path=OUT/script/f"{row['grade']}-razred"/'listovi'/f"{row['id']}-{kind}.pdf"
                    z.write(path,path.relative_to(OUT))
        with ZipFile(OUT/BUNDLE) as exams:
            assert len(exams.namelist())==4*len(checks)
            for name in exams.namelist(): z.writestr(name,exams.read(name))
        with ZipFile(OUT/'mala-tablica-1-4.zip') as books:
            for name in books.namelist(): z.writestr(name,books.read(name))
    with ZipFile(OUT/'biblioteka-sa-pretragom.zip') as z:
        assert len(z.namelist())==len(records)*10+43+len(checks)*4+len(generator) and z.testzip() is None
        print('Arhiva',len(z.namelist()),'datoteka')

if __name__=='__main__':
    if '--html' not in sys.argv: singles()
    if '--listovi' not in sys.argv: export()
