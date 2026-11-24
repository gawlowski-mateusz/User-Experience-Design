/* RecipeBox – makieta elektroniczna: widoki W1–W9 i okna. */
'use strict';

const E = {};
const ik = RB.ik, esc = RB.esc;

function appbar(tytul, opcje) {
  const o = opcje || {};
  const wstecz = o.wstecz ? `<button class="ikbtn" data-a="wroc" aria-label="Wstecz">${ik('lewo')}</button>` : '';
  const sub = o.sub ? `<span class="sub">${esc(o.sub)}</span>` : '';
  return `<div class="appbar">${wstecz}<h1>${esc(tytul)}${sub}</h1>${o.prawo || ''}</div>`;
}

function miniatura(r, rozmiar) {
  const kolor = KOLORY_RODZAJU[r.rodzaj] || '#EEE';
  const w = rozmiar || 56;
  return `<div class="mini" style="background:${kolor};flex-basis:${w}px;height:${w}px">${ik('miska', Math.round(w * 0.55), '#8A6F5A')}</div>`;
}

const KCAL = () => RB.v2 ? ' kcal/porcja' : ' kcal';

/* v1: profil tylko pod literą „P” w nagłówku książki; v2 (R02, R09): podpisany przycisk w każdej zakładce. */
function profilBtn(tylkoV2) {
  if (RB.v2) return `<button class="btn tekst maly" data-a="profil">${ik('profil', 20)}Profil</button>`;
  return tylkoV2 ? '' : `<button class="avatar" data-a="profil" aria-label="Profil">P</button>`;
}

function metaPrzepisu(r) {
  const czesci = [];
  if (r.czas) czesci.push(`${ik('minutnik', 16)}<span>${r.czas} min</span>`);
  if (r.kcal) czesci.push(`${ik('plomien', 16)}<span>${r.kcal}${KCAL()}</span>`);
  return czesci.join('<span class="sep">·</span>');
}

function kartaPrzepisu(S, r, opcje) {
  const o = opcje || {};
  const serce = o.serce ? `<button class="ikbtn" data-a="ulub" data-id="${r.id}" aria-label="Ulubione">` +
    `${ik('serce', 22, r.ulub ? '#A8432C' : '#6B6B6B', r.ulub)}</button>` : '';
  const znaczek = o.znaczek ? (r.zrodlo === 'inni' ? '<span class="znaczek">Od innych</span>' : '<span class="znaczek moje">Moje</span>') : '';
  return `<div class="karta" data-a="otworz" data-id="${r.id}">${miniatura(r)}<div class="opis">` +
    `<div class="nazwa">${esc(r.nazwa)}</div><div class="meta">${metaPrzepisu(r)}${znaczek}</div></div>${serce}</div>`;
}

/* ------------------------------------------------------------ W1 Start, rejestracja, logowanie */
E.start = () => `<div class="start"><div class="logo">${ik('ksiazka', 56, '#A8432C')}</div>
  <h1>RecipeBox</h1><p>Twoja książka kucharska,<br>plan obiadów i lista zakupów</p>
  <div class="dol"><button class="btn pelny" data-a="doRejestracji">Utwórz konto</button>
  <button class="btn kontur" data-a="doLogowania">Mam konto – zaloguj się</button></div></div>`;

E.rejestracja = S => {
  const f = S.rej, h = f.haslo;
  const w1 = h.length >= 8, w2 = /\d/.test(h);
  const li = (ok, t) => `<li class="${ok ? 'ok' : ''}">${ik(ok ? 'ptaszek' : 'x', 16)}${t}</li>`;
  return appbar('Utwórz konto', { wstecz: true }) + `<div class="tresc">
    <div class="pole"><label for="rej-email">E-mail</label>
      <input class="input" id="rej-email" type="email" data-pole="rejEmail" value="${esc(f.email)}" placeholder="np. jan@poczta.pl">
      ${f.bledy.email ? `<div class="blad">${f.bledy.email}</div>` : ''}</div>
    <div class="pole"><label for="rej-haslo">Hasło</label>
      <div class="haslo"><input class="input" id="rej-haslo" type="${f.pokaz ? 'text' : 'password'}" data-pole="rejHaslo" value="${esc(h)}">
      <button class="ikbtn" data-a="pokazHaslo" aria-label="Pokaż hasło">${ik('oko', 22, '#6B6B6B')}</button></div>
      <ul class="wymogi">${li(w1, 'co najmniej 8 znaków')}${li(w2, 'co najmniej jedna cyfra')}</ul>
      ${f.bledy.haslo ? `<div class="blad">${f.bledy.haslo}</div>` : ''}</div>
    <button class="btn pelny" data-a="utworzKonto">Utwórz konto</button></div>`;
};

