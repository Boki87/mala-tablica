# Mala tablica · materijali i objava

## Lokalni pregled

Iz korena projekta pokrenite sledeće komande uz Node 26.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run vercel-build
npm run preview
```

Otvorite [lokalni pregled](http://127.0.0.1:8080/). Port se bira promenljivom `PORT`. Server je vezan za lokalni računar. Posle izmene ponovite `npm run build` i osvežite stranicu. Ako je aktivan stari service worker, zatvorite prozore aplikacije pa je otvorite ponovo. Direktnim otvaranjem izvornog `index.html` radi samo osnovna vežba.

## Stranice i izvori

Sve stranice su statičke. Vercel poslužuje datoteke iz `dist/` u korenu domena. [Clean URLs](https://vercel.com/docs/project-configuration/vercel-json#cleanurls) i `trailingSlash: false` daju jednu adresu bez nastavka i završne kose crte. Nema preusmeravanja nepoznatih putanja na aplikaciju.

| URL | Sadržaj |
| --- | --- |
| `/` | Postojeća vežba, meni, veze u podnožju i privremeni predlog vežbe |
| `/tablica-mnozenja` | Mreža svih proizvoda, obrasci, veze za vežbanje jednim brojem |
| `/tablica-deljenja` | Deset tabela, deljenje bez ostatka i provera množenjem |
| `/materijali-za-stampanje` | Pretraga, razredi, knjižice, komplet za štampu i 32 ranija materijala |
| `/matematika/3-razred` | Primer stranice razreda. Oznaka `#3-35` otvara lekciju. |
| `/matematika/3-razred/nejednacine` | Primer oblasti sa pripremnom kontrolnom i ključem |
| `/generator-vezbi` | Izbor gradiva, priprema grupa, štampa i deljenje |
| `/tablica-mnozenja-za-stampanje` | Dve popunjene tablice i prazna mreža, uputstvo za štampu |
| `/zadaci-za-mnozenje` | Radni listovi po činiocu i sa više tablica |
| `/zadaci-za-deljenje` | Listovi po deliocu, sa više delilaca i sa obe operacije |

- Nova stranica počinje u `scripts/site.cjs`. Dodajte putanju u `routes` i naslov, opis i H1 u `pages`. Dodajte sadržaj u `scripts/pages.cjs` ili `scripts/cards.cjs` i povezane veze u meniju i podnožju `index.html`. Ažurirajte očekivani spisak datoteka i broj stranica u testovima. U `analytics.js` dozvolite novi ključ stranice ako je potrebno.
- `scripts/build.cjs` kopira samo izričito odabrane resurse. `addSite` generiše HTML, kanonske adrese, metapodatke, JSON-LD, `robots.txt` i `sitemap.xml`. Mapa nema izmišljene datume izmena, parametre, PDF datoteke ili zasebne kopije za različita pisma. Za novu sliku deljenja koristite `python3 scripts/render.py --share` sa istim fontovima kao za PDF.
- Zajednički stilovi, meni i podnožje potiču iz `index.html`. Kada menjate njihove oznake proverite i izdvajanje u `site.cjs` i `pages.cjs`. Dodatni stilovi su u `learn.css`. `learn.js` poboljšava pregled slika, izbor pisma i statistiku. Tabele i veze za preuzimanje dostupne su i bez JavaScript-a.
- Unosite tekst na srpskoj latinici. Izvorni moduli `tablica-core` i `tablica-text` koriste se i pri generisanju. Dodajte izuzetke za brendove u `protectedText` i testove u `tests/script.test.cjs`. Pismo u materijalima važi u tom prozoru i prenosi se na otključanu vežbu. Zaključana podešavanja i postojeća dečja sesija imaju prioritet. Latinica je u početnom HTML-u, ćirilica se uključuje u pregledaču. Druge mogućnosti su u [internim beleškama](product.md).
- Veze poput `/?vezba=mnozenje&broj=7` ili `/?vezba=deljenje&minuta=5` otvaraju predlog koji korisnik potvrđuje. Dozvoljene vrednosti su `mnozenje`, `deljenje`, `mesano`, opcioni broj 1–10 za jednu operaciju i opcionih pet minuta. Jedan činilac je fiksan u oba redosleda, a kod deljenja fiksan je delilac. Vežba zadržava svoj algoritam ponavljanja i ne prati tačan redosled zadataka sa papira. Redovni izbor tablica i trajanje ostaju sačuvani.
- Samo aplikacija za vežbanje ulazi u keš za rad bez mreže. Za pristup novim materijalima potrebna je veza. Sačuvani PDF dokumenti mogu se koristiti bez mreže.

