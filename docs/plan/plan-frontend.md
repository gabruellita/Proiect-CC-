# Plan pentru frontend

Ideea proiectului este în [Idee Proiect.txt](Idee%20Proiect.txt), iar cerința oficială în `Detalii proiect.pdf`. Termenul de predare este **10 ianuarie 2027**.

Documentul acoperă doar frontendul. Backendul va avea planul lui, dar trebuie să respecte contractul API de mai jos.

## Stadiu și decizii

Codul nu a fost început. Programele necesare sunt instalate: Java 21, Node 26, Docker, kubectl, Minikube, Helm 4, k6.

**Stabilit:**
- Aplicația folosește React, Spring Boot și PostgreSQL, iar frontendul comunică cu backendul prin HTTP/REST.
- Munca pentru frontend și backend se face pe branchul `feature/gabi`.

**Confirmat pe 24 decembrie 2026:**

| Subiect | Decizie | Motiv |
|---|---|---|
| Împărțire | Frontend, backend, Dockerfile-uri și metrici pe `feature/gabi`; Kubernetes, Helm și monitorizarea la coleg | Fiecare are o contribuție clară |
| Cine dă nota | Utilizatorul își alege numele din listă, fără cont | Autentificarea complexă nu este cerută |
| Cui dă note | Tuturor celorlalți jucători din meci, din ambele echipe, de la 1 la 10 | Toți pot fi Man of the Match |
| Egalitate la Man of the Match | Decide numărul de goluri; dacă rămâne egalitate, se afișează toți | Rezultatul nu depinde de noroc |
| Autogoluri | Nu intră în prima versiune | Păstrează fluxul simplu |
| Tehnologii | Vite, TypeScript 6, React Router, TanStack Query, CSS Modules cu variabile CSS | TypeScript prinde nepotrivirile cu API-ul, iar versiunea 7 nu este încă acceptată de `typescript-eslint`; TanStack Query reîncarcă scorul |
| Teste | Vitest, Testing Library, MSW | MSW simulează API-ul până este gata backendul |

## Ce urmărim

- Fluxul principal merge de la o bază de date goală până la Man of the Match în cel mult 3 minute, live, la prezentare.
- Aplicația se folosește ușor de pe telefon, lângă teren.
- Frontendul rămâne mic. Aplicația și fluxul intră la un criteriu de 0,32 puncte din 4, iar Kubernetes, Helm și operarea cântăresc mai mult.

**Nu facem:** conturi, poze, editarea sau ștergerea jucătorilor, statistici în afară de golgheteri, mod întunecat, poziții reale pe teren.

## Fluxul principal

1. Adaug jucătorii, câte unul sau mai mulți deodată.
2. Creez un meci: locație, dată, numele echipelor.
3. Împart jucătorii în cele două echipe.
4. Înregistrez golurile, iar scorul se actualizează.
5. Închei meciul.
6. Fiecare jucător își alege numele și dă note.
7. Văd mediile și Man of the Match.

### Varianta pentru demo

Aplicația nu are voie să fie instalată înainte de prezentare, deci pornim fără date:

1. Lipesc patru nume deodată în pagina de jucători.
2. Creez meciul; data este deja completată cu momentul curent, iar echipele se numesc implicit „Portocalii” și „Albaștrii”.
3. Împart jucătorii 2 la 2.
4. Înregistrez trei goluri, apăsând pe marcatori.
5. Închei meciul și votez cu doi jucători, câte trei note fiecare.
6. Arăt rezultatele.

Datele rămân în PostgreSQL și sunt folosite mai departe la scenariul de defect, upgrade și rollback.

## Ecrane

| Rută | Conținut |
|---|---|
| `/` | Lista meciurilor cu scor și stare, buton „Meci nou” |
| `/jucatori` | Lista jucătorilor și un câmp în care se scriu unul sau mai multe nume, câte unul pe rând |
| `/meciuri/nou` | Formular pentru meci |
| `/meciuri/:id` | Terenul cu scorul și echipele, apoi lista golurilor; cât timp meciul este deschis: editare echipe, adăugare și ștergere gol, „Încheie meciul” |
| `/meciuri/:id/note` | Alegerea numelui și notele pentru ceilalți; disponibil doar după încheierea meciului |
| `/meciuri/:id/rezultate` | Mediile, golurile și Man of the Match |

