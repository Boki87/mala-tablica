"""Pripremne kontrolne vežbe po oblastima, za štampanje odvojeno od ključeva."""
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from pypdf import PdfReader
import stampa as p
from zbirka import HERE,OUT,TXT,data,convert,canvas

BUNDLE='kontrolne-po-oblastima.zip'
STRINGS=dict(TXT,work='Kontrolna vežba po oblasti',key='Rešenja i bodovanje',
             student='Pokaži postupak računom, rečima ili crtežom. Svaki zadatak nosi 2 boda.',
             scoring='Moguće je ukupno 16 bodova. Brojevi uz rešenja vode do lekcija za ponavljanje.',
             rubric1='Dajte 2 boda za potpuno rešenje, 1 za ispravan postupak uz grešku ili delimičan odgovor i 0 ako nema tačnog koraka. Prihvatite i druge tačne postupke.',
             rubric2='Svaki zadatak nosi do 2 boda. Priznajte dobar postupak i kada učenik koristi svoj raniji pogrešan rezultat. Istu grešku računajte samo jednom.',
             score1='Strana 1   ____ / 8',score2='Ukupno   ____ / 16',
             review='Ponovi',page='Strana',number='Oblast')
def topics():
    exams=[]
    for g in range(1,5):
        units=data(g)['sheets']
        items=json.loads((HERE/f'oblasti-{g}.json').read_text())
        covered=set()
        for j,e in enumerate(items,1):
            assert re.fullmatch(f'{g}-[a-z0-9-]+',e['id'])
            assert len(e['tasks'])==8
            pages=[]
            for task in e['tasks']:
                assert all(task[k].strip() for k in ['question','answer','why'])
                assert task['lessons']
                pages.extend(task['lessons'])
            covered.update(pages)
            exams.append(dict(e,grade=g,number=j,lessons=sorted(set(pages))))
        assert covered==set(range(1,len(units)+1)),(g,covered)
    assert len(set(e['id'] for e in exams))==len(exams)
    return exams

def scripts(exams):
    yield 'latinica',STRINGS,exams
    # Kodovi oblasti i crteža se ne preslovljavaju.
    t,cy=convert([STRINGS,exams])
    for e,source in zip(cy,exams):
        e['id']=source['id']
    yield 'cirilica',t,cy

def review(g,task,t):
    return t['review']+'   ·   '+',  '.join(f'{g}-{n}' for n in task['lessons'])

def relative(script,e,key):
    return Path(script)/f"{e['grade']}-razred"/'oblasti'/(e['id']+('-resenja' if key else '-kontrolna')+'.pdf')

def create(exam,script,t,key):
    file=OUT/relative(script,exam,key)
    file.parent.mkdir(parents=True,exist_ok=True)
    g=exam['grade']
    kind=t['key' if key else 'work']
    c=canvas(file,t['grade'][g-1]+' · '+exam['title']+' · '+kind)
    for i in range(2):
        marker=f"{g}.{exam['number']:02d}    /    {i+1} od 2"
        marker=marker.replace(' od ', ' од ') if script=='cirilica' else marker
        c.bookmarkPage(str(i))
        c.addOutlineEntry(t['page']+' '+str(i+1),str(i))
        rows=exam['tasks'][4*i:4*i+4]
        sheet=dict(id=marker,title=exam['title'],goal=t['scoring' if key else 'student'],
                   tasks=[dict(row,id=exam["id"]+" "+row["question"],review=review(g,row,t)) for row in rows],
                   tip=t['rubric'+str(i+1)],score=t['score'+str(i+1)],offset=4*i)
        p.page(g,sheet,key,t,True)
    c.save()
    return file

def generate():
    exams=topics()
    with ZipFile(OUT/BUNDLE,'w',ZIP_DEFLATED) as z:
        for script,t,entries in scripts(exams):
            for e in entries:
                for key in (False,True):
                    file=create(e,script,t,key)
                    assert len(PdfReader(file).pages)==2
                    z.write(file,file.relative_to(OUT))
    print(len(exams),'oblasti,',len(exams)*4,'dokumenata')
if __name__=='__main__': generate()
