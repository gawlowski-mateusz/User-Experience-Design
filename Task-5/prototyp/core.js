/* RecipeBox – makieta elektroniczna: stan, ikony, logika danych i akcje. */
'use strict';

const RB = {};

/* ------------------------------------------------------------ stan */
RB.nowyStan = function () {
  PRZEPISY.forEach(r => { r.demo = true; });
  return {
    konto: null,            // null | 'demo' | 'nowe'
    ekran: 'start',
    stos: [],
    tab: 'ksiazka',
    przekladka: 'Wszystkie',
    przepisy: PRZEPISY.map(r => JSON.parse(JSON.stringify(r))),
    przepis: null,
    btw: false,             // wartości odżywcze rozwinięte
    szukaj: { tekst: '', zetony: [], f: { czas: false, kcal: false, bialko: false }, zakres: 'wszystkie' },
    pory: ['Śniadanie', 'Obiad', 'Kolacja'],
    poryUstawione: !RB.v2,
    plan: PLAN_START.map(p => Object.assign({}, p)),
    planOffset: RB.v2 && (DZIS.getDay() === 0 || DZIS.getDay() === 6) ? 1 : 0,
    mam: {},
    lista: null,            // { zakres, pozycje: [] }
    nowyProdukt: '',
    form: null,
    rej: { email: '', haslo: '', pokaz: false, bledy: {} },
    log: { email: '', haslo: '' },
    cook: null,
    okno: null,
    toast: null,
    duze: false
  };
};

/* ------------------------------------------------------------ narzędzia */
RB.esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
RB.norm = s => String(s || '').toLowerCase().trim();
RB.liczba = x => (Math.round(x * 100) / 100).toString().replace('.', ',');

RB.odmiana = function (n, jeden, kilka, wiele) {
  if (n === 1) return jeden;
  const d = n % 10, s = n % 100;
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return kilka;
  return wiele;
};

/* ------------------------------------------------------------ daty */
RB.DNI_KROTKO = ['nd', 'pn', 'wt', 'śr', 'czw', 'pt', 'sob'];
RB.DNI = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
RB.MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września',
  'października', 'listopada', 'grudnia'];
RB.dodajDni = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
RB.iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
RB.zIso = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
RB.krotko = d => RB.DNI_KROTKO[d.getDay()] + ' ' + d.getDate();
RB.dlugo = d => RB.DNI[d.getDay()] + ' ' + d.getDate() + ' ' + RB.MIESIACE[d.getMonth()];

/* Wersja v1: plan pokazuje „najbliższe 7 dni” od dziś (decyzja z zadania 4, widok W6).
   Wersja v2 (poprawka R13): tydzień kalendarzowy od poniedziałku do niedzieli. */
RB.zakresPlanu = function (S) {
  const poczatek = RB.v2 ? RB.dodajDni(DZIS, -((DZIS.getDay() + 6) % 7)) : DZIS;
  const od = RB.dodajDni(poczatek, S.planOffset * 7);
  const dni = [];
  for (let i = 0; i < 7; i++) dni.push(RB.dodajDni(od, i));
  return dni;
};
RB.opisZakresu = function (dni) {
  const a = dni[0], b = dni[6];
  const mies = a.getMonth() === b.getMonth() ? '' : ' ' + RB.MIESIACE[a.getMonth()];
  return RB.krotko(a) + mies + ' – ' + RB.krotko(b) + ' ' + RB.MIESIACE[b.getMonth()];
};

/* ------------------------------------------------------------ przepisy */
RB.przepis = (S, id) => S.przepisy.find(r => r.id === id);
RB.widoczne = function (S) {
  return S.przepisy.filter(r => !(S.konto === 'nowe' && r.zrodlo === 'moje' && r.demo));
};
RB.moje = S => RB.widoczne(S).filter(r => r.zrodlo === 'moje');
RB.ilosc = sk => (sk.i === null || sk.i === undefined || sk.i === '') ? '' : RB.liczba(sk.i) + (sk.j ? ' ' + sk.j : '');

/* Wyszukiwanie v1: żeton powstaje po Enter lub przecinku; tekst bez żetonów jest traktowany jako jedna fraza. */
RB.pasuje = function (r, fraza) {
  const f = RB.norm(fraza);
  if (!f) return true;
  if (RB.norm(r.nazwa).includes(f)) return true;
  return r.skl.some(sk => RB.norm(sk.n).includes(f));
};
RB.wyniki = function (S) {
  const q = S.szukaj;
  return RB.widoczne(S).filter(r => {
    if (q.zakres === 'moje' && r.zrodlo !== 'moje') return false;
    if (q.zakres === 'inni' && r.zrodlo !== 'inni') return false;
    if (!q.zetony.every(z => RB.pasuje(r, z))) return false;
    if (q.tekst.trim() && !RB.pasuje(r, q.tekst)) return false;
    if (q.f.czas && r.czas > 30) return false;
    if (q.f.kcal && r.kcal > 600) return false;
    if (q.f.bialko && r.b < 30) return false;
    return true;
  });
};
RB.coWyszukane = S => S.szukaj.zetony.length > 0 || S.szukaj.tekst.trim() !== '' ||
  S.szukaj.f.czas || S.szukaj.f.kcal || S.szukaj.f.bialko;

