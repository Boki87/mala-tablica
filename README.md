# Mala tablica

Samostalna aplikacija na srpskom (latinica ili ćirilica) za vežbanje tablice množenja i deljenja: usmeno sa roditeljem ili samostalno u dečjem režimu.

Biblioteka za 1–4. razred sadrži 172 lekcije i 45 oblasti. Svaka ima gotove vežbe na latinici i ćirilici. Generator pravi zadatke, postupke i ključ za do četiri grupe. Učenicima prosledite samo PDF sa zadacima. Veza do generatora sadrži i pristup rešenjima.

## Pokretanje

Za svih 57 stranica pokrenite `npm run build` i `npm run preview`. [Izrada materijala, održavanje stranica i provera pre objave](docs/resources.md).

Otvorite `index.html` u pregledaču dvoklikom za osnovno vežbanje. Nalog i backend nisu potrebni. Za instalaciju na telefonu i rad bez interneta preko veb-adrese, posluživanje mora biti preko HTTPS-a. Prenosite ceo folder da biste sačuvali podršku za instalaciju.

## GitHub i Vercel

Git repozitorijum je u folderu `mala-tablica`, sa granom `main`. Napravite **prazan** repozitorijum na svom GitHub nalogu (bez automatskog README-a, licence ili `.gitignore` datoteke), pa iz ovog foldera povežite adresu i pošaljite prvi commit:

```bash
cd /home/boki/Documents/ChatGPT/Learning/mala-tablica
git remote add origin https://github.com/YOUR_USERNAME/mala-tablica.git
git push -u origin main
```

Zamenite adresu URL-om svog repozitorijuma. Možete koristiti i SSH adresu koju GitHub prikaže.

U Vercel-u izaberite **Add New → Project**, uvezite taj GitHub repozitorijum i proverite:

| Podešavanje | Vrednost |
| --- | --- |
| Root Directory | `./` (koren repozitorijuma) |
| Framework Preset | Other |
| Build Command | `npm run vercel-build` |
| Output Directory | `dist` |
| Install Command | `npm ci --ignore-scripts --no-audit --no-fund` |
| Node.js | 26.x |
| Environment Variables | Nisu potrebne |

