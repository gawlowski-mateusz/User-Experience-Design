# Task 6 – RecipeBox: implementacja aplikacji

Pełna aplikacja RecipeBox zbudowana w technologii ze specyfikacji z zadania 2. Zawiera funkcjonalności F1–F7, widoki W1–W9 i wszystkie poprawki R01–R17 z zadania 5.

| Ścieżka | Zawartość |
|---|---|
| [main.pdf](main.pdf) ([main.tex](main.tex)) | sprawozdanie: implementacja, instrukcja, formy wsparcia, scenariusze testów, miary i kryteria użyteczności |
| [docs/instrukcja-obslugi.pdf](docs/instrukcja-obslugi.pdf) | instrukcja obsługi dla użytkownika |
| [wideotutorial/index.html](wideotutorial/index.html) | wideotutorial (otwórz w przeglądarce): 23 sceny, napisy, opcjonalny lektor |
| [mobile/](mobile/) | aplikacja mobilna: React Native 0.88, Expo SDK 58, TypeScript |
| [backend/](backend/) | REST API: Spring Boot 3.5, Java 25, PostgreSQL / H2 |
| [docs/img/](docs/img/) | zrzuty ekranu z działającej aplikacji |

## Wymagania

- Java 25 i Maven 3.9 (backend),
- Node.js 24 LTS (aplikacja),
- opcjonalnie Docker (PostgreSQL),
- telefon z Androidem lub iOS albo emulator; do pokazu wystarczy przeglądarka.

## 1. Uruchomienie API

Wersja deweloperska z bazą H2 w pamięci i danymi przykładowymi:

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Wersja z PostgreSQL:

```bash
cd backend
docker compose up -d          # PostgreSQL 17 na porcie 5432 (recipebox/recipebox)
mvn spring-boot:run
```

- API działa pod adresem `http://localhost:8080`, a dokumentacja Swagger pod `http://localhost:8080/swagger-ui.html`.
- Testy: `mvn test` (21 testów).
- Zmienne środowiskowe: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (min. 32 znaki), `DEMO_DATA` (`true`/`false`), `DEMO_TODAY` (np. `2026-11-22`), `CORS_ORIGINS`.
- **Reset hasła:** bez skonfigurowanego serwera poczty (`spring.mail.host` itd.) 6-cyfrowy kod jest zapisywany w logu API:
  `[RecipeBox] Kod resetu hasła dla test01@poczta.pl: 123456`.

## 2. Uruchomienie aplikacji

```bash
cd mobile
npm install
cp .env.example .env          # ustaw EXPO_PUBLIC_API_URL
npx expo start
```

- **Telefon:** w `.env` wpisz adres IP komputera w sieci Wi-Fi, np. `http://192.168.1.20:8080`. Uruchom aplikację w Expo Go (SDK 58) albo w wersji deweloperskiej (`npx expo run:android`). Plik APK zbudujesz poleceniem `npx eas-cli build -p android --profile preview`.
- **Emulator Androida:** `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080`.
- **Przeglądarka:** `npx expo start --web` (z `EXPO_PUBLIC_API_URL=http://localhost:8080`).
- Sprawdzenie typów: `npm run typecheck`.

Blokada wygaszania ekranu, powiadomienie minutnika, wibracja i aparat działają tylko na telefonie.

## Konta przykładowe

| Konto | Hasło | Zawartość |
|---|---|---|
| `demo@recipebox.pl` | `Obiad2026!` | 12 przepisów (5 ulubionych), rosół zaplanowany na dziś |
| `ola.gotuje@recipebox.pl`, `marta.wege@recipebox.pl`, `kuchnia_studenta@recipebox.pl`, `pyszne.domowe@recipebox.pl`, `fit.michal@recipebox.pl` | `Autor2026!` | autorzy 7 przepisów widocznych w sekcji „Od innych” |

## Konfiguracja na testy użyteczności

Scenariusze TS1–TS10 (rozdział 4 sprawozdania) zakładają, że „dziś” jest niedziela 22 listopada 2026 r.:

```bash
DEMO_TODAY=2026-11-22 mvn spring-boot:run -Dspring-boot.run.profiles=dev     # backend
EXPO_PUBLIC_TODAY=2026-11-22 npx expo start                                  # aplikacja
```

Restart API w profilu `dev` przywraca dane początkowe przed kolejnym uczestnikiem.