Fiecare ecran tratează patru stări: încărcare, listă goală, eroare cu buton „Reîncearcă” și date afișate. Subsolul arată versiunea aplicației, ca upgrade-ul și rollback-ul să se vadă la demo.

## Direcția vizuală

**Ideea:** pagina meciului este un teren de sintetic văzut de sus. Jucătorii apar ca maieuri de antrenament, iar scorul stă în cercul de la mijloc. Apeși pe un jucător ca să înregistrezi golul lui. Tot efortul vizual merge aici; celelalte ecrane sunt liste și formulare simple.

Macheta de probă este în [macheta-frontend.html](macheta-frontend.html) și se deschide direct în browser. Arată pagina meciului și rezultatele, este reperul vizual pentru cod, dar codul ei nu se copiază în aplicație.

**Ce ne diferențiază de o aplicație obișnuită de fotbal:**
- Marcajele sunt ale unui teren mic: un semicerc la fiecare poartă, nu careuri mari. Pe telefon, numele echipei stă în semicerc.
- Jucătorii sunt maieuri de departajare, nu cercuri: numele este pe piept, iar fiecare gol marcat apare ca o minge mică sub nume.

### Culori

| Nume | Valoare | Folosire |
|---|---|---|
| Gazon | `#1E6B47` | terenul, butonul principal, linkurile |
| Linie | `#FFFFFF` | fundalul paginii, marcajele terenului, conturul maieurilor |
| Cerneală | `#17231D` | textul, inclusiv cel de pe maieuri |
| Ceață | `#E8EEEA` | câmpuri, rânduri selectate, separarea zonelor |
| Portocaliu | `#FF8A3D` | echipa A, nimic altceva |
| Albastru | `#BFD4FF` | echipa B, nimic altceva |
| Eroare | `#B3261E` | mesajele de eroare |

Perechile de text au contrast de cel puțin 4,5:1. Maieurile au contur alb, pentru că portocaliul nu se distinge suficient pe verde. Echipa se recunoaște și din nume sau din jumătatea de teren, nu doar din culoare.

### Font

O singură familie, **Saira**, din pachetul `@fontsource-variable/saira`, varianta cu lățime variabilă. Are diacriticele românești și este inclusă în imagine, deci merge fără internet la demo.

| Rol | Mărime | Stil |
|---|---|---|
| Scor | 72px pe telefon, 112px pe ecran mare | îngust, 700 |
| Titlu de pagină | 32px | îngust, 600 |
| Nume pe maieu | 16px | îngust, 600 |
| Text și formulare | 16px | lățime normală, 400 |
| Informații secundare | 14px | lățime normală, 400 |

### Pagina meciului, pe telefon

```text
Meciuri   Jucători
Teren Tineretului, 24 dec., 20:00
┌────────────────────────────┐
│         Portocalii         │
│     [Andrei]   [Mihai]     │
│     [Vlad]     [Radu]      │
│             __             │
│───────────( 2-1 )──────────│
│             ‾‾             │
│     [Ion]      [Paul]      │
│     [Dan]      [Alex]      │
│         Albaștrii          │
└────────────────────────────┘
Goluri
12' Andrei, Portocalii    Șterge
[ Încheie meciul ]  Modifică echipele
```