E.logowanie = S => appbar('Zaloguj się', { wstecz: true }) + `<div class="tresc">
    <div class="pole"><label for="log-email">E-mail</label>
      <input class="input" id="log-email" type="email" data-pole="logEmail" value="${esc(S.log.email)}"></div>
    <div class="pole"><label for="log-haslo">Hasło</label>
      <input class="input" id="log-haslo" type="password" data-pole="logHaslo" value="${esc(S.log.haslo)}"></div>
    <button class="btn pelny" data-a="zaloguj">Zaloguj się</button>
    <p style="text-align:center"><button class="lacze" data-a="niePamietam">Nie pamiętam hasła</button></p></div>`;

/* ------------------------------------------------------------ W2 Moja książka */
const PRZEKLADKI = [['Wszystkie', null], ['Zupy', 'Zupa'], ['Obiady', 'Obiad'], ['Desery', 'Deser'],
  ['Śniadania', 'Śniadanie'], ['Kolacje', 'Kolacja'], ['Ulubione', 'ulub']];

E.ksiazka = S => {
  const moje = RB.moje(S);
  const prawo = profilBtn(false);
  if (!moje.length) {
    return appbar('Moja książka', { prawo: prawo }) + `<div class="tresc"><div class="pusty">
      <div class="ik">${ik('ksiazka', 44, '#A8432C')}</div><h2>Twoja książka jest pusta</h2>
      <p>Dopisz pierwszy przepis z zeszytu albo poszukaj przepisów od innych.</p>
      <button class="btn pelny" data-a="dopisz">${ik('plus', 20)}Dopisz przepis</button>
      <button class="btn kontur" data-a="szukajInnych">${ik('lupa', 20)}Szukaj przepisów od innych</button></div></div>`;
  }
  const filtr = PRZEKLADKI.find(p => p[0] === S.przekladka)[1];
  const lista = moje.filter(r => !filtr || (filtr === 'ulub' ? r.ulub : r.rodzaj === filtr));
  const chips = PRZEKLADKI.map(p => `<button class="chip ${S.przekladka === p[0] ? 'akt' : ''}" data-a="przekladka" data-v="${p[0]}">` +
    `${p[1] === 'ulub' ? ik('serce', 16) : (p[1] ? `<span class="kropka" style="background:${KOLORY_RODZAJU[p[1]]}"></span>` : '')}${p[0]}</button>`).join('');
  return appbar('Moja książka', { prawo: prawo }) + `<div class="tresc z-nav"><div class="chips">${chips}</div>
    ${lista.map(r => kartaPrzepisu(S, r, { serce: true })).join('') || '<p class="pusty">Brak przepisów w tej grupie.</p>'}</div>`;
};
E.ksiazkaFab = S => RB.moje(S).length ?
  `<button class="btn pelny fab" data-a="dopisz">${ik('plus', 20)}Dopisz przepis</button>` : '';

/* ------------------------------------------------------------ W3 Karta przepisu */
E.przepis = S => {
  const r = RB.przepis(S, S.przepis);
  if (!r) return appbar('Przepis', { wstecz: true });
  let prawo = '';
  if (r.zrodlo === 'moje') {
    prawo = `<button class="ikbtn" data-a="ulub" data-id="${r.id}" aria-label="Ulubione">${ik('serce', 24, r.ulub ? '#A8432C' : '#222', r.ulub)}</button>` +
      `<button class="ikbtn" data-a="menuPrzepisu" aria-label="Więcej">${ik('kropki')}</button>`;
  }
  let autor = '';
  if (r.zrodlo === 'inni') {
    const kopia = S.przepisane && S.przepisane[r.id];
    autor = `<div class="autor"><div>Przepis od: <b>${esc(r.autor)}</b></div>` + (kopia ?
      `<div style="display:flex;align-items:center;gap:6px;color:#2E7D32;font-weight:600">${ik('ptaszek', 20)}W Twojej książce</div>` :
      `<button class="btn kontur maly" data-a="przepisz">${ik('zakladka', 18)}Przepisz do mojej książki</button>`) + '</div>';
  } else if (r.oryginal) {
    autor = `<div class="autor"><div>Przepisane od: <b>${esc(r.oryginal)}</b>. Zmiany w tej kopii nie wpływają na oryginał.</div></div>`;
  }
  const porcje = r.porcje ? `<span>${r.porcje} ${RB.odmiana(r.porcje, 'porcja', 'porcje', 'porcji')}</span>` : '';
  const siatka = `<div class="btw"><div><b>${r.b} g</b>białko</div><div><b>${r.t} g</b>tłuszcze</div><div><b>${r.w} g</b>węglowodany</div></div>`;
  let btw = '';
  if (r.b != null && RB.v2) btw = `<span class="etykieta">Wartości odżywcze na porcję</span>${siatka}`;
  else if (r.b != null) btw = `<button class="rozwin" data-a="btw"><span>Wartości odżywcze</span>${ik(S.btw ? 'x' : 'prawo', 20)}</button>` + (S.btw ? siatka : '');
  const skl = r.skl.map((sk, i) => `<div class="skladnik"><span class="n">${esc(sk.n)}</span><span class="q">${esc(RB.ilosc(sk))}</span>` +
    `<button class="ikbtn" data-a="skladnikNaListe" data-i="${i}" aria-label="Dodaj na listę">${ik('koszyk', 22, '#A8432C')}</button></div>`).join('');
  const kroki = r.kroki.map(k => `<li>${esc(k.t)}</li>`).join('');
  return appbar(r.nazwa, { wstecz: true, prawo: prawo }) + `<div class="tresc">
    <div class="zdjecie" style="background:${KOLORY_RODZAJU[r.rodzaj]}">${ik('miska', 72, '#8A6F5A')}</div>
    <div class="meta-duze"><span>${ik('minutnik', 20)}${r.czas} min</span><span>${ik('plomien', 20)}${r.kcal}${KCAL()}</span>${porcje}</div>
    ${autor}${btw}<h2>Składniki (${r.skl.length})</h2>${skl}<h2>Kroki (${r.kroki.length})</h2><ol class="kroki">${kroki}</ol></div>
    <div class="akcje"><button class="btn pelny" data-a="gotuj">Gotuję krok po kroku</button>
    <div class="rzad"><button class="btn kontur" data-a="doPlanu">${ik('kalendarz', 20)}Do planu</button>
    <button class="btn kontur" data-a="naListe">${ik('koszyk', 20)}Na listę</button></div></div>`;
};

