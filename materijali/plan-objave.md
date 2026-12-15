# Mala tablica · Plan integracije materijala i generatora na tablica.rs

**Predlog za prvo izdanje · 15. decembar 2026.** Početna strana ostaje mesto za kratko vežbanje tablice. Postojeću stranicu „Materijali za štampanje“ proširujemo u biblioteku za 1–4. razred. Gotov PDF i pravljenje nove varijante dostupni su jedan pored drugog tamo gde korisnik već bira gradivo.

**Prvi korak** je probna verzija za nejednačine u trećem razredu, od pretrage do štampe. Posle provere istim šablonom obuhvatamo sva četiri razreda. Predložene javne adrese u nastavku još nisu objavljene.

[Lokalna biblioteka](../output/pdf/po-lekcijama/index.html) · [Lokalni generator](../output/pdf/po-lekcijama/generator/index.html) · [Pregled knjižica](pregled-knjizica.md) · [Pregled generatora](pregled-generatora.md) · [Istraživanje](istrazivanje.md)

## Šta ulazi u prvo izdanje

| Razred | Oblasti sa kontrolnom | Lekcije | Zadaci za vežbu i proveru |
| --- | ---: | ---: | ---: |
| 1. | 8 | 34 | 336 |
| 2. | 11 | 43 | 432 |
| 3. | 15 | 50 | 520 |
| 4. | 11 | 45 | 448 |
| **Ukupno** | **45** | **172** | **1 736** |

Uz zadatke ide 172 rešena primera. Na oba pisma zajedno imamo **1 942 PDF dokumenta** za novu biblioteku. To je 1 720 pojedinačnih listova, 180 dokumenata za kontrolne po oblastima i njihova rešenja, 40 knjižica i dva vodiča. Generator koristi istu podelu gradiva. Postojeće tablice, listovi za množenje i deljenje i njihove stare adrese ostaju dostupni.

## Kako se dolazi do gradiva

U meniju „Učenje i štampanje“ istaknuti **Matematika 1–4. razred** i **Generator vežbi**. Dodati prečicu do biblioteke uz postojeće linkove na početnoj. Zadržati pravila za aktivnu sesiju, dečji režim i PIN. Ulazak iz biblioteke u vežbanje ne sme da menja roditeljska podešavanja niti da pokrene sesiju bez potvrde.

| Predložena adresa | Šta korisnik vidi |
| --- | --- |
| `/` | Postojeću aplikaciju za vežbanje tablice. |
| `/materijali-za-stampanje` | Pretragu, četiri razreda, prečicu „Tablice i listovi za množenje i deljenje“, generator i odeljak „Knjižice i vodiči“. |
| `/matematika/3-razred` | Oblasti, spisak lekcija po redosledu za učenje, pet knjižica za razred i vezu do vodiča. Isti obrazac za ostale razrede. |
| `/matematika/3-razred/nejednacine` | Objašnjenje oblasti, primer, kontrolnu sa zasebnim ključem, generator za celu oblast i pripadajuće lekcije. |
| `/matematika/3-razred#3-35` | Direktno otvorenu lekciju „Nejednačine sa sabiranjem“. Ovo je stalna veza koju nudimo za deljenje lekcije. |
| `/generator-vezbi` | Izbor razreda i gradiva za novu vežbu ili otvaranje već sačuvane vežbe. |

**Biblioteka.** Pretraga prihvata latinicu, ćirilicu, unos bez kvačica i poznate alternativne nazive iz kataloga. Upiti „nejednacine 3. razred“ i „неједначине“ uz izabran treći razred treba da ponude prvo celu oblast, zatim tri jasno označene lekcije. Omogućiti sužavanje po razredu i vrsti materijala. Za prazan rezultat ponuditi uklanjanje filtera i pregled svih oblasti razreda. Pri povratku vratiti upit, filtere i položaj na stranici.

**Stranica razreda.** Grupisati lekcije prema nastavnom redosledu i sačuvati oznake iz štampanih knjižica. U prvom razredu brojanje do 10 sa strane 9 može doći pre brojeva do 100 sa strane 1. Jedna lekcija može pripadati većem broju oblasti. Na stranici razreda ima jednu karticu i stalnu vezu. U svakoj povezanoj oblasti može se otvoriti neposredno, bez ponovne pretrage.

**Lekcija.** Prvo prikazati šta dete uči i kratak primer sa opcijom „Prikaži postupak“. Glavno dugme je „Preuzmi radni list“. Ponuditi i primer za štampu, kratku pripremnu kontrolnu i „Napravi sličnu vežbu“. Pod „Za roditelje i učitelje“ jasno imenovati rešenja radnog lista i rešenja kontrolne. Rešenja su javna. Odvajamo ih radi lakšeg izbora dokumenta za decu.

**Knjižice.** Za svaki razred ponuditi primere, radne listove, rešenja listova, pripremne kontrolne i njihova rešenja. Kod svakog preuzimanja označiti pismo, broj strana i veličinu. Ponuditi i „Preuzmi sve knjižice i kontrolne po oblastima“ (ZIP, oko 12 MB, 222 PDF-a na oba pisma, uključeni vodiči i ključevi). Veću biblioteku sa pretragom za rad bez interneta (oko 72 MB) zadržati kao zasebno lokalno izdanje za sada.

## Prva proba sa roditeljem i učiteljem

