"""Izrada zbirki iz autorskih zadataka. Pokrenuti iz korena projekta."""
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader, PdfWriter

sys.dont_write_bytecode = True

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT/'scripts'))
from render import qr

OUT = ROOT/'output/pdf/razredi'
OUT.mkdir(parents=True, exist_ok=True)
FONTS = Path(os.getenv('NOTO_DIR','/usr/share/fonts/noto'))
for weight in ('Regular','Bold'):
    pdfmetrics.registerFont(TTFont(weight, str(FONTS / f'NotoSans-{weight}.ttf')))
W,H = A4
L,R = 40,W-40
TEAL='#155e58'
INK='#172c2a'
GRAY='#405653'
MINT='#e4f2ee'
RULE='#94a6a2'

# Koristimo preslovljavanje aplikacije. Školske oznake i jedinice zadržavaju zapis.
CYRL = r"""
const {toCyrillic}=require('./scripts/site.cjs');
const input=JSON.parse(require('fs').readFileSync(0,'utf8'));
const symbols=/(?<![\p{L}])(AB|[ABCDVXLM]|I(?= (?:za 1|ispred|iza|=))|[IVXLCDM]{2,}|kg|g|t|ml|dl|hl|cl|l|dm|cm|km|mm|m|h|min|s|ha|x)(?![\p{L}])/gu;
process.stdout.write(JSON.stringify(input,(key,value)=>
  typeof value==='string' && key!=='figure'
   ? value.split(symbols).map((s,i)=>i%2?s:toCyrillic(s)).join('') : value));
"""


def convert(obj):
    result = subprocess.run(['node','-e',CYRL],input=json.dumps(obj),cwd=ROOT,
                            text=True,capture_output=True,check=True)
    return json.loads(result.stdout)


def width(s,font,size):
    return pdfmetrics.stringWidth(s.replace('□','MMM'),font,size)


def label(x,y,s,size=12,font='Regular',color=INK,align='left'):
    s=str(s)
    length=width(s,font,size)
    x-=length*{'left':0,'right':1,'center':.5}[align]
    assert L-.5<=x and x+length<=R+.5 and 42<=y<=793,(s,x,y)
    c.setFont(font,size)
    c.setFillColor(HexColor(color))
    for part in s.split('□')[:-1]:
        c.drawString(x,y,part)
        x+=width(part,font,size)
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(.9)
        # Ostaviti dovoljno mesta za tri rukom pisane cifre.
        c.rect(x+1,y-size*.22,width('MMM',font,size)-2,size*1.16)
        x+=width('MMM',font,size)
    tail=s.split('□')[-1]
    assert all(ord(ch) in pdfmetrics.getFont(font).face.charToGlyph for ch in s if ch!='□'),s
    c.drawString(x,y,tail)


def paragraph(x,y,s,size=12,font='Regular',color=INK,limit=R):
    line=''
    # Ne razdvajati grupe cifara ili oznake mera na kraju reda.
    s=re.sub(r'(?<=\d) (?=\d{3}\b|(?:cm|mm|km|dm|m|kg|g|t|l|dl|ml|hl|cl|s|min|h|ha)[²³]?\b)', '\u00a0', s)
    # Ne ostavljati znak jednakosti na kraju reda bez broja posle njega.
    s=re.sub(r'([=<>]) (?=[0-9□])', r'\1'+'\u00a0', s)
    for word in s.split(' '):
        word=word.replace('\u00a0',' ')
        candidate=(line+' '+word).strip()
        if width(candidate,font,size)>limit-x:
            label(x,y,line,size,font,color)
            y-=size*1.37
            line=word
        else:
            line=candidate
    label(x,y,line,size,font,color)
    return y


def line(x,y,x2,y2,stroke=RULE,thickness=.7):
    c.setLineWidth(thickness)
    c.setStrokeColor(HexColor(stroke))
    c.line(x,y,x2,y2)


