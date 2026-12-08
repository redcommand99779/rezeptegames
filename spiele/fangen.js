const BREITE = 320;
const HOEHE = 420;
const SCHALE_Y = HOEHE - 44;
const SCHALE_BREITE = 76;
const GUT = ["🍎", "🥕", "🍪", "🥚", "🧈", "🍓"];
const SCHLECHT = ["🔥", "🌶️"];

const leinwand = document.getElementById("leinwand");
const ctx = leinwand.getContext("2d");
const punkteAnzeige = document.getElementById("punkte");
const lebenAnzeige = document.getElementById("leben");
const bestAnzeige = document.getElementById("best");
const meldung = document.getElementById("meldung");
const startKnopf = document.getElementById("start");

let spiel = null;
let rafId = null;
const tasten = new Set();

function bestLesen() {
  try {
    return parseInt(localStorage.getItem("rc_fangen_best"), 10) || 0;
  } catch {
    return 0;
  }
}

function bestSpeichern(wert) {
  try {
    localStorage.setItem("rc_fangen_best", String(wert));
  } catch {
    // Ohne Browser-Speicher gilt der Bestwert nur bis zum Neuladen
  }
}

function lebenText(anzahl) {
  return "❤️".repeat(Math.max(0, anzahl)) || "–";
}

function zeichnen() {
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(0, 0, BREITE, HOEHE);

  ctx.font = "28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const item of spiel?.items || []) ctx.fillText(item.symbol, item.x, item.y);

  const x = spiel ? spiel.x : BREITE / 2;
  ctx.fillStyle = "#00f0ff";
  ctx.shadowColor = "#00f0ff";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - SCHALE_BREITE / 2, SCHALE_Y, SCHALE_BREITE, 22, [0, 0, 14, 14]);
  else ctx.rect(x - SCHALE_BREITE / 2, SCHALE_Y, SCHALE_BREITE, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function beenden() {
  cancelAnimationFrame(rafId);
  rafId = null;
  const punkte = spiel.punkte;
  spiel.laeuft = false;

  // 1 Coin pro gefangener Zutat, höchstens 30
  const gutschrift = coinsGutschreiben(Math.min(30, punkte));
  if (punkte > bestLesen()) bestSpeichern(punkte);
  bestAnzeige.textContent = bestLesen();
  spielRunde("fangen");
  meldung.textContent = `Vorbei mit ${punkte} ${punkte === 1 ? "Zutat" : "Zutaten"}. +${gutschrift} ${gutschrift === 1 ? "Coin" : "Coins"}`;
  startKnopf.textContent = "Nochmal";
  zeichnen();
}

function schleife(zeit) {
  if (!spiel.laeuft) return;
  const dt = Math.min((zeit - spiel.letzte) / 1000, 0.05);
  spiel.letzte = zeit;

  const richtung = (tasten.has("ArrowRight") || tasten.has("d") ? 1 : 0) - (tasten.has("ArrowLeft") || tasten.has("a") ? 1 : 0);
  spiel.x = Math.min(BREITE - SCHALE_BREITE / 2, Math.max(SCHALE_BREITE / 2, spiel.x + richtung * 300 * dt));

  spiel.naechster -= dt;
  if (spiel.naechster <= 0) {
    const schlecht = Math.random() < 0.28;
    const liste = schlecht ? SCHLECHT : GUT;
    spiel.items.push({ x: 20 + Math.random() * (BREITE - 40), y: -20, schlecht, symbol: liste[Math.floor(Math.random() * liste.length)] });
    spiel.naechster = Math.max(0.4, 1 - spiel.punkte * 0.012);
  }

  const tempo = Math.min(120 + spiel.punkte * 4, 330);
  spiel.items = spiel.items.filter(item => {
    item.y += tempo * dt;
    const faengt = item.y > SCHALE_Y - 10 && item.y < SCHALE_Y + 20 && Math.abs(item.x - spiel.x) < SCHALE_BREITE / 2 + 8;
    if (faengt) {
      if (item.schlecht) {
        spiel.leben -= 1;
        lebenAnzeige.textContent = lebenText(spiel.leben);
      } else {
        spiel.punkte += 1;
        punkteAnzeige.textContent = spiel.punkte;
      }
      return false;
    }
    return item.y < HOEHE + 20;
  });

  zeichnen();
  if (spiel.leben <= 0) {
    beenden();
    return;
  }
  rafId = requestAnimationFrame(schleife);
}

function starten() {
  cancelAnimationFrame(rafId);
  spiel = { x: BREITE / 2, items: [], punkte: 0, leben: 3, naechster: 0.5, letzte: performance.now(), laeuft: true };
  punkteAnzeige.textContent = "0";
  lebenAnzeige.textContent = lebenText(3);
  meldung.textContent = "";
  startKnopf.textContent = "Neustart";
  rafId = requestAnimationFrame(schleife);
}

function schaleSetzen(clientX) {
  if (!spiel?.laeuft) return;
  const rect = leinwand.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * BREITE;
  spiel.x = Math.min(BREITE - SCHALE_BREITE / 2, Math.max(SCHALE_BREITE / 2, x));
}

leinwand.addEventListener("pointermove", e => schaleSetzen(e.clientX));
leinwand.addEventListener("pointerdown", e => schaleSetzen(e.clientX));

document.addEventListener("keydown", e => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
  tasten.add(e.key);
});
document.addEventListener("keyup", e => tasten.delete(e.key));

// Läuft das Spiel im Hintergrund weiter, wäre die Runde ohne Zutun vorbei: lieber gleich beenden
document.addEventListener("visibilitychange", () => {
  if (document.hidden && spiel?.laeuft) beenden();
});

startKnopf.addEventListener("click", starten);
bestAnzeige.textContent = bestLesen();
lebenAnzeige.textContent = lebenText(3);
zeichnen();