/* Rozpoznanie linii składnika wpisanej „jak w zeszycie”. */
RB.JEDNOSTKI = ['kg', 'dag', 'g', 'l', 'ml', 'łyżki', 'łyżka', 'łyżek', 'łyżeczki', 'łyżeczka', 'szklanki', 'szklanka',
  'szt.', 'szt', 'ząbki', 'ząbek', 'puszki', 'puszka', 'opakowanie', 'pęczek'];
RB.rozpoznaj = function (linia) {
  const t = linia.trim();
  if (!t) return null;
  const m = t.match(/^(\d+(?:[.,]\d+)?|pół|szczypta)\s+(.*)$/i);
  if (!m) return { i: '', j: '', n: t };
  let reszta = m[2], j = '';
  const slowo = reszta.split(/\s+/)[0];
  if (RB.JEDNOSTKI.includes(slowo.toLowerCase())) { j = slowo; reszta = reszta.slice(slowo.length).trim(); }
  const i = m[1].toLowerCase() === 'pół' ? 0.5 : (m[1].toLowerCase() === 'szczypta' ? '' : parseFloat(m[1].replace(',', '.')));
  if (m[1].toLowerCase() === 'szczypta') { j = 'szczypta'; }
  return { i: i, j: j, n: reszta || t };
};

/* ------------------------------------------------------------ lista zakupów z planu */
RB.dzialProduktu = function (nazwa) {
  const n = RB.norm(nazwa);
  for (const r of PRZEPISY) for (const sk of r.skl) if (RB.norm(sk.n) === n) return sk.d;
  const w = SLOWNIK.find(x => RB.norm(x[0]) === n);
  return w ? w[1] : 5;
};
RB.agreguj = function (S, dni) {
  const daty = dni.map(RB.iso);
  const mapa = {};
  S.plan.filter(p => daty.includes(p.data)).forEach(p => {
    const r = RB.przepis(S, p.id);
    if (!r) return;
    r.skl.forEach(sk => {
      const klucz = RB.norm(sk.n);
      if (!mapa[klucz]) mapa[klucz] = { n: sk.n, d: sk.d, jedn: {}, zrodla: [] };
      const poz = mapa[klucz];
      const j = sk.j || '';
      poz.jedn[j] = (poz.jedn[j] || 0) + (Number(sk.i) || 0);
      if (!poz.zrodla.includes(r.nazwa)) poz.zrodla.push(r.nazwa);
    });
  });
  return Object.values(mapa).map(p => ({
    n: p.n, d: p.d, zrodla: p.zrodla, kupione: false,
    q: Object.keys(p.jedn).map(j => RB.liczba(p.jedn[j]) + (j ? ' ' + j : '')).join(' + ')
  }));
};
RB.wgDzialow = function (pozycje) {
  const grupy = DZIALY.map((nazwa, i) => ({ nazwa: nazwa, i: i, poz: [] }));
  pozycje.forEach((p, idx) => grupy[p.d].poz.push(Object.assign({ idx: idx }, p)));
  return grupy.filter(g => g.poz.length);
};

/* ------------------------------------------------------------ nawigacja */
RB.idz = function (S, ekran, zmiany) {
  S.stos.push({ ekran: S.ekran, przepis: S.przepis });
  S.ekran = ekran;
  Object.assign(S, zmiany || {});
  S.okno = null;
  RB.przewinNaGore = true;
};
RB.wroc = function (S) {
  const p = S.stos.pop();
  if (!p) { S.ekran = S.tab; return; }
  S.ekran = p.ekran;
  S.przepis = p.przepis;
  S.okno = null;
};
RB.zakladka = function (S, tab) {
  S.tab = tab; S.ekran = tab; S.stos = []; S.okno = null; RB.przewinNaGore = true;
};

/* ------------------------------------------------------------ komunikaty */
RB.pokazToast = function (S, tekst, akcja, dane) {
  S.toast = { t: tekst, akcja: akcja || null, dane: dane || null };
  clearTimeout(RB._toastTimer);
  if (!RB.scena) RB._toastTimer = setTimeout(() => { S.toast = null; RB.render(); }, 6000);
};

