"""Dopune po pojedinačnim veštinama. Dva unapred odabrana skupa podataka po listu."""
from itertools import accumulate
from math import prod
from operator import add, sub, mul, floordiv
import re

units={g:[] for g in range(1,5)}
def num(a):
    return f'{a:,}'.replace(',',' ') if type(a)==int else str(a)

def oblik(n,jedan,nekoliko,mnogo):
    if 11<=n%100<=14: return mnogo
    return jedan if n%10==1 else nekoliko if 2<=n%10<=4 else mnogo

def q(text,answer,why,fig=None):
    row=dict(question=text, answer=num(answer), why=why)
    if fig: row['figure']=fig
    return row

def unit(g,title,area,aliases,goal,rule,example,worked,tip,credit,make):
    uid=f'{g}-{17+len(units[g])}'
    u=dict(id=uid,title=title,area=area,aliases=aliases,goal=goal,rule=rule,example=example,
           worked=worked,tip=tip,grading=credit)
    for k,field in enumerate(['tasks','test']):
        u[field]=make(k)
        assert len(u[field])==4
        for j,r in enumerate(u[field],1):
            r['id']=uid+('-k' if k else '-')+str(j)
    units[g].append(u)

def pair(g,title,area,aliases,goal,rule,example,worked,tip,credit,*rows):
    # Red je pitanje | odgovor | postupak | opcioni crtež. U uglastim zagradama
    # su podaci za redovno vežbanje i pripremnu proveru, razdvojeni tildom.
    def make(k):
        qs=[]
        for r in rows:
            s=re.sub(r'\[([^~\]]+)~([^\]]+)\]',lambda m:m.group(k+1),r)
            assert not any(x in s for x in '[]~') and r!=s,r
            qs.append(q(*s.split('|')))
        return qs
    unit(g,title,area,aliases,goal,rule,example,worked,tip,credit,make)

B='Brojevi'
G='Geometrija'
M='Merenje i mere'
R='Računanje'
E='Jednačine i nejednačine'
T='Priče i podaci'
F='Razlomci i decimale'

pair(1,'Položaj i veličina predmeta',G,'ispred iza iznad ispod između levo desno unutar izvan viši niži duži kraći',
'Opisujem gde se šta nalazi i upoređujem veličine.',
'Izaberi jedan predmet pa reci gde je drugi u odnosu na njega. Za poređenje visine postavi ih na istu podlogu.',
'Na istoj polici čaša je viša od šolje. Šta možeš reći za šolju?',
'Šolja je niža od čaše. Sada prvo govorimo o šolji pa menjamo reč kojom ih poredimo.',
'Probajte sa predmetima sa stola. Neka dete zameni njihov položaj i ponovo ga opiše.',
'Za tačan odnos visina prva dva predmeta dajte 1 bod. Za poređenje sva tri dodajte još 1.',
'Nacrtaj [krug i označi tačku unutar njega.|Tačka je u krugu.|Tačka je unutra. Ne sme biti na ivici kruga.~kvadrat i označi tačku izvan njega.|Tačka je van kvadrata.|Ne sme biti na njegovoj ivici.]',
'Koji oblik je [desno od trougla?|Kvadrat|Gledamo od trougla ka desnoj strani.~levo od trougla?|Krug|Od trougla prelazimo na levu stranu.]|shapes',
'[Iva stoji iza Luke. Ko je ispred Ive?|Luka|Ako je Iva iza njega, on je ispred nje.~Maca je ispod stola. Gde je sto u odnosu na macu?|Iznad mace.|Zamenili smo mesta u opisu.]',
'[Bor je viši od lipe. Lipa je viša od ruže. Šta je najviše, a šta najniže?|Bor je najviši, ruža najniža.|Redom po visini idu bor, lipa i ruža.~Vaza je niža od flaše, a flaša je niža od bokala. Poređaj ih od najnižeg do najvišeg predmeta.|Vaza, flaša, bokal.|Flaša je viša od vaze, ali niža od bokala.]')

pair(1,'Skupovi i razvrstavanje',B,'grupisanje zajedničko svojstvo pripada ne pripada jednako mnogo više manje',
'Grupišem po jednoj osobini i poredim grupe.',
'Prvo reci šta je zajedničko predmetima u grupi. Za poređenje napravi parove, po jedan predmet iz svake grupe.',
'Da li rukavica pripada grupi u kojoj su jabuka, kruška i šljiva?',
'Ne. Grupu čini voće. Rukavica je deo odeće.',
'Razvrstajte igračke jednom po boji i drugi put po obliku.',
'Za dva tačna skupa dajte 1 bod, a za tačno poređenje još 1.',
'Šta ne pripada grupi i zašto? [Pas, mačka, sto, zec.|Sto|Sve ostalo su životinje.~Kašika, viljuška, mrav, nož.|Mrav|Ostalo je pribor za jelo.]',
'Nacrtaj [3 kruga i isto toliko kvadrata.|3 kruga i 3 kvadrata|Za svaki krug nacrtaj po jedan kvadrat.~4 tačke i isto toliko zvezdica.|4 tačke i 4 zvezdice|Svaka tačka ima svoju zvezdicu.]',
'[Imamo 4 lokota i 5 ključeva. Svaki lokot dobija po jedan ključ. Šta ostaje?|Jedan ključ|Četiri para ostavljaju jedan ključ bez para.~Ima 6 tanjira i 4 šolje. Na svaki tanjir može po jedna šolja. Koliko je praznih tanjira kada rasporediš sve šolje?|Dva tanjira|Posle četiri para ostala su dva tanjira.]',
'Razvrstaj brojeve [1, 4, 2, 7 i 8 na manje i veće od 3. Kojih je više?|Manji su 1 i 2. Veći su 4, 7 i 8. Više je većih.|U prvoj grupi su dva, a u drugoj tri broja.~2, 6, 1, 8 i 3 na manje i veće od 5. Kojih je više?|Manji su 2, 1 i 3. Veći su 6 i 8. Više je manjih.|Tri broja su manja od pet, a dva veća.]')

def line_unit(g,start,step,title):
    def make(k):
        a=start+k*step*12
        d=step
        p=lambda n:num(a+n*d)
        fig=f'axis-{a}-{d}'
        return [
            q('Pogledaj brojevnu pravu. Koliko vredi jedan korak?',d,f'Od {p(0)} do {p(1)} dodali smo {num(d)}.',fig),
            q(f'Koristi crtež iznad. Koji broj je kod oznake {"AB"[k]}?',p(3+k*4),f'Od {p(0)} idi udesno. Broj koraka je {3+k*4}.'),
            q(f'Od broja {p(8)} pomeri se {2+k} podeoka ulevo. Gde stižeš?',p(6-k),f'Levo brojevi opadaju. {p(8)} − {num(d*(2+k))} = {p(6-k)}.'),
            q(f'Koji broj je tačno na sredini između {p(2)} i {p(8)}? Objasni.',p(5),f'Između njih je šest koraka. Kreni od {p(2)} i pređi tri koraka udesno.')]
    unit(g,title,B,'brojevna linija brojevni pravac brojna prava upoređivanje brojeva korak brojevna poluprava',
        'Čitam podeoke i određujem položaj broja na pravoj.',
        'Razmaci na pravoj su jednaki. Udesno dodaj vrednost koraka, a ulevo je oduzmi.',
        f'Na susednim oznakama su {num(start+step)} i {num(start+2*step)}. Koji broj ide odmah desno?',
        f'Korak je {num(step)}. Još jedan korak daje {num(start+2*step)} + {num(step)} = {num(start+3*step)}.',
        'Brojite razmake između crtica. Prva crtica označava početak puta.',
        'Za tri koraka od bilo kog kraja ka sredini dajte 1 bod. Za tačan broj dodajte još 1.',make)
line_unit(1,10,1,'Brojevi na brojevnoj pravoj')

def order(g,title,examples,step=1):
    def make(k):
        a,b,c,d=examples[k]
        f=num
        return [q(f'Napiši neposrednog prethodnika i sledbenika broja {f(a)}.',f'{f(a-1)} i {f(a+1)}',f'Oduzmi jedan, pa početnom broju dodaj jedan.'),
                q(f'Uporedi znakom < ili >.  {f(b)} □ {f(c)}',f'{f(b)} {">" if b>c else "<"} {f(c)}',f'Broj {f(max(b,c))} nalazi se desno od broja {f(min(b,c))} na pravoj.'),
                q('Poređaj od najmanjeg do najvećeg.  '+', '.join(map(f,[a,b,c,d])),', '.join(map(f,sorted([a,b,c,d]))),'Najpre uporedi broj cifara. Za isti broj cifara čitaj sleva do prve razlike.'),
                q(f'Posmatraj brojeve veće od {f(d)} i manje od {f(d+step*5)}. Koji je najmanji, a koji najveći?',f'{f(d+1)} i {f(d+step*5-1)}',f'Najmanji je odmah posle {f(d)}. Najveći je neposredno pre {f(d+5*step)}.')]
    a=examples[0][1]
    unit(g,title,B,'susedi prethodnik sledbenik manji veći poređenje brojeva uređivanje znakovi nejednakosti',
         'Određujem susede i redosled brojeva.', 'Prethodnik je za jedan manji, a sledbenik za jedan veći od datog broja. Širi kraj znaka okreni ka većem broju.',
         f'Koji broj dolazi odmah posle {num(a)}?',f'Dodaj jedan. {num(a)} + 1 = {num(a+1)}. Zato je {num(a)} < {num(a+1)}.',
         'Proverite prelazak preko pune desetice. Kod poređenja neka dete pročita ceo zapis naglas.',
         'Dajte po 1 bod za pravilno izabranu donju i gornju vrednost.',make)
order(1,'Poređenje brojeva i susedi',[(50,37,73,46),(90,85,58,29)])

pair(1,'Parni i neparni brojevi',B,'parnost broja parovi prva stotina brojanje sa preskokom',
'Proveravam da li svi predmeti mogu da se upare.',
'Paran broj se završava cifrom 0, 2, 4, 6 ili 8. Kada je broj neparan, jedan predmet ostane bez para.',
'Da li je 13 paran broj?', 'Od 13 dugmadi dobiješ šest parova. Jedno dugme ostane samo, pa je broj neparan.',
'Za proveru upotrebite žetone pa usmerite pažnju na poslednju cifru.',
'Za proveru parnosti dajte 1 bod, za objašnjenje pomoću parova ili cifre još 1.',
'Zaokruži parne brojeve. [15, 16, 22, 33, 60|16, 22 i 60|Završavaju se na 6, 2 i 0.~19, 24, 31, 48, 80|24, 48 i 80|Završavaju se na 4, 8 i 0.]',
'Napiši sve neparne brojeve između [30 i 36.|31, 33, 35|Kreni od 31 pa dodaj po dva.~42 i 48.|43, 45, 47|Kreni od 43 pa dodaj po dva.]',
'Koji je najveći [paran broj manji od 80?|78|79 je neparan. Broj ispred njega je 78.~neparan broj manji od 91?|89|90 je paran. Pre njega je 89.]',
'Može li se [17~26] dece rasporediti u parove tako da niko ne ostane sam? Objasni.|[Ne.|17 je neparan broj pa jedno dete ostaje samo.~Da.|26 je paran broj jer se završava na 6.]')

