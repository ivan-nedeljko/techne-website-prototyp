/* TECHNE Website v12: Menü, Bewegung anhalten, Raumbild */
(function () {
  "use strict";
  var W = document.documentElement;
  var steht = false;

  /* Menü */
  var b = document.getElementById("burger"), n = document.getElementById("hauptnav");
  function menue(auf) {
    n.classList.toggle("offen", auf); b.classList.toggle("offen", auf);
    b.setAttribute("aria-expanded", auf); b.setAttribute("aria-label", auf ? "Menü schließen" : "Menü öffnen");
  }
  b.addEventListener("click", function () { menue(!n.classList.contains("offen")); });
  var gruppen = [].slice.call(document.querySelectorAll(".gruppe"));
  gruppen.forEach(function (g) {
    var k = g.querySelector(".gruppe-kopf");
    k.addEventListener("click", function () { k.setAttribute("aria-expanded", g.classList.toggle("offen")); });
  });
  addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (n.classList.contains("offen")) { menue(false); b.focus(); }
    gruppen.forEach(function (g) { g.classList.remove("offen"); g.querySelector(".gruppe-kopf").setAttribute("aria-expanded", "false"); });
    if (document.activeElement && document.activeElement.closest(".gruppe")) document.activeElement.blur();
  });

  /* Linie unter mittigen Titeln: so breit wie der Titel, auch wenn er umbricht */
  function linien() {
    [].forEach.call(document.querySelectorAll(".mitte .titel"), function (t) {
      t.style.width = "";
      var r = document.createRange(); r.selectNodeContents(t);
      var b = Math.ceil(r.getBoundingClientRect().width) + 2;
      if (r.getClientRects().length > 1) t.style.width = b + "px";
    });
  }
  linien(); addEventListener("resize", linien); addEventListener("load", linien);

  /* Sichtbar oder nicht */
  function beobachte(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(true); return; }
    new IntersectionObserver(function (e) { fn(e[e.length - 1].isIntersecting); }).observe(el);
  }

  /* Bewegung läuft auf jedem Gerät. Wer sie nicht will, hält sie im Fuß an, und das bleibt so. */
  function lies() { try { return localStorage.getItem("techne-ruhe") === "1"; } catch (e) { return false; } }
  function merke(j) { try { localStorage.setItem("techne-ruhe", j ? "1" : "0"); } catch (e) {} }
  [].forEach.call(document.querySelectorAll(".ruhe"), function (k) {
    function setz(j) {
      steht = j;
      if (window.TECHNE_SYMBOLE) window.TECHNE_SYMBOLE.halt(j);
      k.setAttribute("aria-pressed", j); k.textContent = j ? "Bewegung starten" : "Bewegung anhalten";
    }
    k.hidden = false;
    k.addEventListener("click", function () { setz(!steht); merke(steht); });
    if (lies()) { setz(true); addEventListener("load", function () { setz(true); }); }
  });

  /* Raumbild: die acht Werte leuchten der Reihe nach auf, Zeiger oder Fingertipp hält einen fest */
  [].forEach.call(document.querySelectorAll("[data-raum]"), function (r) {
    var zeilen = [].slice.call(r.querySelectorAll(".punkte li")), i = -1, halt = false, da = false;
    function zeig(nr) {
      if (nr === i) return;
      window.RAUM8 = { n: nr, v: i, t: performance.now() }; i = nr;
      zeilen.forEach(function (z, k) { z.classList.toggle("an", k === nr); });
      if (steht && window.TECHNE_SYMBOLE) setTimeout(window.TECHNE_SYMBOLE.neu, 450);
    }
    zeilen.forEach(function (z, k) {
      z.addEventListener("pointerenter", function () { halt = true; zeig(k); });
      z.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") halt = false; });
    });
    zeig(0);
    beobachte(r.querySelector("figure"), function (s) { da = s; });
    setInterval(function () { if (da && !halt && !steht && !document.hidden) zeig((i + 1) % zeilen.length); }, 2000);
  });

  /* nur Prototyp: Abstand umschalten */
  [].forEach.call(document.querySelectorAll("[data-setz]"), function (k) {
    k.addEventListener("click", function () {
      W.setAttribute("data-abstand", k.getAttribute("data-setz"));
      [].forEach.call(document.querySelectorAll("[data-setz]"), function (x) { x.setAttribute("aria-pressed", x === k); });
    });
  });
})();
