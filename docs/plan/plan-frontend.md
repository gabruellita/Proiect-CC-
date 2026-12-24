# Plan pentru frontend

Ideea proiectului este în [Idee Proiect.txt](Idee%20Proiect.txt). Termenul de predare este **10 ianuarie 2027**.

Documentul acoperă doar frontendul. Backendul va avea planul lui, dar trebuie să respecte contractul API de mai jos.

## Stadiu și decizii

Codul nu a fost început. Programele necesare sunt instalate: Java 21, Node 26, Docker, kubectl, Minikube, Helm 4, k6.

**Stabilit:**
- Aplicația folosește React, Spring Boot și PostgreSQL, iar frontendul comunică cu backendul prin HTTP/REST.
- Munca pentru frontend și backend se face pe branchul `feature/gabi`.

**Propuneri, de confirmat înainte de cod:**

| Subiect | Propunere | Motiv |
|---|---|---|
| Împărțire | Frontend, backend, Dockerfile-uri și metrici pe `feature/gabi`; Kubernetes, Helm și monitorizarea la coleg | Fiecare are o contribuție clară |
| Cine dă nota | Utilizatorul își alege numele din listă, fără cont | Autentificarea complexă nu este cerută |
| Cui dă note | Tuturor celorlalți jucători din meci, din ambele echipe, de la 1 la 10 | Toți pot fi Man of the Match |
| Egalitate la Man of the Match | Decide numărul de goluri; dacă rămâne egalitate, se afișează toți | Rezultatul nu depinde de noroc |
| Autogoluri | Nu intră în prima versiune | Păstrează fluxul simplu |
| Tehnologii | Vite, TypeScript, React Router, TanStack Query, CSS simplu | TypeScript prinde nepotrivirile cu API-ul; TanStack Query reîncarcă scorul |
| Teste | Vitest, Testing Library, MSW | MSW simulează API-ul până este gata backendul |

## Fluxul principal

1. Adaug jucătorii.
2. Creez un meci: locație, dată, numele echipelor.
3. Împart jucătorii în cele două echipe.
4. Înregistrez golurile, iar scorul se actualizează.
5. Închei meciul.
6. Fiecare jucător își alege numele și dă note.
7. Văd mediile și Man of the Match.

## Ecrane

| Rută | Conținut |
|---|---|
| `/` | Lista meciurilor cu scor și stare, buton „Meci nou” |
| `/jucatori` | Lista jucătorilor și formular de adăugare |
| `/meciuri/nou` | Formular pentru meci |
| `/meciuri/:id` | Scor, echipe, goluri; cât timp meciul este deschis: editare echipe, adăugare și ștergere gol, „Încheie meciul” |
| `/meciuri/:id/note` | Alegerea numelui și notele pentru ceilalți; disponibil doar după încheierea meciului |
| `/meciuri/:id/rezultate` | Mediile, golurile și Man of the Match |

Fiecare ecran tratează patru stări: încărcare, listă goală, eroare cu buton „Reîncearcă” și date afișate. Subsolul arată versiunea aplicației, ca upgrade-ul și rollback-ul să se vadă la demo.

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
    └── App.tsx       rutele
```

## Pași

### 1. Scheletul proiectului
- [ ] Creează proiectul Vite cu React și TypeScript în `services/frontend`.
- [ ] Adaugă rutele, meniul, subsolul cu versiunea și un `.gitignore`.
- [ ] Configurează Vitest, Testing Library și ESLint.
- [ ] Configurează proxy-ul Vite: `/api` către `http://localhost:8080`.

**Gata când:** `npm run dev`, `npm test`, `npm run lint` și `npm run build` merg.

### 2. Comunicarea cu API-ul
- [ ] Scrie tipurile din contract și funcțiile pentru fiecare cerere.
- [ ] Tratează într-un singur loc erorile API și lipsa conexiunii.
- [ ] Simulează API-ul cu MSW, inclusiv răspunsurile `400`, `404`, `409` și `500`.

**Gata când:** testele acoperă un răspuns bun, o eroare API și o eroare de rețea.

### 3. Jucători și lista de meciuri
- [ ] Pagina de jucători, cu adăugare și validare pentru nume gol.
- [ ] Lista de meciuri.
- [ ] Formularul pentru meci nou, care duce la pagina meciului creat.

**Gata când:** pot adăuga jucători și crea un meci folosind API-ul simulat.

### 4. Pagina meciului
- [ ] Împărțirea jucătorilor în echipe.
- [ ] Adăugarea unui gol cu marcator și minut opțional, plus ștergerea lui.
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
- [ ] Verifică aplicația pe ecran de telefon.

**Gata când:** toți cei 7 pași din fluxul principal merg, iar datele rămân după refresh.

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

## Ordinea recomandată

1. Confirmă propunerile din tabelul de la început.
2. Fă pașii 1-6 cu API-ul simulat și dă-i colegului imaginea cât mai repede.
3. Fă planul și codul pentru backend, după contractul de mai sus.
4. Fă pasul 7, apoi 8 și 9.

Pentru repetiția demo-ului ar trebui să rămână libere cel puțin ultimele trei zile dinainte de termen.

## Cum continui într-o sesiune nouă

Deschide sesiunea în folderul proiectului și scrie:

> Citește docs/plan/plan-frontend.md și docs/plan/Idee Proiect.txt. Lucrăm pe feature/gabi. Confirmă cu mine propunerile din tabel, apoi începe cu pasul 1.