def block(x,y,w,h,fill='#ffffff'):
    c.setLineWidth(.9)
    c.setStrokeColor(HexColor(INK))
    c.setFillColor(HexColor(fill))
    c.rect(x,y,w,h,stroke=1,fill=1)


def figure(name,y,t):
    c.setStrokeColor(HexColor(INK))
    c.setLineWidth(1.2)
    if name=='dots7':
        for i in range(7):
            c.circle(95+i%5*20,y-12-18*(i//5),6)
        return 40
    if name=='shapes':
        c.circle(110,y-20,15)
        for a,b in [((156,34),(190,34)),((156,34),(173,5)),((173,5),(190,34))]:
            line(a[0],y-a[1],b[0],y-b[1],INK,1.3)
        block(217,y-34,29,29)
        return 40
    if name=='points':
        c.setFillColor(HexColor(INK))
        for x,letter in [(125,'A'),(340,'B')]:
            c.circle(x,y-22,2.4,fill=1)
            label(x-4,y-13,letter,12)
        return 35
    if name in ('strip6','quarters','six','compare'):
        counts={'strip6':[6],'quarters':[4],'six':[6],'compare':[4,8]}[name]
        if name=='strip6':
            block(94,y-14,216,8,'#627571')
            y-=12
        for j,n in enumerate(counts):
            for i in range(n):
                active=(name=='quarters' and i==0) or (name=='compare' and i<3)
                block(94+216*i/n,y-23-22*j,216/n,16,'#627571' if active else '#ffffff')
        return {'strip6':40,'compare':50}.get(name,29)
    if name=='grid':
        for i in range(13): line(94+i*12,y-7,94+i*12,y-67)
        for j in range(6): line(94,y-7-j*12,238,y-7-j*12)
        return 69
    if name in ('vote','books'):
        for j,n in enumerate([5,3,4] if name=='vote' else [3,2,4]):
            label(91,y-14-16*j,t[name][j],10,'Bold')
            for i in range(n):
                if name=='vote': c.circle(170+17*i,y-10-j*16,5)
                else: block(166+16*i,y-15-16*j,10,10,MINT)
        return 54
    if name=='angles':
        for i,dx in enumerate([27,0,-26]):
            x=135+130*i
            label(x-17,y-44,'ABC'[i],11,'Bold')
            line(x,y-37,x+43,y-37,INK,1.3)
            line(x,y-37,x+dx,y-6,INK,1.3)
        return 50
    if name=='net':
        for i,(a,b) in enumerate([(0,1),(1,1),(2,1),(3,1),(1,0),(1,2)]):
            x=135+a*21
            h=y-26-b*21
            block(x,h,21,21,'#647370' if i==1 else '#ffffff')
            if i!=1: label(x+10.5,h+6,i+1,10,'Bold',align='center')
        return 72
    if name=='table':
        for row in range(2):
            for j,v in enumerate(t['table'][row]):
                x=90+90*j
                block(x,y-25-19*row,90,19,MINT if not row else '#ffffff')
                label(x+45,y-19-19*row,v,10,'Bold',align='center')
        return 48
    if name.startswith(('area','mirror')):
        mirror=name.startswith('mirror')
        cols,rows=(8,4) if mirror else (7,3)
        for j in range(rows):
            for i in range(cols):
                if mirror:
                    shaded=(i,j) in ([(3,0),(2,2)] if name=='mirror1' else [(1,1),(3,3)])
                else:
                    shaded=i<(4 if name=='area1' else 5)
                block(95+i*14,y-18-j*14,14,14,'#728783' if shaded else '#ffffff')
        if mirror: line(151,y-1,151,y-63,INK,2.6)
        return rows*14+6
    if name.startswith('towers'):
        rows=[[1,3,0],[2,1,2]] if name=='towers1' else [[2,0,4],[1,3,1]]
        for j,row in enumerate(rows):
            for i,v in enumerate(row):
                block(99+i*25,y-28-j*25,25,25,MINT if v else '#ffffff')
                label(111.5+i*25,y-20-j*25,v,13,'Bold',INK,'center')
        return 56
    if name.startswith('box'):
        x=99
        for i,w in enumerate([36,22,36,22]):
            block(x,y-41,w,16)
            label(x+w/2,y-37,'ABCD'[i],11,'Bold',INK,'center')
            if i==0: block(x,y-25,36,22,MINT)
            if i==(0 if name=='box1' else 2): block(x,y-63,36,22,MINT)
            x+=w
        return 65
    if name.startswith('clock'):
        from math import sin,cos,pi
        h,m=(8,15) if name=='clock1' else (10,30)
        x,v=150,y-43
        c.circle(x,v,41)
        for i in range(1,13):
            a=pi*i/6
            label(x+33*sin(a),v+33*cos(a)-3,i,8.5,'Bold',INK,'center')
        for angle,r,weight in [(pi*(h+m/60)/6,18,2.8),(pi*m/30,27,1.3)]:
            line(x,v,x+r*sin(angle),v+r*cos(angle),INK,weight)
        c.setFillColor(HexColor(INK))
        c.circle(x,v,1.6,fill=1)
        return 85
    if name.startswith('axis-'):
        _,start,step=name.split('-')
        a,d=int(start),int(step)
        line(89,y-18,538,y-18,INK,1.1)
        for dy in (-4,4): line(533,y-18+dy,538,y-18,INK,1.1)
        for i in range(11):
            x=93+42*i
            line(x,y-22,x,y-14,INK,1)
            if i in [0,1,10]: label(x,y-36,f'{a+i*d:,}'.replace(',',' '),9,'Bold',INK,'center')
            if i in [3,7]: label(x,y-11,'A' if i==3 else 'B',11,'Bold',INK,'center')
        return 39
    if name.startswith('strip-'):
        for i in range(int(name[6:])): block(94+25*i,y-31,25,25)
        return 33
    if name=='dotgrid':
        c.setFillColor(HexColor(INK))
        for x in range(13):
            for j in range(6): c.circle(95+x*13,y-6-13*j,1.35,fill=1,stroke=0)
        return 73
    if name.startswith('move'):
        figure('grid',y,t)
        pts=[(1,4),(4,4),(1,1),(1,4)] if name=='move1' else [(1,4),(4,4),(4,2),(2,2),(2,1),(1,1),(1,4)]
        for (a,b),(d,e) in zip(pts,pts[1:]): line(94+a*12,y-7-b*12,94+d*12,y-7-e*12,INK,1.7)
        return 69
    raise ValueError(name)


def page(grade,sheet,key,t,test=False):
    tag=sheet['id'].replace('-',' · ')
    title=sheet['title']
    size=min(23,(R-L)/width(title,'Bold',1))
    label(L,790,t['grade'][grade-1].upper(),11,'Bold',TEAL)
    label(R,790,t['key' if key else 'work'].upper()+'    '+tag,10,'Bold',TEAL,'right')
    label(L,754,title,size,'Bold')
    label(L,730,sheet['goal'],12,'Regular',GRAY)
    if key:
        c.setFillColor(HexColor(MINT))
        c.roundRect(L,669,R-L,46,8,stroke=0,fill=1)
        last=paragraph(L+10,697,sheet['tip'],11,'Regular',INK,R-10)
        assert last>=678
    else:
        label(L,692,t['name'],11,'Bold')
        line(72,690,245 if test else 325,690)
        offset=85 if test else 0
        label(354-offset,692,t['date'],11,'Bold')
        line(402-offset,690,413 if test else R,690)
        if test:
            label(R,692,sheet.get('score',t['score']),11,'Bold',TEAL,'right')
    for i,item in enumerate(sheet['tasks']):
        top=655-i*137
        line(L,top,R,top)
        c.setFillColor(HexColor(MINT))
        c.circle(54,top-23,13,stroke=0,fill=1)
        label(54,top-27,sheet.get('offset',0)+i+1,12,'Bold',TEAL,'center')
        if test:
            label(54,top-53,'/ 2',10,'Bold',GRAY,'center')
        if key:
            end=paragraph(81,top-27,item['answer'],13,'Bold',TEAL)
            end=paragraph(81,end-22,item['why'],12)
            assert end>=top-123,(item,end)
            if 'review' in item:
                assert end>=top-100, (item,end)
                label(81,top-118,item['review'],10,'Bold',GRAY)
        else:
            size=14 if grade==1 else 13 if grade==2 else 12.5
            end=paragraph(81,top-27,item['question'],size)
            if 'figure' in item:
                end-=figure(item['figure'],end-3,t)+3
            space=137-top+end
            assert space>=12,(item['id'],space)
            if item.get('figure') not in ('grid','mirror1','mirror2','move1','move2','dotgrid') and not item['question'].startswith(('Nacrtaj','Нацртај')):
                if space>=32: line(81,top-120,R,top-120)
                if space>=61: line(81,top-92,R,top-92)
                if space>=89 and grade>=3: line(81,top-64,R,top-64)
    footer(t)


def footer(t):
    line(L,105,R,105)
    label(L,83,'Mala Tablica · tablica.rs',11,'Bold',TEAL)
    label(L,64,t['permission'],9.2)
    label(L,46,t['footer'],9.2,'Regular',GRAY)
    qr(c,'https://tablica.rs/')
    c.showPage()


def book(path,data,key,t,test=False):
    global c
    c=Canvas(str(path),pagesize=A4,invariant=1,pageCompression=1)
    c.setTitle('Mala Tablica · '+t['grade'][data['grade']-1]+' · '+t['key' if key else 'work'])
    c.setAuthor('Mala Tablica · tablica.rs')
    for sheet in data['sheets']:
        c.bookmarkPage(sheet['id'])
        c.addOutlineEntry(sheet['title'],sheet['id'])
        page(data['grade'],sheet,key,t,test)
    c.save()
    assert len(PdfReader(path).pages)==len(data['sheets'])


labels=dict(grade=[f'{i}. razred' for i in range(1,5)],key='Rešenja i objašnjenja',work='Radni list',
            permission='Materijali su besplatni za ličnu upotrebu i korišćenje u nastavi.',
            name='Ime',date='Datum',vote=['Iva','Lana','Pavle'],books=['Ponedeljak','Utorak','Sreda'],
            table=[['Odeljenje','IV-1','IV-2','IV-3'],['Učenici','26','28','25']],
            footer='Vežbaj množenje i deljenje na adresi https://tablica.rs/')
if __name__=='__main__':
    files=[]
    for script in ['latinica','cirilica']:
        t=labels if script=='latinica' else convert(labels)
        for g in range(1,5):
            data=json.loads((HERE/f'razred-{g}.json').read_text())
            if script=='cirilica': data=convert(data)
            for key in [False,True]:
                path=OUT/f"{g}-razred-{'resenja' if key else 'zadaci'}-{script}.pdf"
                book(path,data,key,t)
                files.append(path)
    for key in ['zadaci','resenja']:
        merged=PdfWriter()
        for path in files:
            if key+'-latinica' in path.name:
                merged.append(path,outline_item=path.name[0]+'. razred')
        merged.add_metadata({'/Title':'Mala Tablica · '+labels['work' if key=='zadaci' else 'key']})
        merged.write(OUT/f'{key}-1-4.pdf')
    with ZipFile(OUT/'matematika-1-4.zip','w',ZIP_DEFLATED) as archive:
        for path in files:
            archive.write(path,f'{path.name[0]}-razred/'+path.name)
    print(len(files),'knjižica po 8 strana')