Ove vrednosti su već u `vercel.json` i `package.json`; nisu potrebna ručna prepisivanja ili dodatni paketi. Kliknite **Deploy**. Vercel će pokrenuti testove, pripremiti statičke datoteke i dodeliti HTTPS adresu. Za naredne izmene pošaljite commit na `main`; povezan Vercel projekat automatski pravi novu produkcionu verziju. Prilagođeni domen dodajete u **Settings → Domains**, uz DNS zapise koje Vercel prikaže. [Vercel podešavanja](https://vercel.com/docs/project-configuration/vercel-json), [GitHub integracija](https://vercel.com/docs/git/vercel-for-github).

`npm run build` pravi `dist/` od aplikacije, stranica za učenje i štampanje, PDF dokumenata, slika pregleda, ikonica, manifesta, service worker-a i datoteka za pretraživače. Testovi, README, Git podaci i lokalne kopije rezultata ne ulaze u objavljeni folder. Verzija offline keša automatski se izvodi iz sadržaja aplikacije, pa na Vercel-u nije potrebno ručno menjati `CACHE_NAME`. Ažuriranje i dalje čeka zatvaranje stare verzije aplikacije; rezultati i PIN se ne brišu.

Za lokalnu proveru istog paketa koji ide na Vercel koristite Node.js 26 i npm:

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run vercel-build
npm run preview
```

Otvorite `http://127.0.0.1:8080/`. Folderi `dist/`, `node_modules/`, `.vercel/`, lokalni `.env` fajlovi i izvezene kopije rezultata nisu deo Git repozitorijuma.

## Instalacija na telefonu (PWA)

Objavite sadržaj `dist/` u korenu domena sa važećim HTTPS sertifikatom i podrškom za adrese bez nastavka `.html`. Nije potrebna baza ili serverski program. Za `sw.js` i HTML preporučuje se `Cache-Control: no-cache`; za manifest tip `application/manifest+json`. Ne preusmeravajte nepostojeće datoteke na HTML.

- **Android:** otvorite HTTPS adresu u Chrome-u, dodirnite „Instaliraj aplikaciju”, pa „Instaliraj” ako pregledač ponudi dugme. Možete i kroz meni ⋮ → „Instaliraj aplikaciju” / „Dodaj na početni ekran”.
- **iPhone / iPad:** otvorite HTTPS adresu u Safari-ju → „Podeli” → „Dodaj na početni ekran”. Ako se prikaže „Otvori kao veb-aplikaciju”, uključite je.
- Sačekajte poruku „Spremna za rad bez interneta” pre prvog rada bez mreže. Tada rade vežbanje, PIN, rezultati i ponovna otvaranja bez interneta. Neophodno je prvo uspešno učitavanje svih datoteka.
- Rezultati i PIN ostaju lokalni. Promena domena, protokola ili porta pravi drugo skladište; na nekim telefonima instalirana aplikacija ima skladište odvojeno od pregledača. Pre prenosa izvezite rezultate i zatim ih učitajte; PIN se postavlja zasebno. Brisanje podataka aplikacije može obrisati rezultate i offline kopiju.
- Nova verzija se preuzima u pozadini. Aplikacija ne osvežava stranicu usred vežbe. Kad se pojavi obaveštenje, zatvorite sve prozore i instaliranu aplikaciju, pa ponovo otvorite. Koristite `npm run build` i objavite ceo `dist/`: verzija `CACHE_NAME` tada se menja automatski prema sadržaju. Ako ručno objavljujete izvorne datoteke bez tog koraka, pri svakoj izmeni offline paketa povećajte verziju `CACHE_NAME` u izvornom `sw.js` (npr. `v1` u `v2`) i objavite sve datoteke zajedno. Čisti se samo stari keš tog opsega; rezultati i PIN se ne brišu.

**Lokalno testiranje:** `http://localhost:8768/` na samom računaru podržava PWA funkcije. Obična mrežna adresa poput `http://192.168.50.187:8768/` na telefonu ne podržava service worker, instalaciju PWA ni Web Crypto za PIN. Za telefon koristite HTTPS hosting ili lokalni HTTPS sa sertifikatom kome telefon veruje. Otvoren port u firewall-u sam po sebi ne rešava HTTPS uslov. Direktno otvaranje `file://` zadržava osnovno vežbanje, bez PWA funkcija.

1. Izaberite pismo (Latinica / Ћирилица), pa „Roditeljski” ili „Dečji” režim, zatim množenje, deljenje ili mešano i brojeve 1–10. Kod množenja izbor važi za oba činioca, a kod deljenja za delilac i količnik (rezultat).
2. Izaberite trajanje od 1 do 30 minuta (podrazumevano 5), pa kliknite „Započni”. Izbor se pamti za sledeću vežbu i čuva u rezervnim kopijama. U roditeljskom režimu čitajte pitanja naglas, a u dečjem dete upisuje odgovore.
3. Roditeljski režim nudi otkrivanje odgovora i dugmad „Tačno”, „Pogrešno” i „Preskoči”. Dečji režim nudi automatsku proveru i dugme „Treba mi pomoć”.
4. Posle vežbe otvorite „Pregled grešaka”. Možete vežbati sve prikazane slabe zadatke, označeni izbor ili jedan zadatak.

„Pauza” zaustavlja sat; u dečjem režimu traži se roditeljski PIN samo ako je postavljen. Nastavak već pauzirane vežbe je slobodan. „Vrati prethodno” u roditeljskom režimu poništava poslednju ocenu i vraća taj zadatak, bez vraćanja vremena. Po isteku izabranog vremena neocenjeni zadatak se ne ubraja u rezultate. Osvežavanje ili ponovno otvaranje stranice obnavlja aktivnu dečju sesiju sa istim zadatkom, unosom, prvim rezultatom i prvobitnim rokom. Vreme teče i dok je stranica zatvorena, osim ako ju je roditelj pauzirao. Roditeljske sesije se ne obnavljaju.

Prečice u roditeljskom režimu: **Space** za otkrivanje/sakrivanje odgovora, **1** tačno, **2** pogrešno, **3** preskoči, **P** pauza/nastavak. Kada je dugme u fokusu, Space aktivira to dugme kao i inače. U dečjem režimu **Enter** proverava unos ili prelazi na sledeći zadatak kada je nastavak omogućen; brojevi su namenjeni unosu odgovora i ne ocenjuju zadatak ručno.

## Izbor pisma

U podešavanjima izaberite „Latinica” ili „Ћирилица”. Izbor se pamti na ovom uređaju i čuva u rezervnim kopijama; stare kopije podrazumevaju latinicu. Pismo se primenjuje na uputstva, pomoć, poruke, pregled rezultata, dijaloge i uputstva za instalaciju. Nazivi pregledača, tehničke skraćenice, prečice na tastaturi i adrese ostaju prepoznatljivi. Brojevi, zadaci, ocene i PIN se ne menjaju. Promena pisma koristi istu roditeljsku zaštitu kao ostala podešavanja i nije dostupna tokom vežbe.

## Dečji režim

- Dete unosi ceo broj pomoću HTML numeričke tastature i klikne „Proveri” ili pritisne Enter. Polje je samo za prikaz i ne otvara sistemsku tastaturu. Na računaru rade i fizičke cifre, Backspace, Delete i Enter. Unos je ograničen na tri cifre; posle pogrešnog pokušaja sledeća cifra započinje novi odgovor. Prazan unos ne beleži se kao pokušaj.
- Za svako pojavljivanje zadatka beleži se samo prvi ispravno unet odgovor: tačan ili pogrešan. Dalje ispravke ne dodaju ocene, ne povećavaju tačnost i ne popravljaju niz samostalno tačnih odgovora.
- Posle prvog pogrešnog odgovora prikazuje se mali trag. Posle drugog pogrešnog odgovora prikazuje se objašnjenje i omogućava nastavak bez beskrajnog pogađanja.
- „Treba mi pomoć” prvo daje trag, a sledeći korak potpuno objašnjenje. Ako je pomoć zatražena pre prvog odgovora, zadatak se jednom beleži kao „Pomoć pre odgovora”, ostaje za ponavljanje i ne može se računati kao samostalno tačan. Pomoć nakon pogrešnog prvog odgovora ne dodaje novu ocenu.
- Dugme „Proveri” ostaje na istom mestu i prelazi u „Sledeći zadatak” posle tačnog odgovora ili prikaza potpunog objašnjenja. Nastavak zahteva novi klik; brzi uzastopni klikovi i držanje Enter-a ne preskaču povratnu poruku. Posle objašnjenja „Pokušaj ponovo” vraća proveru, a unos nove cifre takođe omogućava ispravku. Nema dugmeta „Preskoči”, ručnog ocenjivanja, otkrivanja rešenja prečicom ni poništavanja prvog rezultata.
- Na kraju je prikazana samostalna tačnost iz prvog pokušaja: broj samostalno tačnih odgovora podeljen ukupnim brojem zadataka sa tačnim, pogrešnim ili potpomognutim prvim pokušajem. Pomoć pre odgovora ulazi u ukupan broj, ali ne u broj samostalno tačnih odgovora.
- Za pauzu, raniji završetak, prelazak u roditeljski režim, pregled rezultata i promenu podešavanja potreban je roditeljski PIN samo ako je postavljen. Bez PIN-a kontrole su dostupne bez provere. Po isteku izabranog vremena sesija se automatski završava; sa postavljenim PIN-om podešavanja ostaju zaključana. Nova dečja vežba može da se pokrene sa istim izborom. Rezultati oba režima dele postojeći pregled po zadatku.
- Stari rezultati i rezervne kopije ostaju podržani. Bez sačuvanog režima podrazumeva se roditeljski režim; ako je PIN već postavljen, pri ponovnom otvaranju aplikacija je u zaključanom dečjem režimu.

## Roditeljski PIN

- PIN je opcionalan: bez njega dečja vežba počinje odmah i izlazak ne traži proveru. Roditelj može da postavi PIN od 4 do 6 cifara preko „Podesi roditeljski PIN”. Nema unapred postavljenog PIN-a. Unesite i potvrdu PIN-a.
- Kada je PIN postavljen, „Roditelj” traži PIN za izlazak iz aktivne dečje sesije ili otključavanje podešavanja. U aktivnoj dečjoj sesiji i „Pauza” traži PIN; to ne otključava ostale kontrole. „Zaključaj” vraća zaključani dečji režim, a početak svake dečje sesije automatski zaključava podešavanja.
- Posle osvežavanja aplikacija sa postavljenim PIN-om uvek je zaključana. Raniji završetak ne zaobilazi proveru, a obnova sesije ne daje novi prvi pokušaj niti novo vreme za vežbu. Započeta vežba zadržava izabrano trajanje i prvobitni rok; stare sačuvane vežbe bez tog podatka i dalje traju pet minuta.
- Promena PIN-a traži postojeći PIN i potvrdu novog. Posle pet pogrešnih pokušaja sledi 30 sekundi čekanja, koje važi i posle osvežavanja.
- PIN se čuva odvojeno od rezultata, pod ključem `mala-tablica.security.v1`, kao PBKDF2-SHA-256 izvedeni ključ sa nasumičnom soli i 150.000 iteracija. Sam PIN se ne čuva. Rezervne kopije ne sadrže PIN ni aktivnu sesiju; učitavanje rezultata ne menja postojeći PIN i zahteva otključane roditeljske kontrole.
- Za zaboravljen PIN nema prečice u aplikaciji. Sačuvajte PIN na mestu dostupnom roditelju. Kao i sva zaštita u samostalnoj HTML aplikaciji, ovo štiti njene kontrole: ne blokira zatvaranje pregledača, druge aplikacije, brisanje lokalnih podataka ili ručno menjanje datoteke. Za pouzdano zaključavanje uređaja potrebne su sistemske roditeljske kontrole.

## Blagi podsetnik

Roditelj bira 30, 45, 60 ili 90 sekundi bez provere odgovora ili traženja pomoći, ili isključuje podsetnik. Podrazumevano je 45 sekundi; zvuk je isključen. Podsetnik je kratka poruka „Polako, imaš vremena…” i ne beleži grešku, ne menja prvi pokušaj, ne otkriva odgovor i ne pomera zadatak.

Možete uključiti tih, kratak zvučni signal. Ako pregledač ne dozvoli zvuk, poruka i dalje radi. Podsetnik ne radi u pauzi, skrivenom prozoru, otvorenom PIN dijalogu, posle tačnog odgovora ili uz prikazano potpuno objašnjenje. Najviše dva podsetnika mogu da se pojave na istom zadatku; validan pokušaj, traženje pomoći ili „U redu” ponovo pokreću razmak. Kucanje cifara samo po sebi ne pomera rok podsetnika.

## Ponavljanje

- Svaki konkretan račun ima svoj zapis. `7 × 8` i `8 × 7` pamte se odvojeno.
- Izbor brojeva u redovnoj vežbi važi za oba činioca. Ako izaberete samo 7 i 8, dobijate `7 × 7`, `7 × 8`, `8 × 7` i `8 × 8`. Ako 1 nije izabrano, nema ni `1 × 7` ni `7 × 1`. Isto važi za svaki drugi neizabrani broj.
- Kod deljenja se koriste iste porodice računa: i delilac i rezultat moraju biti izabrani. Izbor 7 i 8 daje `49 ÷ 7`, `56 ÷ 7`, `56 ÷ 8` i `64 ÷ 8`. Deljenik ne mora biti među izabranim brojevima.
- Jedan izabrani broj daje samo jedan račun po vrsti operacije (npr. samo 7 daje `7 × 7` i `49 ÷ 7` u mešanoj vežbi). Aplikacija prikazuje obaveštenje kada je skup mali. Postojeće ocene se čuvaju, uključujući ocene zadataka koji više nisu u izabranom skupu.
- U redovnoj vežbi slabi zadaci imaju prednost, uz mešanje sa novim i ostalim pitanjima.
- Posle pogrešnog ili preskočenog zadatka sledi najmanje tri druga pitanja, kada veličina skupa to omogućava. Posle uspešnih pokušaja razmak raste. Kod vrlo malog skupa koristi se najduži mogući razmak; jedan izabrani zadatak se ponavlja sam.
- Zadatak sa greškom, preskakanjem ili pomoći pre odgovora se smatra slabim dok ne bude samostalno tačno rešen tri puta uzastopno. Preskakanje i pomoć broje se posebno, ne povećavaju broj grešaka i prekidaju niz tačnih odgovora.
- Čuva se i termin za naredno ponavljanje. Posle uzastopnih tačnih odgovora razmaci su 1, 3, 7, 14, pa 30 dana. Ovo je praktično pravilo aplikacije, ne procena sposobnosti deteta. Vežbanje ranije je dozvoljeno.
- Ciljana vežba koristi isključivo izabrane zadatke i ne menja podešavanja redovne vežbe.
- U roditeljskom režimu procenat tačnosti uključuje samo tačne i pogrešne odgovore. Preskočeni zadaci prikazuju se posebno. Dečji režim računa prvi samostalni pokušaj, kako je opisano iznad.

## Čuvanje rezultata

Rezultati, izbor tablica, podsetnici i aktivna dečja sesija pamte se zajedno u `localStorage`, pod ključem `mala-tablica.v1`, tako da se ocena i stanje prvog pokušaja čuvaju istim upisom. PIN je u zasebnom ključu. Rezultati i PIN se ne šalju. Podešena onlajn verzija koristi PostHog za statistiku poseta i korišćenja, kako je opisano ispod. Nema spoljnih fontova ni backenda aplikacije. Podaci se ne dele između uređaja, profila ili različitih pregledača. U privatnom prozoru mogu nestati po zatvaranju; brisanje podataka pregledača takođe briše rezultate.

Kod direktno otvorenih HTML datoteka ponašanje skladištenja zavisi od pregledača. Koristite isti pregledač i istu putanju. Pre prenosa ili preimenovanja aplikacije kliknite „Sačuvaj kopiju rezultata”, pa na novom mestu „Učitaj kopiju”. Učitavanje proverava format i traži potvrdu pre zamene podataka. Ako čuvanje nije dostupno, aplikacija prikazuje obaveštenje i nastavlja da radi u memoriji.

Za lokalni pregled pokrenite `npm run build` i `npm run preview`, pa otvorite `http://127.0.0.1:8080`. Podaci sa te adrese odvojeni su od podataka direktno otvorene datoteke; prenesite ih kopijom.

## Provera

Provere logike, PIN-a, tastature, podsetnika i obnove sesije, bez dodatnih paketa: `node --test tests/*.test.cjs`.


## PostHog statistika

Posebna organizacija i projekat: **Mala tablica**, EU Cloud, [Web analytics](https://eu.posthog.com/project/398150/web).

U Vercel-u otvorite **Settings → Environment Variables** i dodajte za **Production**:

- `POSTHOG_PROJECT_TOKEN`: javni Project token iz PostHog podešavanja projekta (počinje sa `phc_`, nikada lični API ključ).
- `POSTHOG_HOST`: ingestion host iz podešavanja projekta. Za ovaj projekat: `https://eu.i.posthog.com`.

Posle promene promenljivih uradite novi deployment. Opcioni lokalni `.env.local` ne ulazi u Git. `npm run build` ubacuje samo ove javne vrednosti u `dist/analytics-config.js`; ostale promenljive i env datoteke ne ulaze u objavu. Bez konfiguracije build radi normalno, a analitika je isključena. Samostalni HTML i server koji poslužuje izvorne datoteke takođe nemaju uključenu analitiku.

Analitika radi samo na `https://tablica.rs` i `https://www.tablica.rs`. Vercel preview adrese i lokalni serveri ne ulaze u statistiku. Za izričito lokalno testiranje postavite `POSTHOG_DEBUG=true` u `.env.local`, napravite build i poslužite `dist/` preko localhost-a. Takvi događaji imaju `is_test=true`; isključite ih filterom u izveštajima. Ne postavljajte debug promenljivu u Vercel-u.

Statistika je podrazumevano isključena. U podnožju roditelj može dati ili povući dozvolu. Ako postoji PIN, dozvola se daje u otključanoj aplikaciji. Izbor se čuva kao `mala-tablica.statistics.v1`. Bez saglasnosti se SDK ne učitava. Pre i posle ove promene razlikuje se obuhvat poseta, što treba uzeti u obzir prilikom poređenja.

Uz saglasnost se beleže sledeći događaji.

- `generator_opened` za ulazak u generator, `exercise_generated` za izričito pravljenje vežbe ili nove varijante, `exercise_pdf_exported` za pravljenje PDF-a i `exercise_print_clicked` za otvaranje dijaloga za štampanje. Dostupni su razred, oznake javne oblasti i lekcije, broj grupa, pismo i vrsta dokumenta kada su primenljivi. Oznaka deljene vežbe i upit za pretragu ostaju u pregledaču.
- `educational_page_viewed` za otvaranje stranice sa materijalima. Za ukupan broj poseta koristite postojeći `$pageview`, bez sabiranja sa ovim događajem.
- `printable_previewed` za otvaranje uvećanog prikaza i `printable_download_clicked` za klik na preuzimanje. Klik ne potvrđuje preuzimanje ili štampanje.
- `practice_cta_clicked` za izbor predloga vežbe. Početak potvrdite događajem `practice_started`. Polja za ove događaje obuhvataju izvor, pismo i po potrebi javni materijal, kategoriju, broj zadataka, operaciju, vrstu dokumenta ili položaj veze.

- `$pageview` / `$pageleave`: posete i trajanje posete; nasumičan ID pregledača služi za procenu broja jedinstvenih posetilaca i ponovnih dolazaka.
- Ograničeni `$autocapture`: klikovi na navigaciju i početak vežbe, bez sadržaja elemenata i bez unosa iz forme.
- `practice_started` / `practice_finished`: režim, operacija, izabrano trajanje, da li je vežba ciljana i da li je završena istekom vremena ili ručno. Osvežavanje obnavlja vežbu bez ponovnog događaja početka.

Ne šalju se zadaci, odgovori, tačnost, istorija grešaka, rezervne kopije ni PIN. Nema identifikacije naloga, snimanja sesija, sadržaja formi, konzolnih logova ili praćenja grešaka. Nasumičan ID čuva se u lokalnom skladištu pregledača, bez PostHog kolačića. Broj jedinstvenih posetilaca predstavlja pregledače, ne nužno pojedinačne osobe: deljeni uređaj može koristiti više ljudi. Poštuju se Do Not Track i Global Privacy Control. Blokirana analitika i rad bez interneta ne prekidaju vežbu; offline korišćenje se ne meri pouzdano.
