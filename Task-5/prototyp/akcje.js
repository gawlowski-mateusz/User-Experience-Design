/* RecipeBox – makieta elektroniczna: akcje, obsługa zdarzeń, sceny do zrzutów ekranu. */
'use strict';

const TABY = ['ksiazka', 'szukaj', 'plan', 'lista'];
const A = {};
const P = {};

/* ------------------------------------------------------------ render */
RB.render = function () {
  const S = RB.S;
  const root = document.getElementById('app');
  const stary = document.getElementById('ekran');
  const przewiniecie = stary ? stary.scrollTop : 0;
  const akt = document.activeElement;
  const fokus = akt && akt.id ? { id: akt.id, s: akt.selectionStart, e: akt.selectionEnd } : null;

  const tabowy = TABY.includes(S.ekran);
  let html = E.status() + `<div class="ekran" id="ekran">${E[S.ekran](S)}</div>`;
  if (S.ekran === 'ksiazka') html += E.ksiazkaFab(S);
  if (tabowy) html += E.nav(S);
  html += E.okno(S) + E.toast(S);
  root.className = 'phone' + (S.duze ? ' duze' : '');
  root.innerHTML = html;

  const nowy = document.getElementById('ekran');
  nowy.scrollTop = RB.przewinNaGore ? 0 : przewiniecie;
  RB.przewinNaGore = false;

  const doFokusu = RB.fokusNa ? { id: RB.fokusNa, s: null } : fokus;
  RB.fokusNa = null;
  if (doFokusu) {
    const el = document.getElementById(doFokusu.id);
    if (el) {
      el.focus({ preventScroll: true });
      try { if (doFokusu.s !== null && doFokusu.s !== undefined) el.setSelectionRange(doFokusu.s, doFokusu.e); } catch (err) { /* pole e-mail */ }
    }
  }
  if (RB.poRenderze) { const f = RB.poRenderze; RB.poRenderze = null; f(); }
};

/* ------------------------------------------------------------ konto */
A.wroc = S => RB.wroc(S);
A.doRejestracji = S => RB.idz(S, 'rejestracja');
A.doLogowania = S => RB.idz(S, 'logowanie');
A.pokazHaslo = S => { S.rej.pokaz = !S.rej.pokaz; RB.fokusNa = 'rej-haslo'; };
A.utworzKonto = S => {
  const b = {};
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.rej.email)) b.email = 'Wpisz adres e-mail, np. jan@poczta.pl.';
  if (S.rej.haslo.length < 8 || !/\d/.test(S.rej.haslo)) b.haslo = 'Hasło nie spełnia wymagań wypisanych powyżej.';
  S.rej.bledy = b;
  if (Object.keys(b).length) return;
  S.konto = 'nowe'; S.plan = []; S.lista = null;
  RB.zakladka(S, 'ksiazka');
  RB.pokazToast(S, 'Konto utworzone. Witaj w RecipeBox!');
};
A.zaloguj = S => { S.konto = 'demo'; RB.zakladka(S, 'ksiazka'); RB.pokazToast(S, 'Witaj ponownie!'); };
A.niePamietam = S => RB.pokazToast(S, 'Ta funkcja nie jest jeszcze dostępna.');
A.profil = S => RB.idz(S, 'profil');
A.wyloguj = S => { S.konto = null; S.ekran = 'start'; S.stos = []; RB.przewinNaGore = true; };
A.pora = (S, d) => {
  const wszystkie = ['Śniadanie', 'Drugie śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja'];
  const ma = S.pory.includes(d.v);
  if (ma && S.pory.length === 1) { RB.pokazToast(S, 'Zostaw co najmniej jeden posiłek.'); return; }
  S.pory = wszystkie.filter(p => (p === d.v ? !ma : S.pory.includes(p)));
};
A.litery = (S, d) => { S.duze = d.v === '1'; };

/* ------------------------------------------------------------ nawigacja */
A.tab = (S, d) => RB.zakladka(S, d.t);
A.przekladka = (S, d) => { S.przekladka = d.v; };
A.otworz = (S, d) => { RB.idz(S, 'przepis', { przepis: d.id }); S.btw = false; };
A.dopisz = S => {
  S.form = { nazwa: '', rodzaj: '', czas: '', porcje: '', kcal: '', skl: [''], kroki: '', widok: 'ja', bledy: {} };
  RB.idz(S, 'dopisz');
};
A.szukajInnych = S => { RB.zakladka(S, 'szukaj'); S.szukaj.zakres = 'inni'; };
A.zamknijOkno = S => { S.okno = null; };
A.nic = () => false;

