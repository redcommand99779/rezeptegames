const REIHEN = 6;
const SPALTEN = 7;
const STUFEN = { leicht: { tiefe: 1, coins: 5 }, mittel: { tiefe: 3, coins: 12 }, schwer: { tiefe: 5, coins: 20 } };
const MENSCH = 1;
const COMPUTER = 2;

let brett = [];
let amZug = MENSCH;
let vorbei = false;
let stufe = "mittel";
let timer = null;

const feld = document.getElementById("feld");
const meldung = document.getElementById("meldung");

function leeresBrett() {
  return Array.from({ length: REIHEN }, () => Array(SPALTEN).fill(0));
}

function freieZeile(b, spalte) {
  for (let r = REIHEN - 1; r >= 0; r--) if (!b[r][spalte]) return r;
  return -1;
}

function gesetzt(b, spalte, wer) {
  const r = freieZeile(b, spalte);
  if (r < 0) return null;
  const kopie = b.map(zeile => [...zeile]);
  kopie[r][spalte] = wer;
  return kopie;
}

const RICHTUNGEN = [[0, 1], [1, 0], [1, 1], [1, -1]];

// Alle Vierer-Fenster des Bretts (waagrecht, senkrecht, beide Diagonalen)
function fenster(b) {
  const liste = [];
  for (let r = 0; r < REIHEN; r++) {
    for (let c = 0; c < SPALTEN; c++) {
      for (const [dr, dc] of RICHTUNGEN) {
        const rEnde = r + 3 * dr;
        const cEnde = c + 3 * dc;
        if (rEnde < 0 || rEnde >= REIHEN || cEnde < 0 || cEnde >= SPALTEN) continue;
        liste.push([0, 1, 2, 3].map(i => b[r + i * dr][c + i * dc]));
      }
    }
  }
  return liste;
}

function hatGewonnen(b, wer) {
  return fenster(b).some(f => f.every(zelle => zelle === wer));
}

function bewerten(b, wer) {
  let punkte = 0;
  for (const f of fenster(b)) {
    const eigene = f.filter(z => z === wer).length;
    const leer = f.filter(z => z === 0).length;
    const gegner = 4 - eigene - leer;
    if (gegner === 0) {
      if (eigene === 3 && leer === 1) punkte += 5;
      else if (eigene === 2 && leer === 2) punkte += 2;
    } else if (eigene === 0 && gegner === 3 && leer === 1) {
      punkte -= 4;
    }
  }
  return punkte;
}

const REIHENFOLGE = [3, 2, 4, 1, 5, 0, 6];

function minimax(b, tiefe, alpha, beta, maximiert) {
  if (hatGewonnen(b, MENSCH)) return -1000 - tiefe;
  if (hatGewonnen(b, COMPUTER)) return 1000 + tiefe;

  const spalten = REIHENFOLGE.filter(s => freieZeile(b, s) >= 0);
  if (!spalten.length || tiefe === 0) return bewerten(b, COMPUTER) - bewerten(b, MENSCH);

  let beste = maximiert ? -Infinity : Infinity;
  for (const s of spalten) {
    const wert = minimax(gesetzt(b, s, maximiert ? COMPUTER : MENSCH), tiefe - 1, alpha, beta, !maximiert);
    if (maximiert) {
      beste = Math.max(beste, wert);
      alpha = Math.max(alpha, wert);
    } else {
      beste = Math.min(beste, wert);
      beta = Math.min(beta, wert);
    }
    if (beta <= alpha) break;
  }
  return beste;
}

function computerSpalte() {
  const tiefe = STUFEN[stufe].tiefe;
  let beste = -Infinity;
  let kandidaten = [];
  for (const s of REIHENFOLGE) {
    const nach = gesetzt(brett, s, COMPUTER);
    if (!nach) continue;
    const wert = minimax(nach, tiefe - 1, -Infinity, Infinity, false);
    if (wert > beste) {
      beste = wert;
      kandidaten = [s];
    } else if (wert === beste) {
      kandidaten.push(s);
    }
  }
  return kandidaten[Math.floor(Math.random() * kandidaten.length)];
}

function zeichnen() {
  feld.innerHTML = Array.from({ length: SPALTEN }, (_, s) =>
    `<button type="button" class="vier-spalte" data-spalte="${s}" aria-label="Spalte ${s + 1}">${
      brett.map(zeile => `<span class="stein s${zeile[s]}"></span>`).join("")
    }</button>`
  ).join("");
}

function ende(gewinner) {
  vorbei = true;
  clearTimeout(timer);
  const coins = gewinner === MENSCH ? STUFEN[stufe].coins : gewinner === 0 ? 3 : 0;
  const gutschrift = coinsGutschreiben(coins);
  spielRunde("viergewinnt");

  const plus = gutschrift ? ` +${gutschrift} ${gutschrift === 1 ? "Coin" : "Coins"}` : "";
  meldung.textContent = gewinner === MENSCH ? `Gewonnen!${plus}` : gewinner === COMPUTER ? "Der Computer gewinnt. Nochmal?" : `Unentschieden.${plus}`;
}

function zug(spalte, wer) {
  const nach = gesetzt(brett, spalte, wer);
  if (!nach) return false;
  brett = nach;
  zeichnen();

  if (hatGewonnen(brett, wer)) ende(wer);
  else if (!REIHENFOLGE.some(s => freieZeile(brett, s) >= 0)) ende(0);
  else amZug = wer === MENSCH ? COMPUTER : MENSCH;
  return true;
}

feld.addEventListener("click", e => {
  const knopf = e.target.closest(".vier-spalte");
  if (!knopf || vorbei || amZug !== MENSCH) return;

  if (!zug(Number(knopf.dataset.spalte), MENSCH) || vorbei) return;
  meldung.textContent = "Der Computer überlegt …";
  timer = setTimeout(() => {
    zug(computerSpalte(), COMPUTER);
    if (!vorbei) meldung.textContent = "Du bist dran.";
  }, 400);
});

function neuesSpiel() {
  clearTimeout(timer);
  brett = leeresBrett();
  amZug = MENSCH;
  vorbei = false;
  meldung.textContent = "Du bist dran: tippe auf eine Spalte.";
  zeichnen();
}

document.querySelectorAll("[data-stufe]").forEach(knopf => {
  knopf.addEventListener("click", () => {
    stufe = knopf.dataset.stufe;
    document.querySelectorAll("[data-stufe]").forEach(k => k.setAttribute("aria-pressed", String(k === knopf)));
    neuesSpiel();
  });
});

document.getElementById("neu").addEventListener("click", neuesSpiel);
neuesSpiel();
