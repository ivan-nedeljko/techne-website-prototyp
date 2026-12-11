/* ================================================================
   TECHNE Website-Prototyp v6 – Bewegung beim Lesen (11.12.2026)
   Ersetzt den bewegten Logo-Schein durch ruhigere Mittel:
     1 Inhalte treten beim Lesen ein (einmalig)
     2 Zeichen laufen nur, solange sie im Blickfeld stehen
     3 die rote Linie unter dem Kopf zeigt den Lesefortschritt
     4 der nummerierte Schritt, der gerade gelesen wird, wird rot
     5 Vergleichsregler (Berechnung / Ausfuehrung)
     6 Lichtfarbe: Regler 2700-6500 K
   Alles abschaltbar ueber die Systemeinstellung "Bewegung reduzieren".
   ================================================================ */
(function () {
  "use strict";
  var W = document.documentElement;
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kannBeob = "IntersectionObserver" in window;

  function eintreten() {
    var ziele = document.querySelectorAll(
      "main section > .wrap > .kicker, main section > .wrap > h2, main section > .wrap > .intro," +
      "main section > .wrap > p, main section .split > *, main section .raster > *," +
      "ol.folge > li, .felder > div, .geo > *, .themen > .thema, .inseln > .insel," +
      ".kurz > a, .wer > a, .pr, .tab-huelle, .kasten, blockquote, .fakten > *, .zahlen > *, .kt"
    );
    if (!ziele.length) return;
    W.classList.add("js-dyn");
    var stufe = new Map();
    var beob = new IntersectionObserver(function (e) {
      e.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.style.transitionDelay = (Number(x.target.dataset.stufe || 0) * 70) + "ms";
        x.target.classList.add("da");
        beob.unobserve(x.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(ziele, function (el) {
      var n = stufe.get(el.parentNode) || 0;
      stufe.set(el.parentNode, n + 1);
      el.dataset.stufe = String(Math.min(n, 5));
      el.classList.add("zeig");
      beob.observe(el);
    });
    /* Sicherheitsnetz: kein Text bleibt wegen eines Fehlers unsichtbar */
    setTimeout(function () {
      document.querySelectorAll(".zeig:not(.da)").forEach(function (el) {
        if (el.getBoundingClientRect().top < innerHeight) el.classList.add("da");
      });
    }, 2500);
  }

  function zeichen() {
    var z = document.querySelectorAll(".motiv, .achse, .achsende");
    if (!z.length) return;
    W.classList.add("js-zeichen");
    var beob = new IntersectionObserver(function (e) {
      e.forEach(function (x) {
        var el = x.target;
        el.classList.toggle("lauft", x.isIntersecting);
        /* v8: einmal ablaufen lassen, nach 5 Sekunden ruhen (Ausnahme: drei Hauptgebiete der Startseite) */
        if (x.isIntersecting && !el.dataset.ab && !el.closest(".mini")) {
          el.dataset.ab = "1";
          setTimeout(function () { el.classList.add("ruht"); }, 5000);
        }
      });
    }, { rootMargin: "0px" });
    z.forEach(function (el) { beob.observe(el); });
  }

  function fortschritt() {
    var kopf = document.querySelector("header.top");
    if (!kopf) return;
    var leiste = document.createElement("div");
    leiste.className = "fortschritt";
    leiste.setAttribute("aria-hidden", "true");
    kopf.appendChild(leiste);
    var offen = false;
    function mal() {
      offen = false;
      var weg = W.scrollHeight - W.clientHeight;
      var teil = weg > 40 ? Math.min(1, Math.max(0, W.scrollTop / weg)) : 0;
      leiste.style.width = (teil * 100).toFixed(2) + "%";
    }
    addEventListener("scroll", function () { if (!offen) { offen = true; requestAnimationFrame(mal); } }, { passive: true });
    addEventListener("resize", mal, { passive: true });
    mal();
  }

  function phasen() {
    var li = document.querySelectorAll("ol.folge > li");
    if (!li.length) return;
    var beob = new IntersectionObserver(function (e) {
      e.forEach(function (x) { if (x.isIntersecting) x.target.classList.add("phase-da"); });
    }, { rootMargin: "-20% 0px -45% 0px" });
    li.forEach(function (el) { beob.observe(el); });
  }

  function vergleich() {
    document.querySelectorAll(".vgl").forEach(function (feld) {
      var r = feld.querySelector("input[type=range]");
      if (!r) return;
      function setzen() { feld.style.setProperty("--p", r.value + "%"); }
      r.addEventListener("input", setzen);
      setzen();
    });
  }

  /* Kelvin -> Farbe (Naeherung nach Tanner Helland), auf 4500 K als Weisspunkt
     bezogen, damit das kalte Ende auf Schwarz blaeulich statt grau wirkt. */
  function roh(k) {
    var t = k / 100, r, g, b;
    if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; }
    else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); }
    b = t >= 66 ? 255 : (t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307);
    return [r, g, b].map(function (v) { return Math.max(0, Math.min(255, v)); });
  }
  var REF = roh(4500);
  function farbe(k) {
    var c = roh(k).map(function (v, i) { return v / REF[i]; });
    var m = Math.max.apply(null, c);
    return c.map(function (v) { return Math.round(255 * v / m); }).join(",");
  }
  function lichtfarbe() {
    document.querySelectorAll(".kt").forEach(function (feld) {
      var r = feld.querySelector(".kt-regler"), zahl = feld.querySelector(".kt-wert b"), name = feld.querySelector(".kt-name");
      if (!r) return;
      function setzen() {
        var k = Number(r.value);
        feld.style.setProperty("--lf", farbe(k));
        if (zahl) zahl.textContent = String(k);
        if (name) name.textContent = k < 3300 ? "warmweiß" : (k <= 5300 ? "neutralweiß" : "tageslichtweiß");
      }
      r.addEventListener("input", setzen);
      setzen();
    });
  }

  function los() {
    if (kannBeob && !ruhig) { eintreten(); zeichen(); fortschritt(); phasen(); }
    vergleich();
    lichtfarbe();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los);
  else los();
})();
