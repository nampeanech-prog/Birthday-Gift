"use strict";
/* ===== 1. EDIT THIS SECTION ONLY ===== */
const CONFIG = {
  name: "My Love",                 // her name
  from: "Your fav boyfriend",               // signature
  password: "",                    // e.g. "forever" — leave "" to skip the password screen
  birthday: "12-23",               // her birthday as MM-DD (countdown)
  portrait: "assets/images/photo1.jpg",
  birthdayMessage: "Today the world got its brightest star. I'm so lucky it's you I get to love. Happy Birthday!",
  letter: "My dearest,\n\nEvery day with you feels like my favorite chapter. You make ordinary moments feel magical, and you make me want to be better.\n\nThank you for your laughter, your patience, and your heart. I hope this year gives you everything you give to others.\n\nForever yours,",
  photos: [ // photo1.jpg … photo10.jpg in assets/images. Add more lines freely.
    "Where it all began","Our first adventure","That smile","Late-night talks","Silly us",
    "My favorite view","Dressed up","Lazy Sunday","Just us","To many more"
  ].map((c, i) => ({ src: `assets/images/photo${i + 1}.jpg`, caption: c })),
  reasons: [
    "Your smile fixes my worst days.","You believe in me.","Your laugh is my favorite sound.",
    "You're kind to everyone.","You make home feel like a person.","You're beautiful inside and out.",
    "You never give up.","You're my best girlfriend."
  ],
  reasonsFinal: "And a million more reasons I haven't found words for. I love you.",
  wish: "May every wish you make this year come true. 🎂",
  gifts: [
    "Gift 1: A promise — I'll always hold your hand. 🤝",
    "Gift 2: My love for you will always more and more! 💗",
    "Gift 3: A forever pass to my heart. 💖"
  ],
  finalMessage: "You are my today and all of my tomorrows. Happy Birthday, my love. 💗"
};
/* ===== 2. APP CODE ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = "birthday-progress-v1";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOTAL = 8;
const state = { screen: 1, reasons: 0, gifts: [], candlesOut: false, unlocked: false, scratched: false };
const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect width='400' height='400' fill='#E6D5F7'/><text x='200' y='215' font-size='90' text-anchor='middle'>💗</text></svg>");

function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
function load() { try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {} }
function safeImg(img, src) { img.onerror = () => { img.onerror = null; img.src = FALLBACK; }; img.src = src; }

/* ---- Navigation ---- */
function show(n) {
  if (CONFIG.password && !state.unlocked) n = 0;
  $$(".screen").forEach(s => s.hidden = s.id !== "s" + n);
  state.screen = n; save();
  $$("#dots button").forEach((b, i) => b.classList.toggle("on", i + 1 === n));
  if (n === 8) setTimeout(initScratch, 50);
  if (n === 2) confetti();
}
function buildDots() {
  const d = $("#dots"); d.innerHTML = "";
  for (let i = 1; i <= TOTAL; i++) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Go to section " + i);
    b.onclick = () => { if (!CONFIG.password || state.unlocked) show(i); };
    d.append(b);
  }
}

