/**
 * Treści wsparcia użytkownika w aplikacji: ekran powitalny (samouczek), wskazówki kontekstowe i ekran „Pomoc”.
 * Słownictwo jak w interfejsie (zadanie 4): „Moje przepisy”, „Od innych”, „Plan tygodnia”, „Zrób listę zakupów”.
 */

export interface Slide {
  icon: string;
  title: string;
  text: string;
  points: string[];
}

export const ONBOARDING: Slide[] = [
  {
    icon: 'book-open-variant',
    title: 'Witaj w RecipeBox',
    text: 'Twoja książka kucharska, plan obiadów i lista zakupów w jednym miejscu. Pokażemy w minutę, jak to działa.',
    points: ['Na dole ekranu są cztery zakładki: Przepisy, Szukaj, Plan i Zakupy.', 'Każdą zmianę można cofnąć przyciskiem „Cofnij”.'],
  },
  {
    icon: 'notebook-edit-outline',
    title: 'Moje przepisy',
    text: 'Przepisz przepisy z zeszytu – składniki wpisujesz tak, jak w zeszycie, linijka po linijce.',
    points: ['Dotknij „Dopisz przepis”.', 'Napisz np. „3 łyżki mąki” – aplikacja sama rozpozna ilość i produkt.', 'Serce oznacza ulubione, sprawdzone przepisy.'],
  },
  {
    icon: 'magnify',
    title: 'Szukaj',
    text: 'Wpisz nazwę dania albo składniki, które masz w lodówce.',
    points: ['Szybkie filtry: czas, kalorie na porcję, białko.', '„Od innych” – przepisy udostępnione przez innych użytkowników.', '„Przepisz do mojej książki” zapisuje kopię u Ciebie.'],
  },
  {
    icon: 'calendar-week',
    title: 'Plan tygodnia',
    text: 'Ułóż obiady na tydzień od poniedziałku do niedzieli.',
    points: ['Przy dniu dotknij „+ dodaj” i wybierz przepis.', 'Żółtą karteczkę przeniesiesz na inny dzień: „Więcej” (⋮) → „Przenieś na…”.'],
  },
  {
    icon: 'basket-outline',
    title: 'Lista zakupów',
    text: '„Zrób listę zakupów” zbiera składniki z całego tygodnia i sumuje ilości.',
    points: ['Najpierw dotknij „Mam” przy produktach, które są w domu.', 'W sklepie dotykaj produktów, aby je odhaczyć.', 'Na dole listy możesz dopisać np. papier do pieczenia.'],
  },
  {
    icon: 'chef-hat',
    title: 'Gotuję krok po kroku',
    text: 'Jeden krok na ekranie, duże litery i duże przyciski. Ekran nie gaśnie.',
    points: ['Przy kroku widzisz potrzebne ilości.', 'Przy kroku z czasem włączysz minutnik.', 'Pomoc znajdziesz zawsze w Profilu → „Pomoc”.'],
  },
];

export type TipKey = 'book' | 'search' | 'plan' | 'shopping' | 'form' | 'cooking' | 'recipe';