## Matematika za 1–4. razred

Za uobičajeno pokretanje sajta dovoljni su Node i datoteke iz repozitorijuma. [Plan i spisak lekcija](../materijali/plan-objave.md) i [uputstvo za pripremu knjižica](../materijali/pregled-knjizica.md) opisuju lokalnu izradu. Posle izmene zbirke pokrenite redom sve komande iz uputstva. Zatim u tom istom Python okruženju pokrenite sledeće komande.

```sh
npm run prepare:school
npm run vercel-build
npm run preview
```

Uz pokrenut server i instaliran Python Playwright i Chromium, u drugom terminalu pokrenite `python3 -B materijali/provera_sajta.py`. Pregledajte izmene u `materijali/izdanje.json` i `printables/matematika/` i uključite ih u Git uz izvorne datoteke. `output/` sadrži zasebno lokalno izdanje. Posle izmene samo generatora ili pretrage osvežite lokalno izdanje komandom `python3 -B materijali/katalog.py --html`.

`scripts/school.cjs` proverava zbirku i priprema adrese i datoteke za objavu. `scripts/math-pages.cjs` i `scripts/topics.cjs` daju prikaz i savete. `materijali/search.js` sadrži zajedničku obradu pojmova. Veza ka generatoru prima `lekcija`, `oblast` i `pismo`. Ako je prisutna oznaka vežbe posle znaka #, ona ima prednost. Sačuvajte kompatibilnost ranijih oznaka pri promeni zadataka.

## Ponovna izrada tablica množenja i deljenja

Fajlovi u `printables/` ulaze u Git uz kod. Vercel ih samo kopira. Python, fontovi, Poppler i pregledač nisu potrebni za objavu. Za lokalnu izradu koristite Python 3.12, Poppler sa komandom `pdftoppm` i statičke fontove Noto Sans Regular i Bold (korišćena verzija 2.015, The Noto Project Authors, SIL OFL 1.1). U PDF se ugrađuju podskupovi znakova. `NOTO_DIR` je direktorijum sa datotekama `NotoSans-Regular.ttf` i `NotoSans-Bold.ttf`.

```sh
python3 -m venv /tmp/mala-tablica-pdf
. /tmp/mala-tablica-pdf/bin/activate
python3 -m pip install -r scripts/requirements-printables.txt
export NOTO_DIR=/usr/share/fonts/noto
npm run generate:printables
npm run check:printables
npm run vercel-build
```

1. Dodajte definiciju u `items` u `scripts/printables.cjs`. Zadržite postojeće identifikatore jer određuju adrese i redosled. Izaberite operaciju, kategoriju, stranicu, broj zadataka i po potrebi broj za vežbu. Novi format povežite sa odgovarajućom grupom u `scripts/cards.cjs`.
2. `exercises` koristi stalno seme i identifikator svakog lista. Zadaci se računaju jednom, a oba pisma i oba izlaza dele isti skup. Ne menjajte seme za već objavljene listove uz nepromenjena imena. Za novi broj zadataka proverite razmak i veličinu slova u `scripts/render.py`. Proširite testove i spisak dozvoljenih podataka u analitici.
3. `documents` sadrži tekst za PDF. Šabloni u `scripts/render.py` ispisuju po jednu A4 stranu, sa okvirom za pisanje i QR kodom ka javnoj stranici. Sličica nastaje renderovanjem odgovarajućeg lista. Program piše samo datoteke iz definicija. Pri uklanjanju resursa pregledajte stare datoteke i sačuvajte stabilne javne putanje.
4. Provera otvara svaki PDF, čita redosled i rešenja, proverava dimenzije, sadržaj, margine i čita QR kod iz sive slike. Pregledajte i slike dobijene komandom `pdftoppm -singlefile -png -scale-to 1200 printables/mesoviti-50-zadataka-cirilica.pdf /tmp/provera`. Proverite oba pisma, boju, crno-beli otisak i prostor za pisanje. Uključite PDF i WebP datoteke u isti commit.

