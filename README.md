# MD Sistem
Statički HTML/CSS/JavaScript sajt. Nema npm-a, frameworka ni build koraka.

## Lokalni pregled
U PowerShell-u, iz foldera projekta: `python -m http.server 8000`, zatim otvorite http://localhost:8000/. Za prekid Ctrl+C.

## GitHub Pages
Kopirajte sadržaj ovog foldera (ne sam folder) u root repozitorijuma milarako.github.io. Commit/push, zatim Settings > Pages > Deploy from a branch > main / (root). `.nojekyll` isključuje Jekyll. Canonical i OG URL su podešeni na https://milarako.github.io/; pri promeni domena promenite ih u HTML fajlovima i `siteUrl` u `js/site-data.js`.

## Izmene
- `js/site-data.js`: kontakt, usluge, galerijske ilustracije, društvene mreže i `contactEndpoint`.
- `css/variables.css`: boje i teme; `css/style.css`: raspored.
- `images/logo-light.webp`: isti logo u obe teme, sa svetlom podlogom u tamnoj temi. Ne učitava se nepostojeća tamna verzija.
- `vaillantLogo`: relativna putanja do postojeće slike kotla na Vaillant stranici; ako slika nije dostupna, prikazuje se tekstualni fallback.
- Galerija je označen pregled ilustracija usluga, ne galerija izvedenih radova. Uklonjena je sa početne. Za pravu galeriju prvo pribavite fotografije i dozvolu za objavu, pa uskladite alt tekstove i napomenu.
- Facebook nije prikazan dok URL nije unet. Google mapa je ugrađena; adresa ima i direktan link.
- Kontakt forma je vraćena sa validacijom i porukama o slanju. Dok je `contactEndpoint: ""`, ništa se ne šalje i prikazuje se upozorenje. Kada sajt bude na hostingu, u `js/site-data.js` unesite URL backend servisa koji prihvata POST/FormData i podržava CORS ako je na drugom domenu. Sam hosting ne aktivira slanje; pre aktiviranja proverite endpoint i obaveštenje o privatnosti. Telefonski i email linkovi ostaju dostupni. Telefon, email i Vaillant ovlašćenje potvrdite pre objave.
- Vraćen je prvobitni sneg sa 34 pahulje na svim stranicama. Ne blokira klikove i ne prikazuje se korisnicima sa uključenim smanjenim animacijama (`prefers-reduced-motion`).

## Provera
Opciona provera bez dodatnih paketa: `node tests/site-check.mjs`.
Taste Skill browser provere mogu da koriste `tests/mobile-task.json` i `tests/gallery-task.json`.