/* ------------------------------------------------------------ akcje na liście */
RB.dodajNaListe = function (S, skladniki, zrodlo) {
  if (!S.lista) S.lista = { zakres: null, pozycje: [] };
  let ile = 0;
  skladniki.forEach(sk => {
    const istn = S.lista.pozycje.find(p => RB.norm(p.n) === RB.norm(sk.n) && !p.kupione);
    const q = RB.ilosc(sk);
    if (istn) { istn.q = istn.q ? istn.q + (q ? ' + ' + q : '') : q; if (!istn.zrodla.includes(zrodlo)) istn.zrodla.push(zrodlo); }
    else S.lista.pozycje.push({ n: sk.n, q: q, d: sk.d, zrodla: [zrodlo], kupione: false });
    ile++;
  });
  return ile;
};

/* ------------------------------------------------------------ ikony (SVG, 24×24) */
RB.IK = {
  ksiazka: '<path d="M3 5.5c3-1.2 6-.8 9 1.2v13c-3-2-6-2.4-9-1.2zM21 5.5c-3-1.2-6-.8-9 1.2v13c3-2 6-2.4 9-1.2z"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  kalendarz: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  koszyk: '<path d="M3 10h18l-2.2 10H5.2z"/><path d="M7.5 10a4.5 4.5 0 0 1 9 0"/>',
  serce: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  minutnik: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
  plomien: '<path d="M12 3c.8 3.5 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.7 1.6-4.4 2.6-5.4.2 1.8 1 2.8 2 3 0-3 .2-5.4.9-8.1z"/>',
  kosz: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lewo: '<path d="M15 5l-7 7 7 7"/>',
  prawo: '<path d="M9 5l7 7-7 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ptaszek: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  oko: '<path d="M2.5 12s3.6-6.5 9.5-6.5S21.5 12 21.5 12s-3.6 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  zakladka: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  lodowka: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 10h12M9 5.5v2.5M9 12.5v3.5"/>',
  miska: '<path d="M3 11.5h18a9 7 0 0 1-18 0z"/><path d="M9 8c-.8-1 .8-2 0-3M12.5 8c-.8-1 .8-2 0-3M16 8c-.8-1 .8-2 0-3"/>',
  warzywa: '<path d="M12 8c-4-2.2-8.2.8-7 6 1 4.4 4 7.6 7 6 3 1.6 6-1.6 7-6 1.2-5.2-3-8.2-7-6z"/><path d="M12 8c0-2 1.2-3.6 3.5-4.5"/>',
  mieso: '<path d="M14.5 3.5a6 6 0 0 1 4.3 10.2l-6.3 2.3-2.5-2.5 2.3-6.3a6 6 0 0 1 2.2-3.7z"/><path d="M10 13.5l-4 4"/><circle cx="5" cy="18.5" r="1.8"/>',
  nabial: '<path d="M8 3h8v4l2 3v11H6V10l2-3z"/><path d="M6 10h12"/>',
  sypkie: '<path d="M4 12a8 5.5 0 0 1 16 0v7.5H4z"/><path d="M9 9.5l1 2M13 9l1 2"/>',
  przyprawy: '<path d="M8.5 9h7l1 12h-9z"/><path d="M10 4h4v5h-4z"/>',
  inne: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  kropki: '<circle cx="12" cy="5" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.7" fill="currentColor" stroke="none"/>',
  wyloguj: '<path d="M10 4H5v16h5M14.5 8l4 4-4 4M18.5 12H9.5"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-4.2 3.4-6.5 7.5-6.5s7.5 2.3 7.5 6.5"/>'
};

/* v2 (poprawka R05): słowa znane ze składników zamieniają się w żetony po spacji. */
RB.znaneSlowa = function () {
  if (RB._slowa) return RB._slowa;
  const zb = new Set();
  PRZEPISY.forEach(r => r.skl.forEach(sk => RB.norm(sk.n).split(/\s+/).forEach(w => { if (w.length >= 3) zb.add(w); })));
  SLOWNIK.forEach(x => RB.norm(x[0]).split(/\s+/).forEach(w => { if (w.length >= 3) zb.add(w); }));
  RB._slowa = zb;
  return zb;
};
RB.ik = function (nazwa, rozmiar, kolor, wypelnij) {
  const r = rozmiar || 24;
  const fill = wypelnij ? (kolor || 'currentColor') : 'none';
  return `<svg width="${r}" height="${r}" viewBox="0 0 24 24" fill="${fill}" stroke="${kolor || 'currentColor'}" ` +
    `stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RB.IK[nazwa]}</svg>`;
};
RB.IK_DZIALU = ['warzywa', 'mieso', 'nabial', 'sypkie', 'przyprawy', 'inne'];
