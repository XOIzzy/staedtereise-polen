// Hauptmenü und Hell-Dunkel-Umschalter
const menu = document.querySelector("#menu");
const menutaste = document.querySelector(".menutaste");
const modus = document.querySelector(".modus");
function zeigeMenu(offen) {
  menu.classList.toggle("offen", offen);
  menutaste.setAttribute("aria-expanded", String(offen));
  menutaste.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
}
menutaste.addEventListener("click", () => zeigeMenu(!menu.classList.contains("offen")));
document.addEventListener("click", event => {
  if (!menutaste.contains(event.target)) zeigeMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("offen")) {
    zeigeMenu(false);
    menutaste.focus();
  }
});
function farben(hell) {
  document.documentElement.dataset.mode = hell ? "hell" : "dunkel";
  modus.title = hell ? "Dunkles Design einschalten" : "Helles Design einschalten";
  modus.setAttribute("aria-label", modus.title);
}
try { farben(localStorage.getItem("reiseDesign") === "hell"); } catch { farben(false); }
modus.addEventListener("click", () => {
  farben(document.documentElement.dataset.mode !== "hell");
  try { localStorage.setItem("reiseDesign", document.documentElement.dataset.mode); } catch {}
});

// Navigation. In der Einzeldatei sind die vier Seiten unter einem Dach.
const seiten = Array.from(document.querySelectorAll("main[data-page]"));
function seitenwechsel() {
  const ziel = location.hash.slice(1);
  const seite = seiten.find(el => el.dataset.page === ziel) || seiten[0];
  const wechsel = seite.hidden;
  for (const el of seiten) el.hidden = el !== seite;
  const aktiv = ["staedte","karte","team","quiz"].includes(ziel) ? ziel :
    (seite.dataset.page === "start" ? "start" : "staedte");
  for (const link of menu.querySelectorAll("a")) {
    if (link.dataset.nav === aktiv) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
  if (seiten.length === 1) return;
  document.title = (seite.dataset.page === "start" ? "Polen entdecken" : seite.querySelector("h1").textContent) + " · Städtereise Europa";
  if (wechsel) {
    seite.focus({preventScroll:true});
    const abschnitt = document.getElementById(ziel);
    (abschnitt || document.body).scrollIntoView({behavior:"instant"});
  }
}
window.addEventListener("hashchange",seitenwechsel);
seitenwechsel();

// Titelbilder der drei Städte
const ansichten = document.querySelectorAll("[data-ort]");
if (ansichten.length) {
  const ort = document.querySelector(".bildort");
  const zaehler = document.querySelector(".zaehler");
  let aktuell = 0;
  function wechseln(richtung) {
    aktuell = (aktuell + richtung + ansichten.length) % ansichten.length;
    ansichten.forEach((foto,i) => foto.hidden = i !== aktuell);
    ort.querySelector("span").textContent = ansichten[aktuell].dataset.ort;
    ort.href = ansichten[aktuell].dataset.url;
    zaehler.querySelector("b").textContent = String(aktuell+1).padStart(2,"0");
    zaehler.style.setProperty("--stand", (aktuell+1)/ansichten.length*100+"%");
  }
  document.querySelector(".vor").addEventListener("click", () => wechseln(-1));
  document.querySelector(".nach").addEventListener("click", () => wechseln(1));
  const titel = document.querySelector(".titel");
  let start;
  titel.addEventListener("touchstart", e => start=e.touches[0], {passive:true});
  titel.addEventListener("touchend", e => {
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5) wechseln(dx<0 ? 1 : -1);
  }, {passive:true});
}

// Ein Klick auf eine Aufnahme zeigt sie ohne Ausschnitt.
const dialog = document.querySelector("dialog");
document.querySelectorAll(".zoom").forEach(taste => {
  taste.addEventListener("click", () => {
    const foto = taste.querySelector("img");
    dialog.classList.toggle("symbolansicht", taste.classList.contains("zeichen"));
    dialog.querySelector("img").src = foto.src;
    dialog.querySelector("img").alt = foto.alt;
    dialog.querySelector("figcaption").textContent = foto.alt;
    dialog.showModal();
  });
});
dialog.addEventListener("click", event => {
  if(event.target === dialog) dialog.close();
});

// Drei Fragen mit einer kurzen Erklärung nach jeder Antwort
const fragen = document.querySelectorAll(".frage:not(.ergebnis)");
if (fragen.length) {
  const ergebnis = document.querySelector(".ergebnis");
  let punkte = 0;
  function anzeigen(karte) {
    [...fragen,ergebnis].forEach(el => el.hidden = el !== karte);
    karte.querySelector("h3").focus({preventScroll:true});
    document.querySelector(".quiz").scrollIntoView({block:"nearest"});
  }
  fragen.forEach((frage,i) => {
    const auswahl = frage.querySelector(".antworten");
    const meldung = frage.querySelector(".meldung");
    const erklaerung = frage.querySelector(".auswertung");
    const weiter = frage.querySelector(".weiter");
    auswahl.querySelectorAll("button").forEach(taste => {
      taste.addEventListener("click", () => {
        if (auswahl.hidden) return;
        const richtig = taste.hasAttribute("data-richtig");
        if (richtig) punkte++;
        meldung.textContent = richtig ? "Richtig!" : "Richtig wäre „"+auswahl.querySelector("[data-richtig]").textContent+"“.";
        auswahl.hidden=true;
        erklaerung.hidden=false;
        weiter.focus({preventScroll:true});
      });
    });
    weiter.addEventListener("click", () => {
      if (i+1 < fragen.length) return anzeigen(fragen[i+1]);
      ergebnis.querySelector("h3").textContent = punkte+" von "+fragen.length+" richtig";
      ergebnis.querySelector("p").textContent = punkte === fragen.length ?
        "Du kennst dich in allen drei Städten aus. Welche möchtest du zuerst besuchen?" :
        "Auf den Stadtseiten findest du die Geschichten hinter den Antworten.";
      anzeigen(ergebnis);
    });
  });
  document.querySelector(".neu").addEventListener("click", () => {
    punkte = 0;
    for (const frage of fragen) {
      frage.querySelector(".antworten").hidden=false;
      frage.querySelector(".meldung").textContent="";
      frage.querySelector(".auswertung").hidden=true;
    }
    anzeigen(fragen[0]);
  });
}