Na telefonu bi [oblast Nejednačine](../output/pdf/po-lekcijama/index.html#oblast-3-nejednacine) imala sledeći redosled sadržaja.

> Matematika › 3. razred › Nejednačine
> **Nejednačine**
> Kako da pronađeš sve brojeve koji zadovoljavaju nejednačinu?
> U skupu {0, 1, 2, 3, 4, 5} reši x + 2 < 6.
> **Prikaži postupak** · 3 + 2 = 5, dok je 4 + 2 = 6. Broj 4 ne odgovara jer tražimo zbir manji od 6. Rešenja su 0, 1, 2 i 3.
>
> **Pripremna kontrolna iz cele oblasti** · 8 zadataka · 16 bodova
> **Preuzmi kontrolnu (PDF)** · **Napravi novu varijantu**
> Za roditelje i učitelje · Rešenja sa postupkom i bodovanjem
>
> **Vežbaj po lekcijama**
> Nejednačine i granice · Nejednačine sa sabiranjem · Nejednačine sa oduzimanjem

Primer prikaza je ilustrativan. Za objavu preuzeti proverene primere iz zbirke.

- **Roditelj** bira „Nejednačine sa sabiranjem“, otvara postupak, preuzima radni list na ćirilici i odvojeno rešenja. Drugog dana iz iste lekcije dobija novu varijantu samo za tu lekciju.
- **Učitelj** bira „Napravi novu varijantu“ za celu oblast. Generator uključuje lekcije 3-5, 3-35 i 3-36. Učitelj pregleda grupe A i B, menja jedan zadatak, izvozi učenički PDF i odvojeni ključ. Ponovo otvara sačuvanu vezu na drugom uređaju i dobija iste zadatke, grupe i bodove.
- **Dete koje već koristi aplikaciju** i dalje sa početne strane pokreće uobičajenu vežbu. Nova biblioteka se ne učitava tokom igre. Sa lekcija o tablici u drugom razredu postoji veza „Vežbaj u aplikaciji“.

## Kako povezati generator

Koristiti postojeći generator u izgledu sajta. Na uskom ekranu prikazati sažetak izabranog gradiva i osnovne izbore za broj zadataka, grupe, težinu i pismo. Dodatna podešavanja, zaključavanje i zamenu zadataka ostaviti dostupnim iz pregleda. Na računaru iskoristiti prostor za podešavanja uz pregled.

| Ulaz | Ponašanje |
| --- | --- |
| Iz glavnog menija | Bez unapred izabrane teme. Prvo ponuditi razred, zatim oblast, jednu lekciju ili „Kombinuj oblasti“. |
| Iz oblasti | `/generator-vezbi?lekcija=oblast-3-nejednacine&pismo=lat` uključuje sve tri lekcije i latinicu. |
| Iz jedne lekcije | `/generator-vezbi?lekcija=3-35&oblast=oblast-3-nejednacine&pismo=cyr` uključuje samo traženu lekciju. Novi opcioni parametar `oblast` čuva kontekst. |
| Iz sačuvane veze | `/generator-vezbi#MT3-4-…` otvara tačno sačuvanu vežbu. Proveriti i ranije oznake verzija 1–3. Prelazak na novu verziju ostaje izričit izbor. |

- Oznaka vežbe ima prednost nad parametrima. Za novu vežbu koristiti izričit izbor pisma iz veze, zatim izbor čitaoca ili aplikacije. Mapirati `latn/cyrl` u `lat/cyr` i povezati odgovarajuće PDF adrese iz kataloga. Proveriti rimske brojeve, oznake mera i matematičke simbole na oba pisma.
- Vezu lekcije i oblasti proveriti u katalogu. Lekcija 3-7 pripada i razlomcima i merama. Kada korisnik dođe iz mera, povratak ga vodi u mere. Kontekst povratka čuvati u istoriji kartice pre zamene adrese oznakom vežbe. Iz direktno deljene veze ponuditi povratak na pripadajući razred ili oblast. Neispravna oznaka prikazuje poruku i izbor gradiva.
- Uz „Kopiraj vezu“ napisati **„Ko ima vezu može da vidi i rešenja. Učenicima pošaljite PDF sa zadacima.“** Pri izvozu prvo ponuditi zadatke, odvojeno rešenja sa postupkom i kratki ključ. Sačuvati oznaku koja povezuje dokumente iste vežbe.

## Tehnička priprema

**1. Zajednički katalog.** Proširiti `materijali/katalog.py` tako da uz lokalnu biblioteku izveze i mašinski čitljiv spisak za sajt. Zadržati podatke iz `razred-*.json`, `dodatak-*.json`, `lekcije.py`, `zbirka.py` i `oblasti-*.json`. Svaki zapis ima stalnu oznaku, razred, veze ka oblastima i lekcijama, redosled, naziv, nazive za pretragu, cilj, primer sa postupkom i spisak dostupnih dokumenata. Za PDF navesti pismo, vrstu, relativnu putanju, broj strana, veličinu i kontrolni zbir. Odvojiti stalne oznake i adrese od promenljivog naslova, broja strane i redosleda prikaza. Iz istih podataka praviti spisak za generator i pretragu.

**2. Izdanje za sajt.** Pripremiti proverene dokumente lokalno, kao za sadašnje materijale. U Git uključiti izvore, katalog i tačno predviđene fajlove izdanja u `printables/matematika/`. Za jedan ZIP dodati uzak izuzetak u `.gitignore`. Izostaviti radni direktorijum `output/`, stare verzije i pomoćne prikaze. Pri izgradnji na Vercelu koristiti postojeći Node postupak. Proveriti spisak, jedinstvenost putanja, prisustvo i kontrolne zbirove pre kopiranja u `dist`. Proveriti veličinu celog izdanja na probnoj objavi. Ako česte promene PDF-ova previše uvećaju repozitorijum, kasnije izdvojiti skladištenje uz očuvanje javnih adresa.

**3. Prikaz na sajtu.** U `scripts/site.cjs` i `scripts/pages.cjs` generisati statičke stranice iz kataloga. U `learn.js` dodati izbor dokumenta po pismu iz mape putanja. Stara zamena nastavka naziva fajla ostaje za stare materijale. Bez JavaScripta moraju biti dostupni razredi, oblasti, lekcije i PDF veze za oba pisma. Pretraga i generator zahtevaju JavaScript. Obezbediti tastaturu, vidljiv fokus, čitljive oznake dugmadi i tekstualne opise crteža.

**4. Učitavanje i rad bez interneta.** U `scripts/build.cjs` uključiti samo predviđene datoteke. Verziju keša aplikacije računati prema datotekama koje koristi za rad bez mreže. PDF, ZIP i pregled pojedinačne stranice učitavati na zahtev. Generator, fontove i biblioteke za izvoz sa licencama učitavati samo na stranici generatora. Prilagoditi relativne putanje i povratne linkove za sajt i lokalni paket iz zajedničkih izvora. Proveriti da lokalni paket i dalje radi kada se otvori sa diska.

**5. Pronalaženje preko pretraživača.** U `sitemap.xml` zadržati postojeće stranice i dodati četiri razreda, 45 oblasti i javnu stranicu generatora sa kratkim uputstvom. Svaka oblast treba da ima svoj naslov, opis, cilj, rešen primer, objašnjenje česte greške, veze do lekcija i vezu ka razredu. Uskladiti kanonske adrese, putanju kroz sajt, podatke za deljenje i strukturirane podatke. Povezati postojeće vodiče za tablice sa odgovarajućim gradivom. Pretrage, filtere, oznake vežbi i pisma izostaviti iz mape. Zasebne stranice za lekcije ostaviti za kasnije, kada za njih pripremimo šira objašnjenja.

## Redosled rada i uslovi za objavu

| Korak | Rezultat | Kako znamo da je gotovo |
| --- | --- | --- |
| 1. Priprema podataka | Zajednički katalog i spisak fajlova za oba pisma. | Automatska provera nalazi 172 lekcije, 45 oblasti i 1 942 dokumenta. Sve veze iz oblasti i generatora vode na postojeće lekcije. |
| 2. Probna integracija | Lokalna biblioteka, treći razred, nejednačine, tri lekcije i generator. | Oba opisana korisnika mogu od pretrage do PDF-a i natrag na telefonu i računaru. Učenički dokumenti nemaju rešenja. |
| 3. Proširenje | Isti prikaz za sve razrede, knjižice, vodiče i komplet za štampu. | Proverene sve adrese i parovi zadataka i rešenja na oba pisma. Pretraga pokriva i lekcije iz više oblasti. |
| 4. Probna objava na Vercelu | Kompletan sajt na probnoj adresi. | Prolaze postojeći i novi testovi, direktno otvaranje dubokih veza, štampa, deljenje, pregled na telefonu i provera rada aplikacije bez mreže. |
| 5. Javna objava | Novi linkovi u navigaciji i mapa sajta uz postojeće sadržaje. | Na tablica.rs provereni stari linkovi i QR kodovi, novi PDF-ovi, ZIP, deljena vežba i povratak u biblioteku. U slučaju ozbiljne greške vratiti prethodno ispravno izdanje. |

### Provere pre javne objave

- Proširiti testove za izgradnju, resurse, HTTP, pismo, analitiku, dečji režim i PWA. Pokrenuti `npm run vercel-build` i provere knjižica i generatora navedene niže. Na probnoj adresi proveriti i osvežavanje stranice, ispravne tipove PDF i ZIP odgovora, nepoznate adrese i prikaz bez horizontalnog pomeranja na telefonu.
- Uporediti sačuvane vežbe iz svih podržanih verzija pre i posle integracije. Proveriti identične zadatke, rešenja i raspodelu po grupama. Menjanje pisma ne sme promeniti brojeve u zadacima.
- Predlažemo probnu crno-belu štampu i pregled sa učiteljima. Uključiti mrežu u prvom razredu (1-16), sat u drugom (2-15), dužu priču i nejednačine u trećem (3-6 i 3-5) i mrežu kvadra u četvrtom (4-10). Proveriti prostor za rukopis, trajanje, uporedivost grupa i alternativne postupke. Zabeležiti oznaku lista, primedbu i ispravku bez imena učenika. Za izdanje 2027/28. ponovo proveriti program prvog razreda.

### Šta pratimo prve četiri nedelje

Uz postojeći pristanak za PostHog pratiti koliko posetilaca biblioteke otvori oblast, klikne na preuzimanje ili otvori generator i koliko korisnika generatora izveze PDF. Razlikovati otvaranje generatora, izričito pravljenje nove varijante i uspešan izvoz. Klik na preuzimanje ne potvrđuje štampanje ni rešavanje zadataka.

Dozvoliti samo predviđene podatke o gradivu i izboru dokumenta, kao što su razred, oznaka oblasti ili lekcije, pismo, vrsta dokumenta i broj grupa. Proveriti stvarne zahteve, uključujući automatske događaje. Izostaviti tekst pretrage, parametre adresa, oznake deljenih vežbi, odgovore, bodove, imena i PIN. Bez pristanka sve funkcije ostaju dostupne bez slanja statistike.

Posle četiri nedelje uporediti interesovanje za gotove listove i generator po razredima. Ako roditelji teško pronalaze lekciju, prvo prilagoditi nazive i pretragu. Ako učitelji otvaraju generator, a retko izvoze vežbu, proveriti korake izbora i štampe sa njima.

## Obuhvat i urednička provera

Teme su raspoređene prema dostupnim izvorima za Srbiju i školsku 2026/27. godinu. Brojevi u nastavku označavaju strane u knjižicama razreda. Raspored časova i školski naslovi mogu da variraju. Pre javne objave neka učitelji provere i da li treba dodati nazive koje koriste drugi izdavači.

- **Prvi razred.** Dodati su položaj, razvrstavanje i veličina (17–18), brojevna prava, poređenje i mesna vrednost (19–22), pravila računanja i nepoznati brojevi (23–30), tela, novac, druga desetica i figure (31–34). Za poređenje sadržaja poslužio je i [program OŠ „2. oktobar“, str. 79](https://os2oktobar.edu.rs/akta-skole/Skolski-program-22-26.pdf#page=79). To je starije izdanje. Za tekuću generaciju videti i [izvore i napomenu o promeni programa](istrazivanje.md).
- **Drugi razred.** Veze operacija i nepoznate komponente (17–24), prelazak desetice (25–26), rimski brojevi (27), pojedinačne tablice (28–36), deljivost, izlomljena linija, mreže, mere, izrazi i dijagrami (37–43). [Program za drugi razred, odeljak Matematika](https://slgl.pravno-informacioni-sistem.rs/api/Prins/viewDoc?actId=918794&applyStyles=false&doctype=og&injectEliUri=true).
- **Treći razred.** Uz ranije mešovito ponavljanje 3 · 11 sada postoje zasebne lekcije o promeni zbira (29), promeni razlike (30), stalnosti zbira (31) i stalnosti razlike (32). Slede proizvod, količnik i nejednačine (33–36). Proširene su i konstrukcije, računanje, merenje i podaci. [Program OŠ „Stevan Sremac“, str. 36–37](https://www.stevansremac.edu.rs/wp-content/uploads/3-%D0%A0%D0%90%D0%97%D0%A0%D0%95%D0%94-%D0%A8%D0%9F-2024.pdf#page=36) i [RTS, časovi matematike 97–100](https://mojaskola.rtsplaneta.rs/list/808/3-razred).
- **Četvrti razred.** Višecifreni računi i prirodni brojevi (17–26), mere, razlomci i decimale (27–35), površina i zapremina tela, modeli, svojstva brojeva, izrazi i jednačine (36–45). [Objavljeni program za četvrti razred, str. 39–41](https://www.zarko.edu.rs/wp-content/uploads/2020/09/4-razred-program-min.pdf#page=39).

Zbirka je namenjena vežbanju. Praktične ishode treba proveriti i uživo. Posebno su važni merenje pravih predmeta, korišćenje šestara i digitalnog alata za crtanje, kao i sklapanje modela. Proveriti časom i koliko prostora i vremena treba najmlađima za rad.

## Kontrolne po oblastima

Kartica „Kontrolne po oblastima“ povezuje više lekcija na istoj proveri. Svaka provera ima osam zadataka, najviše 16 bodova i dve učeničke strane. Zaseban ključ ima postupke, smernice za delimične bodove i oznake lekcija za ciljano ponavljanje uz svaki zadatak. Kratka kontrolna iz pojedinačne lekcije ostaje dostupna zasebno.

Primer za pretragu je „nejednačine 3. razred“. [Direktna veza u lokalnoj biblioteci](../output/pdf/po-lekcijama/index.html#oblast-3-nejednacine) otvara kontrolnu, ključ i tri povezane lekcije. Svako dugme za PDF otvara dokument na izabranom pismu.

Podaci za izradu su u datotekama `oblasti-1.json` do `oblasti-4.json`. Polje `lessons` svakog zadatka upućuje na strane u knjižicama istog razreda. Provera obuhvata sve lekcije i obe verzije svake kontrolne. Raspodela po užim oblastima je urednički predlog za pripremu. Pre ocenjivanja nastavnik treba da proveri da li se poklapa sa već obrađenim gradivom.

Arhiva `kontrolne-po-oblastima.zip` sadrži 180 dokumenata. Isti PDF-ovi su uključeni u `biblioteka-sa-pretragom.zip`. Manja arhiva `mala-tablica-1-4.zip` i dalje sadrži samo knjižice pojedinačnih lekcija i dva vodiča.

| Razred | Kontrolna vežba | Lekcije za pripremu |
| --- | --- | --- |
| 1. | [Brojanje i prva desetica](../output/pdf/po-lekcijama/index.html#oblast-1-brojanje) | 7, 9, 10, 12, 18, 23 |
| 1. | [Sabiranje i oduzimanje do 20](../output/pdf/po-lekcijama/index.html#oblast-1-do-20) | 2, 7, 11, 23, 24, 25, 33 |
| 1. | [Brojevi prve stotine](../output/pdf/po-lekcijama/index.html#oblast-1-prva-stotina) | 1, 8, 19, 20, 21, 22 |
| 1. | [Računanje do 100 bez prelaska](../output/pdf/po-lekcijama/index.html#oblast-1-racun-do-100) | 3, 7, 29, 30 |
| 1. | [Nepoznati broj](../output/pdf/po-lekcijama/index.html#oblast-1-nepoznati-broj) | 4, 26, 27, 28 |
| 1. | [Položaj, figure i tela](../output/pdf/po-lekcijama/index.html#oblast-1-oblici) | 5, 15, 17, 18, 31, 34 |
| 1. | [Linije, mreža i merenje dužine](../output/pdf/po-lekcijama/index.html#oblast-1-linije) | 6, 13, 14, 16 |
| 1. | [Novac, priče i podaci](../output/pdf/po-lekcijama/index.html#oblast-1-novac-i-podaci) | 6, 7, 8, 32 |
| 2. | [Brojevi, nizovi i rimske cifre](../output/pdf/po-lekcijama/index.html#oblast-2-brojevi) | 6, 12, 27 |
| 2. | [Sabiranje i oduzimanje do 100](../output/pdf/po-lekcijama/index.html#oblast-2-prelazak) | 1, 7, 17, 18, 25, 26 |
| 2. | [Tablica množenja i deljenja](../output/pdf/po-lekcijama/index.html#oblast-2-tablica) | 2, 9, 28, 29, 30, 31, 32, 33, 34, 35, 36 |
| 2. | [Svojstva množenja i deljenja](../output/pdf/po-lekcijama/index.html#oblast-2-svojstva) | 2, 9, 10, 37, 41 |
| 2. | [Jednačine sa jednom operacijom](../output/pdf/po-lekcijama/index.html#oblast-2-jednacine) | 3, 11, 19, 20, 21, 22, 23, 24 |
| 2. | [Brojevni izrazi i zadaci u dva koraka](../output/pdf/po-lekcijama/index.html#oblast-2-izrazi) | 3, 7, 42 |
| 2. | [Jednaki delovi i deljenje celine](../output/pdf/po-lekcijama/index.html#oblast-2-delovi) | 2, 4, 7, 29, 31, 33, 35 |
| 2. | [Prave, duži, figure i simetrija](../output/pdf/po-lekcijama/index.html#oblast-2-geometrija) | 13, 14, 38, 39 |
| 2. | [Dužina i obim figura](../output/pdf/po-lekcijama/index.html#oblast-2-duzina) | 5, 13, 38, 39, 40 |
| 2. | [Vreme, kalendar i kupovina](../output/pdf/po-lekcijama/index.html#oblast-2-vreme-novac) | 6, 7, 15, 16 |
| 2. | [Tabele i dijagrami](../output/pdf/po-lekcijama/index.html#oblast-2-podaci) | 8, 43 |
| 3. | [Nejednačine](../output/pdf/po-lekcijama/index.html#oblast-3-nejednacine) | 5, 35, 36 |
| 3. | [Brojevi do 1 000](../output/pdf/po-lekcijama/index.html#oblast-3-brojevi) | 1, 25, 37, 38, 48 |
| 3. | [Sabiranje i oduzimanje do 1 000](../output/pdf/po-lekcijama/index.html#oblast-3-sabiranje-oduzimanje) | 2, 21, 22 |
| 3. | [Množenje i deljenje do 1 000](../output/pdf/po-lekcijama/index.html#oblast-3-mnozenje-deljenje) | 3, 23, 24, 47 |
| 3. | [Zavisnost i stalnost zbira i razlike](../output/pdf/po-lekcijama/index.html#oblast-3-zbir-razlika) | 11, 29, 30, 31, 32 |
| 3. | [Zavisnost proizvoda i količnika](../output/pdf/po-lekcijama/index.html#oblast-3-proizvod-kolicnik) | 11, 33, 34 |
| 3. | [Jednačine](../output/pdf/po-lekcijama/index.html#oblast-3-jednacine) | 4, 17, 18, 19, 20 |
| 3. | [Izrazi i složeni tekstualni zadaci](../output/pdf/po-lekcijama/index.html#oblast-3-izrazi-price) | 6, 39 |
| 3. | [Razlomci i decimalni zapis dužine](../output/pdf/po-lekcijama/index.html#oblast-3-razlomci) | 7, 16, 45 |
| 3. | [Prave, uglovi i preslikavanje](../output/pdf/po-lekcijama/index.html#oblast-3-prave-uglovi) | 9, 26, 40, 50 |
| 3. | [Trougao, kvadrat i pravougaonik](../output/pdf/po-lekcijama/index.html#oblast-3-obim) | 8, 41, 42, 43, 44, 50 |
| 3. | [Kružnica, krug i konstrukcije](../output/pdf/po-lekcijama/index.html#oblast-3-konstrukcije) | 10, 41, 42, 46 |
| 3. | [Dužina, masa i zapremina tečnosti](../output/pdf/po-lekcijama/index.html#oblast-3-mere) | 7, 15, 27, 28 |
| 3. | [Merenje površine zadatom merom](../output/pdf/po-lekcijama/index.html#oblast-3-povrsina) | 12, 49 |
| 3. | [Vreme i podaci iz dijagrama](../output/pdf/po-lekcijama/index.html#oblast-3-vreme-podaci) | 13, 14 |
| 4. | [Prirodni brojevi i dekadni zapis](../output/pdf/po-lekcijama/index.html#oblast-4-prirodni-brojevi) | 1, 23, 24, 25, 26, 41 |
| 4. | [Računanje sa višecifrenim brojevima](../output/pdf/po-lekcijama/index.html#oblast-4-racunanje) | 2, 17, 18, 19, 20 |
| 4. | [Izrazi i svojstva operacija](../output/pdf/po-lekcijama/index.html#oblast-4-izrazi) | 13, 15, 43, 45 |
| 4. | [Jednačine sa više operacija](../output/pdf/po-lekcijama/index.html#oblast-4-jednacine) | 3, 42 |
| 4. | [Nejednačine](../output/pdf/po-lekcijama/index.html#oblast-4-nejednacine) | 3, 22, 44 |
| 4. | [Razlomci](../output/pdf/po-lekcijama/index.html#oblast-4-razlomci) | 4, 29, 30, 31, 32 |
| 4. | [Decimalni brojevi](../output/pdf/po-lekcijama/index.html#oblast-4-decimale) | 5, 33, 34, 35 |
| 4. | [Obim i površina ravnih figura](../output/pdf/po-lekcijama/index.html#oblast-4-povrsina) | 6, 12, 21, 27, 28 |
| 4. | [Kocka i kvadar](../output/pdf/po-lekcijama/index.html#oblast-4-tela) | 7, 9, 10, 40 |
| 4. | [Površina i zapremina tela](../output/pdf/po-lekcijama/index.html#oblast-4-povrsina-tela) | 11, 36, 37, 38, 39 |
| 4. | [Tabele, dijagrami i planiranje](../output/pdf/po-lekcijama/index.html#oblast-4-podaci) | 8, 14, 16 |

## Lokalni generator vežbi za 1–4. razred

[Otvori generator](../output/pdf/po-lekcijama/generator/index.html). Iz biblioteke se može otvoriti iz svake od 172 lekcije i 45 oblasti. Izbor „Kombinuj oblasti“ prikazuje sve lekcije iz izabranog razreda i pretragu na oba pisma. „Samo ova“ izdvaja jednu lekciju.

- **Pripremna kontrolna** podrazumevano ima osam zadataka za grupe A i B. Kada oblast ima više lekcija, broj zadataka se povećava tako da svaka dobije bar jedan zadatak. Moguće je zadati 1–12 zadataka, 1–4 grupe i pismo.
- **Nova varijanta** menja tipove i vrednosti otključanih zadataka. Grupe dele redosled, vrstu zadatka i bodovanje. Težina zavisi od lekcije. Neke lekcije menjaju opseg brojeva, neke uključuju dodatne korake, ponuđene odgovore ili zahtev da učenik obrazloži postupak. Kod pojedinih lekcija sa malim brojem mogućih primera kombinacije mogu da se ponove između različitih vežbi.
- **Raznovrsnost** se prati posebno za svaku lekciju. Generator naizmenično nudi ranije zadatke i nove aktivnosti, uključujući pronalaženje greške, primenu u priči i čitanje crteža. Za nejednačine trećeg razreda zadržano je svih 12 postojećih šablona.
- **Štampa i PDF** odvaja zadatke od rešenja sa postupkom i kratkog ključa. Kratka oznaka u dnu strane povezuje dokumente iste vežbe. Za učenike se deli PDF sa zadacima.
- **Sačuvaj ili otvori** daje punu oznaku za ponovno generisanje. Nove vežbe nose oznaku verzije 4. Oznake verzija 1–3 i dalje otvaraju originalne zadatke. Dugme „Otvori novu verziju“ nudi pregledano izdanje sa sopstvenom oznakom. Svako ko ima oznaku može da vidi i rešenja. Generator sastavlja vežbu u pregledaču bez naloga. Sadržaj vežbe ostaje na uređaju dok je korisnik sam ne podeli. Pre izmene pravila sačuvati prethodnu verziju generatora radi postojećih linkova.
- **[Pregled generatora po razredima](pregled-generatora.md)** objašnjava ispravke, provere i ograničenja. Pre primene u odeljenju preporučuje se provera težine grupa i predloženog bodovanja sa učiteljem.

Izvor je u direktorijumu `materijali/generator`. Komanda `python materijali/katalog.py --html` u pripremljenom okruženju biblioteke kopira datoteke, pravi spisak oblasti i lekcija iz kataloga i dodaje konverziju pisma iz aplikacije u izlazni direktorijum i ZIP. Za PDF se koriste lokalni jsPDF 4.2.1 i Noto Sans 2.015 sa licencama u poddirektorijumu `vendor`. Provere se pokreću sa `node materijali/provera_generatora.cjs`, `node materijali/provera_svih_lekcija.cjs`, `node materijali/provera_varijacija.cjs`, `node materijali/provera_uzrasta.cjs` i `python materijali/provera_generatora.py`.

## Pregled jedinica po oblastima

Broj ispred naslova vodi na istu stranu u svakoj od pet knjižica za razred. Redosled u ovom pregledu služi snalaženju.

### 1. razred · 34 lekcije

| Strana | Oblast | Jedinica | Cilj |
| --- | --- | --- | --- |
| 1 | Brojevi | Brojevi do 100 | Čitam brojeve i znam kojim redom idu. |
| 2 | Računanje | Sabiranje do 20 | Sastavljam deseticu da lakše saberem. |
| 3 | Računanje | Sabiranje i oduzimanje do 100 | Računam bez prelaska preko desetice. |
| 4 | Jednačine i nejednačine | Koji broj nedostaje? | Nalazim nepoznati broj i proveravam ga. |
| 5 | Geometrija | Oblici i položaj | Prepoznajem oblike i opisujem gde se nalaze. |
| 6 | Merenje i mere | Novac i merenje | Računam u dinarima i merim jednakim jedinicama. |
| 7 | Priče i podaci | Čitam i biram račun | Iz pitanja zaključujem šta treba izračunati. |
| 8 | Priče i podaci | Nizovi i podaci | Pronalazim pravilo i čitam mali dijagram. |
| 9 | Brojevi | Brojim do 10 | Brojim predmete i upoređujem grupe. |
| 10 | Računanje | Računam do 10 | Dodajem i oduzimam pomoću crteža ili brojanjem. |
| 11 | Računanje | Oduzimanje do 20 | Prelazim preko desetice u dva mala koraka. |
| 12 | Brojevi | Redni brojevi | Razlikujem koliko ima i koji je po redu. |
| 13 | Merenje i mere | Čime merim dužinu? | Poredim dužine i menjam jedinicu merenja. |
| 14 | Geometrija | Linije oko nas | Prepoznajem otvorene, zatvorene i izlomljene linije. |
| 15 | Geometrija | Sastavljam figure | Povezujem tela, njihove otiske i delove figura. |
| 16 | Geometrija | Crteži na mreži | Pratim uputstva i prenosim crtež po poljima. |
| 17 | Geometrija | Položaj i veličina predmeta | Opisujem gde se šta nalazi i upoređujem veličine. |
| 18 | Brojevi | Skupovi i razvrstavanje | Grupišem po jednoj osobini i poredim grupe. |
| 19 | Brojevi | Brojevi na brojevnoj pravoj | Čitam podeoke i određujem položaj broja na pravoj. |
| 20 | Brojevi | Poređenje brojeva i susedi | Određujem susede i redosled brojeva. |
| 21 | Brojevi | Parni i neparni brojevi | Proveravam da li svi predmeti mogu da se upare. |
| 22 | Brojevi | Desetice i jedinice | Čitam cifre prema mestu u broju. |
| 23 | Računanje | Rastavljanje broja i dopuna do 10 | Rastavljam isti broj na različite parove sabiraka. |
| 24 | Računanje | Zamena mesta i združivanje sabiraka | Biram koji par sabiraka prvo da saberem. |
| 25 | Računanje | Veza sabiranja i oduzimanja | Koristim jedno sabiranje da napišem dva oduzimanja. |
| 26 | Jednačine i nejednačine | Nepoznati sabirak | Određujem nepoznati broj i proveravam ga. |
| 27 | Jednačine i nejednačine | Nepoznati umanjenik | Određujem nepoznati broj i proveravam ga. |
| 28 | Jednačine i nejednačine | Nepoznati umanjilac | Određujem nepoznati broj i proveravam ga. |
| 29 | Računanje | Sabiranje do 100 bez prelaska | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 30 | Računanje | Oduzimanje do 100 bez prelaska | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 31 | Geometrija | Geometrijska tela oko nas | Prepoznajem tela i razlikujem ih od ravnih figura. |
| 32 | Merenje i mere | Novac do 100 dinara | Prepoznajem vrednost novca i biram kako da platim. |
| 33 | Brojevi | Druga desetica i brojanje do 20 | Brojim unapred, unazad i sa preskokom. |
| 34 | Geometrija | Krug, trougao, kvadrat i pravougaonik | Imenujem ravne figure i prepoznajem njihove stranice. |

### 2. razred · 43 lekcije

| Strana | Oblast | Jedinica | Cilj |
| --- | --- | --- | --- |
| 1 | Računanje | Prelazak preko desetice | Sabiram i oduzimam do 100 uz prelazak. |
| 2 | Računanje | Množenje i deljenje | Povezujem jednake grupe, proizvod i količnik. |
| 3 | Jednačine i nejednačine | Izrazi i nepoznati broj | Poštujem redosled računanja i proveravam rezultat. |
| 4 | Razlomci i decimale | Jednaki delovi celine | Određujem jedan od više jednakih delova. |
| 5 | Geometrija | Dužina i obim | Pratim ivicu figure i sabiram dužine stranica. |
| 6 | Merenje i mere | Vreme, novac i rimske cifre | Čitam vreme i koristim različite zapise brojeva. |
| 7 | Priče i podaci | Dva koraka do odgovora | Određujem šta prvo moram da saznam. |
| 8 | Priče i podaci | Kako čitam dijagram | Čitam podatke i prikazujem ih crtežom. |
| 9 | Računanje | Nula i jedinica | Razlikujem ulogu nule i jedinice u računu. |
| 10 | Računanje | Lakši put do proizvoda | Menjam redosled činilaca i rastavljam brojeve. |
| 11 | Jednačine i nejednačine | Nepoznati broj u deljenju | Nalazim deljenik ili delilac i proveravam deljenjem. |
| 12 | Brojevi | Desetice i nizovi | Nalazim najbližu deseticu i pravilo niza. |
| 13 | Geometrija | Prava, poluprava i duž | Razlikujem šta ima krajeve i crtam lenjirom. |
| 14 | Geometrija | Podudarnost i simetrija | Poredim figure i dopunjavam crtež kao u ogledalu. |
| 15 | Merenje i mere | Sat i kalendar | Čitam kazaljke, računam trajanje i brojim dane. |
| 16 | Merenje i mere | Kupovina i kusur | Biram novac, računam cenu i proveravam kusur. |
| 17 | Računanje | Zamena mesta i združivanje sabiraka | Biram koji par sabiraka prvo da saberem. |
| 18 | Računanje | Veza sabiranja i oduzimanja | Koristim jedno sabiranje da napišem dva oduzimanja. |
| 19 | Jednačine i nejednačine | Nepoznati sabirak | Određujem nepoznati broj i proveravam ga. |
| 20 | Jednačine i nejednačine | Nepoznati umanjenik | Određujem nepoznati broj i proveravam ga. |
| 21 | Jednačine i nejednačine | Nepoznati umanjilac | Određujem nepoznati broj i proveravam ga. |
| 22 | Jednačine i nejednačine | Nepoznati činilac | Određujem nepoznati broj i proveravam ga. |
| 23 | Jednačine i nejednačine | Nepoznati deljenik | Određujem nepoznati broj i proveravam ga. |
| 24 | Jednačine i nejednačine | Nepoznati delilac | Određujem nepoznati broj i proveravam ga. |
| 25 | Računanje | Sabiranje sa prelaskom preko desetice | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 26 | Računanje | Oduzimanje sa prelaskom preko desetice | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 27 | Brojevi | Rimske cifre do 100 | Prelazim sa arapskih na rimske cifre i obrnuto. |
| 28 | Računanje | Množenje i deljenje brojem 2 | Pravim jednake grupe i proveravam deljenje brojem 2. |
| 29 | Računanje | Množenje i deljenje brojem 5 | Pravim jednake grupe i proveravam deljenje brojem 5. |
| 30 | Računanje | Množenje i deljenje brojem 10 | Pravim jednake grupe i proveravam deljenje brojem 10. |
| 31 | Računanje | Množenje i deljenje brojem 3 | Pravim jednake grupe i proveravam deljenje brojem 3. |
| 32 | Računanje | Množenje i deljenje brojem 4 | Pravim jednake grupe i proveravam deljenje brojem 4. |
| 33 | Računanje | Množenje i deljenje brojem 6 | Pravim jednake grupe i proveravam deljenje brojem 6. |
| 34 | Računanje | Množenje i deljenje brojem 7 | Pravim jednake grupe i proveravam deljenje brojem 7. |
| 35 | Računanje | Množenje i deljenje brojem 8 | Pravim jednake grupe i proveravam deljenje brojem 8. |
| 36 | Računanje | Množenje i deljenje brojem 9 | Pravim jednake grupe i proveravam deljenje brojem 9. |
| 37 | Brojevi | Deljivost i sadržaoci broja | Prepoznajem brojeve koji mogu da se podele bez ostatka. |
| 38 | Geometrija | Dužina izlomljene linije | Prenosim duži na pravu i sabiram njihove dužine. |
| 39 | Geometrija | Crtanje figura na mreži | Pratim polja i čuvam oblik i veličinu figure. |
| 40 | Merenje i mere | Metar, decimetar i centimetar | Pretvaram mere i računam u istoj jedinici. |
| 41 | Računanje | Množenje i deljenje zbira i razlike | Računam sa svakim delom zbira ili razlike. |
| 42 | Računanje | Redosled računskih operacija | Odlučujem šta prvo računam i kada su potrebne zagrade. |
| 43 | Priče i podaci | Tabela i stubičasti dijagram | Pretvaram podatke iz tabele u stubove i upoređujem ih. |

### 3. razred · 50 lekcija

| Strana | Oblast | Jedinica | Cilj |
| --- | --- | --- | --- |
| 1 | Brojevi | Brojevi do 1 000 | Upoređujem, zaokružujem i zapisujem brojeve. |
| 2 | Računanje | Računam i proveravam | Procenjujem rezultat i otkrivam greške u računu. |
| 3 | Računanje | Deljenje sa ostatkom | Proveravam količnik i tumačim ostatak u priči. |
| 4 | Jednačine i nejednačine | Jednačine u pričama | Određujem šta je nepoznato i proveravam jednačinu. |
| 5 | Jednačine i nejednačine | Nejednačine i granice | Nalazim sva rešenja i proveravam granične brojeve. |
| 6 | Priče i podaci | Čitam duži zadatak | Odvajam bitne podatke i planiram redosled računanja. |
| 7 | Razlomci i decimale | Razlomci i merenje | Poredim jednake delove i pretvaram merne jedinice. |
| 8 | Geometrija | Trougao, pravougaonik i kvadrat | Razlikujem uglove i računam obim. |
| 9 | Geometrija | Paralelne i normalne prave | Prepoznajem odnose pravih i crtam ih pomoću pribora. |
| 10 | Geometrija | Kružnica i konstrukcija trougla | Koristim šestar i lenjir da prenesem dužinu. |
| 11 | Računanje | Kako se menja rezultat? | Koristim poznat račun da odredim novi rezultat. |
| 12 | Merenje i mere | Površina u poljima | Merim površinu zadatom jedinicom i poredim figure. |
| 13 | Merenje i mere | Od sekunde do veka | Pretvaram jedinice vremena i računam trajanje. |
| 14 | Priče i podaci | Podaci iz više dana | Čitam dijagram, upoređujem podatke i dopunjujem ih. |
| 15 | Merenje i mere | Mere za dužinu, masu i zapreminu tečnosti | Pretvaram mere za dužinu, masu i zapreminu tečnosti. |
| 16 | Razlomci i decimale | Poredim razlomke | Prikazujem i uređujem delove iste celine. |
| 17 | Jednačine i nejednačine | Nepoznati sabirak | Određujem nepoznati broj i proveravam ga. |
| 18 | Jednačine i nejednačine | Nepoznati umanjenik | Određujem nepoznati broj i proveravam ga. |
| 19 | Jednačine i nejednačine | Nepoznati umanjilac | Određujem nepoznati broj i proveravam ga. |
| 20 | Jednačine i nejednačine | Nepoznati činilac | Određujem nepoznati broj i proveravam ga. |
| 21 | Računanje | Pismeno sabiranje do 1 000 | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 22 | Računanje | Pismeno oduzimanje do 1 000 | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 23 | Računanje | Množenje jednocifrenim brojem | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 24 | Računanje | Pismeno deljenje bez ostatka | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 25 | Brojevi | Rimske cifre do 1 000 | Prelazim sa arapskih na rimske cifre i obrnuto. |
| 26 | Geometrija | Preslikavanje figura na mreži | Pratim polja i čuvam oblik i veličinu figure. |
| 27 | Merenje i mere | Merenje mase u kilogramima i gramima | Pretvaram mere i računam u istoj jedinici. |
| 28 | Merenje i mere | Merenje zapremine tečnosti | Pretvaram mere i računam u istoj jedinici. |
| 29 | Računanje | Zavisnost zbira od promene sabiraka | Predviđam kako se menja zbir. |
| 30 | Računanje | Zavisnost razlike od promene umanjenika i umanjioca | Razlikujem promenu umanjenika od promene umanjioca. |
| 31 | Računanje | Stalnost zbira | Menjam oba broja tako da zbir ostane isti. |
| 32 | Računanje | Stalnost razlike | Menjam oba broja tako da razlika ostane ista. |
| 33 | Računanje | Zavisnost i stalnost proizvoda | Pratim kako se menja rezultat kada se menja jedan ili oba broja. |
| 34 | Računanje | Zavisnost i stalnost količnika | Pratim kako se menja rezultat kada se menja jedan ili oba broja. |
| 35 | Jednačine i nejednačine | Nejednačine sa sabiranjem | Određujem sva rešenja iz datog skupa, uključujući nulu kad je moguća. |
| 36 | Jednačine i nejednačine | Nejednačine sa oduzimanjem | Određujem sva rešenja iz datog skupa, uključujući nulu kad je moguća. |
| 37 | Brojevi | Brojevna prava do 1 000 | Čitam podeoke i određujem položaj broja na pravoj. |
| 38 | Brojevi | Zaokruživanje brojeva | Biram najbližu deseticu ili stotinu. |
| 39 | Računanje | Redosled računskih operacija | Odlučujem šta prvo računam i kada su potrebne zagrade. |
| 40 | Geometrija | Vrste uglova | Imenujem elemente ugla i poredim ga sa pravim uglom. |
| 41 | Geometrija | Vrste trouglova | Razvrstavam trouglove prema stranicama i prema uglovima. |
| 42 | Geometrija | Obim trougla | Računam meru i pronalazim nepoznatu stranicu. |
| 43 | Geometrija | Obim kvadrata | Računam meru i pronalazim nepoznatu stranicu. |
| 44 | Geometrija | Obim pravougaonika | Računam meru i pronalazim nepoznatu stranicu. |
| 45 | Razlomci i decimale | Decimalni zapis dužine | Zapisujem rezultat merenja u metrima. |
| 46 | Geometrija | Kružnica i krug | Razlikujem kružnicu od kruga i određujem položaj tačke. |
| 47 | Računanje | Množenje i deljenje brojem 10 | Koristim veze jedinica, desetica i stotina. |
| 48 | Brojevi | Nizovi i pravilo niza | Opisujem promenu i dopunjujem niz. |
| 49 | Merenje i mere | Površina merena trouglovima | Otkrivam kako se broj jedinica menja sa veličinom mere. |
| 50 | Geometrija | Osobine pravougaonika i kvadrata | Imenujem delove figura i obrazlažem kada je pravougaonik kvadrat. |

### 4. razred · 45 lekcija

| Strana | Oblast | Jedinica | Cilj |
| --- | --- | --- | --- |
| 1 | Brojevi | Veliki brojevi | Čitam višecifrene brojeve i procenjujem veličinu. |
| 2 | Računanje | Računanje sa više cifara | Biram postupak i proveravam rezultat obrnutom operacijom. |
| 3 | Jednačine i nejednačine | Jednačine i nejednačine | Rešavam jednačine i proveravam sve uslove. |
| 4 | Razlomci i decimale | Razlomci iste celine | Poredim delove i računam sa jednakim imeniocima. |
| 5 | Razlomci i decimale | Decimalni zapis i dužina | Zapisujem mere i računam sa dve decimale. |
| 6 | Merenje i mere | Obim i površina | Razlikujem dužinu ivice od veličine površine. |
| 7 | Geometrija | Kocka i kvadar | Razlikujem površinu tela od njegove zapremine. |
| 8 | Priče i podaci | Podaci i odluke | Biram podatke iz tabele i proveravam da li plan može da se ostvari. |
| 9 | Geometrija | Pogledi na građevinu | Povezujem plan stubova sa izgledom tela iz više pravaca. |
| 10 | Geometrija | Mreže kvadra | Prepoznajem strane, sklapam mrežu i računam površinu. |
| 11 | Merenje i mere | Jedinice zapremine | Pretvaram kubne jedinice i povezujem ih sa litrima. |
| 12 | Merenje i mere | Ar, hektar i kvadratni kilometar | Izražavam površine zemljišta u odgovarajućim jedinicama. |
| 13 | Priče i podaci | Jedan zadatak, dva postupka | Pronalazim različite postupke i obrazlažem zašto daju isto. |
| 14 | Priče i podaci | Pravim stubičasti dijagram | Biram razmeru, crtam stubove i tumačim podatke. |
| 15 | Računanje | Izrazi i pravilnosti | Zapisujem pravila pomoću slova i proveravam ih. |
| 16 | Priče i podaci | Planiram, računam i proveravam | Procenjujem, biram podatke i donosim odluku posle više računa. |
| 17 | Računanje | Sabiranje višecifrenih brojeva | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 18 | Računanje | Oduzimanje višecifrenih brojeva | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 19 | Računanje | Množenje višecifrenim brojem | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 20 | Računanje | Deljenje višecifrenim brojem | Računam postupno i proveravam rezultat obrnutom operacijom. |
| 21 | Merenje i mere | Jedinice za površinu | Pretvaram mere i računam u istoj jedinici. |
| 22 | Jednačine i nejednačine | Nejednačine sa množenjem | Određujem sva rešenja iz datog skupa, uključujući nulu kad je moguća. |
| 23 | Brojevi | Veliki brojevi na pravoj | Čitam podeoke i određujem položaj broja na pravoj. |
| 24 | Brojevi | Skup prirodnih brojeva sa nulom | Određujem susede i redosled brojeva. |
| 25 | Brojevi | Dekadni zapis i mesna vrednost | Čitam cifre prema mestu u broju. |
| 26 | Brojevi | Zaokruživanje brojeva | Biram najbližu punu deseticu, stotinu ili veću jedinicu. |
| 27 | Merenje i mere | Površina kvadrata | Računam meru i pronalazim nepoznatu stranicu. |
| 28 | Merenje i mere | Površina pravougaonika | Računam meru i pronalazim nepoznatu stranicu. |
| 29 | Razlomci i decimale | Sabiranje razlomaka | Računam sa razlomcima jednakih imenilaca. |
| 30 | Razlomci i decimale | Oduzimanje razlomaka | Računam sa razlomcima jednakih imenilaca. |
| 31 | Razlomci i decimale | Jednakost razlomaka | Prepoznajem različite zapise istog dela celine. |
| 32 | Razlomci i decimale | Poređenje razlomaka istih brojilaca | Poredim razlomke sa istim brojiocem. |
| 33 | Razlomci i decimale | Decimalni zapis dužine | Zapisujem rezultat merenja u metrima. |
| 34 | Razlomci i decimale | Sabiranje decimalnih brojeva | Poravnavam decimalne zareze i računam sa stotim delovima. |
| 35 | Razlomci i decimale | Oduzimanje decimalnih brojeva | Poravnavam decimalne zareze i računam sa stotim delovima. |
| 36 | Merenje i mere | Površina kocke | Računam koliko materijala pokriva celo telo. |
| 37 | Merenje i mere | Zapremina kocke | Računam koliko prostora telo zauzima. |
| 38 | Merenje i mere | Površina kvadra | Računam koliko materijala pokriva celo telo. |
| 39 | Merenje i mere | Zapremina kvadra | Računam koliko prostora telo zauzima. |
| 40 | Geometrija | Temena, ivice i strane tela | Opisujem telo i pravim model od njegove mreže. |
| 41 | Brojevi | Svojstva prirodnih brojeva | Razlikujem prirodne brojeve i prirodne brojeve sa nulom. |
| 42 | Jednačine i nejednačine | Jednačine sa više operacija | Rešavam od spoljne operacije prema nepoznatom broju. |
| 43 | Računanje | Izrazi sa više računskih operacija | Računam složen izraz i proveravam redosled. |
| 44 | Jednačine i nejednačine | Nejednačine sa deljenjem | Pronalazim rešenja među ponuđenim brojevima kod tačnog deljenja. |
| 45 | Računanje | Svojstva računskih operacija | Prepoznajem pravila zapisana slovima i koristim ih za lakši račun. |

## Ponovljiva izrada i provera

Iz korena projekta u okruženju sa paketima iz `scripts/requirements-printables.txt`, fontovima Noto Sans, programima Node i Poppler pokrenuti komande ispod. Za proveru prikaza u pregledaču koriste se Python Playwright i Chromium.

```sh
python3 -B materijali/provera_sadrzaja.py
python3 -B materijali/stampa.py
python3 -B materijali/zbirka.py
python3 -B materijali/oblasti.py
python3 -B materijali/katalog.py
python3 -B materijali/provera.py
python3 -B materijali/provera_oblasti.py
python3 -B materijali/provera_pretrage.py
python3 -B materijali/provera_izdanja.py
```

Izlaz je u `output/pdf/po-lekcijama/`. Otvoriti `index.html` direktno ili preko lokalnog servera. Za izmene samo pretrage dovoljno je pokrenuti `katalog.py --html`. Prethodna izdanja su sačuvana u drugim direktorijumima.

Provera obuhvata tekst, format A4, margine, QR kodove, oznake zadataka, podudarnost sadržaja zasebnih listova sa odgovarajućim stranama knjižica i čitljivost arhiva. Provera pregledača obuhvata naslove na oba pisma, direktnu vezu, česte upite, filtere i raspored na različitim širinama. Stručna recenzija zadataka i rešenja ostaje zaseban korak.
