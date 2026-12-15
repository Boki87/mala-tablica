"""Prošireno izdanje za 1–4. razred. Pokrenuti iz korena projekta."""
import json
from zipfile import ZipFile, ZIP_DEFLATED
from pypdf import PdfWriter
import stampa as p
from lekcije import units as additions
from stampa import (ROOT,HERE,L,R,INK,GRAY,TEAL,MINT,Canvas,A4,HexColor,
                    label,line,paragraph,convert,width,footer)

OUT=ROOT/'output/pdf/po-lekcijama'
KINDS=['01-primeri','02-radni-listovi','03-resenja-listova','04-pripremne-kontrolne','05-resenja-kontrolnih']
TXT=dict(p.labels,
    lesson='Rešeni primer', check='Pripremna kontrolna vežba', answers='Rešenja pripremne kontrolne',
    score='Bodovi   ____ / 8', guide='Vodič za učitelje i roditelje', toc='Pregled jedinica',
    lead='Šta je važno?', task='Pokušaj samostalno', space='Moj račun ili crtež',
    fold='Presavij list po liniji i prvo zakloni rešenje.', worked='Kako do odgovora?',
    talk='Objasni svojim rečima kako se dolazi do odgovora. Kako možeš da ga proveriš?',
    short='Pokaži postupak rečima, računom ili crtežom. Svaki zadatak nosi 2 boda.',
    rubric='Predlog za 4. zadatak',
    partial='Svaki zadatak nosi do 2 boda. Za delimično tačan odgovor dajte 1 bod.',
    contents='Broj u prvoj koloni je strana u svakoj od pet knjižica za ovaj razred.',
    choose='Odaberite temu koju je dete već radilo u školi. Redosled možete menjati.',
    first='Matematika od 1. do 4. razreda', year='Školska 2026/27. · radno izdanje',
    steps=[
    ['Kako izabrati stranu','Na sledećim stranama potražite razred i temu. Na primer, za nejednačine u trećem razredu otvorite stranu 5 u bilo kojoj knjižici za taj razred. Oznaka 3 · 5 je ista na oba pisma.'],
    ['Pre vežbe','U knjižici 01 presavijte donji deo lista unazad. Pročitajte primer i pustite dete da pokuša. Potom uporedite postupke. Za mlađe dete pročitajte tekst naglas bez predlaganja računa.'],
    ['Radni list i provera','Odštampajte stranu iz knjižice 02. Dete rešava četiri zadatka. U knjižici 03 pogledajte rešenja i savet. Za geometriju pripremite lenjir, pribor i papir na kvadratiće.'],
    ['Pripremna kontrolna vežba','Drugog dana dajte samo odgovarajuću stranu iz knjižice 04. Predlog je 10 do 15 minuta, uz dodatno vreme za čitanje i crtanje. Rešenja sačuvajte u knjižici 05.'],
    ['Predlog bodovanja do 8 bodova','Za potpun i tačan odgovor dajte 2 boda. Za dobar postupak sa omaškom ili jedan tačan deo od dva dajte 1 bod. Bez ispravnog koraka dajte 0. Prihvatite tačne crteže i druge postupke. Kod povezanih zadataka ne oduzimajte bodove opet za istu početnu grešku.'],
    ['Šta posle provere','Bodove koristite za izbor sledeće vežbe. Ako je račun tačan, a odgovor pogrešan, vratite se na pitanje. Ako je postupak dobar, proverite samo sporni račun. Posle nekoliko dana ponudite sličan zadatak sa drugim brojevima.']])

def data(g):
    original=json.loads((HERE/f'razred-{g}.json').read_text())['sheets']
    extras=json.loads((HERE/f'dodatak-{g}.json').read_text())
    assert len(original)==8 and len(extras)==16
    extras.extend(additions[g])
    units=[]
    for i,extra in enumerate(extras):
        uid=f'{g}-{i+1}'
        old=original[i] if i<len(original) else {}
        assert extra['id']==old.get('id',uid)==uid
        unit={**old,**extra}
        for key,suffix in [('tasks','-'),('test','-k')]:
            assert len(unit[key])==4
            for j,item in enumerate(unit[key],1):
                assert item['id']==uid+suffix+str(j)
                assert all(item[k].strip() for k in ['question','answer','why'])
        units.append(unit)
    return dict(grade=g,sheets=units)

def canvas(path,title):
    p.c=Canvas(str(path),pagesize=A4,invariant=1,pageCompression=1)
    p.c.setTitle('Mala Tablica · '+title)
    p.c.setAuthor('Mala Tablica · tablica.rs')
    return p.c

def note(y,head,body):
    p.c.setFillColor(HexColor(MINT))
    p.c.roundRect(L,y-97,R-L,110,9,stroke=0,fill=1)
    label(L+15,y-11,head,12,'Bold',TEAL)
    assert paragraph(L+15,y-37,body,13,'Regular',INK,R-15)>=y-87

