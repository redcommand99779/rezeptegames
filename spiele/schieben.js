const KANTE = 4;
const FELDER = KANTE * KANTE;

let kacheln = [];
let zuege = 0;
let gemischt = false;
let fertig = false;

const feld = document.getElementById("feld");
const zuegeAnzeige = document.getElementById("zuege");
const bestAnzeige = document.getElementById("best");
const meldung = document.getElementById("meldung");

function bestLesen() {
  try {
    return parseInt(localStorage.getItem("rc_schieben_best"), 10) || 0;
  } catch {
    return 0;
  }
}

function bestSpeichern(wert) {
  try {
    localStorage.setItem("rc_schieben_best", String(wert));
  } catch {
    // Ohne Browser-Speicher gilt der Bestwert nur bis zum Neuladen
  }
}

function nachbarn(index) {
  const r = Math.floor(index / KANTE);
  const c = index % KANTE;
  const liste = [];
  if (r > 0) liste.push(index - KANTE);
  if (r < KANTE - 1) liste.push(index + KANTE);
  if (c > 0) liste.push(index - 1);
  if (c < KANTE - 1) liste.push(index + 1);
  return liste;
}

function zeichnen() {
  feld.innerHTML = kacheln.map((zahl, i) =>
    zahl
      ? `<button type="button" data-index="${i}" aria-label="Kachel ${zahl}">${zahl}</button>`
      : '<span class="leer"></span>'
  ).join("");
  zuegeAnzeige.textContent = zuege;
}

function istGeloest() {
  return kacheln.every((zahl, i) => zahl === (i === FELDER - 1 ? 0 : i + 1));
}

function neuesSpiel() {
  // Vom gelösten Zustand aus zufällig ziehen: so ist jede Stellung sicher lösbar
  kacheln = Array.from({ length: FELDER }, (_, i) => (i === FELDER - 1 ? 0 : i + 1));
  let leer = FELDER - 1;
  let davor = -1;
  for (let i = 0; i < 300; i++) {
    const moeglich = nachbarn(leer).filter(n => n !== davor);
    const ziel = moeglich[Math.floor(Math.random() * moeglich.length)];
    [kacheln[leer], kacheln[ziel]] = [kacheln[ziel], kacheln[leer]];
    davor = leer;
    leer = ziel;
  }
  zuege = 0;
  fertig = false;
  gemischt = !istGeloest();
  meldung.textContent = "Bring die Zahlen in die richtige Reihenfolge, die Lücke unten rechts.";
  zeichnen();
}

function geloest() {
  fertig = true;
  // 20 Coins, für je 10 Züge 1 weniger, mindestens 5
  const gutschrift = coinsGutschreiben(Math.max(5, 20 - Math.floor(zuege / 10)));
  spielRunde("schieben");
  if (!bestLesen() || zuege < bestLesen()) bestSpeichern(zuege);
  bestAnzeige.textContent = bestLesen();
  meldung.textContent = `Geschafft in ${zuege} Zügen! +${gutschrift} Coins`;
}

feld.addEventListener("click", e => {
  const knopf = e.target.closest("button");
  if (!knopf || fertig) return;

  const index = Number(knopf.dataset.index);
  const leer = kacheln.indexOf(0);
  if (!nachbarn(leer).includes(index)) return;

  [kacheln[leer], kacheln[index]] = [kacheln[index], kacheln[leer]];
  zuege += 1;
  zeichnen();
  if (gemischt && istGeloest()) geloest();
});

document.addEventListener("keydown", e => {
  const richtungen = { ArrowUp: KANTE, ArrowDown: -KANTE, ArrowLeft: 1, ArrowRight: -1 };
  if (!(e.key in richtungen) || fertig) return;
  e.preventDefault();

  // Der Pfeil zeigt, wohin die Kachel rutscht: sie liegt auf der Gegenseite der Lücke
  const leer = kacheln.indexOf(0);
  const index = leer + richtungen[e.key];
  const gleicheReihe = Math.floor(index / KANTE) === Math.floor(leer / KANTE);
  const waagrecht = e.key === "ArrowLeft" || e.key === "ArrowRight";
  if (index < 0 || index >= FELDER || (waagrecht && !gleicheReihe)) return;

  [kacheln[leer], kacheln[index]] = [kacheln[index], kacheln[leer]];
  zuege += 1;
  zeichnen();
  if (gemischt && istGeloest()) geloest();
});

document.getElementById("neu").addEventListener("click", neuesSpiel);
bestAnzeige.textContent = bestLesen();
neuesSpiel();