/* ------------------------------------------------------------ przepis */
A.ulub = (S, d) => {
  const r = RB.przepis(S, d.id || S.przepis);
  r.ulub = !r.ulub;
  RB.pokazToast(S, r.ulub ? 'Dodano do ulubionych' : 'Usunięto z ulubionych');
};
A.btw = S => { S.btw = !S.btw; };
A.skladnikNaListe = (S, d) => {
  const r = RB.przepis(S, S.przepis), sk = r.skl[+d.i];
  const kopia = S.lista ? JSON.parse(JSON.stringify(S.lista)) : null;
  RB.dodajNaListe(S, [sk], r.nazwa);
  RB.pokazToast(S, `Dodano na listę: ${sk.n}`, 'Cofnij', { typ: 'lista', kopia: kopia });
};
A.naListe = S => {
  const r = RB.przepis(S, S.przepis);
  const kopia = S.lista ? JSON.parse(JSON.stringify(S.lista)) : null;
  const n = RB.dodajNaListe(S, r.skl, r.nazwa);
  RB.pokazToast(S, `Dodano ${n} ${RB.odmiana(n, 'produkt', 'produkty', 'produktów')} na listę`, 'Cofnij', { typ: 'lista', kopia: kopia });
};
A.doPlanu = S => { S.okno = { typ: 'doPlanu', data: null, pora: S.pory.includes('Obiad') ? 'Obiad' : S.pory[0] }; };
A.doPlanuDzien = (S, d) => { S.okno.data = d.data; };
A.doPlanuPora = (S, d) => { S.okno.pora = d.v; };
A.doPlanuTak = S => {
  const o = S.okno;
  S.plan = S.plan.filter(x => !(x.data === o.data && x.pora === o.pora));
  S.plan.push({ data: o.data, pora: o.pora, id: S.przepis });
  S.okno = null;
  RB.pokazToast(S, `Dodano do planu: ${RB.krotko(RB.zIso(o.data))}, ${o.pora.toLowerCase()}`);
};
A.przepisz = S => {
  const r = RB.przepis(S, S.przepis);
  const kopia = JSON.parse(JSON.stringify(r));
  kopia.id = r.id + '-kopia'; kopia.zrodlo = 'moje'; kopia.oryginal = r.autor; kopia.demo = false; delete kopia.autor;
  S.przepisy.unshift(kopia);
  S.przepisane = S.przepisane || {};
  S.przepisane[r.id] = kopia.id;
  RB.pokazToast(S, 'Przepisano do Twojej książki', 'Otwórz', { typ: 'otworz', id: kopia.id });
};
A.menuPrzepisu = (S, d, ev, el) => { S.okno = { typ: 'menuPrzepisu', y: 70, r: 12 }; };
A.edytuj = S => { S.okno = null; RB.pokazToast(S, 'Edycja przepisu działa jak „Dopisz przepis”.'); };
A.usunPrzepis = S => {
  const r = RB.przepis(S, S.przepis), idx = S.przepisy.indexOf(r);
  S.przepisy.splice(idx, 1); S.okno = null; RB.wroc(S);
  RB.pokazToast(S, `Usunięto przepis „${r.nazwa}”`, 'Cofnij', { typ: 'przepis', r: r, idx: idx });
};

/* ------------------------------------------------------------ gotowanie */
A.gotuj = S => { S.cook = { id: S.przepis, krok: 0, minutnik: null }; RB.idz(S, 'gotuje'); };
A.krokDalej = S => { if (S.cook.krok < RB.przepis(S, S.cook.id).kroki.length - 1) S.cook.krok++; };
A.krokWstecz = S => { if (S.cook.krok > 0) S.cook.krok--; };
A.minutnik = S => {
  const k = RB.przepis(S, S.cook.id).kroki[S.cook.krok];
  S.cook.minutnik = { koniec: Date.now() + k.min * 60000 };
};
A.minutnikStop = S => { S.cook.minutnik = null; };
A.gotujZamknij = S => { S.cook = null; RB.wroc(S); };
A.gotujKoniec = S => { S.ekran = 'koniec'; };
A.ulubKoniec = S => { RB.przepis(S, S.cook.id).ulub = true; RB.pokazToast(S, 'Dodano do ulubionych'); };
A.wrocDoPrzepisu = S => { S.cook = null; S.ekran = 'przepis'; RB.przewinNaGore = true; };

