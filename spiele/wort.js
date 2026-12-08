// Küchenwörter mit genau 5 Buchstaben, ohne Umlaute und ß
const WOERTER = [
  "APFEL", "BIRNE", "HONIG", "NUDEL", "TORTE", "PIZZA", "SALAT", "SUPPE", "SAHNE", "MILCH",
  "KAKAO", "LINSE", "ERBSE", "BOHNE", "MANGO", "LAUCH", "PILZE", "OLIVE", "KRAUT", "KEKSE",
  "TOAST", "STEAK", "SPECK", "WURST", "CHILI", "CURRY", "HAFER", "GURKE", "MOHRE", "CREPE"
];

const VERSUCHE = 6;
const REIHE = ["QWERTZUIOP", "ASDFGHJKL", "#YXCVBNM<"];

let loesung = "";
let versuche = [];
let eingabe = "";
let vorbei = false;
const tastenStatus = {};

const gitter = document.getElementById("gitter");
const tastatur = document.getElementById("tastatur");
const meldung = document.getElementById("meldung");
const zaehler = document.getElementById("versuch");

// Standardauswertung: erst Treffer, dann vorhandene Buchstaben (jeder Buchstabe der Lösung zählt einmal)
function auswerten(wort) {
  const ergebnis = Array(5).fill("falsch");
  const rest = {};
  for (let i = 0; i < 5; i++) {
    if (wort[i] === loesung[i]) ergebnis[i] = "richtig";
    else rest[loesung[i]] = (rest[loesung[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (ergebnis[i] !== "richtig" && rest[wort[i]] > 0) {
      ergebnis[i] = "vorhanden";
      rest[wort[i]] -= 1;
    }
  }
  return ergebnis;
}

function zeichnen() {
  const zeilen = [];
  for (let r = 0; r < VERSUCHE; r++) {
    const wort = versuche[r]?.wort || (r === versuche.length && !vorbei ? eingabe : "");
    const bewertung = versuche[r]?.bewertung;
    for (let i = 0; i < 5; i++) {
      zeilen.push(`<div class="wort-feld ${bewertung ? bewertung[i] : ""}">${wort[i] || ""}</div>`);
    }
  }
  gitter.innerHTML = zeilen.join("");

  tastatur.innerHTML = REIHE.map(reihe => `<div class="tasten-reihe">${[...reihe].map(z => {
    if (z === "#") return '<button type="button" class="taste breit" data-taste="ENTER">Enter</button>';
    if (z === "<") return '<button type="button" class="taste breit" data-taste="ENTF" aria-label="Löschen">⌫</button>';
    return `<button type="button" class="taste ${tastenStatus[z] || ""}" data-taste="${z}">${z}</button>`;
  }).join("")}</div>`).join("");

  zaehler.textContent = `${Math.min(versuche.length + (vorbei ? 0 : 1), VERSUCHE)}/${VERSUCHE}`;
}

function absenden() {
  if (vorbei || eingabe.length < 5) {
    if (!vorbei) meldung.textContent = "Es müssen 5 Buchstaben sein.";
    return;
  }

  const bewertung = auswerten(eingabe);
  versuche.push({ wort: eingabe, bewertung });
  const rang = { falsch: 1, vorhanden: 2, richtig: 3 };
  [...eingabe].forEach((z, i) => {
    if (!tastenStatus[z] || rang[bewertung[i]] > rang[tastenStatus[z]]) tastenStatus[z] = bewertung[i];
  });

  if (eingabe === loesung) {
    vorbei = true;
    // 4 Coins fürs Lösen, dazu 3 pro nicht gebrauchtem Versuch (höchstens 22)
    const gutschrift = coinsGutschreiben(4 + (VERSUCHE + 1 - versuche.length) * 3);
    spielRunde("wort");
    meldung.textContent = `Richtig in ${versuche.length} ${versuche.length === 1 ? "Versuch" : "Versuchen"}! +${gutschrift} Coins`;
  } else if (versuche.length === VERSUCHE) {
    vorbei = true;
    spielRunde("wort");
    meldung.textContent = `Leider nicht. Das Wort war ${loesung}.`;
  } else {
    meldung.textContent = "";
  }
  eingabe = "";
  zeichnen();
}

function taste(zeichen) {
  if (vorbei) return;
  meldung.textContent = "";
  if (zeichen === "ENTER") absenden();
  else if (zeichen === "ENTF") eingabe = eingabe.slice(0, -1);
  else if (/^[A-Z]$/.test(zeichen) && eingabe.length < 5) eingabe += zeichen;
  if (zeichen !== "ENTER") zeichnen();
}

tastatur.addEventListener("click", e => {
  const knopf = e.target.closest("[data-taste]");
  if (knopf) taste(knopf.dataset.taste);
});

document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Enter") taste("ENTER");
  else if (e.key === "Backspace") taste("ENTF");
  else if (/^[a-zA-Z]$/.test(e.key)) taste(e.key.toUpperCase());
});

function neuesSpiel() {
  loesung = WOERTER[Math.floor(Math.random() * WOERTER.length)];
  versuche = [];
  eingabe = "";
  vorbei = false;
  Object.keys(tastenStatus).forEach(k => delete tastenStatus[k]);
  meldung.textContent = "";
  zeichnen();
}

document.getElementById("neu").addEventListener("click", neuesSpiel);
neuesSpiel();