/* ------------------------------------------------------------ W4 Dopisz przepis */
E.dopisz = S => {
  const f = S.form, b = f.bledy || {};
  const rodzaje = ['Śniadanie', 'Zupa', 'Obiad', 'Deser', 'Kolacja'].map(x =>
    `<button class="chip ${f.rodzaj === x ? 'akt' : ''}" data-a="fRodzaj" data-v="${x}">${x}</button>`).join('');
  const skl = f.skl.map((t, i) => {
    const p = RB.rozpoznaj(t);
    let rozp = '';
    if (p && (p.i !== '' || p.j)) rozp = `<div class="rozpoznane">ilość: <b>${esc(RB.ilosc(p) || p.j)}</b> · produkt: <b>${esc(p.n)}</b></div>`;
    else if (p) rozp = `<div class="rozpoznane">produkt: <b>${esc(p.n)}</b></div>`;
    return `<input class="input notatka" id="skl-${i}" data-pole="fSkl" data-i="${i}" value="${esc(t)}" placeholder="np. 3 łyżki mąki">${rozp || '<div style="height:8px"></div>'}`;
  }).join('');
  const lkrokow = f.kroki.split('\n').filter(x => x.trim()).length;
  const blad = k => b[k] ? `<div class="blad">${b[k]}</div>` : '';
  return appbar('Dopisz przepis', { wstecz: true }) + `<div class="tresc">
    <div class="pole"><label for="f-nazwa">Nazwa</label><input class="input" id="f-nazwa" data-pole="fNazwa" value="${esc(f.nazwa)}">${blad('nazwa')}</div>
    <div class="pole"><span class="etykieta">Rodzaj dania</span><div class="chips">${rodzaje}</div>${blad('rodzaj')}</div>
    <div class="rzad" style="align-items:flex-end">
      <div class="pole"><label for="f-czas">Czas (min)</label><input class="input" id="f-czas" inputmode="numeric" data-pole="fCzas" value="${esc(f.czas)}"></div>
      <div class="pole"><label for="f-porcje">Porcje</label><input class="input" id="f-porcje" inputmode="numeric" data-pole="fPorcje" value="${esc(f.porcje)}"></div>
      <div class="pole"><label for="f-kcal">kcal/porcja (opcjonalnie)</label><input class="input" id="f-kcal" inputmode="numeric" data-pole="fKcal" value="${esc(f.kcal)}"></div>
    </div>
    <div class="pole"><span class="etykieta">Składniki – pisz jak w zeszycie, jeden w linijce</span>${skl}
      <button class="btn tekst" data-a="fDodajSkl">${ik('plus', 18)}kolejny składnik</button>${blad('skl')}</div>
    <div class="pole"><label for="f-kroki">Kroki (Enter = nowy krok)</label>
      <textarea class="input" id="f-kroki" data-pole="fKroki">${esc(f.kroki)}</textarea>
      <div class="rozpoznane">${lkrokow} ${RB.odmiana(lkrokow, 'krok', 'kroki', 'kroków')}</div>${blad('kroki')}</div>
    <div class="pole"><span class="etykieta">Kto widzi przepis?</span><div class="segment">
      <button class="${f.widok === 'ja' ? 'akt' : ''}" data-a="fWidok" data-v="ja">Tylko dla mnie</button>
      <button class="${f.widok === 'inni' ? 'akt' : ''}" data-a="fWidok" data-v="inni">Pokaż innym</button></div></div>
    </div><div class="akcje"><button class="btn pelny" data-a="fZapisz">Zapisz przepis</button></div>`;
};

