# AML/CFT Risk Assessment

Aplikacija za procjenu rizika od pranja novca i finansiranja terorizma za klijente (pravna lica),
rađena po crnogorskom Zakonu o sprečavanju pranja novca i finansiranja terorizma i smjernicama FOJ-a.

Korisnik unese klijenta i povezana fizička lica, ocijeni 84 indikatora rizika, a aplikacija izračuna
nivo rizika i datum naredne procjene.

Aplikaciju može koristiti više firmi (obveznika) odjednom. Firma se sama registruje, a svaka vidi
samo svoje klijente i procjene.

## Kako se računa rizik

Ukupni rizik = prijetnja × ranjivost × posljedica

- **prijetnja**: prosjek ocjena po 5 grupa faktora rizika, ponderisan težinama koje zavise od šifre djelatnosti klijenta
- **ranjivost**: iz šifarnika, po šifri djelatnosti firme koja radi procjenu
- **posljedica**: vrijednost 1–5 koju firma unosi pri registraciji (predloženo 4)

| Ukupni rizik | Nivo | Naredna procjena |
|---|---|---|
| ≤ 5 | Niži | 12 mjeseci |
| 5 – 20 | Srednje niži | 12 mjeseci |
| 20 – 50 | Srednji | 6 mjeseci |
| 50 – 95 | Srednje visok | 3 mjeseca |
| 95 – 125 | Visok | 1 mjesec |

Klijent automatski dobija visok rizik ako je neko od povezanih lica politički eksponirano, ako nema
upisanog stvarnog vlasnika, ako mu je šifra djelatnosti označena kao rizična, ili ako korisnik to ručno
označi uz obrazloženje. Procjena se može ispraviti samo u prvih 7 dana.

## Tehnologije

- Backend: Java 26, Spring Boot 4.1, Spring Security + JWT, Spring Data JPA, MapStruct, Lombok
- Frontend: Angular 22
- Baza: MySQL 8, šema i šifarnici preko Liquibase-a

```
backend/    Spring Boot REST API
frontend/   Angular aplikacija
```

## Pokretanje

Potrebni su Java 26, Node.js i MySQL 8.

Baza: dovoljno je napraviti praznu bazu.
```sql
CREATE DATABASE rizik_db_liquibase CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```
Tabele i šifarnike (države, šifre djelatnosti, indikatori, težine...) pravi Liquibase pri prvom
pokretanju backenda. Changelog je u `backend/src/main/resources/liquibase/`, a svaka kasnija promjena
šeme ide kao novi changeset.

Backend (treba postaviti `DB_PASSWORD` i `JWT_SECRET`, min. 32 karaktera):
```bash
cd backend
./mvnw spring-boot:run
```

Frontend:
```bash
cd frontend
npm install
npx ng serve
```

Aplikacija je na `http://localhost:4200`, API na `http://localhost:8080`.

Na početnoj stranici registruj firmu. Prvi nalog firme dobija ulogu ADMIN.

## Uloge

- **ADMIN**: sve što i KORISNIK, plus izmjena i brisanje podataka, dodavanje korisnika i administracija
- **KORISNIK**: unos klijenata i procjena, pregled istorije i izloženosti

Pravo pristupa provjerava backend (Spring Security). Frontend samo sakriva ono što korisnik ionako ne smije.

## Šta je urađeno, a šta ne

Radi:
- registracija firme sa prvim (admin) nalogom, prijava, odjava
- klijenti sa fizičkim licima, nova procjena, nivo rizika i naredna procjena u listi klijenata
- istorija procjena (zadnjih 20 za firmu ili sve za jednog klijenta) i pregled pojedinačne procjene
- izloženost firme: prosječni rizik, broj klijenata sa i bez procjene, visokorizični klijenti, procjene koje uskoro ističu
- podaci su odvojeni po firmi, a izmjene i brisanje provjeravaju da li zapis pripada firmi korisnika

Izmjena klijenta radi za podatke pravnog lica i dodavanje novih fizičkih lica. Postojeća fizička lica
se još ne mogu mijenjati kroz formu.

Sljedeće: izmjena procjene, admin panel (sada je samo statični izgled), tabela raspodjele po nivoima
na izloženosti, izvještaji za štampu, fizička lica kao samostalni klijenti, unit testovi, Docker Compose
i deploy.

Endpointi koje frontend ne koristi, a nisu bili ograničeni na firmu (npr. pretrage fizičkih lica,
procjene po korisniku i po nivou rizika), privremeno su isključeni.

Ovo mi je prvi full-stack projekat, pa se kod još mijenja.