- Terenul este vertical pe telefon și orizontal de la 900px în sus, cu lista golurilor sub el.
- Maieurile sunt așezate automat pe rânduri. Pozițiile sunt doar ilustrative și nu se salvează.
- Apăsarea pe un maieu deschide „Gol marcat de Andrei”, lipit de marginea de jos a ecranului ca să fie vizibil și la 7 la 7, cu minutul opțional și butonul „Adaugă golul”. Golul nu se trimite la prima apăsare, ca să evităm greșelile.
- După încheiere, maieurile nu mai pot fi apăsate, iar butoanele devin „Dă note” și „Vezi rezultatele”.
- Echipele se împart într-o listă, unde fiecare jucător are opțiunile „Nu joacă”, numele echipei A și numele echipei B. Nu folosim drag and drop.

### Celelalte ecrane

- **Meciuri:** un rând pe meci, cu scorul între numele echipelor, ca pe o foaie de rezultate.
- **Note:** câte un rând pentru fiecare coleg, cu notele 1-10 ca butoane; pe telefon, două rânduri de câte cinci.
- **Rezultate:** maieul Man of the Match, mare, pe o fâșie de gazon, apoi clasamentul după medie.

### Reguli

- Conținutul este aliniat la stânga; doar terenul este centrat. Listele și tabelele au cel mult 640px lățime.
- Singura animație: cifra scorului se schimbă scurt la un gol nou. Este oprită pentru `prefers-reduced-motion`.
- Fără carduri cu umbră, gradiente sau etichete scrise doar cu majuscule.
- Maieurile sunt butoane reale, cu focus vizibil, folosibile din tastatură și de cel puțin 44px înălțime.
- Butoanele spun ce fac: „Creează meciul”, „Adaugă golul”, „Trimite notele”. Mesajele de eroare spun ce s-a întâmplat și ce poate face utilizatorul.

## Contract API

Frontendul folosește adrese relative, `/api/...`. Datele sunt JSON, iar momentele de timp sunt ISO 8601 în UTC.

| Metodă și rută | Trimite | Primește |
|---|---|---|
| `GET /api/players` | – | `Player[]` |
| `POST /api/players` | `{name}` | `201 Player` |
| `GET /api/matches` | – | `MatchSummary[]` |
| `POST /api/matches` | `{location, playedAt, teamAName, teamBName}` | `201 Match` |
| `GET /api/matches/{id}` | – | `Match` |
| `PUT /api/matches/{id}/lineups` | `{teamA: [playerId], teamB: [playerId]}` | `Match` |
| `POST /api/matches/{id}/goals` | `{scorerId, minute}` | `201 Match` |
| `DELETE /api/matches/{id}/goals/{goalId}` | – | `Match` |
| `POST /api/matches/{id}/finish` | – | `Match` |
| `POST /api/matches/{id}/ratings` | `{raterId, ratings: [{playerId, score}]}` | `204` |
| `GET /api/matches/{id}/results` | – | `Results` |

```ts
type TeamSide = 'A' | 'B';
type MatchStatus = 'OPEN' | 'FINISHED';

interface Player { id: number; name: string }
interface Team { name: string; score: number; players: Player[] }
interface Goal { id: number; scorer: Player; team: TeamSide; minute: number | null }

interface MatchSummary {
  id: number; location: string; playedAt: string; status: MatchStatus;
  teamAName: string; teamBName: string; scoreA: number; scoreB: number;
}

interface Match {
  id: number; location: string; playedAt: string; status: MatchStatus;
  teamA: Team; teamB: Team; goals: Goal[];
}

interface PlayerResult {
  player: Player; team: TeamSide; goals: number;
  averageRating: number | null; ratingsCount: number;
}

interface Results {
  players: PlayerResult[];
  manOfTheMatch: Player[]; // gol dacă nu există note, mai mulți la egalitate
  ratedBy: number[];       // id-urile celor care au votat deja
}
```

**Erori:** `400` pentru date invalide, `404` pentru ce nu există, `409` pentru acțiuni nepermise. Corpul este `{status, title, detail}`, iar frontendul afișează `detail`.