/* ------------------------------------------------------------ W5 Szukaj */
E.szukaj = S => {
  const q = S.szukaj;
  const zetony = q.zetony.map((z, i) => `<button class="chip akt" data-a="usunZeton" data-i="${i}">${esc(z)}<span class="x">×</span></button>`).join('');
  const filtry = [['czas', 'minutnik', 'do 30 min'], ['kcal', 'plomien', 'do 600' + KCAL()], ['bialko', null, 'białko 30 g+']].map(f =>
    `<button class="chip ${q.f[f[0]] ? 'akt' : ''}" data-a="filtr" data-f="${f[0]}">${f[1] ? ik(f[1], 16) : ''}${f[2]}</button>`).join('');
  const zakres = [['wszystkie', 'Wszystkie'], ['moje', 'Moje'], ['inni', 'Od innych']].map(z =>
    `<button class="${q.zakres === z[0] ? 'akt' : ''}" data-a="zakres" data-v="${z[0]}">${z[1]}</button>`).join('');
  const wyn = RB.wyniki(S);
  let lista;
  if (!wyn.length) {
    const slowa = q.tekst.trim().split(/\s+/).filter(Boolean);
    const podpowiedz = RB.v2 && slowa.length > 1 ?
      `<p>Szukasz kilku składników? Oddziel je przecinkiem.</p><button class="btn pelny" data-a="rozdziel">Szukaj osobno: ${esc(slowa.join(', '))}</button><div style="height:10px"></div>` :
      '<p>Zmień składniki albo filtry.</p>';
    lista = `<div class="pusty"><div class="ik">${ik('lodowka', 44, '#6B6B6B')}</div><h2>Brak pasujących przepisów</h2>
      ${podpowiedz}<button class="btn kontur" data-a="wyczyscSzukaj">Wyczyść wszystko</button></div>`;
  } else {
    const naglowek = RB.coWyszukane(S) ? `${wyn.length} ${RB.odmiana(wyn.length, 'przepis', 'przepisy', 'przepisów')}` :
      `Wszystkie przepisy (${wyn.length})`;
    lista = `<span class="etykieta">${naglowek}</span>` + wyn.map(r => kartaPrzepisu(S, r, { znaczek: true })).join('');
  }
  const podp = RB.v2 ? 'Nazwa dania lub składniki' : 'Co masz w lodówce?';
  return appbar('Szukaj', { prawo: profilBtn(true) }) + `<div class="tresc z-nav">
    <div class="szukajka">${ik('lupa', 22, '#6B6B6B')}${zetony}
      <input id="szukaj-pole" data-pole="szukajTekst" value="${esc(q.tekst)}" placeholder="${podp}" autocomplete="off"></div>
    <div class="chips">${filtry}</div><div class="segment">${zakres}</div>${lista}</div>`;
};

