const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-f]").forEach(e => e.textContent = INFO[e.dataset.f]);
INFO.events.forEach(([t,w,x]) => {
  const c = document.createElement("article"); c.className = "event";
  [["h3",t],["p",w],["p",x]].forEach(([tag,v]) => c.appendChild(Object.assign(document.createElement(tag),{textContent:v})));
  $("eventList").appendChild(c);
});

for (let i = 0; i < 9; i++) {
  const s = document.createElement("div"); s.className = "string";
  s.style.animationDelay = -i * .6 + "s";
  s.innerHTML = "<i></i>".repeat([7,4,3,2,2,2,3,4,7][i]);
  $("garland").appendChild(s);
}

const target = new Date(INFO.start);
function tick(){
  let t = Math.max(0, Math.floor((target - Date.now()) / 1000));
  $("d").textContent = Math.floor(t/86400); $("h").textContent = Math.floor(t/3600)%24;
  $("m").textContent = Math.floor(t/60)%60;  $("s").textContent = t%60;
  if (!t) $("countTitle").textContent = "The celebration has begun";
}
tick(); setInterval(tick, 1000);

if (location.hash) $("cover").hidden = true;   // no envelope when coming back from the gallery

/* petals */
const cv = $("petals"), cx = cv.getContext("2d");
let petals = [];
const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
addEventListener("resize", size); size();
const petal = (y, keep) => ({x:Math.random()*cv.width, y, r:4+Math.random()*6, v:.5+Math.random()*1.3, a:Math.random()*7, keep, c:["#e8bd6a","#5fc79a","#fff0ad"][Math.random()*3|0]});
for (let i = 0; i < 24; i++) petals.push(petal(Math.random()*innerHeight, true));
function burst(){ for (let i = 0; i < 26; i++) petals.push(petal(-Math.random()*300, false)); }
(function draw(){
  cx.clearRect(0,0,cv.width,cv.height);
  petals = petals.filter(p => {
    p.y += p.v; p.a += .02; p.x += Math.sin(p.a);
    if (p.y > cv.height + 10) { if (!p.keep) return false; p.y = -10; p.x = Math.random()*cv.width; }
    cx.fillStyle = p.c; cx.globalAlpha = .8; cx.beginPath();
    cx.ellipse(p.x, p.y, p.r, p.r*.55, p.a, 0, 7); cx.fill();
    return true;
  });
  requestAnimationFrame(draw);
})();

$("seal").onclick = () => {
  $("envelope").classList.add("opening");
  setTimeout(() => { $("cover").classList.add("open"); celebrate(); }, calm ? 0 : 900);
};

/* gentle card tilt on mouse hover */
const card = $("card");
if (!calm && matchMedia("(hover:hover)").matches) {
  card.onmousemove = e => { const b = card.getBoundingClientRect();
    card.style.transform = `perspective(900px) rotateY(${((e.clientX-b.left)/b.width-.5)*6}deg) rotateX(${-((e.clientY-b.top)/b.height-.5)*4}deg)`; };
  card.onmouseleave = () => card.style.transform = "";
}

const title = `Wedding of ${INFO.name1} & ${INFO.name2}`;
const place = `${INFO.venue}, ${INFO.address}`;
const utc = s => new Date(s).toISOString().replace(/[-:]|\.\d{3}/g,"");
$("map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
$("cal").href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${utc(INFO.start)}/${utc(INFO.end)}&location=${encodeURIComponent(place)}`;

let timer;
function toast(msg){ const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 2800); }
async function copy(text){ try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }
$("share").onclick = async () => {
  const text = `You're invited! ${title}, Friday 18 December 2026, ${INFO.time}, ${place}.`;
  if (await copy(text)) toast("Invitation copied"); else { $("reply").textContent = text; toast("Select and copy the text below"); $("reply").scrollIntoView(); }
};
$("shower").onclick = burst;