/* ------------------------------------------------------------ dopisywanie przepisu */
A.fRodzaj = (S, d) => { S.form.rodzaj = d.v; };
A.fDodajSkl = S => { S.form.skl.push(''); RB.fokusNa = 'skl-' + (S.form.skl.length - 1); };
A.fWidok = (S, d) => { S.form.widok = d.v; };
A.fZapisz = S => {
  const f = S.form, b = {};
  const skl = f.skl.map(RB.rozpoznaj).filter(Boolean);
  const kroki = f.kroki.split('\n').map(x => x.trim()).filter(Boolean);
  if (!f.nazwa.trim()) b.nazwa = 'Wpisz nazwę przepisu.';
  if (!f.rodzaj) b.rodzaj = 'Wybierz rodzaj dania.';
  if (!skl.length) b.skl = 'Dodaj co najmniej jeden składnik.';
  if (!kroki.length) b.kroki = 'Dodaj co najmniej jeden krok.';
  f.bledy = b;
  if (Object.keys(b).length) {
    RB.poRenderze = () => { const el = document.querySelector('.blad'); if (el) el.scrollIntoView({ block: 'center' }); };
    return;
  }
  const r = {
    id: 'wlasny-' + Date.now(), nazwa: f.nazwa.trim(), rodzaj: f.rodzaj, czas: +f.czas || null, porcje: +f.porcje || null,
    kcal: +f.kcal || null, b: null, t: null, w: null, zrodlo: f.widok === 'inni' ? 'moje' : 'moje', publiczny: f.widok === 'inni',
    ulub: false, demo: false,
    skl: skl.map(p => ({ i: p.i, j: p.j, n: p.n, d: RB.dzialProduktu(p.n) })), kroki: kroki.map(t => ({ t: t, p: [], min: null }))
  };
  S.przepisy.unshift(r);
  S.form = null; S.przekladka = 'Wszystkie';
  RB.wroc(S); RB.przewinNaGore = true;
  RB.pokazToast(S, `Zapisano przepis „${r.nazwa}”`);
};

/* ------------------------------------------------------------ szukanie */
A.usunZeton = (S, d) => { S.szukaj.zetony.splice(+d.i, 1); };
A.filtr = (S, d) => { S.szukaj.f[d.f] = !S.szukaj.f[d.f]; };
A.zakres = (S, d) => { S.szukaj.zakres = d.v; };
A.wyczyscSzukaj = S => { S.szukaj = { tekst: '', zetony: [], f: { czas: false, kcal: false, bialko: false }, zakres: 'wszystkie' }; };

/* ------------------------------------------------------------ plan */
A.planPrev = S => { S.planOffset--; };
A.planNext = S => { S.planOffset++; };
A.planTydzien = (S, d) => { S.planOffset = +d.v; };
A.poryGotowe = S => { S.poryUstawione = true; };
A.rozdziel = S => {
  S.szukaj.tekst.trim().split(/\s+/).filter(Boolean).forEach(w => S.szukaj.zetony.push(w));
  S.szukaj.tekst = '';
};
A.dodajDoPlanu = (S, d) => { S.okno = { typ: 'wybor', data: d.data, pora: d.pora, tekst: '', zmiana: null }; };
A.wybierz = (S, d) => {
  const o = S.okno, r = RB.przepis(S, d.id);
  if (o.zmiana !== null && o.zmiana !== undefined) {
    S.plan[o.zmiana].id = d.id; S.okno = null; RB.pokazToast(S, `Zmieniono na: ${r.nazwa}`); return;
  }
  S.plan.push({ data: o.data, pora: o.pora, id: d.id });
  S.okno = null;
  RB.pokazToast(S, `Dodano: ${r.nazwa} – ${RB.krotko(RB.zIso(o.data))}, ${o.pora.toLowerCase()}`, 'Cofnij',
    { typ: 'planDodaj', wpis: S.plan[S.plan.length - 1] });
};
A.menuKartki = (S, d, ev, el) => {
  const tel = document.getElementById('app').getBoundingClientRect(), b = el.getBoundingClientRect();
  S.okno = { typ: 'menuKartki', idx: +d.idx, y: Math.round(b.bottom - tel.top), r: Math.round(tel.right - b.right) };
};
A.otworzZPlanu = (S, d) => { const w = S.plan[+d.idx]; if (RB.przepis(S, w.id)) { RB.idz(S, 'przepis', { przepis: w.id }); S.btw = false; } };
A.zmienPrzepis = S => { const w = S.plan[S.okno.idx]; S.okno = { typ: 'wybor', data: w.data, pora: w.pora, tekst: '', zmiana: S.okno.idx }; };
A.przeniesOkno = S => { S.okno = { typ: 'przenies', idx: S.okno.idx, wybrany: null }; };
A.przeniesWybierz = (S, d) => { S.okno.wybrany = d.data; };
A.przeniesTak = S => {
  const w = S.plan[S.okno.idx], stara = w.data, cel = S.okno.wybrany;
  S.plan = S.plan.filter(x => !(x !== w && x.data === cel && x.pora === w.pora));
  w.data = cel; S.okno = null;
  RB.pokazToast(S, `Przeniesiono na ${RB.krotko(RB.zIso(cel))}`, 'Cofnij', { typ: 'przenies', wpis: w, stara: stara });
};
A.usunZPlanu = S => {
  const w = S.plan[S.okno.idx]; S.plan.splice(S.okno.idx, 1); S.okno = null;
  RB.pokazToast(S, 'Usunięto z planu', 'Cofnij', { typ: 'planUsun', wpis: w });
};