/* ------------------------------------------------------------ W6 Plan tygodnia */
E.plan = S => {
  const dni = RB.zakresPlanu(S);
  const dzisIso = RB.iso(DZIS);
  const dniHtml = dni.map(d => {
    const iso = RB.iso(d);
    const pory = S.pory.map(p => {
      const idx = S.plan.findIndex(x => x.data === iso && x.pora === p);
      if (idx >= 0) {
        const r = RB.przepis(S, S.plan[idx].id);
        return `<div class="pora"><span class="p">${p}</span><div class="kartka" data-a="otworzZPlanu" data-idx="${idx}">` +
          `<span class="n">${esc(r ? r.nazwa : '(przepis usunięty)')}</span>` +
          `<button class="ikbtn" data-a="menuKartki" data-idx="${idx}" aria-label="Więcej">${ik('kropki', 20)}</button></div></div>`;
      }
      return `<div class="pora"><span class="p">${p}</span><button class="dodaj-pora" data-a="dodajDoPlanu" data-data="${iso}" data-pora="${p}">+ dodaj</button></div>`;
    }).join('');
    const naz = RB.dlugo(d);
    return `<div class="dzien"><h3>${naz.charAt(0).toUpperCase() + naz.slice(1)}${iso === dzisIso ? '<span class="dzis">dziś</span>' : ''}</h3>${pory}</div>`;
  }).join('');
  let etyk = S.planOffset === 0 ? 'najbliższe 7 dni' : (S.planOffset > 0 ? 'kolejne 7 dni' : 'wcześniejsze dni');
  let tydzien = '', pytanie = '';
  if (RB.v2) {
    etyk = S.planOffset === 0 ? 'ten tydzień' : (S.planOffset === 1 ? 'następny tydzień' : (S.planOffset > 1 ? 'za ' + S.planOffset + ' tygodnie' : 'poprzedni tydzień'));
    tydzien = `<div class="segment"><button class="${S.planOffset === 0 ? 'akt' : ''}" data-a="planTydzien" data-v="0">Ten tydzień</button>` +
      `<button class="${S.planOffset === 1 ? 'akt' : ''}" data-a="planTydzien" data-v="1">Następny tydzień</button></div>`;
    if (!S.poryUstawione) {
      const opcje = ['Śniadanie', 'Drugie śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja'].map(p =>
        `<button class="chip ${S.pory.includes(p) ? 'akt' : ''}" data-a="pora" data-v="${p}">${p}</button>`).join('');
      pytanie = `<div class="autor" style="background:var(--card)"><b>Które posiłki chcesz planować?</b>
        <div class="chips" style="flex-wrap:wrap">${opcje}</div><button class="btn pelny maly" data-a="poryGotowe">Gotowe</button>
        <small style="color:var(--mute)">Zmienisz to później w Profilu.</small></div>`;
    }
  }
  return appbar('Plan tygodnia', { prawo: profilBtn(true) }) + `<div class="tresc">${pytanie}${tydzien}
    <div class="zakres"><button class="ikbtn" data-a="planPrev" aria-label="Wcześniej">${ik('lewo')}</button>
      <div class="t">${RB.opisZakresu(dni)}<small>${etyk}</small></div>
      <button class="ikbtn" data-a="planNext" aria-label="Dalej">${ik('prawo')}</button></div>${dniHtml}</div>
    <div class="akcje"><button class="btn pelny" data-a="zrobListe">${ik('koszyk', 20)}Zrób listę zakupów</button></div>`;
};

/* ------------------------------------------------------------ W7 Co masz w domu? i lista zakupów */
function wierszProduktu(p, akcja, zaznaczony, klasa) {
  const zrodla = p.zrodla && p.zrodla.length ? `<span class="zrodla">${esc(p.zrodla.join(', '))}</span>` : '';
  return `<div class="produkt ${zaznaczony ? 'on' : ''} ${klasa || ''}" data-a="${akcja}" data-idx="${p.idx}" data-n="${esc(p.n)}">` +
    `<span class="pole-wyb">${zaznaczony ? ik('ptaszek', 18, '#fff') : ''}</span>` +
    `<span class="n">${esc(p.n.charAt(0).toUpperCase() + p.n.slice(1))}${zrodla}</span><span class="q">${esc(p.q)}</span></div>`;
}

E.mamwdomu = S => {
  const dni = RB.zakresPlanu(S);
  const poz = RB.agreguj(S, dni);
  const ile = poz.filter(p => !S.mam[p.n]).length;
  const posilki = S.plan.filter(p => dni.map(RB.iso).includes(p.data)).length;
  /* v2 (R15): zamiast pola wyboru przycisk „Mam” – produkt, który jest w domu, zostaje przekreślony. */
  const wierszMam = p => {
    const mam = !!S.mam[p.n];
    const zrodla = p.zrodla.length ? `<span class="zrodla">${esc(p.zrodla.join(', '))}</span>` : '';
    return `<div class="produkt ${mam ? 'kupione' : ''}"><span class="n">${esc(p.n.charAt(0).toUpperCase() + p.n.slice(1))}${zrodla}</span>` +
      `<span class="q">${esc(p.q)}</span><button class="chip ${mam ? 'akt' : ''}" data-a="mamToggle" data-n="${esc(p.n)}">` +
      `${mam ? ik('ptaszek', 16) : ''}Mam</button></div>`;
  };
  const grupy = RB.wgDzialow(poz).map(g => `<div class="dzial"><h3>${ik(RB.IK_DZIALU[g.i], 20)}${g.nazwa}</h3>` +
    g.poz.map(p => RB.v2 ? wierszMam(p) : wierszProduktu(p, 'mamToggle', !!S.mam[p.n])).join('') + '</div>').join('');
  const opis = RB.v2 ? 'Dotknij „Mam” przy produktach, które są w domu – nie trafią na listę.' :
    'Zaznacz produkty, które masz w domu – nie trafią na listę.';
  return appbar('Co masz w domu?', { wstecz: true }) + `<div class="tresc">
    <p style="margin:0 0 6px">${opis}</p>
    <span class="etykieta">Plan: ${RB.opisZakresu(dni)} · ${posilki} ${RB.odmiana(posilki, 'posiłek', 'posiłki', 'posiłków')}</span>
    ${grupy || '<div class="pusty"><h2>W planie nie ma jeszcze posiłków</h2></div>'}</div>
    <div class="akcje"><button class="btn pelny" data-a="listaGotowa" ${ile ? '' : 'disabled'}>Zrób listę (${ile} ${RB.odmiana(ile, 'produkt', 'produkty', 'produktów')})</button></div>`;
};