def place(g,title,values):
    def expand(n):
        return ' + '.join(num(int(c)*10**i) for i,c in reversed(list(enumerate(str(n)[::-1]))) if c!='0')
    def make(k):
        n,m,b,c,p=values[k]
        v=(n//p)%10
        assert str(n).count(str(v))==1
        return [q(f'Koju vrednost ima cifra {v} u broju {num(n)}?',v*p,f'Jedna jedinica tog mesta vredi {num(p)}. Cifra {v} na tom mestu vredi {num(v*p)}.'),
                q(f'Rastavi broj {m} na desetice i jedinice.' if g==1 else f'Zapiši {num(m)} kao zbir vrednosti njegovih cifara. Izostavi nule.',expand(m),'Čitaj sleva. Zapiši koliko vredi svaka cifra različita od nule.'),
                q(f'Zapiši jednim brojem.  {expand(b)}',b,f'Prazna mesta popuni nulama. Dobijaš broj {num(b)}.'),
                q(f'U broju {num(c)} zameni cifru na mestu desetica nulom. Koji broj dobijaš i za koliko je manji?',f'{num(c-c%100+c%10)}, manji je za {c%100-c%10}.',f'Vrednost cifre desetica je {c%100-c%10}. Sve ostale cifre ostaju na mestu.')]
    unit(g,title,B,'mesna vrednost cifre jedinice desetice stotine hiljade čitanje pisanje dekadni zapis rastavljanje brojeva',
        'Čitam cifre prema mestu u broju.', 'Mesta cifara broji zdesna. Prvo su jedinice, zatim desetice. Svako sledeće mesto vredi deset puta više.',
        'Da li u brojevima 62 i 26 cifra 6 ima istu vrednost?', 'U 62 ona vredi šest desetica, odnosno 60. U 26 je na mestu jedinica i vredi samo 6.',
        'Neka dete podvuče traženu cifru i objasni šta ta cifra broji.',
        'Dajte 1 bod za novi broj i 1 za tačno smanjenje.',make)
place(1,'Desetice i jedinice',[(43,58,63,85,10),(72,36,91,47,10)])
pair(1,'Rastavljanje broja i dopuna do 10',R,'sastavljanje sabirci zbir brojevi prve desetice',
'Rastavljam isti broj na različite parove sabiraka.',
'Broj možeš podeliti u dve grupe. Kad prebrojiš obe grupe zajedno, opet dobijaš početni broj.',
'Kako da 7 rastaviš na dva sabirka?', 'Odvoj 3 dugmeta. Ostala su 4. Zato je 7 = 3 + 4. Drugi primer je 7 = 2 + 5.',
'Koristite deset dugmadi. Nekoliko sakrijte ispod šake.',
'Dajte po 1 bod za svaku različitu podelu. Zamena mesta istih sabiraka je ista podela.',
'Dopuni [6 + □ = 10.|4|Posle 6 prebroj još 7, 8, 9 i 10.~3 + □ = 10.|7|3 i 7 daju deseticu.]',
'Koliko nedostaje od [8 do 10?|2|Dodaj 2 da stigneš do deset.~5 do 10?|5|Dve petice daju deset.]',
'Od [9 perli su 4 bele. Ostale su crne.|5 crnih perli|4 + 5 = 9.~8 perli su 2 bele. Ostale su crne.|6 crnih perli|2 + 6 = 8.]'.replace('Ostale su crne.', 'Ostale su crne. Koliko ih je crnih?'),
'Podeli [8~9] klikera u dve neprazne grupe na dva načina. Nemoj samo zameniti mesta grupama.|[Na primer 1 + 7 i 3 + 5.|Oba zbira su 8.~Na primer 1 + 8 i 4 + 5.|Oba zbira su 9.]')

def grouping(g,triples):
    a,b,c=triples[0]
    def make(k):
        a,b,c=triples[k]
        return [q(f'Zameni mesta sabircima pa izračunaj {a} + {b}.',f'{b} + {a} = {a+b}','Zbir ostaje isti kad sabirci zamene mesta.'),
        q(f'Koja dva broja daju punu deseticu u zbiru {a} + {b} + {c}?',f'{a} i {c}',f'{a} + {c} = {a+c}.'),
        q(f'Združi sabirke tako da lakše sabereš {c} + {b} + {a}.',a+b+c,f'Prvo {c} + {a} = {a+c}. Zatim {a+c} + {b} = {a+b+c}.'),
        q(f'Izračunaj {b} + {c} + {a}. Pokaži dva različita izbora za prvi par.',a+b+c,f'Možeš prvo sabrati {b} + {c} = {b+c}, pa dodati {a}. Možeš i prvo {c} + {a} = {c+a}, pa dodati {b}.')]
    unit(g,'Zamena mesta i združivanje sabiraka',R,'svojstva sabiranja redosled sabiraka komutativnost asocijativnost',
        'Biram koji par sabiraka prvo da saberem.', 'Zbir ostaje isti kad sabirci zamene mesta. Kada imaš tri sabirka, izaberi koja dva ćeš prvo sabrati.',
        'Kako najlakše da izračunaš 9 + 4 + 1?', 'Prvo spoji 9 i 1 u deseticu. Ostaje da dodaš 4. Zbir je 14.',
        'Pitajte koje dve kartice sa brojevima dete želi prvo da spoji i zašto.',
        'Dajte po 1 bod za svaki ispravan način sa različitim prvim parom.',make)
grouping(1,[(7,5,3),(6,7,4)])
grouping(2,[(28,16,12),(37,24,13)])

def inverse(g,tuples):
    def make(k):
        x,y=tuples[k]
        z=x+y
        return [q(f'Sabirci su {x} i {y}. Koliki je zbir?',z,f'{x} + {y} = {z}.'),
            q(f'Umanjenik je {z}, a umanjilac {x}. Izračunaj razliku.',y,f'{z} − {x} = {y}. Oduzimanjem jednog sabirka ostaje drugi.'),
            q(f'Proveri oduzimanje {z} − {y} = {x} sabiranjem.',f'{x} + {y} = {z}','Razlika i umanjilac zajedno daju umanjenik.'),
            q(f'Na osnovu {x+1} + {y} = {z+1} napiši dva oduzimanja.',f'{z+1} − {x+1} = {y} i {z+1} − {y} = {x+1}','Za oba računa kreni od zbira. Svaki put oduzmi drugi sabirak.')]
    unit(g,'Veza sabiranja i oduzimanja',R,'sabirak zbir umanjenik umanjilac razlika provera',
        'Koristim jedno sabiranje da napišem dva oduzimanja.',
        'Sabirci zajedno daju zbir. Kad od zbira oduzmeš jedan sabirak, ostaje drugi.',
        'Šta možeš zaključiti iz 8 + 3 = 11?', 'Od 11 oduzmi 8 i ostaje 3. Ako od 11 oduzmeš 3, ostaje 8.',
        'Neka dete imenuje brojeve u svakom zapisu. Prvo spojite dve grupe, pa odvojite jednu.',
        'Dajte po 1 bod za svako tačno oduzimanje.',make)
inverse(1,[(8,6),(7,9)])
inverse(2,[(38,25),(49,35)])

signs={'+':add,'−':sub,'·':mul,':':floordiv}
def missing(g,op,left,title,sets):
    def eq(a,b):
        v=signs[op](a,b)
        x,y=(a,b) if left else (b,a)
        if op==':': assert b>0 and a%b==0
        inv={'+':(v,'−',y),'−':(v,'+',y) if left else (y,'−',v),'·':(v,':',y),':':(v,'·',y) if left else (y,':',v)}[op]
        assert signs[inv[1]](inv[0],inv[2])==x
        f=lambda t:' '.join(map(num,t))
        unknown='□' if g==1 else 'x'
        return f([unknown if left else a,op,b if left else unknown,'=',v]),x, f(inv)+f' = {num(x)}. Provera je '+f([a,op,b,'=',v])+'.',v
    rule={'+':'Od zbira oduzmi poznati sabirak.','−':'Saberi razliku i umanjilac.' if left else 'Od umanjenika oduzmi razliku.','·':'Proizvod podeli poznatim činiocem različitim od nule.',':':'Pomnoži količnik i delilac.' if left else 'Podeli deljenik količnikom koji je različit od nule.'}[op]
    def make(k):
        rows=[]
        for i,(a,b) in enumerate(sets[k+1]):
            exp,x,why,v=eq(a,b)
            guess=x+2
            if g==1: guess=x-1
            if g==2 and op=='·': guess=x-1
            if op==':': guess=x-b if left else 1
            if i==2: assert guess!=x and guess>0
            prompt=['Pronađi broj koji nedostaje.  ','Dopuni jednakost i proveri.  ',f'Da li je {num(guess)} rešenje? Ako nije, pronađi tačan broj.  '][i] if i<3 else ''
            if i==3:
                story={'+':f'U kutiji su plave i crvene perle. Plavih je {num(b if left else a)}. Ukupno ih je {num(v)}. Koliko je crvenih?',
                '−':(f'Prodali smo {num(b)} {oblik(b,"kartu","karte","karata")}. Ostalo ih je još {num(v)}. Koliko ih je bilo?' if left else f'Pre prodaje {oblik(a,"je bila","su bile","je bilo")} {num(a)} {oblik(a,"karta","karte","karata")}. Ostalo ih je još {num(v)}. Koliko je prodato?'),
                '·':f'U {num(b if left else a)} jednakih paketa ima ukupno {num(v)} {oblik(v,"olovka","olovke","olovaka")}. Koliko je olovaka u jednom paketu?',
                ':':(f'Na svakoj od {num(b)} polica ima po {num(v)} knjiga. Koliko je knjiga ukupno?' if left else f'Na police smo rasporedili {num(a)} knjiga, po {num(v)} na svaku. Koliko je polica popunjeno?')}[op]
                rows.append(q(story+' Zapiši jednakost.',f'{exp}. Traženi broj je {num(x)}.',why))
            else: rows.append(q(prompt+exp,('Nije. ' if i==2 else '')+num(x),why))
        return rows
    exp,x,why,v=eq(*sets[0])
    unit(g,title,E,'nepoznati broj jednačine sa '+{'+':'sabiranjem','−':'oduzimanjem','·':'množenjem',':':'deljenjem'}[op],
        'Određujem nepoznati broj i proveravam ga.',rule+' Dobijeni broj upiši na prazno mesto i proveri jednakost.',
        'Koji broj nedostaje?  '+exp,why,
        'Najpre pokrijte nepoznati broj. Pitajte koju ulogu ima u računu i kako ćemo ga proveriti.',
        'Za odgovarajuću jednakost dajte 1 bod, za tačno rešenje još 1.',make)
def trio(g,x,y,z):
    missing(g,'+',True,'Nepoznati sabirak',x)
    missing(g,'−',True,'Nepoznati umanjenik',y)
    missing(g,'−',False,'Nepoznati umanjilac',z)
trio(1,[(6,4),[(3,5),(7,6),(25,4),(32,25)],[(5,4),(8,7),(41,6),(45,32)]],
    [(12,4),[(7,2),(14,6),(39,5),(57,23)],[(9,4),(13,5),(68,4),(76,32)]],
    [(13,4),[(8,3),(16,7),(48,6),(69,35)],[(9,2),(15,8),(59,4),(88,53)]])
trio(2,[(27,8),[(17,9),(28,35),(43,29),(38,47)],[(35,7),(19,44),(56,18),(46,28)]],
    [(42,17),[(32,8),(54,26),(73,37),(81,46)],[(45,9),(63,38),(92,47),(94,58)]],
    [(40,13),[(22,8),(65,39),(91,24),(87,48)],[(34,6),(42,16),(85,49),(93,56)]])
trio(3,[(248,152),[(125,60),(357,164),(403,279),(376,268)],[(240,75),(385,293),(523,188),(458,269)]],
    [(503,286),[(280,60),(516,237),(704,368),(641,276)],[(370,90),(627,238),(805,456),(923,457)]],
    [(605,378),[(450,70),(634,246),(902,573),(729,346)],[(520,80),(742,385),(803,468),(821,463)]])
missing(2,'·',False,'Nepoznati činilac',[(6,4),[(3,7),(8,5),(7,9),(8,6)],[(4,8),(9,6),(7,5),(9,7)]])
missing(3,'·',True,'Nepoznati činilac',[(47,6),[(30,5),(72,6),(95,4),(86,7)],[(40,7),(68,8),(83,5),(94,6)]])
missing(2,':',True,'Nepoznati deljenik',[(30,5),[(18,3),(42,7),(54,6),(72,9)],[(24,4),(56,8),(45,9),(63,7)]])
missing(2,':',False,'Nepoznati delilac',[(21,3),[(20,4),(48,6),(64,8),(56,7)],[(28,7),(54,9),(72,8),(40,5)]])
def column(a,b,op):
    # Pisani postupak se objašnjava od mesta na kom nastaje prenos ili pozajmica.
    place=1
    while place<=a:
        x=a//place%10
        y=b//place%10
        name={1:'jedinica',10:'desetica',100:'stotina',1000:'hiljada',10000:'desetica hiljada',100000:'stotina hiljada'}[place]
        if op=='+' and x+y>=10:
            return f'Na mestu {name} saberi {x} + {y} = {x+y}. Piši {x+y-10}, prenesi 1 na sledeće mesto.'
        if op=='−' and x<y:
            if a//(10*place)%10==0:
                return f'Na mestu {name} nema dovoljno za oduzimanje. Pronađi najbližu cifru levo od tog mesta koja nije nula. Razmenjuj redom do mesta {name}. Sada je {x+10} − {y} = {10+x-y}.'
            return f'Na mestu {name} ne možemo oduzeti {y} od {x}. Razmeni jednu veću jedinicu za deset manjih. Sada je {x+10} − {y} = {10+x-y}.'
        place*=10
    return 'Počni od jedinica i računaj svako mesto zasebno. Nema prelaska.'

def arithmetic(g,op,title,values):
    def solve(a,b):
        z=signs[op](a,b)
        x,y,w=map(num,(a,b,z))
        if op in '+−':
            if g>=3:
                method=column(a,b,op)
            else:
                tens,ones=divmod(b,10)
                mid=signs[op](a,tens*10)
                method=f'{a} {op} {tens*10} = {mid}. '
                step=10-mid%10 if op=='+' else mid%10
                if 0<step<ones:
                    full=signs[op](mid,step)
                    method+=f'Do pune desetice računaj {mid} {op} {step} = {full}. Zatim {full} {op} {ones-step} = {z}.'
                else:
                    method+=f'Zatim {mid} {op} {ones} = {z}.'
        elif op=='·':
            if b>=10:
                h=(b//10)*10
                method=f'Pomnoži sa {h}, zatim sa {b-h}. Saberi delimične proizvode {num(a*h)} + {num(a*(b-h))} = {w}.'
            else:
                h=a-a%10
                method=f'Rastavi prvi činilac na {num(h)} i {a-h}. Proizvodi su {num(h*b)} i {num((a-h)*b)}. Saberi ih.'
        else:
            assert a%b==0
            prefix=0
            steps=[]
            for digit in str(a):
                prefix=prefix*10+int(digit)
                if prefix>=b or steps:
                    v,r=divmod(prefix,b)
                    steps.append(f'{prefix} : {b} daje {v} (ostatak {r})')
                    prefix=r
            method='Spuštaj cifre redom. '+', '.join(steps)+'.'
        check={'+':f'{w} − {y} = {x}','−':f'{w} + {y} = {x}','·':f'{w} : {y} = {x}',':':f'{w} · {y} = {x}'}[op]
        return f'{x} {op} {y}',w,method,check
    def make(k):
        rows=[]
        for i,(a,b) in enumerate(values[1+k]):
            exp,z,why,check=solve(a,b)
            prompt='Izračunaj '+exp+'.'
            if i==1: prompt='Izračunaj i proveri.  '+exp
            if i==2: prompt=f'Pronađi grešku i ispravi račun.  {exp} = {num(signs[op](a,b)+ (1 if g==1 else 10))}'
            if i==3:
                prompt={'+':f'U parku smo pre podne izbrojali {num(a)} {oblik(a,"posetu","posete","poseta")}, a posle podne {num(b)}. Koliko je bilo poseta ukupno?',
                    '−':f'Za priredbu smo pripremili {num(a)} {oblik(a,"kartu","karte","karata")}. Prodali smo {num(b)}. Koliko je karata ostalo?',
                    '·':f'Imamo {num(b)} {oblik(b,"kutiju","kutije","kutija")} sa po {num(a)} {oblik(a,"kockicom","kockice","kockica")}. Koliko je kockica ukupno?',
                    ':':f'Rasporedili smo {num(a)} {oblik(a,"olovku","olovke","olovaka")} u {num(b)} jednakih paketa. Koliko je olovaka po paketu?'}[op]
            rows.append(q(prompt,exp+' = '+z,why+(' Provera je '+check+'.' if i in [1,2] else '')))
        return rows
    exp,z,method,check=solve(*values[0])
    unit(g,title,R,'računske operacije '+{'+':'sabirci zbir sabiranje brojeva','−':'razlika umanjenik umanjilac oduzimanje brojeva','·':'činioci proizvod množenje brojeva',':':'deljenik delilac količnik deljenje brojeva'}[op]+(' pisani pismeni postupak usmeni' if g>=3 else ''),
        'Računam postupno i proveravam rezultat obrnutom operacijom.',
        {'+':'Sabiraj jedinice sa jedinicama, desetice sa deseticama. Deset jedinica čini novu deseticu.',
         '−':'Oduzimaj jedinice od jedinica, desetice od desetica. Jednu deseticu po potrebi razmeni za deset jedinica.',
         '·':'Razloži jedan činilac na zbir. Svaki deo pomnoži istim brojem i saberi proizvode.',
         ':':'Deli sleva. Uz ostatak dopiši sledeću cifru deljenika. Ako novi broj nije dovoljan za jednu grupu, u količniku napiši nulu.'}[op],
        'Kako se računa '+exp+'?',method+' Rezultat je '+z+'.',
        'Neka dete proceni veličinu rezultata pre računanja. Kod pisanja poravnajte mesta cifara.',
        'Za izbor odgovarajućeg računa dajte 1 bod, za tačan rezultat u priči još 1.',make)

arithmetic(1,'+','Sabiranje do 100 bez prelaska',[(32,25),[(23,14),(45,33),(51,27),(34,42)],[(21,26),(54,25),(36,43),(57,32)]])
arithmetic(1,'−','Oduzimanje do 100 bez prelaska',[(69,24),[(37,13),(86,34),(79,52),(98,43)],[(48,21),(74,32),(68,35),(89,27)]])
arithmetic(2,'+','Sabiranje sa prelaskom preko desetice',[(38,25),[(18,15),(46,27),(56,18),(39,44)],[(27,14),(37,36),(45,28),(48,35)]])
arithmetic(2,'−','Oduzimanje sa prelaskom preko desetice',[(73,38),[(41,16),(62,34),(70,45),(84,39)],[(52,24),(81,45),(90,36),(72,58)]])
arithmetic(3,'+','Pismeno sabiranje do 1 000',[(375,247),[(243,316),(468,157),(585,236),(364,458)],[(421,253),(377,164),(597,225),(486,357)]])
arithmetic(3,'−','Pismeno oduzimanje do 1 000',[(752,368),[(768,325),(932,475),(600,287),(814,469)],[(886,362),(853,486),(700,356),(924,375)]])
arithmetic(3,'·','Množenje jednocifrenim brojem',[(125,4),[(132,3),(143,6),(205,4),(117,7)],[(213,3),(126,7),(306,3),(108,8)]])
arithmetic(3,':','Pismeno deljenje bez ostatka',[(356,4),[(248,2),(426,6),(612,3),(675,9)],[(369,3),(448,7),(824,4),(648,8)]])
arithmetic(4,'+','Sabiranje višecifrenih brojeva',[(39258,14863),[(21340,24513),(169842,47389),(391402,182769),(32947,18426)],[(41224,36531),(163728,96843),(576304,237899),(48368,24657)]])
arithmetic(4,'−','Oduzimanje višecifrenih brojeva',[(70182,26954),[(68742,34221),(102683,38759),(300000,175842),(52046,19857)],[(76846,23513),(173529,85749),(400000,258631),(41308,28749)]])
arithmetic(4,'·','Množenje višecifrenim brojem',[(347,26),[(240,35),(508,43),(647,105),(156,32)],[(360,24),(706,48),(812,203),(184,46)]])
arithmetic(4,':','Deljenje višecifrenim brojem',[(8352,24),[(5760,24),(14336,32),(125*304,125),(48*356,48)],[(7560,36),(15264,48),(135*406,135),(56*248,56)]])

def roman(g,values):
    def romanize(n):
        s=''
        for value,letter in [(1000,'M'),(900,'CM'),(500,'D'),(400,'CD'),(100,'C'),(90,'XC'),(50,'L'),(40,'XL'),(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I')]:
            s+=letter*(n//value)
            n%=value
        return s
    def parts(n):
        return ', '.join(romanize(i)+' = '+str(i) for i in [n//100*100,n//10%10*10,n%10] if i)
    def make(k):
        a,b,c,d=values[k]
        return [q(f'Pročitaj broj {romanize(a)}. Zapiši ga arapskim ciframa.',a,parts(a)+'.'),
                q(f'Zapiši {b} rimskim ciframa.',romanize(b),parts(b)+'.'),
                q(f'Uporedi brojeve {romanize(c)} i {romanize(d)}.',romanize(c)+(' < ' if c<d else ' > ')+romanize(d),f'Uporedi {c} i {d}.'),
                q(f'Koji su susedi broja {romanize(b)}? Zapiši ih rimskim ciframa.',f'{romanize(b-1)} i {romanize(b+1)}',f'Broj je {b}. Tražimo zapise za {b-1} i {b+1}.')]
    unit(g,'Rimske cifre do '+('100' if g==2 else '1 000'),B,'rimski brojevi pisanje rimskim ciframa arapske',
        'Prelazim sa arapskih na rimske cifre i obrnuto.',
        ('Zapamti I za 1, V za 5, X za 10, L za 50 i C za 100. U paru IV manju vrednost oduzimamo od veće.' if g==2 else
        'C označava 100, D označava 500, a M označava 1 000. CD je 400, a CM je 900. Dodaj zapis desetica i jedinica.'),
        'Kako čitamo '+('XLIX' if g==2 else 'CMXLIV')+'?',('XL = 40, IX = 9. Broj je 49.' if g==2 else 'CM = 900, XL = 40, IV = 4. Broj je 944.'),
        'Razdvojite rimski broj na grupe. Pitajte zašto se u paru IX oduzima jedan.',
        'Svaki sused pravilno zapisan rimskim ciframa vredi po 1 bod.',make)
roman(2,[(34,49,59,61),(76,89,94,86)])
roman(3,[(543,699,409,490),(946,899,604,590)])

def table(f):
    def make(k):
        a,b,c,d=((3,7,4,9) if not k else (6,8,5,2))
        return [q('Zapiši kao množenje.  '+' + '.join([str(f)]*a),f'{a} · {f} = {a*f}',f'Broj sabiraka je {a}. Svi su jednaki broju {f}.'),
                q(f'Izračunaj {b} · {f} i napiši odgovarajuće deljenje brojem {f}.',f'{b*f} i {b*f} : {f} = {b}',f'Kad proizvod podeliš jednim činiocem, dobijaš drugi činilac.'),
                q(f'Dopuni i proveri.  □ · {f} = {c*f}',c,f'{c*f} : {f} = {c}. Provera je {c} · {f} = {c*f}.'),
                q(f'U svakom redu je isti broj stolica, po {f}. Koliko redova ima ako je ukupan broj stolica {d*f}?',f'Broj redova je {d}.',f'{d*f} : {f} = {d}. Provera je {d} · {f} = {d*f}.')]
    unit(2,f'Množenje i deljenje brojem {f}',R,f'tablica množenja sa {f} tablica deljenja sa {f} množenje broja {f} deljenje broj {f}',
        f'Pravim jednake grupe i proveravam deljenje brojem {f}.',
        f'Pri brojanju po {f} svaki sledeći broj dobijaš dodavanjem broja {f}. Deljenjem saznaš koliko ima takvih grupa.',
        f'Kako da od 5 · {f} stigneš do 10 · {f}?',f'Pet grupa daje {5*f}. Još pet istih grupa daje još {5*f}. Ukupno je {5*f} + {5*f} = {10*f}.',
        'Uvežbajte i obrnut smer. Recite proizvod pa tražite da dete odredi broj grupa.',
        'Za izbor deljenja ili crtež jednakih grupa dajte 1 bod, za broj redova još 1.',make)
for f in [2,5,10,3,4,6,7,8,9]: table(f)

pair(2,'Deljivost i sadržaoci broja',B,'sadržalac sadržioci sadrzalac deljivi brojevi višekratnici',
'Prepoznajem brojeve koji mogu da se podele bez ostatka.',
'Sadržaoci broja 4 dobijaju se množenjem četvorke redom brojevima 1, 2, 3 i dalje. I nula je sadržalac broja 4.',
'Da li je 28 sadržalac broja 4?', 'Jeste, jer je 7 · 4 = 28. Možemo napraviti sedam punih grupa po četiri.',
'Prebrojavajte predmete u jednakim grupama. Obratite pažnju na reč „pozitivan“ koja isključuje nulu.',
'Dajte po 1 bod za svaki traženi zajednički sadržalac.',
'Napiši prva tri pozitivna sadržaoca broja [6.|6, 12 i 18|Dodaj po 6.~7.|7, 14 i 21|Dodaj po 7.]',
'Izdvoj brojeve deljive sa [5 iz niza 10, 13, 25, 32.|10 i 25|2 · 5 = 10 i 5 · 5 = 25.~3 iz niza 11, 15, 22, 27.|15 i 27|5 · 3 = 15 i 9 · 3 = 27.]',
'Da li [35 možeš podeliti na 6 jednakih grupa bez ostatka?|Ne.|5 · 6 = 30 i 6 · 6 = 36. Broj 35 je između.~32 možeš podeliti na 4 jednake grupe bez ostatka?|Da.|8 · 4 = 32.]',
'Napiši dva najmanja pozitivna broja deljiva i sa [2 i sa 3.|6 i 12|U nizu 3, 6, 9, 12 prvi parni brojevi su 6 i 12.~2 i sa 5.|10 i 20|U nizu 5, 10, 15, 20 prvi parni brojevi su 10 i 20.]')

pair(1,'Geometrijska tela oko nas',G,'kocka kvadar lopta valjak kupa piramida ravne i oble površi',
'Prepoznajem tela i razlikujem ih od ravnih figura.',
'Telo zauzima prostor. Kocka ima ravne strane. Lopta je obla. Valjak ima dva ravna kružna kraja.',
'Zašto točak može da se kotrlja, a kocka se prevrće?', 'Točak liči na nizak valjak i ima zaobljen deo. Kocka ima ravne strane i ivice.',
'Dajte detetu predmete sa stola. Proverite koji se mogu kotrljati u različitim pravcima.',
'Za prepoznavanje tela dajte 1 bod. Za pravilno opisan otisak dodajte još 1.',
'Koje telo liči na [lopticu za tenis?|Lopta|Svuda je obla.~veliku kartonsku kutiju za cipele?|Kvadar|Vidiš ravne pravougaone strane.]',
'Šta se lakše kotrlja po stolu, [konzerva na boku ili kocka?|Konzerva|Valjak ima obli deo.~kocka ili kliker?|Kliker|Ima oblik lopte.]',
'Šta je telo, a šta figura? [Kocka i kvadrat.|Kocka je telo, kvadrat figura.|Jedna strana kocke je kvadrat.~Lopta i krug.|Lopta je telo, krug figura.|Krug možeš da nacrtaš na papiru. Lopta zauzima prostor.]',
'[Na koje telo liči kockica za igru? Koji oblik ostavlja njena obojena strana?|Kocka, otisak je kvadrat.|Svaka strana je kvadrat.~Na koje telo liči limenka? Koji oblik ostavlja njeno obojeno ravno dno?|Valjak, otisak je krug.|Ravno dno valjka je krug.]')

pair(1,'Novac do 100 dinara',M,'apoeni novčanice kovanice dinar plaćanje kusur',
'Prepoznajem vrednost novca i biram kako da platim.',
'Vrednost novca pročitaj sa kovanice ili novčanice. Veći broj komada ne znači uvek više novca.',
'Da li dve novčanice od 10 dinara vrede više od jedne od 50?', 'Ne. Dve novčanice po 10 vrede 20 dinara. To je manje od 50.',
'Na papiriće upišite iznose 1, 2, 5, 10, 20, 50 i 100. Odglumite kupovinu.',
'Za pravilan izbor računa dajte 1 bod. Za tačan iznos kusura sa jedinicom dodajte još 1.',
'Koliko vrede zajedno [20 i 5~50 i 2] dinara?|[25 dinara|20 + 5 = 25.~52 dinara|50 + 2 = 52.]',
'Šta je više, [dve novčanice od 20 ili jedna od 50 dinara?|Jedna od 50.|20 + 20 = 40. To je manje od 50.~jedna novčanica od 100 ili dve od 20 dinara?|Jedna od 100.|20 + 20 = 40. To je manje od 100.]',
'Plati [30~70] dinara sa dve novčanice.|[20 i 10 dinara|20 + 10 = 30.~50 i 20 dinara|50 + 20 = 70.]',
'Kreda košta [25 dinara. Daješ 45~30 dinara. Daješ 50] dinara. Koliki kusur dobijaš?|20 dinara|[45 − 25~50 − 30] = 20.')

pair(2,'Dužina izlomljene linije',G,'nadovezivanje duži grafički prenošenje lenjir',
'Prenosim duži na pravu i sabiram njihove dužine.',
'Prenesi duži na istu pravu. Kraj jedne je početak sledeće. Zbir dužina se ne menja kad ispraviš izlomljenu liniju.',
'Dva dela staze su duga 4 m i 3 m. Koliki je ceo put?', 'Hodamo duž oba dela, pa ih sabiramo. 4 + 3 = 7 m. Prava prečica bi mogla biti kraća.',
'Dajte učeniku lenjir. Na pregibima izlomljene linije neka označi tačke.',
'Dajte 1 bod za pravilno nadovezane duži i 1 za izmerenu ukupnu dužinu.',
'Na pravoj nacrtaj duž dugu [3~4] cm. Obeleži oba kraja.|Duž od [3~4] cm.|Počni od nule na lenjiru i završi na oznaci za zadatu dužinu.',
'Saberi dužine delova puta od [8 m, 6 m i 4 m.|18 m|8 + 6 + 4 = 18.~7 m, 8 m i 5 m.|20 m|7 + 8 + 5 = 20.]',
'Izlomljena linija ima dva dela. Ukupna dužina je [14 cm, a prvi deo meri 9~17 cm, a prvi deo meri 8] cm. Koliko meri drugi?|[5 cm|14 − 9 = 5.~9 cm|17 − 8 = 9.]',
'Nadoveži na istoj pravoj duži od [2 cm i 5~3 cm i 6] cm. Izmeri ukupnu dužinu.|[7 cm|2 + 5 = 7.~9 cm|3 + 6 = 9.] Kraj prve duži je početak druge.')

def drawing(g):
    pair(g,'Crtanje figura na mreži' if g==2 else 'Preslikavanje figura na mreži',G,
    'tačkasta mreža kvadratna mreža kvadrat pravougaonik trougao pomeranje',
    'Pratim polja i čuvam oblik i veličinu figure.',
    'Izaberi početno teme. Zapamti za koliko polja se pomeraš do svakog sledećeg temena. Na mreži tačaka broji razmake.',
    'Koliko je razmaka između četiri uzastopne tačke u istom redu?',
    'Tri. Prva tačka je početak. Do druge ima jedan razmak, do treće dva, do četvrte tri.',
    'Kod prenosa proverite položaj svih temena. Za dodatnu vežbu ponovite crtež u programu za crtanje sa mrežom.',
    'Za pravilnu veličinu dajte 1 bod. Za tačno pomeranje svih temena još 1.',
    'Nacrtaj kvadrat čija stranica ima [2~3] razmaka.|Kvadrat stranice [2~3] razmaka.|Proveri sve četiri jednake stranice i prave uglove.|dotgrid',
    'Nacrtaj pravougaonik širine [4 i visine 2~5 i visine 3] polja.|[4 sa 2~5 sa 3] polja.|Naspramne stranice su jednake.|grid',
    'Spoji tri tačke u trougao. Donja stranica neka ima [3~4] razmaka.|Trougao sa osnovicom od [3~4] razmaka.|Treća tačka mora biti van prave na kojoj je osnovica.|dotgrid',
    'Pomeri nacrtanu figuru [5~6] polja udesno i nacrtaj je ponovo.|Ista figura pomerena udesno za [5~6] polja.|Svako teme pomeri za isti broj polja i spoji nova temena.|[move1~move2]')
drawing(2)
drawing(3)

def measure(g,title,aliases,large,small,rate,a,b,c,context):
    def make(k):
        x,y,z=a[k],b[k],c[k]
        if g==3 and large=='kg':
            left,right=[(420,360),(325,550)][k]
            grams=(850,725)[k]
            return [
                q('Koliko grama ima 1 kg?', '1 000 g','Jedan kilogram ima hiljadu grama.'),
                q(f'U jednoj kesi je {left} g, a u drugoj {right} g brašna. Koliko je to ukupno grama?',f'{left+right} g',f'Obe mase su u gramima. {left} + {right} = {left+right} g.'),
                q(f'Uporedi mase {grams} g i 1 kg. Koja je veća i za koliko?',f'Veća je masa od 1 kg, za {1000-grams} g.',f'1 kg = 1 000 g. Razlika je 1 000 − {grams} = {1000-grams} g.'),
                q(context.format(x=1,z=z,large=large,small=small),f'{1000-z} g',f'1 kg = 1 000 g. Preostalo je 1 000 − {z} = {1000-z} g.')]
        ratio=f'1 {large} = {num(rate)} {small}'
        return [q(f'Pretvori {x} {large} u {small}.',f'{num(x*rate)} {small}',f'{ratio}. Zato računamo {x} · {num(rate)} = {num(x*rate)}.'),
            q(f'Koliko je {y} {large} i {z} {small} ukupno u {small}?',f'{num(y*rate+z)} {small}',f'{num(y*rate)} + {z} = {num(y*rate+z)}.'),
            q(f'Šta je veće, {x} {large} ili {num(x*rate+(-1)**k*z)} {small}? Za koliko?',f'{"Druga" if k==0 else "Prva"} mera je veća za {z} {small}.',f'Prva mera je {num(x*rate)} {small}. Uporedi brojeve u istoj jedinici.'),
            q(context.format(x=y,z=z,large=large,small=small),f'{num(y*rate-z)} {small}',f'{y} {large} = {num(y*rate)} {small}. Razlika je {num(y*rate)} − {z} = {num(y*rate-z)} {small}.')]
    unit(g,title,M,aliases,'Pretvaram mere i računam u istoj jedinici.',
        f'Jedna veća jedinica ima {num(rate)} manjih. Zapiši vezu 1 {large} = {num(rate)} {small}. Pre poređenja sve pretvori u istu jedinicu.',
        f'Kako da zapišeš 1 {large} i 3 {small} samo u manjim jedinicama?',
        f'Zameni 1 {large} sa {num(rate)} {small}. Dodaj 3 {small} i dobijaš {num(rate+3)} {small}.',
        'Tražite da dete uz svaku meru upiše jedinicu. Pre računanja neka proceni koja je veličina veća.',
        'Za ispravno pretvaranje dajte 1 bod, a za razliku u traženoj jedinici još 1.',make)

measure(2,'Metar, decimetar i centimetar','merenje dužine metar dm cm', 'dm','cm',10,[3,5],[8,7],[6,9],
    'Od vrpce duge {x} {large} odsečeno je {z} {small}. Koliko centimetara je ostalo?')
measure(3,'Merenje mase u kilogramima i gramima','masa težina kg g kilogram gram tona','kg','g',1000,[1,1],[1,1],[340,275],
    'U kesi je {x} {large} pirinča. Utrošeno je {z} {small}. Koliko grama je ostalo?')
measure(3,'Merenje zapremine tečnosti','litar decilitar centilitar mililitar hektolitar dl cl ml hl','l','cl',100,[3,5],[4,6],[25,70],
    'U posudu je sipano {x} {large} vode. Odliveno je {z} {small}. Koliko centilitara je ostalo?')
measure(4,'Jedinice za površinu','kvadratni metar decimetar cm2 m2 pretvaranje mera','m²','dm²',100,[3,7],[8,6],[18,35],
    'Pano ima površinu {x} {large}. Slike pokrivaju {z} {small}. Koliko je kvadratnih decimetara slobodno?')
def update_measure(g,other,rule,example,worked,one,two):
    u=next(u for u in units[g] if u['title'].startswith(other))
    u.update(rule=rule,example=example,worked=worked)
    for field,task in [('tasks',one),('test',two)]:
        u[field][0]={**task,'id':u[field][0]['id']}
update_measure(2,'Metar','Jedan metar ima 10 decimetara ili 100 centimetara. Jedan decimetar ima 10 centimetara.',
    'Koliko decimetara ima 1 m?', 'Na metarskoj traci je deset delova od po 10 cm. Svaki takav deo je 1 dm. Zato je 1 m = 10 dm.',
    q('Izrazi 1 m u centimetrima.', '100 cm','Deset decimetara po 10 cm daje 100 cm.'),
    q('Koliko decimetara ima 80 cm?', '8 dm','Osam delova po 10 cm daje 80 cm.'))
update_measure(3,'Merenje mase','Za velike mase koristimo tone. Jedna tona ima 1 000 kg. Jedan kilogram ima 1 000 g.',
    'Koliko nedostaje od 780 kg do jedne tone?', '1 t = 1 000 kg. Nedostaje 1 000 − 780 = 220 kg.',
    q('Teret je težak 1 t. Koliko je to kilograma?', '1 000 kg','Jedna tona je hiljadu kilograma.'),
    q('Da li je 995 kg manje od 1 t? Za koliko?', 'Da, za 5 kg.','1 000 − 995 = 5.'))
update_measure(3,'Merenje zapremine','1 hl = 100 l. Jedan litar ima 10 dl, 100 cl ili 1 000 ml. Jedan centilitar ima 10 ml.',
    'Koliko mililitara ima 6 cl?', 'U svakom centilitru je 10 ml. Zato je 6 · 10 = 60 ml.',
    q('Koliko litara ima 3 hl?', '300 l','3 · 100 = 300.'),
    q('Koliko hektolitara ima 700 l?', '7 hl','Sedam stotina litara daje sedam hektolitara.'))

def distribute():
    def make(k):
        a,b,d=[(6,3,7),(5,4,8)][k]
        res=[]
        for op in ('+','−'):
            f=signs[op]
            for div in (False,True):
                x,y,s=(a*d,b*d,':') if div else (a,b,'·')
                exp=f'({x} {op} {y}) {s} {d}'
                h=signs[s]
                z=f(h(x,d),h(y,d))
                res.append(q(f'Izračunaj {exp} tako što prvo {"podeliš" if div else "pomnožiš"} oba broja iz zagrade brojem {d}.',z,
                    f'{x} {s} {d} {op} {y} {s} {d} = {h(x,d)} {op} {h(y,d)} = {z}.'))
        return res
    unit(2,'Množenje i deljenje zbira i razlike',R,'distributivnost deljenje zbira brojem množenje razlike brojem',
        'Računam sa svakim delom zbira ili razlike.',
        'Isti broj koristi za oba dela. Pri deljenju ovako računaj kada su oba broja deljiva datim brojem.',
        'Kako da izračunaš (18 + 12) : 6?', '18 : 6 = 3 i 12 : 6 = 2. Zbir je 3 + 2 = 5. Provera je 30 : 6 = 5.',
        'Obratite pažnju da li je zadržan znak između delova i da li je delilac isti.',
        'Za oba tačna količnika dajte 1 bod, za njihovu pravilno izračunatu razliku još 1.',make)
distribute()

def changing(op):
    plus=op=='+'
    name='zbira' if plus else 'razlike'
    def make(k):
        a,b,delta,h=[(345,126,20,40),(468,237,30,50)][k]
        z=signs[op](a,b)
        qs=[]
        for i,(dx,dy) in enumerate([(delta,0),(0,delta),(0,-h),(h,-delta if plus else delta)]):
            effect=signs[op](dx,dy)
            ans=signs[op](a+dx,b+dy)
            assert ans==z+effect
            change=('smanjuje' if effect<0 else 'povećava')
            reason=('Prvi sabirak' if plus else 'Umanjenik')+(f' raste za {dx}. ' if dx else ' je isti. ')
            if dy: reason+=('Drugi sabirak' if plus else 'Umanjilac')+(' raste' if dy>0 else ' se smanjuje')+f' za {abs(dy)}. '
            reason+=f'Rezultat se {change} za {abs(effect)}.'
            prompt=f'Ako je {a} {op} {b} = {z}, koliko je {a+dx} {op} {b+dy}?'
            if i==3: prompt+=f' Za koliko se vrednost {name} promenila?'
            answer=f'{ans}. Rezultat se {change} za {abs(effect)}.' if i==3 else ans
            qs.append(q(prompt,answer,reason))
        return qs
    unit(3,'Zavisnost zbira od promene sabiraka' if plus else 'Zavisnost razlike od promene umanjenika i umanjioca',
        R, 'zavisnost sabiraka i razlike promena zbira promena sabirka' if plus else 'zavisnost razlike od promene umanjenika i umanjioca umanjilac zavisnost sabiraka i razlike',
        'Predviđam kako se menja zbir.' if plus else 'Razlikujem promenu umanjenika od promene umanjioca.',
        'Ako jedan sabirak povećaš ili smanjiš, a drugi ostane isti, zbir se menja u istom smeru za isti iznos.' if plus else 'Veći umanjenik daje veću razliku. Veći umanjilac daje manju razliku. U oba slučaja drugi broj ostaje isti.',
        'Zbir je 540. Jedan sabirak povećamo za 35, a drugi smanjimo za 20. Koliki je novi zbir?' if plus else 'Ako je 450 − 170 = 280, koliko je 450 − 190?',
        'Prvo dodajemo 35 pa oduzimamo 20. Zbir se povećao za 15. Novi zbir je 540 + 15 = 555.' if plus else 'Oduzimamo 20 više od istog broja. Ostaje 20 manje. Nova razlika je 280 − 20 = 260.',
        'Neka dete prvo strelicom označi smer promene svakog broja. Tek onda pitajte koliko se promenio rezultat.',
        'Za tačan novi rezultat dajte 1 bod, za veličinu i smer promene još 1.',make)
changing('+')
changing('−')
def stable(op):
    plus=op=='+'
    noun='zbir' if plus else 'razlika'
    verb='isti' if plus else 'ista'
    s=1 if plus else -1
    def make(k):
        a,b,step=([(235,148,10),(356,237,20)] if plus else [(450,170,20),(526,238,30)])[k]
        z=signs[op](a,b)
        base=f'{a} {op} {b}'
        r=[]
        for i,d in enumerate([step,-step,step+10]):
            x,y=a+d,b-s*d
            assert signs[op](x,y)==z
            reason=f'Prvi broj {"povećaj" if d>0 else "smanji"} za {abs(d)}, a drugi {"smanji" if s*d>0 else "povećaj"} za {abs(d)}.'
            if i==2:
                r.append(q(f'Da li je {base} = {x} {op} {y+5}? Ispravi poslednji broj ako treba.',f'Nije. Poslednji broj treba da bude {y}.',reason))
            else:
                r.append(q(f'Dopuni tako da {noun} ostane {verb}.  {base} = '+(f'{x} {op} □' if i==0 else f'□ {op} {y}'),y if i==0 else x,reason+f' Oba računa daju {z}.'))
        x=([398,596] if plus else [635,812])[k]
        y=([147,268] if plus else [198,297])[k]
        d=(100-(x if plus else y)%100)%100
        xx=x+d
        yy=y-s*d
        r.append(q(f'Izračunaj {x} {op} {y} tako što ćeš {"prvi sabirak" if plus else "umanjilac"} povećati do pune stotine.',
            f'{xx} {op} {yy} = {signs[op](x,y)}',f'Prvi broj uvećaj za {d}, a drugi {"umanji" if plus else "uvećaj"} za {d}. Tako {noun} ostaje {verb}.'))
        return r
    unit(3,'Stalnost zbira' if plus else 'Stalnost razlike',R,
        'nepromenljivost zbira promena oba sabirka zavisnost sabiraka i razlike' if plus else 'nepromenljivost razlike promena umanjenika i umanjioca zavisnost sabiraka i razlike',
        f'Menjam oba broja tako da {noun} ostane {verb}.',
        'Koliko dodaš jednom sabirku, toliko oduzmi drugom. Zbir će ostati isti.' if plus else 'Ako umanjenik i umanjilac povećaš ili smanjiš za isti broj, razlika ostaje ista.',
        'Dopuni bez računanja oba zbira.  289 + 145 = 300 + □' if plus else 'Dopuni bez računanja obe razlike.  342 − 196 = □ − 200',
        'Prvom sabirku dodali smo 11. Drugom oduzmi 11. Upiši 145 − 11 = 134. Oba zbira su 434.' if plus else 'Umanjilac je povećan za 4. Povećaj i umanjenik za 4. Upiši 346. U oba slučaja razlika je 146.',
        'Premestite nekoliko žetona iz jedne grupe u drugu. Da li se ukupan broj promenio?' if plus else 'Pomerite oba kraja duži na brojevnoj pravoj za isti broj koraka udesno. Da li se rastojanje promenilo?',
        'Za pravilnu promenu oba broja dajte 1 bod, za tačnu vrednost još 1.',make)
stable('+')
stable('−')
def scale_change(mul):
    def make(k):
        a,b=[(36,6),(48,8)][k]
        if not mul: a*=10
        op='·' if mul else ':'
        calc=signs[op]
        z=calc(a,b)
        rows=[]
        for x,y in [(a*2,b),(a,b//2),(a//2,b),(a*2,b//2) if mul else (a//2,b//2)]:
            v=calc(x,y)
            assert (mul and v<=1000) or x%y==0
            why='Prvi broj je '+('isti' if a==x else 'prepolovljen' if x<a else 'udvostručen')+', a drugi je '+('isti.' if y==b else 'prepolovljen.')
            why+= ' Rezultat je '+('isti.' if v==z else 'dvostruko veći.' if v>z else 'prepolovljen.')
            rows.append(q(f'Ako je {a} {op} {b} = {z}, odredi {x} {op} {y}. Objasni promenu.',v,why))
        return rows
    unit(3,'Zavisnost i stalnost proizvoda' if mul else 'Zavisnost i stalnost količnika',R,
        'promene činilaca promena činioca' if mul else 'promene deljenika i delioca promena delilac',
        'Pratim kako se menja rezultat kada se menja jedan ili oba broja.',
        'Ako udvostručiš jedan od činilaca, a drugi ostaviš isti, proizvod se udvostruči. Ako drugi zatim prepoloviš, vraćaš početni proizvod.' if mul else 'Ako deljenik ostane isti, a delilac prepoloviš, količnik se udvostruči. Ako prepoloviš oba broja, količnik ostaje isti.',
        'Zašto je 28 · 6 = 56 · 3?' if mul else 'Zašto je 240 : 8 = 120 : 4?',
        'Dvostruko više grupa sa upola manje predmeta daje isti broj predmeta. U oba slučaja ima ih 168.' if mul else 'Pola predmeta delimo na upola manje grupa. Svaka grupa opet ima 30 predmeta.',
        'Zatražite da dete opiše promenu rečima, pa tek onda proveri računom.',
        'Za opis promene oba broja dajte 1 bod. Za zaključak da se rezultat ne menja dodajte još 1.', make)
scale_change(True)
scale_change(False)

def inequality(variant):
    sign,rev=('+',False) if variant==0 else ('−',True) if variant==1 else ('·',False)
    g=4 if variant==2 else 3
    def make(k):
        rows=[]
        for i,rel in enumerate(['<','>','<','>']):
            a=[60+k*8,8+k,6+k][variant]
            reverse=rev and i%2
            op=lambda x: signs[sign](x,a) if reverse else signs[sign](a,x)
            start=a if reverse else 0
            candidates=list(range(start,start+7))
            # Dve nejednačine istog smera moraju imati različite granice.
            mid=start+([2,4,4,2] if not k else [3,4,5,1])[i]
            limit=op(mid)
            exp=(f'x − {a}' if reverse else f'{a} {sign} x')+f' {rel} {limit}'
            sol=[x for x in candidates if (op(x)<limit if rel=='<' else op(x)>limit)]
            assert sol and mid not in sol
            edge=min(sol,key=lambda x:abs(x-mid))
            answer=', '.join(map(str,sol))
            prompt='Iz skupa {'+', '.join(map(str,candidates))+'} izdvoj sva rešenja nejednačine '+exp+'.'
            if i==3:
                prompt+=f' Zašto {mid} nije rešenje?'
            side='manji' if edge<mid else 'veći'
            trend='Kad x raste, razlika se smanjuje.' if rev and not reverse else 'Kad x raste, raste i leva strana.'
            rows.append(q(prompt,answer,f'Za x = {mid} obe strane su {limit}, pa {mid} nije rešenje. {trend} Za x = {edge} važi {op(edge)} {rel} {limit}. Odgovaraju svi ponuđeni brojevi {side} od {mid}.'))
        return rows
    unit(g,'Nejednačine sa '+['sabiranjem','oduzimanjem','množenjem'][variant],E,
        'skup rešenja nejednačina manje veće granični broj '+['nepoznati sabirak','nepoznati umanjenik umanjilac','nepoznati činilac'][variant],
        'Određujem sva rešenja iz datog skupa, uključujući nulu kad je moguća.',
        'Umesto x upisuj ponuđene brojeve. Kod znakova < i > broj koji daje jednakost nije rešenje.'+(' Veći umanjilac smanjuje razliku.' if rev else ''),
        'Koji brojevi iz skupa {0, 1, 2, 3} zadovoljavaju '+['15 + x < 17','20 − x > 18','5 · x < 10'][variant]+'?',
        'Rešenja su 0 i 1. Za x = 2 leva i desna strana su jednake. Za x = 3 uslov takođe nije ispunjen.',
        'Neka dete nađe rešenje i susedni broj koji nije rešenje.',
        'Dajte 1 bod za sva rešenja i još 1 za objašnjenje.',make)
for variant in range(3): inequality(variant)
line_unit(3,320,10,'Brojevna prava do 1 000')
line_unit(4,120000,1000,'Veliki brojevi na pravoj')
order(4,'Skup prirodnih brojeva sa nulom',[(1000000,981020,980120,999998),(10000000,9023567,9203567,8999998)],100)
place(4,'Dekadni zapis i mesna vrednost',[(3751208,1002045,78000102,104652,100000),(5062148,3028010,40120008,231084,10000)])
def rounding(g,values):
    def make(k):
        rows=[]
        for a,p in values[k]:
            low=a//p*p
            high=low+p
            z=low if a-low<high-a else high
            place={10:'najbližu deseticu',100:'najbližu stotinu',1000:'najbližu hiljadu',10000:'najbližu deseticu hiljada',1000000:'najbliži milion'}[p]
            rows.append(q(f'Zaokruži {num(a)} na {place}. Objasni izbor.',z,
                f'Do {num(low)} ima {num(a-low)}, a do {num(high)} ima {num(high-a)}. '+('Na sredini biramo veći broj.' if a-low==high-a else 'Biraš bližu vrednost.')))
        return rows
    unit(g,'Zaokruživanje brojeva',B,'najbliža desetica stotina procena zaokruživanje na desetice stotine'+(' hiljade desetice hiljada milion' if g==4 else ''),
        'Biram najbližu punu deseticu, stotinu ili veću jedinicu.' if g==4 else 'Biram najbližu deseticu ili stotinu.',
        'Pronađi dve susedne pune vrednosti između kojih je broj. Odaberi bližu. Kad je broj na sredini, biramo veću.',
        'Kako zaokružujemo 450 na najbližu stotinu?', 'Do 400 i do 500 ima po 50. Po dogovoru biramo 500.',
        'Prikažite oba kraja na pravoj. Zaokružujte početni broj svaki put iznova.',
        'Za izbor susednih vrednosti dajte 1 bod, za pravilno zaokruživanje još 1.',make)
rounding(3,[[(426,10),(651,100),(785,10),(949,100)],[(538,10),(842,100),(365,10),(951,100)]])
rounding(4,[[(8251,100),(45820,1000),(1365000,10000),(7485001,1000000)],[(9643,100),(18450,1000),(2585000,10000),(8512999,1000000)]])

def expressions(g):
    def make(k):
        a,b,c=([(36,12,4),(45,15,5)] if g==2 else [(72,24,8),(63,21,7)])[k]
        last=[(12,3,4),(18,2,6)][k]
        x,y,z=last
        r=[q(f'Izračunaj {a} − {b} : {c}.',a-b//c,f'Prvo {b} : {c} = 3, pa {a} − 3 = {a-3}.'),
           q(f'Izračunaj ({a} − {b}) : {c}.',(a-b)//c,f'Zagrada daje {a-b}. Zatim {a-b} : {c} = 6.')]
        if g==2:
            r+= [q(f'Zapiši izraz i izračunaj. Zbir brojeva {b} i {c} uvećaj za {a}.',f'({b} + {c}) + {a} = {b+c+a}',f'Prvi zbir je {b+c}. Dodaj {a}.'),
                 q(f'Sala ima {a} mesta. U salu {oblik(c,"je ušla","su ušle","je ušlo")} {c} {oblik(c,"grupa","grupe","grupa")} dece. U svakoj grupi ih je {c}. Koliko je mesta ostalo prazno? Napiši jedan izraz.',
                   f'{a} − {c} · {c} = {a-c*c}',f'Broj zauzetih mesta je {c*c}. Oduzmi ga od {a}.')]
        else:
            r+= [q(f'Izračunaj {a} : {c} · {y} + {z}.',a//c*y+z,f'Množenje i deljenje imaju isti prioritet. Sleva dobijamo 9, zatim {9*y}. Dodaj {z}.'),
                 q(f'Od {a} paketa prodato je {x}. U svakom paketu su po {y} sveske. Broj svezaka van paketa je {z}. Izrazom odredi broj preostalih svezaka.',
                   f'({a} − {x}) · {y} + {z} = {(a-x)*y+z}',f'Broj preostalih paketa je {a-x}. Broj svezaka u njima je {(a-x)*y}. Dodaj još {z}.')]
        return r
    unit(g,'Redosled računskih operacija',R,'zagrade vrednost brojevnog izraza izrazi sa više operacija prioritet operacija',
         'Odlučujem šta prvo računam i kada su potrebne zagrade.',
         'Počni od zagrada. Zatim računaj množenje i deljenje sleva nadesno. Sabiranje i oduzimanje ostavi za kraj, opet sleva nadesno.',
         'Zašto 24 − 8 : 4 i (24 − 8) : 4 daju različite rezultate?',
         'Bez zagrade prvo deliš pa dobijaš 24 − 2 = 22. Sa zagradom prvo oduzimaš pa dobijaš 16 : 4 = 4.',
         'Neka dete zaokruži prvu operaciju i prepiše ostatak izraza bez menjanja.',
         'Za izraz koji prati priču dajte 1 bod, a za tačnu vrednost još 1.',make)
expressions(2)
expressions(3)

pair(2,'Tabela i stubičasti dijagram',T,'tablica podaci prikaz grafikona čitanje crtanje dijagrama',
'Pretvaram podatke iz tabele u stubove i upoređujem ih.',
'Pročitaj naziv iznad broja u tabeli. Na dijagramu broj polja uvis pokazuje vrednost ako polje vredi jedan.',
'Kako prikazati 4 glasa jednim stubom?', 'Ako je jedno polje jedan glas, oboj četiri polja jedno iznad drugog. Počni od donje linije.',
'Pokrijte crtež i zatražite da učenik prepriča podatke samo na osnovu tabele.',
'Dajte 1 bod za novi broj glasova. Za pravilno poređenje sa ostalima dajte još 1.',
'Tim A ima [2 glasa, tim B 5 glasova, a tim C 3 glasa~4 glasa, tim B 2 glasa, a tim C 5 glasova]. Prikaži podatke u tabeli.|[A ima 2, B ima 5, C ima 3 glasa.~A ima 4, B ima 2, C ima 5 glasova.]|Ispod svakog slova napiši odgovarajući broj.',
'Oboj stubove sleva nadesno za timove [A, B, C~C, B, A]. Jedno polje vredi jedan glas.|Redom [2, 5 i 3~5, 2 i 4] polja.|Poređaj timove [A, B, C~C, B, A] i označi stubove.|grid',
'Koliko su zajedno dobili timovi [A i B?|7 glasova|2 + 5 = 7.~A i C?|9 glasova|4 + 5 = 9.]',
'Ako tim [A~B] dobije još [3~2] glasa, da li vodi sam?|[Ne, A i B dele prvo mesto.|2 + 3 = 5. I B ima 5.~Ne, C vodi.|2 + 2 = 4. Tim C ima 5 glasova.]')

pair(3,'Vrste uglova',G,'teme kraci oštar prav tup ugao uglovi',
'Imenujem elemente ugla i poredim ga sa pravim uglom.',
'Dve poluprave sa istim početkom obrazuju ugao. Početak je teme, a poluprave su kraci. Oštar ugao je manji od pravog, tup je veći od pravog i manji od opruženog.',
'Kako možeš proveriti da li je ugao prav?', 'Prisloni ugao lista papira tako da se temena i po jedan krak poklope. Ako se poklopi i drugi krak, ugao je prav.',
'Poredite otvor ugla. Produženje nacrtanih krakova ne menja veličinu ugla.',
'Dajte 1 bod za odgovarajuću vrstu ugla i još 1 za označeno teme i oba kraka.',
'Kako se zove [zajednički početak krakova?|Teme|U njemu počinju obe poluprave.~svaka poluprava koja obrazuje ugao?|Krak|Dva kraka imaju isto teme.]',
'Koji ugao je [oštar?|A|Manji je od pravog.~tup?|C|Veći je od pravog i manji od opruženog.]|angles',
'Kakav je [ugao između kazaljki u 3 sata, gledajući manji ugao?|Prav|Kazaljke pokazuju na 12 i 3.~manji ugao između kazaljki u 2 sata?|Oštar|Uži je od ugla između 12 i 3.]',
'Nacrtaj [oštar~tup] ugao. Označi teme i oba kraka.|[Ugao manji od pravog.~Ugao između pravog i opruženog.]|Obeleži početnu tačku i obe poluprave.')
pair(3,'Vrste trouglova',G,'jednakokraki jednakostranični raznostranični pravougli oštrougli tupougli stranice temena',
'Razvrstavam trouglove prema stranicama i prema uglovima.',
'Po stranicama razlikuj tri jednake, dve jednake ili sve različite stranice. Po uglovima traži prav ili tup ugao. Ako su svi oštri, trougao je oštrougli.',
'Trougao ima stranice 5 cm, 5 cm i 8 cm. Kako ga zovemo prema stranicama?', 'Dve stranice su jednake. To je jednakokraki trougao. Jednake stranice zovemo kraci, a treću osnovica.',
'Tražite da dete pre odgovora kaže da li posmatra uglove ili stranice.',
'Za naziv prema stranicama dajte 1 bod, za naziv prema uglovima još 1.',
'Koliko [temena~stranica] ima trougao?|Tri.|[U njima se sastaju stranice.~Svaka spaja po dva temena.]',
'Razvrstaj trougao po stranicama. [6 cm, 6 cm, 6 cm.|Jednakostranični|Sve su jednake.~4 cm, 6 cm, 7 cm.|Raznostranični|Sve su različite.]',
'Trougao ima [jedan tup ugao. Kakav je?|Tupougli|Prepoznajemo ga po tupom uglu.~sva tri oštra ugla. Kakav je?|Oštrougli|Nema prav ni tup ugao.]',
'Trougao ima [dva jednaka kraka i prav ugao.~tri različite stranice i prav ugao.] Imenuj ga na oba načina.|[Jednakokraki i pravougli|Dve jednake stranice određuju prvi naziv.~Raznostranični i pravougli|Sve tri stranice su različite.] Prav ugao određuje drugi naziv.')

def shape(g,kind,area=False):
    square=kind=='kvadrata'
    triangle=kind=='trougla'
    def make(k):
        x,y,t=[(8,5,6),(9,6,7)][k]
        if triangle:
            return [q(f'Stranice trougla su {x}, {y} i {t} cm. Koliki je obim?',f'{x+y+t} cm',f'{x} + {y} + {t} = {x+y+t}.'),
                    q(f'Jednakostranični trougao ima stranicu {x+4} cm. Izračunaj obim.',f'{3*(x+4)} cm',f'Saberi tri puta po {x+4} cm.'),
                    q(f'Obim trougla je {2*x+y} cm. Dve stranice imaju po {x} cm. Kolika je treća?',f'{y} cm',f'{2*x+y} − {2*x} = {y}.'),
                    q(f'Obiđi dva puta trougaonu stazu čije su stranice {x*2} m, {y*2} m i {t*2} m. Koliki put prelaziš?',f'{4*(x+y+t)} m',f'Obim je {2*(x+y+t)} m. Dva obilaska daju {4*(x+y+t)} m.')]
        y=x if square else y
        label='kvadrat' if square else 'pravougaonik'
        calc=lambda a,b:a*b if area else 2*(a+b)
        u='cm²' if area else 'cm'
        v='površinu' if area else 'obim'
        noun='Površina' if area else 'Obim'
        out=[]
        for i in range(2):
            a,b=x+3*i,y+3*i
            exp=f'{a} · {b}' if area else (f'4 · {a}' if square else f'2 · ({a} + {b})')
            side=f'stranicu {a} cm' if square else f'stranice {a} cm i {b} cm'
            out.append(q(f'{label.capitalize()} ima {side}. Izračunaj {v}.' if not i else f'Nacrtaj skicu za {label} koji ima {side}. Obeleži mere i izračunaj {v}.',
                        f'{calc(a,b)} {u}',f'{exp} = {calc(a,b)}.'))
        total=calc(x,y)
        out.append(q(f'{noun} {kind} iznosi {total} {u}. '+('Kolika je stranica?' if square else f'Jedna stranica je {x} cm. Kolika je druga, susedna stranica?'),
                     f'{y} cm', ((f'Tražimo broj koji pomnožen samim sobom daje {total}. To je {x}, jer je {x} · {x} = {total}.' if square else f'Podeli površinu poznatom dužinom. {total} : {x} = {y} cm. Provera je {x} · {y} = {total}.') if area else (f'{total} : 4 = {y}.' if square else f'Polovina obima je {total} : 2 = {total//2} cm. Zato je susedna stranica duga {total//2} − {x} = {y} cm.'))))
        a,b=x+1,y+1
        side=f'stranice {a} m' if square else f'stranica {a} m i {b} m'
        if area:
            out.append(q(f'Pod oblika {kind} {side} prekriven je pločicama osim dela od {t} m². Koliko je pokriveno?',f'{a*b-t} m²',f'Ceo pod ima {a*b} m². Oduzmi nepokriveni deo. {a*b} − {t} = {a*b-t}.'))
        else:
            out.append(q(f'Bašta oblika {kind} {side} ima otvor od {k+2} m za ulaz. Koliko ograde treba?',f'{calc(a,b)-k-2} m',f'Ceo obim je {calc(a,b)} m. Oduzmi širinu ulaza.'))
        return out
    title=('Površina ' if area else 'Obim ')+kind
    rule=('Pomnoži dužine dve susedne stranice u istoj jedinici. Rezultat zapiši u kvadratnim jedinicama.' if area else
        'Saberi dužine sve tri stranice.' if triangle else 'Pomnoži dužinu jedne stranice sa četiri.' if square else 'Saberi dužine dve susedne stranice pa taj zbir udvostruči.')
    side='4 cm, 5 cm i 6 cm' if triangle else '4 cm' if square else '4 cm i 6 cm'
    answer=('4 · 4 = 16 cm²' if square else '4 · 6 = 24 cm²') if area else '4 + 5 + 6 = 15 cm' if triangle else '4 · 4 = 16 cm' if square else '2 · (4 + 6) = 20 cm'
    unit(g,title,M if area else G,'formula obrazac računanje '+kind,
         'Računam meru i pronalazim nepoznatu stranicu.',rule,
         f'{"Kolika je površina" if area else "Koliki je obim"} {kind} '+(f'ako je stranica duga {side}?' if square else f'ako su dužine {"stranica" if triangle else "dve susedne stranice"} {side}?'),
         rule+' '+answer+'.',
         'Nacrtajte skicu i obeležite poznate mere. Na kraju proverite jedinicu u odgovoru.',
         'Za izračunatu meru cele figure dajte 1 bod. Za završni račun sa odgovarajućom jedinicom još 1.',make)
for kind in ['trougla','kvadrata','pravougaonika']: shape(3,kind)
for kind in ['kvadrata','pravougaonika']: shape(4,kind,True)

def fraction(op):
    plus=op=='+'
    def make(k):
        d=8+k*2
        rows=[]
        for i,(a,b) in enumerate([(3,2),(4,3),(5,2),(6,2)]):
            if k: a+=1
            res=signs[op](a,b)
            exp=f'{a}/{d} {op} {b}/{d}'
            why=f'Računaj sa brojiocima. {a} {op} {b} = {res}. Imenilac ostaje {d}.'
            prompt='Izračunaj '+exp+'.'
            if i==1: prompt+= ' Prikaži rezultat na traci.'
            if i==2: prompt=f'Učenik je dobio {exp} = {res}/{d+d}. Ispravi i objasni.'
            if i==3:
                prompt=(f'Obojeno je {a}/{d} panoa pa još {b}/{d} istog panoa. Koji deo je obojen, a koji nije?' if plus else f'Sok je zauzimao {a}/{d} boce. Odliveno je {b}/{d} ukupne zapremine boce. Koji deo boce sada zauzima sok, a koji je prazan?')
            answer=f'{res}/{d}'
            if i==3:
                if res==d:
                    answer=f'Obojen je ceo pano ({d}/{d}). Nema neobojenog dela.'
                    why+=f' Svih {d} delova je obojeno.'
                else:
                    answer+=f', a preostali deo je {d-res}/{d}.'
                    why+=f' Od celine oduzmi dobijeni deo. {d}/{d} − {res}/{d} = {d-res}/{d}.'
            rows.append(q(prompt,answer,why,'strip-'+str(d) if i==1 else None))
        return rows
    unit(4,'Sabiranje razlomaka' if plus else 'Oduzimanje razlomaka',F,'jednaki imenioci isti imenilac brojioci razlomci',
        'Računam sa razlomcima jednakih imenilaca.',
        'Imenilac pokazuje na koliko je jednakih delova podeljena celina. Kod jednakih imenilaca veličina dela ostaje ista. '+('Saberi' if plus else 'Oduzmi')+' brojioce, a imenilac prepiši.',
        f'Koliko je 4/7 {op} 2/7?', f'Brojimo sedmine. 4 {op} 2 = {signs[op](4,2)}. Rezultat je {signs[op](4,2)}/7.',
        'Za isti imenilac crtajte jednake delove. Prihvatite i jednak razlomak zapisan drugim brojevima.',
        'Za svaki pravilno određen deo celine dajte po 1 bod.',make)
fraction('+')
fraction('−')
pair(4,'Jednakost razlomaka',F,'jednaki razlomci proširivanje polovina četvrtina',
'Prepoznajem različite zapise istog dela celine.',
'Podeli svaki deo trake na jednak broj manjih delova. Menjaju se broj delova i njihov naziv, ali obojena dužina ostaje ista.',
'Zašto je 2/3 = 4/6?', 'Svaku trećinu podeli na dva dela. Dve obojene trećine daju četiri obojene šestine.',
'Obe trake treba da imaju istu dužinu. Prebrojite najpre sve, zatim obojene delove.',
'Za tačno obojen deo trake dajte 1 bod. Za razlomak sa traženim imeniocem još 1.',
'Dopuni [1/2 = □/6.|Upiši 3. Dobijaš 1/2 = 3/6.|Od šest jednakih delova uzmi tri da dobiješ polovinu.~1/2 = □/10.|Upiši 5. Dobijaš 1/2 = 5/10.|Pet od deset jednakih delova čini polovinu.]',
'Da li je [1/4 = 2/8?|Jeste.|Svaku četvrtinu podeli na dve osmine.~2/3 = 3/6?|Nije.|Dve trećine su četiri šestine.]',
'Napiši razlomak jednak [3/4 sa imeniocem 8.|6/8|Tri četvrtine su tri para osmina.~2/5 sa imeniocem 10.|4/10|Dve petine su dva para desetina.]',
'Oboj [2/3~1/3] trake. Zapiši obojeni deo u šestinama.|[4/6|Dve grupe od po dva polja daju četiri polja.~2/6|Tri jednake grupe imaju po dva polja.]|six')
pair(4,'Poređenje razlomaka istih brojilaca',F,'jednaki brojioci upoređivanje imenilac',
'Poredim razlomke sa istim brojiocem.',
'Kada su brojioci jednaki i različiti od nule, veći je razlomak sa manjim imeniocem. Tada su pojedinačni delovi veći.',
'Koji deo iste trake je duži, 3/4 ili 3/7?', 'Jedna četvrtina je veća od jedne sedmine. I tri četvrtine su veće od tri sedmine.',
'Na dve jednake trake uporedite veličine pojedinačnih delova pa tek onda više delova.',
'Za tačan izbor dajte 1 bod. Za obrazloženje na osnovu veličine delova još 1.',
'Uporedi [1/3 i 1/8.|1/3 > 1/8|Trećina je veća od osmine.~1/9 i 1/5.|1/9 < 1/5|Devetina je manja od petine.]',
'Koji je razlomak manji, [4/5 ili 4/7?|4/7|Sedmine su manje od petina.~3/8 ili 3/4?|3/8|Osmine su manje od četvrtina.]',
'Poređaj od najmanjeg. [2/5, 2/3, 2/8|2/8, 2/5, 2/3|Najmanje su osmine.~3/6, 3/4, 3/9|3/9, 3/6, 3/4|Najmanje su devetine.]',
'Ana je pojela [2/3~3/7] svoje pice, a Igor [2/5~3/5] svoje pice iste veličine. Ko je pojeo više? Zašto?|[Ana|Uzeli su po dva dela, a trećine su veće od petina.~Igor|Uzeli su po tri dela, a petine su veće od sedmina.]')
def dec(x,n=2): return str(x//10**n)+','+str(x%10**n).zfill(n)
def decimals(g):
    def make(k):
        n=g-2
        d=10**n
        u='dm' if g==3 else 'cm'
        a,b,c=(2+k)*d+4+k,(3+k)*d+7+k,(5+k)*d-1
        return [q(f'Zapiši {a//d} m i {a%d} {u} u metrima sa '+('jednom decimalom.' if g==3 else 'dve decimale.'),dec(a,n)+' m',f'Jedan metar ima {d} {u}. Posle zareza upisujemo ostatak od {a%d} {u}.'),
                q(f'Koliko {u} ima {dec(b,n)} m?',f'{b} {u}',f'{b//d} · {d} + {b%d} = {b}.'),
                q(f'Uporedi {dec(c,n)} m i {c+3} {u}.',f'{dec(c,n)} m < {c+3} {u}',f'Prva dužina je {c} {u}. Druga je duža za 3 {u}.'),
                q(f'Traka je duga {dec(c,n)} m. Odsečeno je {a} {u}. Izračunaj u {u}, pa ostatak zapiši u metrima.',f'{c-a} {u} = {dec(c-a,n)} m',f'{c} − {a} = {c-a}. Svakih {d} {u} čini jedan metar.')]
    unit(g,'Decimalni zapis dužine',F,'decimalni brojevi zarez desetine metra'+(' stotinke dve decimale' if g==4 else ' jedna decimala'),
        'Zapisujem rezultat merenja u metrima.',
        'Desetina metra je jedan decimetar.'+(' Stoti deo metra je jedan centimetar. Piši nulu na mestu desetina ako imaš manje od 10 cm.' if g==4 else ' Posle zareza piši broj preostalih decimetara.'),
        'Kako zapisujemo 3 m i 2 '+('dm' if g==3 else 'cm')+' samo u metrima?',
        'Cela su tri metra. Dva decimetra su dve desetine metra. Dobijamo '+('3,2 m.' if g==3 else '3,02 m.'),
        'Najpre merite traku. Neka dete prstom pokaže cele metre i ostatak.',
        'Za tačno oduzimanje u manjoj jedinici dajte 1 bod, a za decimalni zapis još 1.',make)
decimals(3)
decimals(4)
for op,action in [('+','Sabiranje'),('−','Oduzimanje')]:
    def decwork(k):
        out=[]
        for i,(a,b) in enumerate([ (234,120),(508,239),(760,385),(900,478)]):
            a+=115*k
            b+=10*k
            z=signs[op](a,b)
            prompt=f'Izračunaj {dec(a)} {op} {dec(b).rstrip("0")}.'
            if i==2: prompt=f'Proveri i ispravi.  {dec(a)} {op} {dec(b)} = {dec(z+10)}'
            if i==3: prompt=f'Letva meri {dec(a)} m. '+(f'Nadoveži na nju letvu od {dec(b)} m bez preklapanja. Kolika je ukupna dužina?' if op=='+' else f'Odsečen je deo od {dec(b)} m. Koliko je ostalo?')
            out.append(q(prompt,dec(z)+(' m' if i==3 else ''),f'Računaj u stotim delovima. {a} {op} {b} = {z}. Odvoji zarezom poslednje dve cifre.'))
        return out
    unit(4,action+' decimalnih brojeva',F,'računanje sa decimalama dve decimale decimalni zarez',
        'Poravnavam decimalne zareze i računam sa stotim delovima.',
        'Poravnaj decimalne zareze. Popuni prazna mesta na kraju decimalnog dela nulama. Računaj od najmanjeg mesta.',
        f'Izračunaj 3,2 {op} 1,45.',f'3,2 = 3,20. U stotim delovima računamo 320 {op} 145 = {signs[op](320,145)}. Rezultat je {dec(signs[op](320,145))}.',
        'Proverite račun pretvaranjem metara u centimetre. Nula na kraju decimalnog dela ne menja vrednost.',
        'Za izbor računa i pravilno poravnate mere dajte 1 bod, a za tačnu dužinu još 1.',decwork)
def solid(cube,surface):
    noun='kocke' if cube else 'kvadra'
    what='Površina' if surface else 'Zapremina'
    def make(k):
        rows=[]
        for i in range(4):
            a,b,c=3+k+i,5+k+i,2+i
            if cube: b=c=a
            z=2*(a*b+a*c+b*c) if surface else a*b*c
            u='cm²' if surface else 'cm³'
            measures=f'ivice {a} cm' if cube else f'ivica {a} cm, {b} cm i {c} cm'
            exp=(f'6 · {a*a}' if cube else f'2 · ({a*b} + {a*c} + {b*c})') if surface else f'{a*b} · {c}'
            if surface:
                method=(f'Svaka strana ima površinu {a} · {a} = {a*a} cm².' if cube else
                        f'Površine po jedne strane iz svakog para su {a} · {b} = {a*b}, {a} · {c} = {a*c} i {b} · {c} = {b*c} cm².')
            else:
                method=f'U sloju ima {a} · {b} = {a*b} {oblik(a*b,"kockica","kockice","kockica")}. Broj slojeva je {c}.'
            prompt=f'Kolika je {what.lower()} {noun} {measures}?'
            if i==1: prompt+= ' Prikaži račun za '+(('jednu stranu i celu površinu.' if cube else 'po jednu stranu iz svakog para.') if surface else 'jedan sloj i celo telo.')
            if i==2: prompt=f'Za telo oblika {noun} {measures} učenik tvrdi da je {what.lower()} {num(z+a)} {u}. Proveri.'
            if i==3:
                prompt=f'Koliko je potrebno kartona za dve zatvorene kutije oblika {noun} {measures}? Zanemari preklope.' if surface else f'Dve jednake kutije imaju oblik {noun}. Unutrašnje mere svake kutije su {a} cm, {b} cm i {c} cm. Koliko kockica ivice 1 cm ukupno staje u obe kutije?'
            why=f'{method} {exp} = {num(z)} {u}.'+(f' Za obe kutije računaj 2 · {num(z)} = {num(2*z)}.' if i==3 else '')
            rows.append(q(prompt,num(z*(2 if i==3 else 1))+(' '+oblik(2*z,'kockica','kockice','kockica') if i==3 and not surface else ' '+u),why))
        return rows
    rule=('Pomnoži površinu jedne strane sa šest.' if cube else 'Izračunaj površine tri različito postavljene strane, saberi ih i udvostruči zbir.') if surface else 'Pomnoži dužinu i širinu za broj jediničnih kockica u sloju. Zatim pomnoži visinom za sve slojeve.'
    unit(4,what+' '+noun,M,'ivica strane tela formula '+('kubne jedinice' if not surface else 'omotač kvadratne jedinice'),
        'Računam koliko materijala pokriva celo telo.' if surface else 'Računam koliko prostora telo zauzima.',
        rule,f'Kolika je {what.lower()} {noun} '+('ako je ivica duga 2 cm?' if cube else 'ako su njegove dimenzije 2 cm, 3 cm i 4 cm?'),
        (('6 · 4 = 24 cm².' if cube else '2 · (6 + 8 + 12) = 52 cm².') if surface else ('4 · 2 = 8 cm³.' if cube else '6 · 4 = 24 cm³.'))+' '+rule,
        'Uzmite kutiju i pokažite koje površine ili slojeve dete računa.',
        'Za tačan račun za jednu kutiju dajte 1 bod, za obe kutije još 1.',make)
for cube in (True,False):
    for surface in (True,False): solid(cube,surface)

pair(1,'Druga desetica i brojanje do 20',B,'brojevi druge desetice unazad unapred preskok brojanje po dva',
'Brojim unapred, unazad i sa preskokom.',
'Posle 10 počinje druga desetica. Ona obuhvata brojeve od 11 do 20. Broj 14 ima jednu deseticu i četiri jedinice.',
'Koja tri broja dolaze pre 13 kad ideš unazad?', 'Od 13 idi po jedan broj unazad. Dobijaš 12, pa 11, pa 10.',
'Poređajte dvadeset žetona u dva reda. Pokažite gde se završava prva desetica.',
'Dajte 1 bod za prepoznat korak i još 1 za oba sledeća broja.',
'Koji broj ima jednu deseticu i [dve jedinice~sedam jedinica]?|[12|10 + 2 = 12.~17|10 + 7 = 17.]',
'Broj unapred. [9, 10, □, □|11 i 12|Posle deset dolaze jedanaest i dvanaest.~16, 17, □, □|18 i 19|Dodaj po jedan.]',
'Broj unazad. [15, 14, □, □|13 i 12|Svaki put oduzmi jedan.~12, 11, □, □|10 i 9|Prelaziš u prvu deseticu.]',
'Kojim korakom se nižu brojevi? Dopiši još dva. [10, 12, 14, …|Po 2 napred. 16 i 18.|14 + 2 = 16, pa 16 + 2 = 18.~20, 18, 16, …|Po 2 unazad. 14 i 12.|16 − 2 = 14, pa 14 − 2 = 12.]')
pair(1,'Krug, trougao, kvadrat i pravougaonik',G,'geometrijske figure oblici stranice ravne figure',
'Imenujem ravne figure i prepoznajem njihove stranice.',
'Krug nema stranice. Trougao ih ima tri. Kvadrat je pravougaonik čije su sve stranice jednake.',
'Da li je svaka figura sa četiri stranice kvadrat?', 'Ne. Nacrtaj pravougaonik koji je duži nego što je širok. Ima četiri stranice, ali nisu sve jednake.',
'Pokažite detetu figure okrenute na različite strane. Prepoznajte ih i na predmetima u sobi.',
'Dajte 1 bod za svaku traženu figuru.',
'Koji oblik na slici [nema stranice?|Krug|Ivica mu je zakrivljena.~ima tri stranice?|Trougao|Broj stranica je tri.]|shapes',
'Nacrtaj [krug i tačku u njemu.|Krug sa tačkom unutra.|Tačka je unutar kružne linije.~trougao i tačku izvan njega.|Trougao sa spoljnom tačkom.|Tačka je izvan tri spojene stranice.]',
'Šta podseća na [pravougaonik, stranica sveske ili obod čaše?|Stranica sveske|Ima četiri prava ugla.~krug, dno tegle ili stranica sveske?|Dno tegle|Ima okruglu ivicu.]',
'Nacrtaj [kvadrat i pored njega pravougaonik koji nije kvadrat.|Dve različite figure sa po četiri stranice.|Samo prva treba da ima sve stranice jednake.~trougao i desno od njega kvadrat.|Trougao levo, kvadrat desno.|Prvi ima tri, a drugi četiri stranice.]')
pair(3,'Kružnica i krug',G,'centar poluprečnik prečnik šestar tačke unutar',
'Razlikujem kružnicu od kruga i određujem položaj tačke.',
'Kružnica je linija. Krug obuhvata tu liniju i svu njenu unutrašnjost. Središte zovemo centar.',
'Tačka je udaljena 2 cm od centra kruga poluprečnika 3 cm. Gde je?', 'Pripada krugu jer je 2 manje od 3. Ne leži na kružnici jer nije udaljena tačno 3 cm od centra.',
'Koristite šestar i obojte unutrašnjost. Pokažite razliku između poteza šestara i obojene površine.',
'Za pravilno nacrtanu kružnicu dajte 1 bod, za ispravno označenu tačku još 1.',
'Šta predstavlja [linija koju nacrta šestar?|Kružnicu|Sve njene tačke su jednako udaljene od centra.~kružnica zajedno sa svojom unutrašnjošću?|Krug|Uključuje i ivicu i sve tačke unutar nje.]',
'Koliki je prečnik ako je poluprečnik [7~9] cm?|[14 cm|7 + 7 = 14.~18 cm|9 + 9 = 18.]',
'Tačka je [4~6] cm od centra kruga poluprečnika 4 cm. Da li pripada krugu?|[Da.|Leži na kružnici koja pripada krugu.~Ne.|Udaljenost je veća od poluprečnika.]',
'Na posebnom listu nacrtaj kružnicu poluprečnika [2~3] cm. Označi tačku koja je [1~4] cm od centra.|Tačka je [unutar kruga.|1 je manje od 2.~izvan kruga.|4 je veće od 3.] Rastojanje proveri lenjirom.')

pair(3,'Množenje i deljenje brojem 10',R,'deset puta veći manji desetice',
'Koristim veze jedinica, desetica i stotina.',
'Množenjem sa 10 jedinice postaju desetice, a desetice postaju stotine. Pri tačnom deljenju sa 10 postupi obrnuto.',
'Koliko je 43 · 10?', 'Četiri desetice postaju četiri stotine, tri jedinice tri desetice. Dobijamo 430.',
'Pokažite mesta cifara, posebno ako je na kraju broja više nula.',
'Za deljenje sa 10 dajte 1 bod, za tačan broj paketa još 1.',
'Izračunaj [62 · 10.|620|62 desetice su 620.~74 · 10.|740|74 desetice su 740.]',
'Izračunaj [900 : 10.|90|90 · 10 = 900.~800 : 10.|80|80 · 10 = 800.]',
'Dopuni [10 · □ = 560.|56|560 : 10 = 56.~□ : 10 = 68.|680|68 · 10 = 680.]',
'Na koliko paketa po 10 listova možeš podeliti [370~480] listova?|[37 paketa|370 : 10 = 37.~48 paketa|480 : 10 = 48.]')
pair(3,'Nizovi i pravilo niza',B,'brojevni niz pravilnosti sledeći član niz brojeva',
'Opisujem promenu i dopunjujem niz.',
'Proveri isto pravilo na svakom paru susednih članova. Korak može biti dodavanje, oduzimanje, množenje ili deljenje.',
'Nastavi udvostručavanjem niz 35, 70, 140.', '140 · 2 = 280. Još jedno udvostručavanje daje 560.',
'Prihvatite svako pravilo koje odgovara svim datim članovima i zadatom uslovu.',
'Za opis odgovarajućeg pravila dajte 1 bod, za oba nova člana još 1.',
'Dodaj po [25. 325, 350, □, □|375 i 400|350 + 25 = 375, pa dodaj još 25.~50. 460, 510, □, □|560 i 610|510 + 50 = 560, pa dodaj još 50.]',
'Oduzimaj uvek isti broj. [804, 704, □, 504|604|Oduzimamo 100.~765, 745, □, 705|725|Oduzimamo 20.]',
'Prepolovi još dva puta. [720, 360, …|180, 90|360 : 2 = 180 i 180 : 2 = 90.~960, 480, …|240, 120|480 : 2 = 240 i 240 : 2 = 120.]',
'Pronađi isti množilac i dopiši dva člana. [6, 18, 54, …|Množi sa 3. 162 i 486.|54 · 3 = 162 i 162 · 3 = 486.~3, 12, 48, …|Množi sa 4. 192 i 768.|48 · 4 = 192 i 192 · 4 = 768.]')

pair(4,'Temena, ivice i strane tela',G,'kvadar kocka mreža model osobine geometrijskih tela',
'Opisujem telo i pravim model od njegove mreže.',
'Kvadar i kocka imaju po šest strana, dvanaest ivica i osam temena. U svakom temenu spajaju se tri ivice.',
'Koliko štapića treba za okvir kocke?', 'Četiri su dole, četiri gore i četiri uspravna. Ukupno je 12 štapića.',
'Za model dajte papir na kvadratiće i lepljivu traku. Ako dete koristi makaze, obezbedite odgovarajući nadzor.',
'Za upotrebljivu mrežu dajte 1 bod, za sklopljen model ili tačan opis sklapanja još 1.',
'Koliko [temena ima kocka?|8|Po četiri na gornjoj i donjoj strani.~strana ima kvadar?|6|Čine ih tri naspramna para.]',
'Koliko ivica se sastaje [u jednom temenu kocke?|3|Po jedna u svakom od tri pravca.~u jednom temenu kvadra?|3|Jedna prati dužinu, druga širinu, treća visinu.]',
'Kolika je ukupna dužina svih ivica [kocke ivice 4 cm?|48 cm|12 · 4 = 48.~kvadra ivica 3 cm, 4 cm i 5 cm?|48 cm|4 · (3 + 4 + 5) = 48.]',
'Na posebnom papiru napravi mrežu kocke ivice [2~3] cm. Sastavi model ili opiši sklapanje.|Šest kvadrata stranice [2~3] cm.|Nacrtaj četiri u nizu, a iznad i ispod drugog dodaj po jedan. Preklopi po zajedničkim ivicama.')

pair(4,'Svojstva prirodnih brojeva',B,'skup N0 prirodni brojevi i nula sledbenik prethodnik beskonačan',
'Razlikujem prirodne brojeve i prirodne brojeve sa nulom.',
'Prirodne brojeve brojimo od 1. Dodavanjem nule kao još jednog člana dobijamo skup prirodnih brojeva sa nulom. Svaki broj ima sledbenika.',
'Postoji li najveći prirodan broj?', 'Ne. Koji god broj da izabereš, dodavanjem jedinice dobijaš veći prirodan broj.',
'Razjasnite u kom se skupu postavlja pitanje o prethodniku broja 1.',
'Za odgovor o pripadnosti skupu dajte 1 bod. Za obrazloženje još 1.',
'Koji je najmanji [prirodan broj?|1|Brojanje počinje jedinicom.~broj u skupu prirodnih brojeva sa nulom?|0|U proširenom skupu je i nula.]',
'Odredi sledbenika broja [99 999.|100 000|99 999 + 1 = 100 000.~999 999.|1 000 000|999 999 + 1 = 1 000 000.]',
'Da li [0 ima prethodnika u skupu prirodnih brojeva sa nulom?|Ne.|Nema manjeg člana tog skupa.~1 ima prethodnika u skupu prirodnih brojeva sa nulom?|Da, 0.|Nula je u datom skupu i manja je za jedan.]',
'Da li rezultat [36 − 36 pripada skupu prirodnih brojeva bez nule?|Ne.|Razlika je nula, a taj skup je ne sadrži.~53 − 53 pripada skupu prirodnih brojeva sa nulom?|Da.|Razlika je nula, a taj skup je sadrži.]')
pair(4,'Jednačine sa više operacija',E,'složene jednačine zagrade nepoznati broj rešavanje u skupu prirodnih brojeva',
'Rešavam od spoljne operacije prema nepoznatom broju.',
'Najpre odredi koliko vredi cela zagrada. Zatim nađi nepoznati broj u njoj. Na kraju proveri sve korake zamenom.',
'Kako rešavaš 4 · (x − 30) = 280?', 'Zagrada vredi 280 : 4 = 70. Odatle je x = 100. Provera je 4 · (100 − 30) = 280.',
'Tražite da učenik pre rešavanja zaokruži deo koji privremeno posmatra kao jednu celinu.',
'Za pravilno postavljenu jednačinu dajte 1 bod, za provereno rešenje još 1.',
'Reši [(x + 40) · 6 = 600.|x = 60|Zagrada vredi 100. Oduzmi 40.~(x + 75) · 8 = 800.|x = 25|Zagrada vredi 100. Oduzmi 75.]',
'Reši [960 − 5 · x = 360.|x = 120|5 · x = 600. Zato je x = 120.~1 200 − 4 · x = 400.|x = 200|4 · x = 800. Zato je x = 200.]',
'Reši [840 : (x − 6) = 12.|x = 76|Delilac je 70. Provera je 840 : 70 = 12.~900 : (x − 8) = 15.|x = 68|Delilac je 60. Provera je 900 : 60 = 15.]',
'Torba košta 800 dinara. Za torbu i [5~6] istih knjiga plaćeno je ukupno [3 300~4 400] dinara. Napiši jednačinu i proveri cenu jedne knjige.|[5 · x + 800 = 3 300. Cena je 500 dinara.|5 · 500 + 800 = 3 300.~6 · x + 800 = 4 400. Cena je 600 dinara.|6 · 600 + 800 = 4 400.]')
pair(4,'Izrazi sa više računskih operacija',R,'brojevni izrazi zagrade redosled računskih operacija svojstva operacija',
'Računam složen izraz i proveravam redosled.',
'Počni od unutrašnje zagrade. Množenje i deljenje imaju isti prioritet, pa ih radi sleva nadesno. Isto važi za sabiranje i oduzimanje.',
'Izračunaj 600 − (120 + 80) : 5.', 'Zbir je 200. Količnik je 40. Razlika je 600 − 40 = 560.',
'Na svakom koraku prepišite znakove preostalih operacija.',
'Za pravilno izračunate proizvode dajte 1 bod, za poređenje sa drugim izrazom još 1.',
'Izračunaj [800 − 12 · 30 + 45.|485|800 − 360 + 45 = 485.~900 − 15 · 40 + 35.|335|900 − 600 + 35 = 335.]',
'Računaj sleva nadesno. [960 : 12 · 5 : 10|40|80 · 5 : 10 = 400 : 10 = 40.~840 : 14 · 8 : 10|48|60 · 8 : 10 = 480 : 10 = 48.]',
'Izračunaj [1 000 − (600 − 12 · 25) : 3.|900|12 · 25 = 300. Zagrada vredi 300. Oduzmi 100 od 1 000.~2 000 − (900 − 15 · 20) : 4.|1 850|15 · 20 = 300. Zagrada vredi 600. Oduzmi 150 od 2 000.]',
'Uporedi izraze [36 · 27 + 36 · 13 i 36 · 40.|Oba daju 1 440.|972 + 468 = 1 440. Zbir činilaca 27 i 13 je 40.~42 · 35 − 42 · 15 i 42 · 20.|Oba daju 840.|1 470 − 630 = 840. Razlika činilaca 35 i 15 je 20.]')

pair(3,'Površina merena trouglovima',M,'jedinična mera trougao merenje površine',
'Otkrivam kako se broj jedinica menja sa veličinom mere.',
'Ako kvadrat presečemo po dijagonali, dobijamo dva jednaka trougla. Kada merimo tim trouglom, svaki kvadrat vredi dve jedinice.',
'Koliko takvih trouglova prekriva tri kvadrata?', 'Svaki kvadrat ima dve polovine. Prebroj parove, 2 + 2 + 2 = 6 trouglova.',
'Presecite papirni kvadrat po dijagonali. Uporedite istu površinu merenu kvadratima i trouglovima.',
'Za pravilno nacrtanu figuru dajte 1 bod, za podelu svih polja na trouglove još 1.',
'Koliko trouglova veličine pola polja pokriva [5~8] polja?|[10|5 · 2 = 10.~16|8 · 2 = 16.]',
'Koliko celih polja čini [14~18] takvih trouglova?|[7|14 : 2 = 7.~9|18 : 2 = 9.]',
'Šta je veće, [8 polja ili 14 polovina polja?|8 polja|14 polovina je 7 polja.~9 polja ili 20 polovina polja?|20 polovina|20 polovina je 10 polja.]',
'Nacrtaj pravougaonik od [6~8] polja. Podeli ga na jednake trouglove veličine pola polja.|[12~16] trouglova|Povuci po jednu dijagonalu u svakom od [6~8] polja.|grid')
pair(3,'Osobine pravougaonika i kvadrata',G,'naspramne susedne stranice temena uglovi crtanje lenjirom',
'Imenujem delove figura i obrazlažem kada je pravougaonik kvadrat.',
'Pravougaonik ima četiri prava ugla. Naspramne stranice su jednake i paralelne. Kvadrat ima i sve četiri jednake stranice.',
'Ako su susedne stranice pravougaonika obe duge 3 cm, da li je to kvadrat?', 'Jeste. Preostale stranice jednake su svojim naspramnim stranicama. Sve četiri su duge 3 cm.',
'Proverite ugao trougaonim lenjirom. Crtež ponovite u digitalnom alatu za crtanje na mreži.',
'Za pravilnu figuru dajte 1 bod. Za obrazloženje da li je kvadrat još 1.',
'Koliko [pravih uglova ima kvadrat?|Četiri|U svakom temenu je prav ugao.~temena ima pravougaonik?|Četiri|Po jedno na svakom spoju susednih stranica.]',
'Kakve su prave na kojima leže [susedne~naspramne] stranice kvadrata?|[Normalne.|Obrazuju prav ugao.~Paralelne.|Ne seku se.]',
'Nacrtaj kvadrat stranice [4~3] polja i označi temena.|Kvadrat sa četiri označene tačke.|Proveri da svaka stranica prati [4~3] polja.|grid',
'Nacrtaj pravougaonik širine [5~3] i visine 3 polja. Da li je to kvadrat? Objasni.|[Nije.|Susedne stranice imaju 5 i 3 polja.~Jeste.|Sve četiri stranice imaju po 3 polja.]|grid')
pair(4,'Nejednačine sa deljenjem',E,'skup rešenja nepoznati delilac deljenik provera',
'Pronalazim rešenja među ponuđenim brojevima kod tačnog deljenja.',
'Pre provere isključi nulu ako je na mestu delioca. Uvrsti preostale ponuđene brojeve. Kada se deli isti broj, veći delilac daje manji količnik.',
'Za koje vrednosti x iz skupa {0, 2, 4, 8} važi 24 : x < 6?', 'Nulom ne delimo. Za 2 dobijamo 12, a za 4 tačno 6. Samo za 8 dobijamo količnik manji od 6. Rešenje je 8.',
'Birajte brojeve koji omogućavaju tačno deljenje. Razlikujte nulu kao deljenik od nule kao delioca. Nulom se ne deli.',
'Dajte 1 bod za skup rešenja i još 1 za objašnjenje zašto nula nije moguća.',
'Iz skupa {0, 6, 12, 18} izdvoj sva rešenja.  x : 6 [< 2|0 i 6|Količnici 0 i 1 manji su od 2.~> 1|12 i 18|Količnici 2 i 3 veći su od 1.]',
'Iz skupa {2, 3, 4, 6} izdvoj sva rešenja.  36 : x [> 9|2 i 3|18 i 12 su veći od 9.~< 12|4 i 6|9 i 6 su manji od 12.]',
'Koji je [najveći~najmanji] broj iz skupa {12, 24, 36, 48} za koji važi x : 12 [< 4?|36|36 : 12 = 3. Za 48 je količnik 4.~> 1?|24|24 : 12 = 2. Za 12 je količnik 1.]',
'Iz skupa {0, 2, 4, 8} izdvoj sva rešenja.  [48 : x > 6.~64 : x < 32.] Zašto nula nije rešenje?|[2 i 4|24 i 12 su veći od 6.~4 i 8|16 i 8 su manji od 32.] Deljenje nulom nije dozvoljeno.')
pair(4,'Svojstva računskih operacija',R,'formula komutativnost asocijativnost distributivnost zamena mesta združivanje',
'Prepoznajem pravila zapisana slovima i koristim ih za lakši račun.',
'Zamena mesta važi za zbir i proizvod. Pravilo x · (A + B) = x · A + x · B pokazuje kako množiš zbir. Slova označavaju brojeve.',
'Kako brzo izračunati 25 · 37 · 4?', 'Zameni mesta i združi 25 i 4. Njihov proizvod je 100. Još pomnoži 100 sa 37 i dobijaš 3 700.',
'Pitajte učenika da li bi isto pravilo važilo za oduzimanje. Proverite brojevima.',
'Za rastavljanje činioca dajte 1 bod, a za pravilnu primenu svojstva i rezultat još 1.',
'Dopuni koristeći zamenu mesta. [256 + 781 = 781 + □|256|Oba sabirka ostaju ista.~48 · 37 = 37 · □|48|Oba činioca ostaju ista.]',
'Združi radi lakšeg računanja. [125 · 67 · 8|67 000|125 · 8 = 1 000. Množi sa 67.~25 · 83 · 4|8 300|25 · 4 = 100. Množi sa 83.]',
'Da li su jednaki izrazi [840 − (340 − 40) i (840 − 340) − 40?|Ne.|Prvi je 540, drugi 460.~720 : (12 : 3) i (720 : 12) : 3?|Ne.|Prvi je 180, drugi 20.]',
'Pomoću broja 100 izračunaj [36 · 99.|3 564|36 · (100 − 1) = 3 600 − 36 = 3 564.~42 · 101.|4 242|42 · (100 + 1) = 4 200 + 42 = 4 242.]')