## Pre objave i posle nje

- [ ] Pregledajte promene i odobrite objavu. Povezana grana `main` može pokrenuti produkciju čim pošaljete izmene. Za proveru pre objave koristite zasebnu granu i Vercel Preview.
- [ ] U Vercel-u proverite koren projekta, Node 26, `npm run vercel-build` i izlaz `dist`. Zadržite postojeći HTTPS domen `tablica.rs` i preusmerenje `www.tablica.rs` na njega. Ne menjajte DNS za sajt ako adrese rade. Ako podešavanja nedostaju, u Settings → Domains dodajte oba domena, postavite preusmerenje www ka osnovnom domenu i kod DNS provajdera upišite vrednosti koje Vercel prikazuje za taj projekat.
- [ ] Proverite obaveštenje o privatnosti, saglasnost roditelja, podešavanja čuvanja podataka i obaveze za vašu publiku pre korišćenja statistike. [Zakon o elektronskim komunikacijama, član 160](https://pravno-informacioni-sistem.rs/SlGlasnikPortal/eli/rep/sgrs/skupstina/zakon/2023/35/1/reg) je polazna tačka za proveru pristupa skladištu uređaja. Ova tehnička promena sama ne potvrđuje pravnu usklađenost. PostHog je opcionalan. Proverite `POSTHOG_PROJECT_TOKEN` i `POSTHOG_HOST` u Production okruženju. Ostavite `POSTHOG_DEBUG` isključen. Izostavite obe vrednosti ako statistika nije potrebna.
- [ ] Posle odobrene objave proverite svaki URL iz mape sajta, HTTPS, www, preusmerenje za `.html` i završnu kosu crtu. Proverite da nepostojeća stranica i PDF vraćaju 404. Otvorite PDF i proverite zaglavlje `application/pdf`, oba pisma, QR kod na odštampanom primerku, prelazak u vežbu i ažuriranje instalirane aplikacije.
- [ ] Prijavite se u [Google Search Console](https://search.google.com/search-console). Dodajte svojstvo tipa Domain za `tablica.rs`. Kopirajte dobijeni DNS TXT zapis u vrh zone kod provajdera koji upravlja autoritativnim DNS zapisima. Sačuvajte postojeće zapise i novi TXT zadržite i nakon verifikacije. Po osvežavanju DNS-a kliknite Verify. Potreban je pristup Google nalogu i DNS zoni. [Uputstvo za verifikaciju](https://support.google.com/webmasters/answer/9008080).
- [ ] Za alternativnu verifikaciju svojstva tipa URL prefix preko HTML oznake postavite samo vrednost atributa `content` kao `GOOGLE_SITE_VERIFICATION` u Vercel-u i ponovite izradu. Ovo nije potrebno za Domain verifikaciju.
- [ ] U Sitemaps pošaljite [https://tablica.rs/sitemap.xml](https://tablica.rs/sitemap.xml). U URL Inspection proverite početnu stranu, biblioteku, po jednu oblast za svaki razred i generator. Po potrebi zatražite indeksiranje najvažnijih stranica. Pratite Pages i Performance, posebno upite, prikaze i klikove. Objavljivanje mape ili strukturiranih podataka ne garantuje indeksiranje ili poseban prikaz u pretrazi.