E.lista = S => {
  const prawo = profilBtn(true) + `<button class="ikbtn" data-a="menuListy" aria-label="Więcej">${ik('kropki')}</button>`;
  const poz = S.lista ? S.lista.pozycje : [];
  if (!poz.length) {
    return appbar('Lista zakupów', { prawo: prawo }) + `<div class="tresc"><div class="pusty"><div class="ik">${ik('koszyk', 44, '#A8432C')}</div>
      <h2>Lista jest pusta</h2><p>Zrób listę z planu tygodnia albo dodaj składniki z przepisu.</p>
      <button class="btn pelny" data-a="zrobListe">Zrób listę z planu</button></div></div>` + dopisz(S);
  }
  const kupione = poz.filter(p => p.kupione).length;
  const grupy = RB.wgDzialow(poz).map(g => `<div class="dzial"><h3>${ik(RB.IK_DZIALU[g.i], 20)}${g.nazwa}</h3>` +
    g.poz.map(p => wierszProduktu(p, 'kupione', p.kupione, p.kupione ? 'kupione' : '')).join('') + '</div>').join('');
  return appbar('Lista zakupów', { prawo: prawo }) + `<div class="tresc">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <span class="etykieta" style="margin:0">${S.lista.zakres ? 'z planu ' + esc(S.lista.zakres) : 'lista własna'}</span>
      <span class="licznik">${ik('koszyk', 18)}W koszyku: ${kupione} z ${poz.length}</span></div>${grupy}</div>` + dopisz(S);
};

function dopisz(S) {
  const t = RB.norm(S.nowyProdukt);
  const podp = t.length >= 2 ? SLOWNIK.filter(x => x[0].startsWith(t)).slice(0, 3) : [];
  const lista = podp.length ? `<div class="podpowiedzi">${podp.map(x => `<button data-a="dopiszPodp" data-n="${esc(x[0])}">${esc(x[0])}</button>`).join('')}</div>` : '';
  return `<div class="dopisz">${lista}<input class="input" id="nowy-produkt" data-pole="nowyProdukt" value="${esc(S.nowyProdukt)}" placeholder="+ Dopisz produkt…" autocomplete="off"></div>`;
}

/* ------------------------------------------------------------ W8 Gotuję */
E.gotuje = S => {
  const r = RB.przepis(S, S.cook.id), i = S.cook.krok, n = r.kroki.length, krok = r.kroki[i];
  const pozostalo = S.cook.minutnik ? Math.max(0, S.cook.minutnik.koniec - Date.now()) : 0;
  const mmss = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const chip = S.cook.minutnik ? `<span class="minutnik-chip">${ik('minutnik', 16)}${mmss(pozostalo)}</span>` : '';
  const potrzebne = krok.p.length ? `<div class="potrzebne"><span class="etykieta">Potrzebujesz:</span>` +
    krok.p.map(j => `<div>• ${esc(r.skl[j].n)} ${esc(RB.ilosc(r.skl[j]))}</div>`).join('') + '</div>' : '';
  let minutnik = '';
  if (krok.min) {
    minutnik = S.cook.minutnik ?
      `<div style="padding:8px 16px"><button class="btn kontur" data-a="minutnikStop">${ik('minutnik', 22)}Minutnik ${mmss(pozostalo)} – zatrzymaj</button></div>` :
      `<div style="padding:8px 16px"><button class="btn kontur" data-a="minutnik">${ik('minutnik', 22)}Włącz minutnik ${String(krok.min).padStart(2, '0')}:00</button></div>`;
  }
  const ostatni = i === n - 1;
  return `<div class="gotuje" id="gotuje">
    <div class="gora"><div style="display:flex;align-items:center;gap:6px">
      <button class="ikbtn" data-a="gotujZamknij" aria-label="Zamknij">${ik('x')}</button>
      <span style="flex:1;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Gotuję: ${esc(r.nazwa)}</span>${chip}</div>
      <div class="nr">Krok ${i + 1} z ${n}</div><div class="postep"><div style="width:${Math.round((i + 1) / n * 100)}%"></div></div></div>
    <div class="krok-tekst">${esc(krok.t)}</div>${potrzebne}${minutnik}
    <div class="dol"><div class="wskazowka">Ekran nie gaśnie · przesuń palcem w lewo = dalej</div>
      <div class="rzad"><button class="btn kontur" data-a="krokWstecz" ${i === 0 ? 'disabled' : ''}>${ik('lewo', 22)}Wstecz</button>
      <button class="btn pelny" data-a="${ostatni ? 'gotujKoniec' : 'krokDalej'}">${ostatni ? 'Zakończ' : 'Dalej'}${ostatni ? '' : ik('prawo', 22)}</button></div></div></div>`;
};