/* twinkling lights, scroll animations, progress bar */
for (let i = 0; i < 45; i++) {
  const t = document.createElement("i"); t.className = "twinkle";
  t.style.cssText = `left:${Math.random()*98}%;top:${Math.random()*100}%;animation-delay:${-Math.random()*3}s`;
  document.body.appendChild(t);
}
const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) { x.target.classList.add("reveal"); seen.unobserve(x.target); }
}), {threshold:.12});
document.querySelectorAll("main section").forEach(x => seen.observe(x));
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max > 0 ? scrollY/max : 0})`;
  $("top").hidden = scrollY < 500;
});
$("top").onclick = () => scrollTo({top:0, behavior: calm ? "auto" : "smooth"});

/* celebrations: balloons, fireworks and hearts */
function balloons(){
  for (let i = 0; i < 18; i++) {
    const heart = i % 3 === 0, e = document.createElement("div");
    e.className = "float " + (heart ? "" : "balloon");
    if (heart) { e.textContent = "\u2665"; e.style.cssText = "font-size:42px;color:#8ee3b8;"; }
    else e.style.background = ["#f59b1c","#2e9e74","#e8bd6a","#fff5e4"][i%4];
    e.style.left = Math.random()*90 + "vw";
    e.style.setProperty("--dx", (Math.random()*100-50) + "px");
    e.style.animationDuration = 4 + Math.random()*3 + "s";
    e.style.animationDelay = Math.random() + "s";
    e.style.opacity = .92;
    e.onanimationend = () => e.remove();
    document.body.appendChild(e);
  }
}
function firework(x, y){
  if (calm) return;
  const colour = ["#ffd04a","#8ee3b8","#7fe0c4","#fff5e4"][Math.random()*4|0];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("div"), a = i/28*6.283, r = 60 + Math.random()*70;
    p.className = "spark"; p.style.cssText = `left:${x}px;top:${y}px;background:${colour}`;
    document.body.appendChild(p);
    p.animate([{transform:"none",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+30}px)`,opacity:0}],{duration:1100,easing:"ease-out",fill:"forwards"}).onfinish = () => p.remove();
  }
}
function celebrate(){
  burst(); balloons();
  for (let i = 0; i < 7; i++) setTimeout(() => firework(innerWidth*(.15+Math.random()*.7), innerHeight*(.1+Math.random()*.45)), i*350);
}
$("party").onclick = celebrate;
document.querySelectorAll("figure").forEach(f => f.onclick = e => firework(e.clientX, e.clientY));

/* soft chime melody made in the browser, no audio file needed */
let audio, loop, step = 0;
const notes = [523,659,784,880,784,659,587,659];
$("music").onclick = e => {
  if (loop) { clearInterval(loop); loop = null; e.target.textContent = "Play music"; }
  else {
    audio = audio || new AudioContext(); audio.resume();
    loop = setInterval(() => {
      const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime;
      o.frequency.value = notes[step++ % notes.length];
      g.gain.setValueAtTime(.08, n); g.gain.exponentialRampToValueAtTime(.001, n+1.2);
      o.connect(g).connect(audio.destination); o.start(n); o.stop(n+1.2);
    }, 480);
    e.target.textContent = "Stop music";
  }
  e.target.setAttribute("aria-pressed", !!loop);
};

$("form").onsubmit = e => {
  e.preventDefault();
  const msg = `RSVP from ${$("guest").value}: ${$("answer").value}${$("answer").selectedIndex ? "" : ", " + $("count").value}. ${$("wish").value}`.trim();
  const url = `https://wa.me/${INFO.whatsapp}?text=${encodeURIComponent(msg)}`;
  burst();
  window.open(url, "_blank", "noopener");
  const link = Object.assign(document.createElement("a"), {href:url, target:"_blank", rel:"noopener", className:"btn gold", textContent:"Open WhatsApp"});
  $("reply").replaceChildren("Press Send in WhatsApp to deliver your reply. If it did not open, use this button.", document.createElement("br"), link);
};

/* slowly turning mandala behind the card */
let art = "";
for (let i = 0; i < 24; i++) art += `<g transform="rotate(${i*15} 200 200)"><path d="M200 200Q170 100 200 20Q230 100 200 200"/><circle cx="200" cy="14" r="6"/></g>`;
[60,120,170].forEach(r => art += `<circle cx="200" cy="200" r="${r}" stroke-dasharray="3 7"/>`);
document.body.insertAdjacentHTML("afterbegin", `<svg class="mandala" viewBox="0 0 400 400" fill="none" stroke="#e8bd6a" aria-hidden="true">${art}</svg>`);
