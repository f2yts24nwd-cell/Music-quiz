/* =====================================================================
   Weihnachtszauber: Schnee, Santa mit Schlitten und Rentieren, Kobolde
   Läuft nur, solange das Saison-Genre „Weihnachtslieder“ aktiv ist.
   ===================================================================== */
"use strict";
(() => {
  const XG = GENRES.find(g => g.xmas);
  if (!XG) return; // außerhalb der Saison: nichts tun

  /* ---------- Einstellung „Weihnachtszauber“ ---------- */
  SETTINGS.push({ key: "xmas", label: "Weihnachtszauber", desc: "Schnee, Santa mit Schlitten und Kobolde. Einer davon pupst gern.", opts: [[true, "An"], [false, "Aus"]] });
  BASIC.push("xmas");
  if (S.xmas === undefined) S.xmas = true;
  const on = () => S.xmas !== false;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const visible = id => !$("#" + id).classList.contains("hide");
  const xmasRound = () => R && R.genre && R.genre.xmas && visible("game");
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- Klänge ---------- */
  function bell(f, t, vol = .05) { tone(f, .5, "sine", vol, t); tone(f * 2.76, .18, "sine", vol * .35, t); tone(f * 5.4, .08, "sine", vol * .15, t); }
  function jingle() { // Jingle Bells, die ersten Takte
    const E = 1319, G = 1568, C = 1047, D = 1175;
    [[E, 0], [E, .14], [E, .28], [E, .56], [E, .7], [E, .84], [E, 1.12], [G, 1.26], [C, 1.4], [D, 1.54], [E, 1.68]].forEach(([f, t]) => bell(f, t));
  }
  function hoho() { [0, .32, .64].forEach(t => tone(150, .22, "sawtooth", .05, t, .75)); }
  function fart() {
    if (!S.sfx) return; const c = ac(); if (!c) return;
    const t = c.currentTime + .02, d = rnd(.55, 1.05);
    const o = c.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(rnd(85, 130), t); o.frequency.exponentialRampToValueAtTime(rnd(38, 55), t + d);
    const wob = c.createOscillator(), wg = c.createGain(); wob.frequency.value = rnd(14, 26); wg.gain.value = rnd(18, 35); wob.connect(wg).connect(o.frequency);
    const trem = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); lfo.type = "square"; lfo.frequency.value = rnd(18, 32); lg.gain.value = .45; trem.gain.value = .55; lfo.connect(lg).connect(trem.gain);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 5;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .03); g.gain.setValueAtTime(.3, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(lp).connect(trem).connect(g).connect(c.destination);
    // etwas Luft dazu
    const n = c.createBufferSource(), buf = c.createBuffer(1, c.sampleRate * d | 0, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    n.buffer = buf; const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 260; bp.Q.value = 1.2;
    const ng = c.createGain(); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.12, t + .03); ng.gain.exponentialRampToValueAtTime(.0001, t + d);
    n.connect(bp).connect(ng).connect(c.destination);
    [o, wob, lfo, n].forEach(x => { x.start(t); x.stop(t + d + .05); });
  }

  /* ---------- Bühne ---------- */
  const layer = document.createElement("div"); layer.className = "xmas-fx"; layer.setAttribute("aria-hidden", "true");
  const snow = document.createElement("div"); snow.className = "xmas-snow";
  snow.innerHTML = Array.from({ length: 42 }, () => {
    const s = rnd(3, 9).toFixed(1);
    return `<i style="left:${rnd(0, 100).toFixed(1)}%;width:${s}px;height:${s}px;opacity:${rnd(.35, .9).toFixed(2)};--dx:${rnd(-40, 40).toFixed(0)}px;animation-duration:${rnd(9, 20).toFixed(1)}s;animation-delay:-${rnd(0, 20).toFixed(1)}s"></i>`;
  }).join("");
  document.body.prepend(snow);
  document.body.append(layer);

  /* ---------- Santa mit Schlitten und Rentieren ---------- */
  const deer = (x, lead) => `<g transform="translate(${x},14)">
      <path class="xl" d="M58 42 l5 17"/><path class="xl b" d="M64 41 l7 15"/>
      <path class="xl b" d="M30 42 l-6 17"/><path class="xl" d="M36 42 l-3 16"/>
      <ellipse cx="47" cy="36" rx="22" ry="11" fill="#8b5a2b"/>
      <circle cx="69" cy="31" r="3.5" fill="#fff"/>
      <path d="M28 33 L19 17 L28 14 L37 29Z" fill="#8b5a2b"/>
      <ellipse cx="17" cy="15" rx="10" ry="6.5" fill="#9c6633"/>
      <path d="M24 9 l7 -2 -3 6z" fill="#6e4220"/>
      <path d="M20 9 L18 -2 M18 3 L12 0 M18 -2 L23 -6 M25 8 L28 -3 M27 2 L33 -1" stroke="#e3c08a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="14" cy="13" r="1.5" fill="#1a1a1a"/>
      ${lead ? `<circle cx="7" cy="16" r="6" fill="#ff3b3b" opacity=".35" class="xnose"/><circle cx="7" cy="16" r="3.3" fill="#ff2a2a"/>` : `<circle cx="7.5" cy="16" r="2.8" fill="#3a2414"/>`}
      <path d="M30 31 q17 8 36 0" stroke="#c62828" stroke-width="3.5" fill="none"/>
      <circle cx="40" cy="35" r="2.2" fill="#ffd23d"/><circle cx="50" cy="36" r="2.2" fill="#ffd23d"/><circle cx="60" cy="34" r="2.2" fill="#ffd23d"/>
    </g>`;
  const SLEIGH = `<svg viewBox="-4 -10 430 100" class="xsleigh-svg">
    <path d="M75 46 Q100 40 145 46 M145 46 Q170 40 215 46 M215 46 Q250 42 292 56" stroke="#e3c08a" stroke-width="1.6" fill="none"/>
    ${deer(0, true)}${deer(72)}${deer(144)}${deer(216)}
    <g transform="translate(290,4)">
      <path d="M86 44 Q78 10 104 8 Q126 14 114 46Z" fill="#7b4f2a"/><path d="M96 10 q8 -6 14 2" stroke="#5a3a1e" stroke-width="3" fill="none"/>
      <rect x="92" y="20" width="12" height="10" rx="1.5" fill="#2ecc71"/><rect x="97" y="20" width="2.5" height="10" fill="#ffd23d"/>
      <path d="M28 46 Q28 20 50 20 Q72 20 72 46Z" fill="#d62828"/>
      <rect x="30" y="34" width="40" height="5" fill="#1a1a1a"/><rect x="46" y="33" width="8" height="7" rx="1" fill="#ffd23d"/>
      <g class="xwave"><path d="M36 28 L22 12" stroke="#d62828" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="10" r="4.5" fill="#fff"/></g>
      <circle cx="50" cy="12" r="9.5" fill="#ffd6b5"/>
      <path d="M40 12 Q50 34 60 12 Q50 17 40 12Z" fill="#fff"/>
      <path d="M44 14 q6 3 12 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="46" cy="10" r="1.3" fill="#1a1a1a"/><circle cx="54" cy="10" r="1.3" fill="#1a1a1a"/>
      <path d="M40 6 Q48 -12 64 -2 L70 6 Q62 2 60 6Z" fill="#d62828"/><circle cx="71" cy="7" r="3.6" fill="#fff"/>
      <rect x="38" y="3" width="24" height="5" rx="2.5" fill="#fff"/>
      <path d="M4 26 Q2 56 30 56 H108 Q126 56 126 30 V20 Q114 20 110 38 H22 Q12 38 10 26Z" fill="#c41e2a" stroke="#ffd23d" stroke-width="2.5"/>
      <path d="M30 48 q8 -6 16 0 t16 0 t16 0 t16 0" stroke="#ffd23d" stroke-width="1.6" fill="none"/>
      <path d="M24 56 v10 M100 56 v10" stroke="#ffd23d" stroke-width="3"/>
      <path d="M-6 66 H114 Q130 66 128 54" stroke="#ffd23d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </g></svg>`;
  let sleighBusy = false;
  function sleigh(sound = true) {
    if (!on() || sleighBusy || calm() || document.hidden) return;
    sleighBusy = true;
    const el = document.createElement("div"); el.className = "xsleigh";
    el.style.top = rnd(6, 26).toFixed(1) + "vh";
    el.style.animationDuration = rnd(6.5, 8.5).toFixed(1) + "s";
    el.innerHTML = SLEIGH + `<span class="xbubble">Ho ho ho!</span>`;
    layer.append(el);
    if (sound) { jingle(); setTimeout(hoho, 1700); }
    const iv = setInterval(() => { // Sternenstaub hinter dem Schlitten
      const r = el.getBoundingClientRect(); if (r.right < 0) return;
      for (let i = 0; i < 2; i++) {
        const s = document.createElement("b"); s.className = "xdust"; s.textContent = Math.random() < .5 ? "✦" : "·";
        s.style.left = (r.right - r.width * .06 + rnd(-6, 6)) + "px"; s.style.top = (r.top + r.height * rnd(.55, .9)) + "px";
        s.style.color = ["#fff6c4", "#ffd23d", "#ffffff", "#9dffd0"][i + (Math.random() * 2 | 0)];
        layer.append(s); setTimeout(() => s.remove(), 1400);
      }
    }, 70);
    el.addEventListener("animationend", e => { if (e.target !== el) return; clearInterval(iv); el.remove(); sleighBusy = false; });
  }

  /* ---------- Kobolde ---------- */
  const ELF = (tunic, hat) => `<svg viewBox="0 0 80 112">
    <path d="M18 34 Q26 -2 60 4 Q72 8 70 16 Q56 12 60 34Z" fill="${hat}"/><circle cx="70" cy="17" r="4.5" fill="#ffd23d" class="xbell"/>
    <path d="M18 42 L2 31 L19 52Z M62 42 L78 31 L61 52Z" fill="#ffc9a3"/>
    <circle cx="40" cy="45" r="20" fill="#ffd6b5"/>
    <rect x="15" y="29" width="50" height="9" rx="4.5" fill="#fff"/>
    <circle cx="32" cy="45" r="2.4" fill="#1a1a1a" class="xeye"/><circle cx="48" cy="45" r="2.4" fill="#1a1a1a" class="xeye"/>
    <circle cx="27" cy="52" r="4" fill="#ff8a9a" opacity=".6"/><circle cx="53" cy="52" r="4" fill="#ff8a9a" opacity=".6"/>
    <circle cx="40" cy="50" r="2.6" fill="#ffab8a"/>
    <path d="M33 56 q7 6 14 0" stroke="#7a2a2a" stroke-width="2" fill="none" stroke-linecap="round" class="xmouth"/>
    <path d="M22 66 L58 66 L66 94 L58 90 L50 95 L40 90 L30 95 L22 90 L14 94Z" fill="${tunic}"/>
    <path d="M24 66 l6 6 6 -6 6 6 6 -6 6 6 4 -6" fill="none" stroke="#ffd23d" stroke-width="2"/>
    <rect x="18" y="79" width="44" height="5" fill="#2a1a10"/><rect x="36" y="78" width="8" height="7" rx="1" fill="#ffd23d"/>
    <path d="M22 68 Q10 74 12 84" stroke="${tunic}" stroke-width="7" fill="none" stroke-linecap="round" class="xarm-l"/>
    <path d="M58 68 Q70 74 68 84" stroke="${tunic}" stroke-width="7" fill="none" stroke-linecap="round" class="xarm-r"/>
    <g class="xlegs"><rect x="29" y="93" width="8" height="11" fill="#fff"/><rect x="29" y="96" width="8" height="3" fill="#e53935"/><rect x="29" y="101" width="8" height="3" fill="#e53935"/>
    <rect x="43" y="93" width="8" height="11" fill="#fff"/><rect x="43" y="96" width="8" height="3" fill="#e53935"/><rect x="43" y="101" width="8" height="3" fill="#e53935"/>
    <path d="M37 104 H24 Q18 104 20 98 Q22 106 30 104" fill="#155e36"/><path d="M43 104 H56 Q62 104 60 98 Q58 106 50 104" fill="#155e36"/>
    <rect x="25" y="103" width="13" height="5" rx="2.5" fill="#155e36"/><rect x="42" y="103" width="13" height="5" rx="2.5" fill="#155e36"/></g>
  </svg>`;
  const pupser = document.createElement("button"); pupser.className = "xelf left"; pupser.setAttribute("aria-label", "Kobold");
  pupser.innerHTML = ELF("#1f9d55", "#d62828");
  const nachbar = document.createElement("div"); nachbar.className = "xelf right"; nachbar.innerHTML = ELF("#d62828", "#1f9d55");
  layer.append(pupser, nachbar);

  const FART_TXT = ["Pffrrrt!", "Prrrööt!", "Pfffft…", "Brrrrap!", "Tröööt!", "Hihi, 'tschuldigung!", "Das waren die Plätzchen!", "Rosenkohl-Alarm!"];
  const NOSE_TXT = ["Puh!", "Igitt!", "Lüften!", "Boah, Kurt!", "Fenster auf!"];
  const SORRY_TXT = ["Daneben! Pffrrt!", "Knapp vorbei. Prrööt!", "Upsi! Pfffft…"];
  function bubble(host, txt, cls = "") {
    const b = document.createElement("span"); b.className = "xbubble " + cls; b.textContent = txt; host.append(b);
    setTimeout(() => b.remove(), 2200);
  }
  let farting = false;
  function doFart(txt) {
    if (!on() || farting) return;
    farting = true;
    pupser.classList.add("out", "farting");
    setTimeout(() => {
      fart();
      for (let i = 0; i < 7; i++) {
        const p = document.createElement("i"); p.className = "xpuff";
        p.style.setProperty("--dx", rnd(20, 90).toFixed(0) + "px"); p.style.setProperty("--dy", rnd(-70, -10).toFixed(0) + "px");
        p.style.setProperty("--s", rnd(.8, 1.8).toFixed(2)); p.style.animationDelay = (i * .07).toFixed(2) + "s";
        pupser.append(p); setTimeout(() => p.remove(), 2000);
      }
      bubble(pupser, txt || FART_TXT[Math.random() * FART_TXT.length | 0]);
      setTimeout(() => { nachbar.classList.add("out", "nose"); bubble(nachbar, NOSE_TXT[Math.random() * NOSE_TXT.length | 0], "r"); }, 650);
    }, 380);
    setTimeout(() => { pupser.classList.remove("farting"); }, 1700);
    setTimeout(() => { nachbar.classList.remove("out", "nose"); pupser.classList.remove("out"); farting = false; }, 3300);
  }
  pupser.onclick = () => doFart();

  /* ---------- Ein- und Ausschalten, Zeitplan ---------- */
  function apply() {
    document.documentElement.classList.toggle("xmas", on());
    const home = visible("home"), game = xmasRound();
    layer.classList.toggle("elves", on() && (home || game || visible("end") && R && R.genre && R.genre.xmas));
    layer.classList.toggle("ingame", game);
  }
  apply();
  $("#setList").addEventListener("click", () => setTimeout(apply, 0));
  new MutationObserver(apply).observe($(".wrap"), { subtree: true, attributes: true, attributeFilter: ["class"] });

  // Auf der Startseite fliegt Santa ab und zu vorbei, und der Kobold lässt einen fahren
  setTimeout(() => { if (visible("home")) sleigh(false); }, 2500);
  (function loopSleigh() { setTimeout(() => { if (visible("home")) sleigh(); loopSleigh(); }, rnd(35e3, 60e3)); })();
  (function loopFart() { setTimeout(() => { if (visible("home") && !document.hidden) doFart(); loopFart(); }, rnd(18e3, 38e3)); })();

  // Weihnachts-Genre öffnen: Schlitten startet
  $("#genreList").addEventListener("click", e => { if (e.target.closest(".genre.xmas")) sleigh(); });

  // Im Weihnachts-Quiz: Treffer = Santa fliegt, Fehler = Kobold pupst
  const good = SFX.good, bad = SFX.bad, win = SFX.win;
  SFX.good = () => { good(); if (xmasRound()) setTimeout(() => sleigh(), 300); };
  SFX.bad = () => { bad(); if (xmasRound()) setTimeout(() => doFart(SORRY_TXT[Math.random() * SORRY_TXT.length | 0]), 300); };
  SFX.win = () => { win(); if (R && R.genre && R.genre.xmas) setTimeout(() => sleigh(), 400); };
})();