def examples(path,d,t):
    g=d['grade']
    c=canvas(path,t['grade'][g-1]+' · '+t['lesson'])
    for s in d['sheets']:
        c.bookmarkPage(s['id'])
        c.addOutlineEntry(s['title'],s['id'])
        label(L,790,t['grade'][g-1].upper(),11,'Bold',TEAL)
        label(R,790,t['lesson'].upper()+'    '+s['id'].replace('-',' · '),10,'Bold',TEAL,'right')
        label(L,754,s['title'],min(22,(R-L)/width(s['title'],'Bold',1)),'Bold')
        label(L,730,s['goal'],12,'Regular',GRAY)
        note(695,t['lead'],s['rule'])
        label(L,564,t['task'],15,'Bold',TEAL)
        assert paragraph(L,534,s['example'],15,'Bold')>=465
        label(L,438,t['space'],11,'Bold',GRAY)
        for y in [407,374,341]: line(L,y,R,y)
        label(R,302,t['fold'],10,'Regular',GRAY,'right')
        c.setDash([4,4])
        line(L,290,R,290,GRAY)
        c.setDash()
        label(L,257,t['worked'],15,'Bold',TEAL)
        assert paragraph(L,230,s['worked'],14)>=157
        assert paragraph(L,132,t['talk'],11,'Regular',GRAY)>=115
        footer(t)
    c.save()

def guide(path,docs,t):
    c=canvas(path,t['guide'])
    label(L,790,t['guide'].upper(),11,'Bold',TEAL)
    label(R,790,t['year'],10,'Regular',GRAY,'right')
    label(L,749,t['first'],24,'Bold')
    y=705
    for head,body in t['steps']:
        label(L,y,head,14,'Bold',TEAL)
        y=paragraph(L,y-23,body,12)-34
    assert y+34>114, y
    footer(t)
    for d in docs:
      for start in range(0,len(d['sheets']),16):
        title=t['grade'][d['grade']-1]
        anchor=title+' · '+str(start+1)+'–'+str(min(start+16,len(d['sheets'])))
        c.bookmarkPage(anchor)
        c.addOutlineEntry(anchor,anchor)
        label(L,790,t['toc'].upper(),11,'Bold',TEAL)
        label(L,750,anchor,24,'Bold')
        label(L,723,t['contents'],11,'Regular',GRAY)
        for i,s in enumerate(d['sheets'][start:start+16]):
            y=684-35*i
            if i%2==0:
                c.setFillColor(HexColor(MINT))
                c.roundRect(L,y-10,R-L,33,5,stroke=0,fill=1)
            label(L+20,y,start+i+1,12,'Bold',TEAL,'center')
            label(L+50,y,s['title'],13,'Bold')
            label(R-14,y,s['id'].replace('-',' · '),11,'Regular',GRAY,'right')
        label(L,121,t['choose'],11,'Regular',GRAY)
        footer(t)
    c.save()

def generate(out=OUT,limit=None):
    out.mkdir(exist_ok=True,parents=True)
    sources=[data(i) for i in range(1,5)]
    if limit:
        for d in sources: d['sheets']=d['sheets'][:limit]
    with ZipFile(out/'mala-tablica-1-4.zip','w',ZIP_DEFLATED) as z:
        for script in ['latinica','cirilica']:
            t,docs=(TXT,sources) if script=='latinica' else convert([TXT,sources])
            root=out/script
            root.mkdir(exist_ok=True)
            path=root/'00-vodic.pdf'
            guide(path,docs,t)
            z.write(path,path.relative_to(out))
            for d in docs:
                g=d['grade']
                folder=root/f'{g}-razred'
                folder.mkdir(exist_ok=True)
                for i,kind in enumerate(KINDS):
                    path=folder/(kind+'.pdf')
                    if not i: examples(path,d,t)
                    elif i<3: p.book(path,d,i==2,t)
                    else:
                        tests=[dict(s,tasks=s['test'],tip=t['rubric']+'  ·  '+s['grading'],goal=t['short'] if i==3 else t['partial']) for s in d['sheets']]
                        p.book(path,dict(d,sheets=tests),i==4,dict(t,work=t['check'],key=t['answers']),True)
                    z.write(path,path.relative_to(out))

def shorter_edition():
    """Isti sadržaj za postojeće izdanje sa 16 lekcija po razredu."""
    out=OUT.parent/'razredi-prosireno'
    generate(out,16)
    example=PdfWriter()
    for name in KINDS:
        example.append(out/'latinica'/'3-razred'/(name+'.pdf'),pages=(4,5))
    example.add_metadata({'/Title':'Mala Tablica · Nejednačine i granice · 3. razred'})
    example.write(out/'primer-nejednacine.pdf')

if __name__=='__main__':
    generate()
    shorter_edition()
