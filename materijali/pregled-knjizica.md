# Pregled statičnih knjižica za 1–4. razred

Pregled obuhvata 172 rešena primera, 688 zadataka na radnim listovima, 688 zadataka u pripremnim kontrolnim vežbama po lekcijama i 360 zadataka u 45 kontrolnih vežbi po oblastima. Svaki razred ima izdanje na latinici i ćirilici.

[Komplet za štampu](../output/pdf/po-lekcijama/knjizice-i-kontrolne.zip) sadrži vodič i pet knjižica po razredu na svakom pismu. U fascikli „oblasti“ za svaki razred nalaze se odvojene vežbe i rešenja. Za decu odštampajte radne listove ili kontrolne vežbe. Rešenja sačuvajte za zajedničku proveru.

| Razred | Lekcije | Zadaci u listovima i kontrolnim vežbama | Zadaci sa izmenama | Primer ispravke |
| --- | ---: | ---: | ---: | --- |
| 1. | 34 | 336 | 47 | U lekciji o drugoj desetici piše „dve jedinice“. U zadatku sa glasovima jedan bod se dobija za oba pravilno očitana podatka, a drugi za njihov zbir. |
| 2. | 43 | 432 | 58 | Kod oduzimanja 62 − 34 objašnjen je put od 62 preko 32 i 30 do 28. Provera je 28 + 34 = 62. |
| 3. | 50 | 520 | 81 | Pri poređenju masa brojevi su do 1 000. U ključu za nejednačine izdvojena je vrednost za koju se dobija jednakost i objašnjeno je zašto ne pripada rešenjima. |
| 4. | 45 | 448 | 117 | Za 1/2 = □/6 ključ navodi da se upisuje 3. Rešenja za zapreminu objašnjavaju kako se od jednog sloja dolazi do broja kockica u dve kutije. |
| **Ukupno** | **172** | **1 736** | **303** | |

Broj izmenjenih zadataka računa se poređenjem pitanja, odgovora, objašnjenja i oznake crteža sa prethodnim izdanjem. Svaki zadatak se računa jednom. U taj broj ne ulaze promene opštih uputstava, rešenih primera, bodovanja, preslovljavanja i prostora za pisanje.

## Provere i granice pregleda

- Za sve lekcije i oblasti provereni su opsezi brojeva, postojanje pitanja, odgovora i postupaka, ponavljanje pitanja u pojedinačnim listovima i dostupnost crteža. Ponovljene nejednačine su ispravljene u kontrolnim vežbama 3-35, 3-36 i 4-22.
- U postupcima i odgovorima nezavisno su proverene 1 734 računske jednakosti. Posebno su provereni rezultati za 101 neposredan račun, 26 zamena nepoznate, 50 nejednačina sa zadatim skupom i šest dopuna brojilaca. Brojevi provera se preklapaju. Tekstualni zadaci, objašnjenja i crteži traže i čitanje u kontekstu.
- Za 2 108 strana u 222 glavna dokumenta provereni su sadržaj, format A4, margine i QR kodovi. Izabrane strane iz svakog razreda pregledane su vizuelno. Svih 1 720 izdvojenih strana upoređeno je sa odgovarajućim stranama knjižica. Provereni su i kraći kompleti sa 8 i 16 lekcija po razredu, objedinjena izdanja i primer nejednačina.
- Ovo je urednički i tehnički pregled. Za upotrebu u odeljenju ostaje korisna proba sa učiteljima radi procene vremena rada, težine i prihvatljivih alternativnih postupaka.

## Ponovna izrada

Iz korena projekta, u pripremljenom okruženju za štampu, pokrenuti redom sledeće komande.

```sh
python -B materijali/provera_sadrzaja.py
python -B materijali/stampa.py
python -B materijali/zbirka.py
python -B materijali/oblasti.py
python -B materijali/katalog.py
python -B materijali/provera.py
python -B materijali/provera_oblasti.py
python -B materijali/provera_pretrage.py
python -B materijali/provera_izdanja.py
```