export const TIPS: Record<TipKey, { title: string; lines: string[] }> = {
  book: {
    title: 'Twoja książka przepisów',
    lines: [
      'Przekładki nad listą (Zupy, Obiady, Desery…) pokazują jeden rodzaj dań.',
      'Serce przy przepisie dodaje go do ulubionych.',
      '„Dopisz przepis” na dole ekranu otwiera formularz.',
    ],
  },
  search: {
    title: 'Jak szukać',
    lines: [
      'Wpisz nazwę dania (np. curry) albo składniki oddzielone spacją lub przecinkiem.',
      'Dotknij filtra, aby go włączyć; dotknij włączonego filtra, aby zmienić próg.',
      '„Od innych” pokazuje przepisy innych użytkowników.',
    ],
  },
  plan: {
    title: 'Plan tygodnia',
    lines: [
      'Przełącz „Ten tydzień / Następny tydzień” nad listą dni.',
      'Dotknij „+ dodaj”, aby wybrać przepis; dotknij karteczki, aby go otworzyć.',
      '„Więcej” (⋮) na karteczce: zmień, przenieś na inny dzień albo usuń.',
    ],
  },
  shopping: {
    title: 'Lista w sklepie',
    lines: [
      'Dotknij produktu, aby go odhaczyć – trafi do koszyka.',
      '„Ukryj kupione” chowa odhaczone produkty na dół listy.',
      'Po zakupach: „Więcej” → „Wyczyść listę” (można cofnąć).',
    ],
  },
  form: {
    title: 'Przepis z zeszytu',
    lines: [
      'Składniki pisz jak w zeszycie, jeden w linijce, np. „3 łyżki mąki”. Enter = kolejny składnik.',
      'Pod linijką zobaczysz, co aplikacja rozpoznała.',
      'Pola z gwiazdką (*) są obowiązkowe, pozostałe możesz pominąć.',
    ],
  },
  recipe: {
    title: 'Karta przepisu',
    lines: [
      'Koszyk przy składniku dodaje tylko ten produkt do listy zakupów.',
      'Na dole: „Gotuję krok po kroku”, „Do planu” i „Na listę”.',
    ],
  },
  cooking: {
    title: 'Tryb gotowania',
    lines: [
      'Ekran nie gaśnie. „Dalej” albo przesunięcie palcem w lewo – następny krok.',
      'Możesz wyjść w każdej chwili – zapamiętamy krok i minutnik.',
    ],
  },
};

export interface HelpSection {
  icon: string;
  title: string;
  items: { q: string; a: string }[];
}