/* ------------------------------------------------------------ lista zakupów */
A.zrobListe = S => { S.mam = {}; RB.idz(S, 'mamwdomu'); };
A.mamToggle = (S, d) => { S.mam[d.n] = !S.mam[d.n]; };
A.listaGotowa = S => {
  const dni = RB.zakresPlanu(S);
  const poz = RB.agreguj(S, dni).filter(p => !S.mam[p.n]);
  S.lista = { zakres: RB.opisZakresu(dni), pozycje: poz };
  S.mam = {};
  RB.zakladka(S, 'lista');
  RB.pokazToast(S, `Lista gotowa: ${poz.length} ${RB.odmiana(poz.length, 'produkt', 'produkty', 'produktów')}`);
};
A.kupione = (S, d) => { const p = S.lista.pozycje[+d.idx]; p.kupione = !p.kupione; };
A.menuListy = (S, d, ev, el) => { S.okno = { typ: 'menuListy', y: 84, r: 12 }; };
A.wyczyscOkno = S => { S.okno = { typ: 'wyczysc' }; };
A.wyczyscTak = S => {
  const kopia = JSON.parse(JSON.stringify(S.lista)); S.lista.pozycje = []; S.okno = null;
  RB.pokazToast(S, 'Lista wyczyszczona', 'Cofnij', { typ: 'lista', kopia: kopia });
};
RB.dopiszProdukt = function (S, nazwa) {
  const n = nazwa.trim();
  if (!n) return;
  if (!S.lista) S.lista = { zakres: null, pozycje: [] };
  S.lista.pozycje.push({ n: n, q: '', d: RB.dzialProduktu(n), zrodla: [], kupione: false });
  S.nowyProdukt = '';
  RB.fokusNa = 'nowy-produkt';
  RB.pokazToast(S, `Dopisano: ${n}`);
};
A.dopiszPodp = (S, d) => RB.dopiszProdukt(S, d.n);

/* ------------------------------------------------------------ komunikat z akcją */
A.toastAkcja = S => {
  const t = S.toast; S.toast = null;
  if (!t || !t.dane) return;
  const d = t.dane;
  if (d.typ === 'otworz') { RB.idz(S, 'przepis', { przepis: d.id }); S.btw = false; }
  if (d.typ === 'lista') S.lista = d.kopia;
  if (d.typ === 'planDodaj') S.plan = S.plan.filter(x => x !== d.wpis);
  if (d.typ === 'planUsun') S.plan.push(d.wpis);
  if (d.typ === 'przenies') d.wpis.data = d.stara;
  if (d.typ === 'przepis') S.przepisy.splice(d.idx, 0, d.r);
};