**Reguli verificate de backend, pe care interfața le respectă și ea:**
- Un jucător nu poate fi în ambele echipe.
- Marcatorul trebuie să fie în meci; echipa golului se deduce din marcator.
- Un jucător care a marcat nu poate fi scos din echipă.
- După încheiere, echipele și golurile nu se mai modifică. Notele se dau doar după încheiere.
- Meciul se poate încheia doar dacă ambele echipe au jucători.
- Un jucător votează o singură dată pe meci și nu își dă notă singur.
- Scorul, mediile și Man of the Match sunt calculate de backend.

## Structura codului

```text
services/frontend/
├── Dockerfile
├── .dockerignore
├── nginx/default.conf.template
├── package.json
├── package-lock.json
└── src/
    ├── api/          tipurile și funcțiile pentru cereri
    ├── components/   componente comune
    ├── pages/        câte un fișier pentru fiecare ecran
    ├── mocks/        API-ul simulat cu MSW
    ├── theme.css     culorile, fontul și mărimile
    └── App.tsx       rutele
```

## Pași

### 1. Scheletul proiectului
- [ ] Creează proiectul Vite cu React și TypeScript în `services/frontend`.
- [ ] Adaugă rutele, meniul, subsolul cu versiunea și un `.gitignore`.
- [ ] Pune culorile, fontul și mărimile ca variabile CSS într-un singur fișier, `src/theme.css`.
- [ ] Configurează Vitest, Testing Library și ESLint.
- [ ] Configurează proxy-ul Vite: `/api` către `http://localhost:8080`.

**Gata când:** `npm run dev`, `npm test`, `npm run lint` și `npm run build` merg.

### 2. Comunicarea cu API-ul
- [ ] Scrie tipurile din contract și funcțiile pentru fiecare cerere.
- [ ] Tratează într-un singur loc erorile API și lipsa conexiunii.
- [ ] Simulează API-ul cu MSW, inclusiv răspunsurile `400`, `404`, `409` și `500`.

**Gata când:** testele acoperă un răspuns bun, o eroare API și o eroare de rețea.

### 3. Jucători și lista de meciuri
- [ ] Pagina de jucători, cu adăugarea mai multor nume deodată, câte unul pe rând.
- [ ] Rândurile goale și numele repetate în listă sunt ignorate. Fiecare nume se trimite pe rând cu `POST /api/players`, deci contractul API nu se schimbă.
- [ ] Dacă unele nume nu se salvează, ele rămân în câmp, cu mesajul de eroare; cele salvate apar în listă.
- [ ] Lista de meciuri.
- [ ] Formularul pentru meci nou, cu data și numele echipelor completate implicit, care duce la pagina meciului creat.

**Gata când:** pot adăuga patru jucători dintr-o singură trimitere și crea un meci folosind API-ul simulat, iar testele acoperă salvarea parțială.

### 4. Pagina meciului
- [ ] Terenul cu maieuri și scor, conform schiței, pe telefon și pe ecran mare.
- [ ] Împărțirea jucătorilor în echipe.
- [ ] Adăugarea unui gol prin apăsarea pe marcator, cu minut opțional, plus ștergerea lui.
- [ ] Reîncărcarea scorului la 5 secunde cât timp meciul este deschis.
- [ ] Încheierea meciului, cu cerere de confirmare.
- [ ] Butoanele sunt dezactivate cât timp se trimite cererea, ca golul să nu se înregistreze de două ori.

**Gata când:** testele acoperă golul adăugat, golul șters și meciul încheiat, care nu mai poate fi editat.

### 5. Note și rezultate
- [ ] Alegerea numelui; cei care au votat deja nu mai pot fi selectați.
- [ ] Note de la 1 la 10 pentru toți ceilalți jucători.
- [ ] Rezultatele ordonate după medie, cu Man of the Match evidențiat.
- [ ] Cazurile fără note și cu egalitate.

**Gata când:** testele acoperă votul, votul dublu refuzat, egalitatea și lipsa notelor.