E.koniec = S => {
  const r = RB.przepis(S, S.cook ? S.cook.id : S.przepis);
  return `<div class="koniec"><div class="pusty"><div class="ik">${ik('miska', 48, '#A8432C')}</div></div><h2>Smacznego!</h2>
    <p>Ugotowano: ${esc(r.nazwa)}</p>${r.ulub ? '' : `<button class="btn kontur" data-a="ulubKoniec">${ik('serce', 20)}Dodaj do ulubionych</button><div style="height:12px"></div>`}
    <button class="btn pelny" data-a="wrocDoPrzepisu">Wróć do przepisu</button></div>`;
};

/* ------------------------------------------------------------ W9 Profil */
E.profil = S => {
  const wszystkie = ['Śniadanie', 'Drugie śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja'];
  const pory = wszystkie.map(p => `<div class="pole-zaznacz ${S.pory.includes(p) ? 'on' : ''}" data-a="pora" data-v="${p}">` +
    `<span class="pole-wyb">${S.pory.includes(p) ? ik('ptaszek', 16, '#fff') : ''}</span>${p}</div>`).join('');
  return appbar('Profil', { wstecz: true }) + `<div class="tresc">
    <div style="display:flex;align-items:center;gap:14px;padding:8px 0 14px">
      <div class="avatar" style="width:56px;height:56px;border-radius:28px;display:flex;align-items:center;justify-content:center;font-size:22px">P</div>
      <div><b>Moje konto</b><div style="color:#6B6B6B">${esc(S.rej.email || 'test01@poczta.pl')}</div></div></div>
    <div class="ustawienie"><h3>Posiłki w planie</h3>${pory}</div>
    <div class="ustawienie"><h3>Wielkość liter</h3><div class="segment">
      <button class="${S.duze ? '' : 'akt'}" data-a="litery" data-v="0">Standardowa</button>
      <button class="${S.duze ? 'akt' : ''}" data-a="litery" data-v="1">Większa</button></div></div>
    <div style="height:18px"></div><button class="btn kontur" data-a="wyloguj">${ik('wyloguj', 20)}Wyloguj się</button></div>`;
};

