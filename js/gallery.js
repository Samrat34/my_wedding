/* Upload photos named memory1.jpg, memory2.jpg ... next to gallery.html.
   Demo pictures show only until your first photo is found. */
const MAX = 40;
const DEMOS = 6;
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0, slide = null;
const shots = () => [...document.querySelectorAll(".shot")];

function show(i){
  const all = shots(); current = (i + all.length) % all.length;
  const img = all[current].firstChild, big = $("big");
  big.src = img.dataset.full || img.src; big.alt = img.alt;
  big.classList.remove("pop"); void big.offsetWidth; big.classList.add("pop");
}

// resolves to a card if the picture exists, otherwise null
const load = (src, alt) => new Promise(done => {
  const img = new Image();
  img.onload = () => { const b = document.createElement("button"); b.className = "shot"; b.type = "button"; b.append(img); done(b); };
  img.onerror = () => done(null);
  img.alt = alt; img.src = src;
});

// approved photos that friends posted through the memories form
async function guestPhotos(){
  if (typeof INFO === "undefined" || !INFO.wishApiUrl) return [];
  try {
    const res = await fetch(INFO.wishApiUrl + (INFO.wishApiUrl.includes("?") ? "&" : "?") + "t=" + Date.now());
    const data = await res.json();
    if (!data.ok) return [];
    const cards = await Promise.all(data.wishes.filter(w => w.photo).map(async w => {
      const b = await load(w.photo, "Photo shared by " + (w.name || "a friend"));
      if (b) b.firstChild.dataset.full = w.photo.replace(/sz=w\d+/, "sz=w2000");
      return b;
    }));
    return cards.filter(Boolean);
  } catch { return []; }
}

async function start(){
  const many = (n, path, label) => Promise.all(Array.from({length:n}, (_, i) => load(path + (i+1) + ".jpg", label + " " + (i+1))));
  let cards = (await many(MAX, "memory", "Memory")).filter(Boolean).concat(await guestPhotos());
  if (!cards.length) { cards = (await many(DEMOS, "demo/demo", "Demo picture")).filter(Boolean); $("empty").hidden = false; }
  cards.forEach((b, i) => {
    b.style.animationDelay = Math.min(i, 12) * .12 + "s";
    b.onclick = () => { show(i); $("box").showModal(); };
    $("grid").append(b);
  });
}
start();

function stop(){ clearInterval(slide); slide = null; }
$("play").onclick = () => {
  if (!shots().length) return;
  show(0); $("box").showModal(); stop();
  slide = setInterval(() => show(current + 1), 2800);
};
$("prev").onclick = () => { stop(); show(current - 1); };
$("next").onclick = () => { stop(); show(current + 1); };
$("close").onclick = () => $("box").close();
$("box").onclose = stop;
$("box").onkeydown = e => { if (e.key === "ArrowLeft") $("prev").click(); if (e.key === "ArrowRight") $("next").click(); };

function heart(){
  if (calm) return;
  const h = document.createElement("div");
  h.className = "float"; h.textContent = "\u2665";
  h.style.cssText = `left:${Math.random()*90}vw;color:${["#8ee3b8","#ffd04a","#fff5e4"][Math.random()*3|0]};font-size:${20+Math.random()*28}px;animation-duration:${4+Math.random()*3}s`;
  h.style.setProperty("--dx", (Math.random()*100-50) + "px");
  h.onanimationend = () => h.remove();
  document.body.append(h);
}
$("hearts").onclick = () => { for (let i = 0; i < 20; i++) setTimeout(heart, i*80); };
setInterval(heart, 1400);