### 6. Imaginea Docker
- [ ] Build în mai multe etape: Node cu `npm ci`, apoi `nginxinc/nginx-unprivileged` pe Alpine.
- [ ] Imagini de bază cu versiune fixă, nu `latest`.
- [ ] Rulare fără root, pe portul 8080.
- [ ] Nginx servește aplicația, trimite rutele necunoscute la `index.html` și `/api` la backend.
- [ ] Adresa backendului vine din variabila `BACKEND_URL`, deci aceeași imagine merge local și în Kubernetes.
- [ ] `GET /healthz` răspunde `200` fără să depindă de backend.
- [ ] Versiunea din subsol se setează la build, din același număr ca tagul imaginii.

**Gata când:** imaginea `frontend:1.0.0` pornește, `/healthz` răspunde, o rută internă merge după refresh și procesul nu rulează ca root.

### 7. Legarea la backendul real
- [ ] Rulează fluxul principal cu backendul și PostgreSQL, fără MSW.
- [ ] Verifică mesajele când backendul este oprit sau răspunde lent, pentru scenariul de defect.
- [ ] Verifică aplicația pe ecran de telefon și doar din tastatură.
- [ ] Cronometrează varianta pentru demo, pornind de la o bază de date goală.

**Gata când:** toți cei 7 pași din fluxul principal merg, datele rămân după refresh, iar varianta pentru demo durează cel mult 3 minute.

### 8. Versiunea 1.1.0, pentru upgrade și rollback
- [ ] Adaugă pagina `/golgheteri`, cu clasamentul marcatorilor.
- [ ] Folosește un endpoint nou, `GET /api/stats/top-scorers`, care primește `[{player: Player, goals: number}]`.
- [ ] Nu schimba endpointurile existente și nici schema bazei de date, ca rollback-ul la 1.0.0 să fie sigur.

**Gata când:** există imaginile `1.0.0` și `1.1.0`, iar diferența se vede în meniu și în subsol.

### 9. Documentație
- [ ] Responsabilitatea frontendului, comenzile de build, rulare și test, variabilele de mediu.
- [ ] De ce s-a ales HTTP/REST.
- [ ] Contribuția personală, în README.

## Ce primește colegul pentru Kubernetes

| Informație | Valoare |
|---|---|
| Imagine | `frontend:1.0.0`, apoi `frontend:1.1.0` |
| Port | `8080` |
| Variabilă | `BACKEND_URL`, de exemplu `http://backend:8080` |
| Readiness și liveness | `GET /healthz` |
| Utilizator | non-root |
| Stare locală | niciuna, deci poate avea oricâte replici |

Dacă folosește `readOnlyRootFilesystem`, containerul are nevoie de volume `emptyDir` pentru `/tmp` și `/etc/nginx/conf.d`.

Serviciul Kubernetes al backendului trebuie să existe când pornește frontendul, pentru că Nginx caută numele lui la pornire.

## Calendar

Calendarul pornește de la 24 decembrie 2026.

Pașii detaliați sunt în [planul de implementare](../superpowers/plans/2026-12-24-frontend.md).

| Perioadă | Ce se face |
|---|---|
| până pe 26 decembrie | Pașii 1 și 2 |
| 27-30 decembrie | Pașii 3-6 cu API-ul simulat; imaginea `frontend:1.0.0` ajunge la coleg |
| 31 decembrie - 3 ianuarie | Planul și codul pentru backend, după contractul de mai sus |
| 4 ianuarie | Pasul 7 |
| 5-7 ianuarie | Pașii 8 și 9, integrarea cu partea colegului |
| 8-10 ianuarie | Repetiția demo-ului, corecturi și predarea; fără funcționalități noi |

Dacă rămânem în urmă, simplificăm în ordinea aceasta: animația scorului, terenul orizontal pe ecran mare, apoi ștergerea golurilor. Fluxul principal, imaginea Docker și versiunea 1.1.0 nu se taie.

## Cum continui într-o sesiune nouă

Deschide sesiunea în folderul proiectului și scrie:

> Citește docs/plan/plan-frontend.md și docs/superpowers/plans/2026-12-24-frontend.md. Lucrăm pe feature/gabi. Continuă cu primul task nebifat.