/* ------------------------------------------------------------ pola tekstowe */
P.rejEmail = (S, v) => { S.rej.email = v; };
P.rejHaslo = (S, v) => { S.rej.haslo = v; };
P.logEmail = (S, v) => { S.log.email = v; };
P.logHaslo = (S, v) => { S.log.haslo = v; };
P.fNazwa = (S, v) => { S.form.nazwa = v; };
P.fCzas = (S, v) => { S.form.czas = v; };
P.fPorcje = (S, v) => { S.form.porcje = v; };
P.fKcal = (S, v) => { S.form.kcal = v; };
P.fSkl = (S, v, el) => { S.form.skl[+el.dataset.i] = v; };
P.fKroki = (S, v) => { S.form.kroki = v; };
P.wyborTekst = (S, v) => { S.okno.tekst = v; };
P.nowyProdukt = (S, v) => { S.nowyProdukt = v; };
/* v1: przecinek zamienia wpisany tekst w żeton; spacja nie rozdziela składników. */
P.szukajTekst = (S, v) => {
  if (RB.v2 && v.endsWith(' ')) {
    const slowa = v.trim().split(/\s+/);
    const ostatnie = slowa[slowa.length - 1];
    if (ostatnie && RB.znaneSlowa().has(RB.norm(ostatnie))) {
      S.szukaj.zetony.push(ostatnie);
      S.szukaj.tekst = slowa.slice(0, -1).join(' ');
      return;
    }
  }
  if (v.includes(',')) {
    const czesci = v.split(',');
    czesci.slice(0, -1).map(x => x.trim()).filter(Boolean).forEach(x => S.szukaj.zetony.push(x));
    S.szukaj.tekst = czesci[czesci.length - 1].trimStart();
  } else S.szukaj.tekst = v;
};

/* ------------------------------------------------------------ zdarzenia */
RB.podlacz = function () {
  const root = document.getElementById('app');
  root.addEventListener('click', ev => {
    const el = ev.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const f = A[el.dataset.a];
    if (!f) return;
    if (f(RB.S, el.dataset, ev, el) === false) return;
    RB.render();
  });
  root.addEventListener('input', ev => {
    const el = ev.target;
    if (!el.dataset || !el.dataset.pole) return;
    P[el.dataset.pole](RB.S, el.value, el);
    RB.render();
  });
  root.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    const el = ev.target, S = RB.S;
    if (el.id === 'szukaj-pole' && S.szukaj.tekst.trim()) {
      ev.preventDefault(); S.szukaj.zetony.push(S.szukaj.tekst.trim()); S.szukaj.tekst = ''; RB.fokusNa = 'szukaj-pole'; RB.render();
    } else if (el.id && el.id.startsWith('skl-')) {
      ev.preventDefault();
      const i = +el.dataset.i; S.form.skl.splice(i + 1, 0, ''); RB.fokusNa = 'skl-' + (i + 1); RB.render();
    } else if (el.id === 'nowy-produkt') {
      ev.preventDefault(); RB.dopiszProdukt(S, S.nowyProdukt); RB.render();
    }
  });
  let startX = null;
  root.addEventListener('pointerdown', ev => { if (RB.S.ekran === 'gotuje') startX = ev.clientX; });
  root.addEventListener('pointerup', ev => {
    if (RB.S.ekran !== 'gotuje' || startX === null) return;
    const dx = ev.clientX - startX; startX = null;
    if (Math.abs(dx) < 60) return;
    if (dx < 0) A.krokDalej(RB.S); else A.krokWstecz(RB.S);
    RB.render();
  });
  setInterval(() => {
    const S = RB.S;
    if (S.ekran === 'gotuje' && S.cook && S.cook.minutnik) RB.render();
  }, 1000);
};