/* ---- Floating hearts ---- */
function startHearts() {
  if (REDUCED) return;
  const box = $("#hearts"), icons = ["💗", "🌹", "✨", "💕", "🌸"];
  setInterval(() => {
    if (document.hidden) return;
    const s = document.createElement("span");
    s.className = "fl"; s.textContent = icons[Math.floor(Math.random() * icons.length)];
    const dur = 6 + Math.random() * 6;
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${14 + Math.random() * 20}px;animation-duration:${dur}s`;
    box.append(s); setTimeout(() => s.remove(), dur * 1000);
  }, 700);
}

/* ---- Confetti ---- */
const cv = $("#fx"), cx = cv.getContext("2d");
let bits = [], raf = 0;
function sizeFx() { cv.width = innerWidth; cv.height = innerHeight; }
function confetti() {
  if (REDUCED) return;
  const colors = ["#F4A6C1", "#D94F82", "#E6D5F7", "#fff", "#ffd1e3"];
  for (let i = 0; i < 140; i++) bits.push({ x: Math.random() * cv.width, y: -10 - Math.random() * 200,
    vx: Math.random() * 4 - 2, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 5, c: colors[i % 5], a: Math.random() * 6 });
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.y < cv.height + 20);
  bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.a += .1; cx.fillStyle = b.c;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); cx.restore(); });
  raf = bits.length ? requestAnimationFrame(tick) : 0;
  if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
}

/* ---- Music ---- */
const music = $("#music"), mBtn = $("#musicBtn");
function playMusic() { music.play().then(() => mBtn.classList.remove("off")).catch(() => mBtn.classList.add("off")); }
mBtn.onclick = () => music.paused ? playMusic() : (music.pause(), mBtn.classList.add("off"));
mBtn.classList.add("off");

/* ---- Welcome / password / countdown ---- */
function updateCountdown() {
  const el = $("#countdown"), now = new Date(), [m, d] = CONFIG.birthday.split("-").map(Number);
  let t = new Date(now.getFullYear(), m - 1, d);
  if (now.toDateString() === t.toDateString()) { el.textContent = "Today is your day! 🎂"; return; }
  if (t < now) t = new Date(now.getFullYear() + 1, m - 1, d);
  const days = Math.ceil((t - now) / 864e5);
  el.textContent = `${days} day${days === 1 ? "" : "s"} until your birthday`;
}
function checkPw() {
  if ($("#pw").value.trim().toLowerCase() === CONFIG.password.toLowerCase()) { state.unlocked = true; show(1); }
  else $("#pwErr").textContent = "Not quite — try again 💭";
}

/* ---- Letter ---- */
function openLetter() {
  $("#env").classList.add("open"); $("#env").setAttribute("aria-expanded", "true");
  $("#envHint").hidden = true;
  setTimeout(() => $("#letter").classList.add("show"), REDUCED ? 0 : 600);
}

/* ---- Gallery ---- */
let gi = 0, timer = null;
function showPhoto(i) {
  gi = (i + CONFIG.photos.length) % CONFIG.photos.length;
  const p = CONFIG.photos[gi], fig = $("#polaroid");
  fig.classList.add("swap");
  setTimeout(() => {
    safeImg($("#galImg"), p.src); $("#galImg").alt = p.caption; $("#galCap").textContent = p.caption;
    $("#galCount").textContent = `${gi + 1} / ${CONFIG.photos.length}`; fig.classList.remove("swap");
  }, REDUCED ? 0 : 300);
}
function toggleSlide() {
  if (timer) { clearInterval(timer); timer = null; $("#slide").textContent = "▶ Slideshow"; }
  else { timer = setInterval(() => showPhoto(gi + 1), 3000); $("#slide").textContent = "❚❚ Pause"; }
}

/* ---- Reasons ---- */
function renderReasons(lastText) {
  const n = CONFIG.reasons.length, done = state.reasons >= n;
  $("#reasonBar").style.width = (state.reasons / n * 100) + "%";
  $("#reasonCount").textContent = `${state.reasons} of ${n} discovered`;
  $("#reasonText").textContent = lastText || (state.reasons ? CONFIG.reasons[state.reasons - 1] : "Tap the heart");
  $("#reasonFinal").hidden = !done; $("#reasonFinal").textContent = CONFIG.reasonsFinal;
}
function revealReason() {
  if (state.reasons >= CONFIG.reasons.length) { confetti(); return; }
  const t = $("#reasonText"); t.style.opacity = 0;
  state.reasons++; save();
  setTimeout(() => { renderReasons(); t.style.opacity = 1; if (state.reasons === CONFIG.reasons.length) confetti(); }, REDUCED ? 0 : 250);
}

/* ---- Cake ---- */
function blow() {
  $$(".candle").forEach(c => c.classList.add("out"));
  if (state.candlesOut) return;
  state.candlesOut = true; save(); finishCake(true);
}
function finishCake(fx) {
  $("#wishMsg").hidden = false; $("#wishMsg").textContent = CONFIG.wish; $("#cakeHint").hidden = true;
  if (fx) confetti();
}
function snuff(c) {
  c.classList.add("out");
  if ($$(".candle").every(x => x.classList.contains("out")) && !state.candlesOut) { state.candlesOut = true; save(); finishCake(true); }
}

/* ---- Gifts ---- */
function buildGifts() {
  const box = $("#gifts"); box.innerHTML = "";
  CONFIG.gifts.forEach((g, i) => {
    const b = document.createElement("button");
    b.className = "gift"; b.textContent = "🎁"; b.setAttribute("aria-label", "Open gift " + (i + 1));
    if (state.gifts.includes(i)) { b.classList.add("open"); b.textContent = "💝"; }
    b.onclick = () => {
      if (!state.gifts.includes(i)) { state.gifts.push(i); save(); }
      b.classList.add("open"); b.textContent = "💝"; openModal(g); confetti(); giftCount();
    };
    box.append(b);
  });
  giftCount();
}
function giftCount() { $("#giftCount").textContent = `${state.gifts.length} of ${CONFIG.gifts.length} opened`; }
function openModal(t) { $("#modalText").textContent = t; $("#modal").hidden = false; $("#modalClose").focus(); }

/* ---- Scratch ---- */
let drawing = false, moves = 0;
function initScratch() {
  const c = $("#scratch"), box = c.parentElement, g = c.getContext("2d");
  c.width = box.clientWidth; c.height = box.clientHeight; c.style.opacity = 1;
  if (state.scratched) { c.style.opacity = 0; return; }
  const gr = g.createLinearGradient(0, 0, c.width, c.height);
  gr.addColorStop(0, "#F4A6C1"); gr.addColorStop(1, "#E6D5F7");
  g.globalCompositeOperation = "source-over"; g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff"; g.font = "700 22px Georgia"; g.textAlign = "center"; g.fillText("Scratch here 💗", c.width / 2, c.height / 2);
}
function scratchAt(e) {
  const c = $("#scratch"), g = c.getContext("2d"), r = c.getBoundingClientRect();
  g.globalCompositeOperation = "destination-out"; g.beginPath();
  g.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, 7); g.fill();
  if (++moves % 12 === 0) checkScratch();
}
function checkScratch() {
  const c = $("#scratch"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let clear = 0, n = 0;
  for (let i = 3; i < d.length; i += 160) { n++; if (d[i] === 0) clear++; }
  if (clear / n > .5) revealAll();
}
function revealAll() {
  if (state.scratched) return;
  state.scratched = true; save(); $("#scratch").style.opacity = 0; confetti();
}

/* ---- Replay ---- */
function replay() {
  Object.assign(state, { screen: 1, reasons: 0, gifts: [], candlesOut: false, scratched: false });
  try { localStorage.removeItem(KEY); } catch (e) {}
  if (timer) toggleSlide();
  $("#env").classList.remove("open"); $("#env").setAttribute("aria-expanded", "false");
  $("#letter").classList.remove("show"); $("#envHint").hidden = false;
  $$(".candle").forEach(c => c.classList.remove("out"));
  $("#wishMsg").hidden = true; $("#cakeHint").hidden = false;
  renderReasons(); buildGifts(); showPhoto(0); save(); show(1);
}

/* ---- Init ---- */
function init() {
  load(); sizeFx(); addEventListener("resize", sizeFx);
  $("#herName").textContent = CONFIG.name; $("#sign").textContent = CONFIG.from;
  $("#letterText").textContent = CONFIG.letter; $("#bdayMsg").textContent = CONFIG.birthdayMessage;
  $("#finalMsg").textContent = CONFIG.finalMessage; safeImg($("#portrait"), CONFIG.portrait);
  const t = $("#bdayTitle"); t.innerHTML = "";
  "Happy Birthday".split(" ").forEach((w, i) => { const s = document.createElement("span"); s.textContent = w; s.style.animationDelay = i * .2 + "s"; t.append(s); });
  buildDots(); updateCountdown(); startHearts(); buildGifts(); renderReasons(); showPhoto(0);
  if (state.candlesOut) { $$(".candle").forEach(c => c.classList.add("out")); finishCake(false); }
  if (state.letterOpen) openLetter();
  $$("[data-next]").forEach(b => b.onclick = () => { if (state.screen === 1) playMusic(); show(Math.min(state.screen + 1, TOTAL)); });
  $("#pwBtn").onclick = checkPw; $("#pw").onkeydown = e => e.key === "Enter" && checkPw();
  $("#confettiBtn").onclick = confetti; $("#env").onclick = openLetter;
  $("#prev").onclick = () => showPhoto(gi - 1); $("#next").onclick = () => showPhoto(gi + 1); $("#slide").onclick = toggleSlide;
  $("#reasonHeart").onclick = revealReason; $("#blow").onclick = blow;
  $$(".candle").forEach(c => c.onclick = () => snuff(c));
  $("#modalClose").onclick = () => $("#modal").hidden = true;
  $("#modal").onclick = e => { if (e.target.id === "modal") e.currentTarget.hidden = true; };
  $("#revealBtn").onclick = revealAll; $("#replay").onclick = replay;
  const sc = $("#scratch");
  sc.onpointerdown = e => { drawing = true; sc.setPointerCapture(e.pointerId); scratchAt(e); };
  sc.onpointermove = e => drawing && scratchAt(e); sc.onpointerup = () => { drawing = false; checkScratch(); };
  show(state.screen || 1);
}
document.addEventListener("DOMContentLoaded", init);