/* ------------------------------------------------------------ okna */
E.okno = S => {
  const o = S.okno;
  if (!o) return '';
  if (o.typ === 'wybor') {
    const t = RB.norm(o.tekst);
    const moje = RB.moje(S).filter(r => !t || RB.norm(r.nazwa).includes(t));
    const wiersz = r => `<div class="wybor" data-a="wybierz" data-id="${r.id}">${miniatura(r, 40)}<span class="n">${esc(r.nazwa)}</span>` +
      `${r.ulub ? ik('serce', 18, '#A8432C', true) : ''}</div>`;
    const ulub = moje.filter(r => r.ulub);
    const wszystkie = moje.slice().sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
    return `<div class="zaslona" data-a="zamknijOkno"><div class="arkusz" data-a="nic"><div class="uchwyt"></div>
      <div class="naglowek"><h2>Wybierz przepis</h2><small>${o.pora} · ${RB.dlugo(RB.zIso(o.data))}</small></div>
      <div class="przewijane"><div class="szukajka" style="margin-top:10px">${ik('lupa', 20, '#6B6B6B')}
        <input id="wybor-pole" data-pole="wyborTekst" value="${esc(o.tekst)}" placeholder="Szukaj w moich przepisach" autocomplete="off"></div>
      ${ulub.length && !t ? `<div class="sekcja-t">Ulubione</div>${ulub.map(wiersz).join('')}` : ''}
      <div class="sekcja-t">Wszystkie moje (${wszystkie.length})</div>${wszystkie.map(wiersz).join('')}</div></div></div>`;
  }
  if (o.typ === 'menuKartki' || o.typ === 'menuListy' || o.typ === 'menuPrzepisu') {
    const pozycje = o.typ === 'menuKartki' ?
      `<button data-a="zmienPrzepis">Zmień przepis</button><button data-a="przeniesOkno">Przenieś na…</button><button class="czerw" data-a="usunZPlanu">Usuń</button>` :
      (o.typ === 'menuListy' ? `<button data-a="zrobListe">Zrób listę z planu</button><button class="czerw" data-a="wyczyscOkno">Wyczyść listę</button>` :
        `<button data-a="edytuj">Edytuj</button><button class="czerw" data-a="usunPrzepis">Usuń przepis</button>`);
    return `<div class="zaslona" style="background:transparent" data-a="zamknijOkno"><div class="menu" data-a="nic" style="top:${o.y}px;right:${o.r}px">${pozycje}</div></div>`;
  }
  if (o.typ === 'przenies') {
    const wpis = S.plan[o.idx], r = RB.przepis(S, wpis.id);
    const dni = RB.zakresPlanu(S).map(d => {
      const iso = RB.iso(d), zajete = S.plan.some(x => x.data === iso && x.pora === wpis.pora && x !== wpis);
      return `<div class="radio ${o.wybrany === iso ? 'on' : ''}" data-a="przeniesWybierz" data-data="${iso}"><span class="kolo"></span>` +
        `${RB.dlugo(d)}${iso === wpis.data ? ' (teraz)' : ''}${zajete ? ' – zajęte' : ''}</div>`;
    }).join('');
    return `<div class="zaslona srodek" data-a="zamknijOkno"><div class="okno" data-a="nic"><h2>Przenieś „${esc(r.nazwa)}”</h2>
      <p>${wpis.pora.toLowerCase()}, ${RB.dlugo(RB.zIso(wpis.data))}</p>${dni}
      <div class="przyciski"><button class="btn tekst" data-a="zamknijOkno">Anuluj</button>
      <button class="btn pelny maly" data-a="przeniesTak" ${o.wybrany ? '' : 'disabled'}>Przenieś</button></div></div></div>`;
  }
  if (o.typ === 'doPlanu') {
    const r = RB.przepis(S, S.przepis);
    const dni = RB.zakresPlanu(S).map(d => `<div class="radio ${o.data === RB.iso(d) ? 'on' : ''}" data-a="doPlanuDzien" data-data="${RB.iso(d)}">` +
      `<span class="kolo"></span>${RB.dlugo(d)}</div>`).join('');
    const pory = S.pory.map(p => `<button class="chip ${o.pora === p ? 'akt' : ''}" data-a="doPlanuPora" data-v="${p}">${p}</button>`).join('');
    return `<div class="zaslona srodek" data-a="zamknijOkno"><div class="okno" data-a="nic"><h2>Dodaj do planu</h2><p>${esc(r.nazwa)}</p>
      ${dni}<span class="etykieta" style="margin-top:8px">Posiłek</span><div class="chips">${pory}</div>
      <div class="przyciski"><button class="btn tekst" data-a="zamknijOkno">Anuluj</button>
      <button class="btn pelny maly" data-a="doPlanuTak" ${o.data && o.pora ? '' : 'disabled'}>Dodaj</button></div></div></div>`;
  }
  if (o.typ === 'wyczysc') {
    const n = S.lista ? S.lista.pozycje.length : 0;
    return `<div class="zaslona srodek" data-a="zamknijOkno"><div class="okno" data-a="nic"><h2>Wyczyścić listę?</h2>
      <p>Usuniesz ${n} ${RB.odmiana(n, 'produkt', 'produkty', 'produktów')} z listy.</p>
      <div class="przyciski"><button class="btn tekst" data-a="zamknijOkno">Anuluj</button>
      <button class="btn pelny maly" data-a="wyczyscTak">Wyczyść</button></div></div></div>`;
  }
  return '';
};

E.toast = S => {
  if (!S.toast) return '';
  const tabowy = ['ksiazka', 'szukaj', 'plan', 'lista'].includes(S.ekran);
  const styl = S.ekran === 'przepis' ? ' style="bottom:150px"' : '';
  return `<div class="toast ${tabowy ? '' : 'bez-nav'}"${styl}><span class="t">${esc(S.toast.t)}</span>` +
    (S.toast.akcja ? `<button data-a="toastAkcja">${esc(S.toast.akcja)}</button>` : '') + '</div>';
};

E.nav = S => {
  const t = [['ksiazka', 'ksiazka', 'Przepisy'], ['szukaj', 'lupa', 'Szukaj'], ['plan', 'kalendarz', 'Plan'], ['lista', 'koszyk', 'Zakupy']];
  return `<nav class="nav">${t.map(x => `<button class="${S.tab === x[0] ? 'akt' : ''}" data-a="tab" data-t="${x[0]}">` +
    `<span class="pill">${ik(x[1], 24)}</span>${x[2]}</button>`).join('')}</nav>`;
};

E.status = () => `<div class="status"><span>9:41</span><span class="ikony">` +
  `<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" fill="#222"/><rect x="5" y="5" width="3" height="7" fill="#222"/>` +
  `<rect x="10" y="2" width="3" height="10" fill="#222"/><rect x="15" y="0" width="3" height="12" fill="#222"/></svg>` +
  `<svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="#222"/>` +
  `<rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="#222"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="#222"/></svg></span></div>`;