export const HELP: HelpSection[] = [
  {
    icon: 'rocket-launch-outline',
    title: 'Pierwsze kroki',
    items: [
      { q: 'Jak poruszać się po aplikacji?', a: 'Na dole ekranu są cztery zakładki: Przepisy (Twoja książka), Szukaj, Plan (plan tygodnia) i Zakupy (lista zakupów). Profil z ustawieniami otworzysz przyciskiem „Profil” w prawym górnym rogu każdej zakładki.' },
      { q: 'Pomyliłem się – jak to cofnąć?', a: 'Po każdej zmianie na dole ekranu pojawia się komunikat. Jeśli jest w nim „Cofnij”, dotknij go, aby przywrócić poprzedni stan (np. usunięty przepis, wyczyszczoną listę, przeniesiony obiad).' },
      { q: 'Litery są za małe.', a: 'Profil → „Wielkość liter” → „Większa”. Aplikacja uwzględnia też powiększenie czcionki ustawione w telefonie.' },
    ],
  },
  {
    icon: 'book-open-variant',
    title: 'Moje przepisy',
    items: [
      { q: 'Jak dopisać przepis z zeszytu?', a: 'Przepisy → „Dopisz przepis”. Wpisz nazwę, wybierz rodzaj dania, a składniki pisz jak w zeszycie, jeden w linijce (np. „3 łyżki mąki”). Kroki oddziel klawiszem Enter. Na końcu dotknij „Zapisz przepis”.' },
      { q: 'Jak poprawić albo usunąć przepis?', a: 'Otwórz przepis i dotknij „Więcej” w prawym górnym rogu: „Edytuj przepis” albo „Usuń przepis”. Usunięcie można cofnąć.' },
      { q: 'Jak dodać zdjęcie?', a: 'W formularzu przepisu dotknij „Dodaj zdjęcie” i wybierz zdjęcie z galerii albo zrób nowe. Zdjęcie nie jest obowiązkowe.' },
      { q: 'Kto widzi moje przepisy?', a: 'Domyślnie tylko Ty („Tylko ja”). Jeśli wybierzesz „Wszyscy użytkownicy RecipeBox”, przepis pojawi się w wyszukiwarce innych osób w sekcji „Od innych”. Możesz go w każdej chwili ukryć, wybierając znowu „Tylko ja”.' },
    ],
  },
  {
    icon: 'magnify',
    title: 'Szukanie',
    items: [
      { q: 'Jak znaleźć danie z tego, co mam w lodówce?', a: 'Zakładka Szukaj → wpisz składniki, np. „makaron pieczarki”. Rozpoznane składniki zamienią się w żetony. Żeton usuniesz, dotykając go.' },
      { q: 'Jak działają filtry?', a: 'Dotknij „do 30 min”, „do 600 kcal/porcja” albo „białko 30 g+”, aby je włączyć. Dotknij włączonego filtra, aby zmienić próg albo go wyłączyć.' },
      { q: 'Jak zapisać przepis od innej osoby?', a: 'Otwórz przepis z oznaczeniem „Od innych” i dotknij „Przepisz do mojej książki”. Kopia jest Twoja – zmiany w niej nie wpływają na oryginał.' },
    ],
  },
  {
    icon: 'calendar-week',
    title: 'Plan tygodnia',
    items: [
      { q: 'Jak zaplanować obiady?', a: 'Plan → wybierz „Ten tydzień” albo „Następny tydzień” → przy dniu dotknij „+ dodaj” i wybierz przepis z ulubionych lub ze wszystkich swoich przepisów. Przepis możesz też dodać z jego karty przyciskiem „Do planu”.' },
      { q: 'Jak przenieść obiad na inny dzień?', a: 'Na karteczce dotknij „Więcej” (⋮) → „Przenieś na…” → wybierz dzień → „Przenieś”. Jeśli dzień jest zajęty, karteczki zamienią się miejscami.' },
      { q: 'Chcę planować też śniadania i kolacje.', a: 'Profil → „Posiłki w planie” → zaznacz posiłki, które chcesz planować.' },
    ],
  },
  {
    icon: 'basket-outline',
    title: 'Lista zakupów',
    items: [
      { q: 'Jak zrobić listę z planu?', a: 'Plan → „Zrób listę zakupów”. Dotknij „Mam” przy produktach, które są w domu, a potem „Zrób listę”. Ilości z kilku przepisów są zsumowane.' },
      { q: 'Jak dodać składniki jednego dania?', a: 'Na karcie przepisu dotknij „Na listę” (wszystkie składniki) albo koszyka przy jednym składniku.' },
      { q: 'Jak dopisać produkt spoza przepisów?', a: 'Na dole listy wpisz nazwę w polu „Dopisz produkt” i dotknij podpowiedzi albo klawisza Enter.' },
      { q: 'Jak wyczyścić listę po zakupach?', a: 'Zakupy → „Więcej” → „Wyczyść listę” → „Wyczyść”. Jeśli to pomyłka, dotknij „Cofnij”.' },
    ],
  },
  {
    icon: 'chef-hat',
    title: 'Gotowanie krok po kroku',
    items: [
      { q: 'Jak gotować z telefonem?', a: 'Na karcie przepisu dotknij „Gotuję krok po kroku”. Na ekranie jest jeden krok, potrzebne ilości i duże przyciski „Wstecz” i „Dalej”. Ekran nie gaśnie.' },
      { q: 'Jak włączyć minutnik?', a: 'W kroku z czasem (np. „Piecz 45 minut”) dotknij „Włącz minutnik”. Gdy czas minie, telefon zawibruje i pokaże powiadomienie.' },
      { q: 'Muszę przerwać gotowanie.', a: 'Dotknij „Zamknij” i potwierdź „Przerwij”. Krok i minutnik zostaną zapamiętane – na karcie przepisu zobaczysz „Kontynuuj od kroku…”.' },
    ],
  },
  {
    icon: 'account-key-outline',
    title: 'Konto i hasło',
    items: [
      { q: 'Nie pamiętam hasła.', a: 'Na ekranie logowania dotknij „Nie pamiętam hasła”, wpisz adres e-mail i dotknij „Wyślij kod”. Wpisz 6-cyfrowy kod z e-maila i ustaw nowe hasło. Kod jest ważny 30 minut.' },
      { q: 'Czy muszę logować się za każdym razem?', a: 'Nie. Aplikacja pamięta logowanie na tym telefonie do czasu wylogowania (Profil → „Wyloguj się”).' },
    ],
  },
];