/* ------------------------------------------------------------ sceny (odtwarzalne stany do zrzutów ekranu) */
RB.SCENY = {
  start: S => { },
  rejestracja: S => { S.ekran = 'rejestracja'; S.rej.email = 'test01@poczta.pl'; S.rej.haslo = 'Obiad2026!'; S.rej.pokaz = true; },
  logowanie: S => { S.ekran = 'logowanie'; },
  ksiazka: S => { S.konto = 'demo'; RB.zakladka(S, 'ksiazka'); },
  'ksiazka-pusta': S => { S.konto = 'nowe'; S.plan = []; RB.zakladka(S, 'ksiazka'); },
  dopisz: S => {
    RB.SCENY.ksiazka(S); A.dopisz(S);
    Object.assign(S.form, { nazwa: 'Placki ziemniaczane', rodzaj: 'Obiad', czas: '40', porcje: '4',
      skl: ['1 kg ziemniaków', '1 cebula', '2 jajka', '3 łyżki mąki pszennej', 'szczypta soli', 'olej do smażenia'],
      kroki: 'Ziemniaki i cebulę obrać i zetrzeć na tarce.\nOdcisnąć nadmiar soku przez sitko.\nDodać jajka, mąkę i sól, wymieszać.\nSmażyć na rozgrzanym oleju z obu stron.' });
  },
  'szukaj-fraza': S => { S.konto = 'demo'; RB.zakladka(S, 'szukaj'); S.szukaj.tekst = 'makaron pieczarki'; },
  'szukaj-wyniki': S => { S.konto = 'demo'; RB.zakladka(S, 'szukaj'); S.szukaj.zetony = ['makaron', 'pieczarki']; S.szukaj.f.czas = true; S.szukaj.f.kcal = true; },
  'przepis-inni': S => { S.konto = 'demo'; RB.zakladka(S, 'szukaj'); A.otworz(S, { id: 'makaron-szpinak' }); },
  'przepis-moj': S => { RB.SCENY.ksiazka(S); A.otworz(S, { id: 'pierogi' }); },
  plan: S => { RB.SCENY.planPelny(S, true); RB.zakladka(S, 'plan'); },
  planPelny: (S, poPrzeniesieniu) => {
    S.konto = 'demo';
    const w = (data, id) => ({ data: data, pora: 'Obiad', id: id });
    /* v1: rosół zaplanowany na dziś (nd 22); v2: plan przyszłego tygodnia z niedzielnym rosołem (nd 29). */
    S.plan = [w(RB.v2 ? '2026-11-29' : '2026-11-22', 'rosol'), w('2026-11-23', 'zupa'), w('2026-11-24', 'kotlety'),
      w(poPrzeniesieniu ? '2026-11-28' : '2026-11-25', 'pierogi'), w('2026-11-26', 'spaghetti'), w('2026-11-27', 'ryba')];
    if (RB.v2) { S.pory = ['Obiad']; S.poryUstawione = true; }
  },
  'plan-pytanie': S => { S.konto = 'demo'; S.plan = []; RB.zakladka(S, 'plan'); },
  'plan-wybor': S => {
    S.konto = 'demo'; S.plan = [{ data: '2026-11-22', pora: 'Obiad', id: 'rosol' }, { data: '2026-11-23', pora: 'Obiad', id: 'zupa' }];
    RB.zakladka(S, 'plan'); A.dodajDoPlanu(S, { data: '2026-11-24', pora: 'Obiad' });
  },
  'plan-przenies': S => {
    RB.SCENY.planPelny(S, false); RB.zakladka(S, 'plan');
    const idx = S.plan.findIndex(x => x.id === 'pierogi');
    S.okno = { typ: 'przenies', idx: idx, wybrany: '2026-11-28' };
  },
  profil: S => { RB.SCENY.ksiazka(S); RB.idz(S, 'profil'); },
  mamwdomu: S => { RB.SCENY.planPelny(S, true); RB.zakladka(S, 'plan'); A.zrobListe(S); S.mam = { ziemniaki: true, jajka: true }; },
  lista: S => {
    RB.SCENY.mamwdomu(S); A.listaGotowa(S); S.toast = null;
    S.lista.pozycje.push({ n: 'papier do pieczenia', q: '', d: 5, zrodla: [], kupione: false });
    S.lista.pozycje.forEach(p => { if (['marchew', 'pietruszka', 'seler'].includes(p.n)) p.kupione = true; });
  },
  'gotuje-3': S => { RB.SCENY.ksiazka(S); A.otworz(S, { id: 'ciasto' }); A.gotuj(S); S.cook.krok = 2; },
  'gotuje-5': S => { RB.SCENY['gotuje-3'](S); S.cook.krok = 4; S.cook.minutnik = { koniec: Date.now() + (39 * 60 + 12) * 1000 + 500 }; }
};

RB.start = function () {
  const h = new URLSearchParams(location.hash.slice(1));
  RB.v2 = h.get('v') === '2';
  RB.S = RB.nowyStan();
  if (h.has('zrzut')) document.body.classList.add('zrzut');
  const scena = h.get('scena');
  if (scena && RB.SCENY[scena]) {
    RB.scena = scena;
    RB.SCENY[scena](RB.S);
    RB.S.toast = null;
  }
  RB.podlacz();
  RB.render();
  const przewin = +h.get('przewin');
  if (przewin) document.getElementById('ekran').scrollTop = przewin;
  RB.scena = null;
};

window.addEventListener('error', ev => {
  const p = document.getElementById('bledy');
  if (p) p.textContent += 'BŁĄD: ' + ev.message + ' (' + (ev.filename || '').split('/').pop() + ':' + ev.lineno + ')\n';
});
document.addEventListener('DOMContentLoaded', RB.start);
