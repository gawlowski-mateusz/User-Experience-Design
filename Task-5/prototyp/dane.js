/* RecipeBox – dane przykładowe makiety.
   Data w prototypie jest stała (niedziela 22 listopada 2026 r.),
   aby scenariusze planowania były powtarzalne. */

var DZIS = new Date(2026, 10, 22);

var DZIALY = ['Warzywa i owoce', 'Mięso i ryby', 'Nabiał i jajka', 'Pieczywo i sypkie', 'Przyprawy i dodatki', 'Inne'];

var KOLORY_RODZAJU = {
  'Zupa': '#F3D9B1', 'Obiad': '#F6E3DC', 'Deser': '#F2D7E4', 'Śniadanie': '#E1EED6', 'Kolacja': '#DCE6F2'
};

function s(i, j, n, d) { return { i: i, j: j, n: n, d: d }; }
function k(t, p, min) { return { t: t, p: p || [], min: min || null }; }

var PRZEPISY = [
  { id: 'pierogi', nazwa: 'Pierogi ruskie', rodzaj: 'Obiad', czas: 90, kcal: 520, porcje: 4, b: 18, t: 16, w: 76,
    zrodlo: 'moje', ulub: true,
    skl: [s(500, 'g', 'mąka pszenna', 3), s(2, 'szt.', 'jajka', 2), s(1, 'kg', 'ziemniaki', 0), s(250, 'g', 'twaróg', 2),
          s(2, 'szt.', 'cebula', 0), s(1, 'łyżeczka', 'sól', 4)],
    kroki: [k('Ugotuj ziemniaki w osolonej wodzie do miękkości.', [2, 5], 25), k('Zeszklij pokrojoną w kostkę cebulę.', [4]),
            k('Przeciśnij ziemniaki i wymieszaj z twarogiem oraz cebulą.', [2, 3, 4]),
            k('Zagnieć ciasto z mąki, jajek i ciepłej wody.', [0, 1]), k('Rozwałkuj ciasto i wykrój szklanką krążki.'),
            k('Nałóż farsz na krążki i dokładnie sklej brzegi.'), k('Gotuj pierogi partiami 3 minuty od wypłynięcia.', [], 3)] },
  { id: 'zupa', nazwa: 'Zupa pomidorowa', rodzaj: 'Zupa', czas: 40, kcal: 210, porcje: 4, b: 8, t: 6, w: 30,
    zrodlo: 'moje', ulub: true,
    skl: [s(1.5, 'l', 'bulion warzywny', 5), s(500, 'ml', 'passata pomidorowa', 5), s(2, 'szt.', 'marchew', 0),
          s(200, 'ml', 'śmietana 18%', 2), s(100, 'g', 'ryż', 3)],
    kroki: [k('Zagotuj bulion z pokrojoną marchewką.', [0, 2], 15), k('Dodaj passatę i ugotowany ryż.', [1, 4]),
            k('Zahartuj śmietanę i wlej do zupy.', [3])] },
  { id: 'kotlety', nazwa: 'Kotlety mielone z ziemniakami', rodzaj: 'Obiad', czas: 45, kcal: 610, porcje: 4, b: 32, t: 34, w: 40,
    zrodlo: 'moje', ulub: true,
    skl: [s(500, 'g', 'mięso mielone wieprzowe', 1), s(1, 'szt.', 'jajka', 2), s(50, 'g', 'bułka tarta', 3),
          s(1, 'szt.', 'cebula', 0), s(4, 'szt.', 'ziemniaki', 0)],
    kroki: [k('Wymieszaj mięso z jajkiem, cebulą i bułką tartą.', [0, 1, 2, 3]), k('Uformuj kotlety i obtocz w bułce.', [2]),
            k('Smaż po 5 minut z każdej strony, podawaj z ziemniakami.', [4], 10)] },
  { id: 'spaghetti', nazwa: 'Spaghetti bolognese', rodzaj: 'Obiad', czas: 35, kcal: 680, porcje: 4, b: 30, t: 22, w: 85,
    zrodlo: 'moje', ulub: false,
    skl: [s(400, 'g', 'makaron spaghetti', 3), s(400, 'g', 'mięso mielone wołowe', 1), s(500, 'ml', 'passata pomidorowa', 5),
          s(1, 'szt.', 'cebula', 0), s(2, 'ząbki', 'czosnek', 0)],
    kroki: [k('Podsmaż cebulę z czosnkiem, dodaj mięso.', [1, 3, 4]), k('Wlej passatę i duś 20 minut.', [2], 20),
            k('Ugotuj makaron al dente i wymieszaj z sosem.', [0], 9)] },
  { id: 'ryba', nazwa: 'Pieczona ryba z warzywami', rodzaj: 'Obiad', czas: 40, kcal: 390, porcje: 2, b: 34, t: 14, w: 28,
    zrodlo: 'moje', ulub: false,
    skl: [s(400, 'g', 'filet z dorsza', 1), s(2, 'szt.', 'marchew', 0), s(1, 'szt.', 'cukinia', 0), s(2, 'łyżki', 'oliwa', 5),
          s(1, 'szt.', 'cytryna', 0)],
    kroki: [k('Pokrój warzywa i ułóż w naczyniu.', [1, 2]), k('Połóż rybę, skrop oliwą i sokiem z cytryny.', [0, 3, 4]),
            k('Piecz 25 minut w 200°C.', [], 25)] },
  { id: 'rosol', nazwa: 'Rosół', rodzaj: 'Zupa', czas: 150, kcal: 180, porcje: 6, b: 14, t: 8, w: 12,
    zrodlo: 'moje', ulub: true,
    skl: [s(1, 'kg', 'porcja rosołowa', 1), s(3, 'szt.', 'marchew', 0), s(2, 'szt.', 'pietruszka', 0), s(1, 'szt.', 'seler', 0),
          s(200, 'g', 'makaron nitki', 3)],
    kroki: [k('Zalej mięso zimną wodą i powoli zagotuj.', [0], 60), k('Dodaj warzywa i gotuj na małym ogniu.', [1, 2, 3], 90),
            k('Podawaj z ugotowanym makaronem.', [4])] },
  { id: 'ciasto', nazwa: 'Ciasto drożdżowe ze śliwkami', rodzaj: 'Deser', czas: 150, kcal: 340, porcje: 12, b: 6, t: 10, w: 55,
    zrodlo: 'moje', ulub: false,
    skl: [s(500, 'g', 'mąka pszenna', 3), s(25, 'g', 'drożdże świeże', 2), s(250, 'ml', 'mleko', 2), s(100, 'g', 'cukier', 3),
          s(80, 'g', 'masło', 2), s(2, 'szt.', 'jajka', 2), s(1, 'kg', 'śliwki', 0)],
    kroki: [k('Rozpuść drożdże w ciepłym mleku z łyżką cukru.', [1, 2, 3]),
            k('Odstaw zaczyn na 10 minut, aż się spieni.', [], 10),
            k('Wsyp mąkę do miski, dodaj zaczyn, jajka i resztę cukru.', [0, 5, 3]),
            k('Dodaj roztopione masło i wyrabiaj ciasto przez 10 minut.', [4], 10),
            k('Przykryj ściereczką i odstaw do wyrośnięcia na 40 minut.', [], 40),
            k('Przełóż ciasto do formy i ułóż na nim połówki śliwek.', [6]),
            k('Piecz 45 minut w 180°C.', [], 45)] },
  { id: 'nalesniki', nazwa: 'Naleśniki z serem', rodzaj: 'Deser', czas: 40, kcal: 450, porcje: 4, b: 20, t: 14, w: 58,
    zrodlo: 'moje', ulub: false,
    skl: [s(250, 'g', 'mąka pszenna', 3), s(500, 'ml', 'mleko', 2), s(2, 'szt.', 'jajka', 2), s(400, 'g', 'twaróg', 2)],
    kroki: [k('Zmiksuj mąkę, mleko i jajka na gładkie ciasto.', [0, 1, 2]), k('Smaż cienkie naleśniki.'),
            k('Nałóż twaróg i zwiń naleśniki.', [3])] },
  { id: 'sernik', nazwa: 'Sernik babci', rodzaj: 'Deser', czas: 80, kcal: 380, porcje: 12, b: 12, t: 20, w: 36,
    zrodlo: 'moje', ulub: true,
    skl: [s(1, 'kg', 'twaróg sernikowy', 2), s(5, 'szt.', 'jajka', 2), s(200, 'g', 'cukier', 3), s(100, 'g', 'masło', 2)],
    kroki: [k('Utrzyj masło z cukrem, dodawaj jajka.', [1, 2, 3]), k('Dodaj twaróg i wymieszaj.', [0]),
            k('Piecz 60 minut w 170°C.', [], 60)] },
  { id: 'gulasz', nazwa: 'Gulasz wieprzowy', rodzaj: 'Obiad', czas: 90, kcal: 560, porcje: 4, b: 36, t: 30, w: 22,
    zrodlo: 'moje', ulub: false,
    skl: [s(800, 'g', 'łopatka wieprzowa', 1), s(2, 'szt.', 'cebula', 0), s(1, 'szt.', 'papryka', 0), s(1, 'łyżka', 'papryka słodka', 4)],
    kroki: [k('Obsmaż mięso pokrojone w kostkę.', [0]), k('Dodaj cebulę, paprykę i przyprawy.', [1, 2, 3]),
            k('Duś pod przykryciem 60 minut.', [], 60)] },
  { id: 'salatka', nazwa: 'Sałatka grecka', rodzaj: 'Kolacja', czas: 15, kcal: 290, porcje: 2, b: 10, t: 22, w: 12,
    zrodlo: 'moje', ulub: false,
    skl: [s(2, 'szt.', 'pomidory', 0), s(1, 'szt.', 'ogórek', 0), s(150, 'g', 'ser feta', 2), s(50, 'g', 'oliwki', 5)],
    kroki: [k('Pokrój warzywa i ser.', [0, 1, 2]), k('Wymieszaj z oliwkami i oliwą.', [3])] },
  { id: 'owsianka', nazwa: 'Owsianka z owocami', rodzaj: 'Śniadanie', czas: 10, kcal: 330, porcje: 1, b: 11, t: 7, w: 54,
    zrodlo: 'moje', ulub: false,
    skl: [s(60, 'g', 'płatki owsiane', 3), s(250, 'ml', 'mleko', 2), s(1, 'szt.', 'banan', 0)],
    kroki: [k('Zagotuj płatki w mleku.', [0, 1], 5), k('Dodaj pokrojonego banana.', [2])] },

  /* ---------------- przepisy od innych */
  { id: 'makaron-szpinak', nazwa: 'Makaron z pieczarkami i szpinakiem', rodzaj: 'Obiad', czas: 25, kcal: 520, porcje: 2,
    b: 19, t: 18, w: 68, zrodlo: 'inni', autor: 'ola.gotuje', ulub: false,
    skl: [s(200, 'g', 'makaron penne', 3), s(300, 'g', 'pieczarki', 0), s(100, 'g', 'szpinak', 0), s(2, 'ząbki', 'czosnek', 0),
          s(100, 'ml', 'śmietana 18%', 2), s(30, 'g', 'parmezan', 2)],
    kroki: [k('Ugotuj makaron al dente.', [0], 10), k('Podsmaż pieczarki z czosnkiem.', [1, 3]),
            k('Dodaj szpinak i śmietanę, duś 3 minuty.', [2, 4], 3), k('Wymieszaj z makaronem i posyp parmezanem.', [5])] },
  { id: 'penne', nazwa: 'Penne z sosem pieczarkowym', rodzaj: 'Obiad', czas: 30, kcal: 580, porcje: 2, b: 18, t: 22, w: 74,
    zrodlo: 'inni', autor: 'kuchnia_studenta', ulub: false,
    skl: [s(250, 'g', 'makaron penne', 3), s(250, 'g', 'pieczarki', 0), s(1, 'szt.', 'cebula', 0), s(150, 'ml', 'śmietana 30%', 2)],
    kroki: [k('Ugotuj makaron.', [0], 10), k('Podsmaż cebulę i pieczarki.', [1, 2]), k('Dodaj śmietanę i połącz z makaronem.', [3])] },
  { id: 'makaron-smietana', nazwa: 'Makaron z pieczarkami w sosie śmietanowym', rodzaj: 'Obiad', czas: 25, kcal: 720, porcje: 2,
    b: 20, t: 34, w: 80, zrodlo: 'inni', autor: 'pyszne.domowe', ulub: false,
    skl: [s(250, 'g', 'makaron tagliatelle', 3), s(300, 'g', 'pieczarki', 0), s(200, 'ml', 'śmietana 30%', 2), s(50, 'g', 'masło', 2)],
    kroki: [k('Ugotuj makaron.', [0], 8), k('Podsmaż pieczarki na maśle.', [1, 3]), k('Dodaj śmietanę i makaron.', [2])] },
  { id: 'curry', nazwa: 'Curry z ciecierzycą', rodzaj: 'Obiad', czas: 35, kcal: 480, porcje: 4, b: 17, t: 14, w: 62,
    zrodlo: 'inni', autor: 'marta.wege', ulub: false,
    skl: [s(2, 'puszki', 'ciecierzyca', 5), s(400, 'ml', 'mleko kokosowe', 5), s(1, 'szt.', 'cebula', 0),
          s(2, 'łyżki', 'pasta curry', 4), s(200, 'g', 'ryż basmati', 3)],
    kroki: [k('Podsmaż cebulę z pastą curry.', [2, 3]), k('Dodaj ciecierzycę i mleko kokosowe, gotuj 15 minut.', [0, 1], 15),
            k('Podawaj z ugotowanym ryżem.', [4], 12)] },
  { id: 'kurczak', nazwa: 'Kurczak teriyaki z ryżem', rodzaj: 'Obiad', czas: 25, kcal: 550, porcje: 2, b: 40, t: 12, w: 60,
    zrodlo: 'inni', autor: 'fit.michal', ulub: false,
    skl: [s(300, 'g', 'filet z kurczaka', 1), s(150, 'g', 'ryż', 3), s(3, 'łyżki', 'sos teriyaki', 4), s(1, 'szt.', 'brokuł', 0)],
    kroki: [k('Ugotuj ryż.', [1], 12), k('Podsmaż kurczaka, dodaj sos teriyaki.', [0, 2]), k('Dodaj brokuł i duś 5 minut.', [3], 5)] },
  { id: 'jajecznica', nazwa: 'Jajecznica ze szczypiorkiem', rodzaj: 'Śniadanie', czas: 10, kcal: 350, porcje: 1, b: 22, t: 26, w: 3,
    zrodlo: 'inni', autor: 'kuchnia_studenta', ulub: false,
    skl: [s(3, 'szt.', 'jajka', 2), s(10, 'g', 'masło', 2), s(1, 'pęczek', 'szczypior', 0)],
    kroki: [k('Rozpuść masło na patelni.', [1]), k('Wbij jajka i mieszaj do ścięcia.', [0], 3), k('Posyp szczypiorem.', [2])] },
  { id: 'risotto', nazwa: 'Risotto z pieczarkami', rodzaj: 'Obiad', czas: 40, kcal: 550, porcje: 3, b: 14, t: 16, w: 82,
    zrodlo: 'inni', autor: 'ola.gotuje', ulub: false,
    skl: [s(250, 'g', 'ryż arborio', 3), s(300, 'g', 'pieczarki', 0), s(1, 'l', 'bulion warzywny', 5), s(40, 'g', 'parmezan', 2)],
    kroki: [k('Podsmaż ryż i pieczarki.', [0, 1]), k('Dolewaj bulion i mieszaj 20 minut.', [2], 20), k('Dodaj parmezan.', [3])] }
];

/* Słownik produktów z działami sklepu (podpowiedzi przy dopisywaniu i grupowanie listy). */
var SLOWNIK = [
  ['papier do pieczenia', 5], ['papryka', 0], ['pomidory', 0], ['ogórek', 0], ['jabłka', 0], ['banan', 0], ['cytryna', 0],
  ['pieczywo', 3], ['bułki', 3], ['chleb', 3], ['makaron spaghetti', 3], ['mąka pszenna', 3], ['cukier', 3], ['ryż', 3],
  ['mleko', 2], ['masło', 2], ['jajka', 2], ['jogurt naturalny', 2], ['ser żółty', 2], ['śmietana 18%', 2],
  ['kurczak', 1], ['filet z kurczaka', 1], ['schab', 1], ['sól', 4], ['pieprz', 4], ['papier toaletowy', 5],
  ['płyn do naczyń', 5], ['woda mineralna', 5], ['passata pomidorowa', 5], ['olej rzepakowy', 5]
];

/* Plan startowy: niedzielny obiad (dziś) jest już zaplanowany. */
var PLAN_START = [ { data: '2026-11-22', pora: 'Obiad', id: 'rosol' } ];
