# RecipeBox – makieta elektroniczna (zadanie 5)

Klikalny prototyp w HTML, CSS i JavaScript. Nie wymaga instalacji ani serwera.

## Uruchomienie

Otwórz plik `index.html` w przeglądarce (Chrome, Edge lub Firefox).
Na komputerze aplikacja wyświetla się w ramce telefonu 390 × 844 px, a na telefonie zajmuje cały ekran.

- `index.html` – wariant **v1** oceniany w dokumencie,
- `index.html#v=2` – wariant **v2** z poprawkami R02, R04, R05, R07, R08, R13, R14, R15.

Data w prototypie jest stała: niedziela 22 listopada 2026 r.
Dane (przepisy, plan, lista) są trzymane w pamięci przeglądarki, więc odświeżenie strony przywraca stan początkowy.

## Gotowe stany ekranów

Dopisek `#scena=NAZWA` otwiera prototyp w konkretnym stanie, np. `index.html#scena=plan` albo `index.html#v=2&scena=plan`. Takie stany posłużyły do zrzutów ekranu w dokumencie.

| Scena | Ekran |
|---|---|
| `start`, `rejestracja`, `logowanie` | W1 – konto |
| `ksiazka`, `ksiazka-pusta`, `profil` | W2, W9 |
| `dopisz` | W4 – formularz „Placki ziemniaczane” |
| `szukaj-fraza`, `szukaj-wyniki` | W5 – wyszukiwanie |
| `przepis-inni`, `przepis-moj` | W3 – karta przepisu |
| `plan`, `plan-wybor`, `plan-przenies`, `plan-pytanie` | W6 – plan tygodnia |
| `mamwdomu`, `lista` | W7 – zakupy |
| `gotuje-3`, `gotuje-5` | W8 – tryb gotowania |

## Pliki

- `dane.js` – przepisy przykładowe, działy sklepu, słownik produktów,
- `core.js` – stan, ikony, wyszukiwanie, sumowanie listy z planu,
- `ekrany.js` – widoki W1–W9 i okna,
- `akcje.js` – obsługa dotknięć, pól, gestów, minutnika i scen,
- `style.css` – wygląd (paleta i zasady z zadania 4).
