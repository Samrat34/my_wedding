/* Draws the invitation card and the Nikah Nama. The picture on screen,
   the download and the printout are all the same image. Details come from config.js. */
const $ = id => document.getElementById(id);
const W = 1240, H = 1754, GOLD = "#c39a45", GREEN = "#0b4b38", IVORY = "#fcf8ea";
const canvas = Object.assign(document.createElement("canvas"), {width: W*2, height: H*2});
const x = canvas.getContext("2d");
x.scale(2, 2);

const SERIF = "'Cormorant Garamond', Georgia, serif", SCRIPT = "'Great Vibes', cursive",
      ARABIC = "'Amiri', serif", BANGLA = "'Hind Siliguri', sans-serif";
const BISMILLAH = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
const VERSE = "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ";
const MEANING = "Among His signs is that He created for you spouses from among yourselves, so that you may find peace with them, and He placed love and mercy between you.";

function text(t, y, size, o = {}) {
  const {font = SERIF, color = GREEN, weight = 600, cx = W/2, max = 840, italic = false, rtl = false} = o;
  x.save();
  x.direction = rtl ? "rtl" : "ltr";
  x.textAlign = "center"; x.fillStyle = color;
  let s = size;
  const set = () => x.font = `${italic ? "italic " : ""}${weight} ${s}px ${font}`;
  set();
  while (x.measureText(t).width > max && s > 10) { s--; set(); }
  x.fillText(t, cx, y);
  x.restore();
}
function wrap(t, y, size, line, o = {}) {
  const max = o.max || 840;
  x.font = `${o.italic ? "italic " : ""}${o.weight || 600} ${size}px ${o.font || SERIF}`;
  const rows = [""];
  t.split(" ").forEach(word => {
    const next = (rows[rows.length-1] + " " + word).trim();
    if (x.measureText(next).width > max && rows[rows.length-1]) rows.push(word);
    else rows[rows.length-1] = next;
  });
  rows.forEach((r, i) => text(r, y + i*line, size, o));
  return y + rows.length*line;
}
function circle(cx, cy, r, fill) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = fill; x.fill(); }
function flower(cx, cy, r, color) {
  for (let i = 0; i < 6; i++) {
    const a = i*Math.PI/3;
    x.beginPath(); x.ellipse(cx + Math.cos(a)*r*.55, cy + Math.sin(a)*r*.55, r*.55, r*.3, a, 0, 7);
    x.fillStyle = color; x.fill();
  }
  circle(cx, cy, r*.25, IVORY);
}
function leaf(cx, cy, a, size, color) {
  x.beginPath(); x.ellipse(cx, cy, size, size*.4, a, 0, 7); x.fillStyle = color; x.fill();
}
function rect(inset, width, color) {
  x.lineWidth = width; x.strokeStyle = color; x.strokeRect(inset, inset, W-2*inset, H-2*inset);
}
// a flowering vine from one point to another
function vine(x1, y1, x2, y2, n, c1, c2) {
  const dx = (x2-x1)/n, dy = (y2-y1)/n, len = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
  x.save(); x.translate(x1, y1); x.rotate(angle);
  for (let i = 0; i < n; i++) {
    const a = i*len, d = i % 2 ? -1 : 1;
    x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + len/2, 30*d, a + len, 0);
    x.strokeStyle = GOLD; x.lineWidth = 2.5; x.stroke();
    flower(a + len/2, -11*d, 15, i % 2 ? c1 : c2);
    leaf(a + len*.18, 9*d, .7*d, 11, c1); leaf(a + len*.8, 10*d, -.7*d, 11, c1);
  }
  x.restore();
}
function border(base, c1, c2) {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  rect(14, 5, GOLD); rect(26, 1.5, GOLD); rect(90, 2, GOLD); rect(102, 4, GOLD);
  vine(80, 58, W-80, 58, 14, c1, c2); vine(80, H-58, W-80, H-58, 14, c1, c2);
  vine(58, 80, 58, H-80, 20, c1, c2); vine(W-58, 80, W-58, H-80, 20, c1, c2);
  [[58,58],[W-58,58],[58,H-58],[W-58,H-58]].forEach(([a,b]) => { circle(a, b, 38, base); flower(a, b, 36, GOLD); });
}
function arch(fill) {
  x.beginPath();
  x.moveTo(122, H-122); x.lineTo(122, 430);
  x.bezierCurveTo(122, 300, 200, 330, 240, 270);
  x.bezierCurveTo(300, 190, 530, 220, W/2, 124);
  x.bezierCurveTo(710, 220, 940, 190, 1000, 270);
  x.bezierCurveTo(1040, 330, 1118, 300, 1118, 430);
  x.lineTo(1118, H-122); x.closePath();
  x.fillStyle = fill; x.fill(); x.lineWidth = 4; x.strokeStyle = GOLD; x.stroke();
}
function corners(c1, c2) {
  [1, -1].forEach(s => {
    x.save(); if (s < 0) { x.translate(W, 0); x.scale(-1, 1); }
    x.beginPath(); x.moveTo(125, 330); x.bezierCurveTo(130, 160, 280, 130, 540, 128);
    x.strokeStyle = GOLD; x.lineWidth = 2.5; x.stroke();
    for (let i = 0; i < 12; i++) leaf(145 + (i % 6)*58, i < 6 ? 150 + (i % 2)*28 : 190 - i*3 + (i % 3)*30, i, 14, c1);
    flower(165, 170, 36, c2); flower(265, 150, 22, GOLD); flower(155, 280, 22, GOLD); flower(390, 140, 17, c2);
    x.restore();
  });
}
function divider(y, color = GOLD) {
  x.strokeStyle = color; x.lineWidth = 2;
  [[360, 575], [665, 880]].forEach(([a,b]) => { x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); });
  flower(W/2, y, 20, color);
}

const when = new Date(INFO.start).toLocaleDateString("en-GB",
  {weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka"});

function nikah() {
  border(IVORY, GREEN, "#2e9e74");
  arch("#edf5ee"); corners(GREEN, "#2e9e74");
  text(BISMILLAH, 268, 44, {font: ARABIC, rtl: true, max: 620});
  let y = wrap(VERSE, 342, 34, 60, {font: ARABIC, rtl: true, max: 930});
  y = wrap(MEANING, y - 8, 24, 31, {italic: true, max: 920});
  text("Qur'an 30:21, plain-English meaning", y + 4, 20);
  text("Nikah Nama", y + 80, 70, {weight: 700});
  divider(y + 112);
  y = Math.min(y, 610);
  text("With the blessings of Allah and our families, we celebrate", y + 160, 29);
  text("the marriage of", y + 194, 29);
  text(INFO.name1, y + 280, 86, {font: SCRIPT, weight: 400});
  if (INFO.parents1) text(INFO.parents1, y + 316, 24);
  text("and", y + 350, 44, {font: SCRIPT, weight: 400, color: GOLD});
  text(INFO.name2, y + 432, 86, {font: SCRIPT, weight: 400});
  if (INFO.parents2) text(INFO.parents2, y + 466, 24);
  text("on " + when, y + 535, 32, {weight: 700});

  const field = (label, from, to, at) => {
    x.font = `700 28px ${SERIF}`; x.textAlign = "left"; x.fillStyle = GREEN; x.fillText(label, from, at);
    x.beginPath(); x.moveTo(from + x.measureText(label).width + 14, at + 4); x.lineTo(to, at + 4);
    x.strokeStyle = GOLD; x.lineWidth = 2; x.stroke();
  };
  const f = Math.max(1205, y + 575);
  field("Place", 185, 605, f);        field("Mahr", 635, 1055, f);
  field("Wali", 185, 605, f + 46);    field("Witness 1", 635, 1055, f + 46);
  field("Witness 2", 185, 605, f + 92);

  [["Bride", 305], ["Groom", W/2], ["Soulmate", 935]].forEach(([label, cx]) => {
    text(label, 1400, 44, {font: SCRIPT, weight: 400, cx});
    x.fillStyle = "#fff"; x.fillRect(cx - 100, 1415, 200, 175);
    x.strokeStyle = GREEN; x.lineWidth = 3; x.strokeRect(cx - 100, 1415, 200, 175);
  });
  text("+", 1520, 62, {cx: 462}); text("=", 1520, 62, {cx: 778});
  x.save(); x.setLineDash([6, 8]); x.strokeStyle = GOLD; x.lineWidth = 3;
  x.beginPath(); x.moveTo(935, 1562);
  x.bezierCurveTo(840, 1500, 870, 1435, 935, 1475); x.bezierCurveTo(1000, 1435, 1030, 1500, 935, 1562);
  x.stroke(); x.restore();
  text("A keepsake of our nikah. This is not the legal marriage document.", 1618, 20);
}

function card() {
  border(GREEN, "#7fc9a4", IVORY);
  arch(IVORY); corners("#7fc9a4", "#2e9e74");
  text("শুভ বিবাহ", 300, 58, {font: BANGLA});
  text(BISMILLAH, 385, 46, {font: ARABIC, rtl: true});
  text("Together with our families, we invite you", 470, 34);
  text("to celebrate the wedding of", 514, 34);
  text(INFO.name1, 645, 100, {font: SCRIPT, weight: 400});
  if (INFO.parents1) text(INFO.parents1, 690, 26);
  text("&", 765, 72, {font: SCRIPT, weight: 400, color: GOLD});
  text(INFO.name2, 880, 100, {font: SCRIPT, weight: 400});
  if (INFO.parents2) text(INFO.parents2, 925, 26);
  divider(975);
  text(when, 1050, 46, {weight: 700});
  text(INFO.time, 1100, 34);
  text(INFO.venue, 1170, 44, {weight: 700});
  text(INFO.address, 1215, 30);
  divider(1265);
  text("Celebrations", 1335, 56, {font: SCRIPT, weight: 400});
  INFO.events.slice(0, 4).forEach(([name, date], i) => {
    text(name + "  \u2022  " + date, 1392 + i*46, 31);
  });
  text("We can't wait to see you", 1600, 54, {font: SCRIPT, weight: 400, color: GOLD});
}

const img = $("doc"), kind = img.dataset.kind;
const fileName = kind === "card" ? "wedding-invitation-card.png" : "nikah-nama.png";

async function start() {
  const need = [`600 30px ${SERIF}`, `700 30px ${SERIF}`, `italic 600 30px ${SERIF}`, `400 30px ${SCRIPT}`,
                `600 30px ${ARABIC}`, `600 30px ${BANGLA}`];
  const sample = "Aa " + BISMILLAH + " শুভ বিবাহ";
  // wait for the web fonts, but never longer than 4 seconds
  await Promise.race([Promise.all(need.map(f => document.fonts.load(f, sample))).catch(() => {}),
                      new Promise(done => setTimeout(done, 4000))]);
  (kind === "card" ? card : nikah)();
  img.src = canvas.toDataURL("image/png");
  img.hidden = false; $("wait").hidden = true;
  $("download").disabled = $("print").disabled = false;
}
$("download").onclick = () => canvas.toBlob(blob => {
  const a = Object.assign(document.createElement("a"), {href: URL.createObjectURL(blob), download: fileName});
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
$("print").onclick = () => window.print();
// downloads and printing are blocked inside the claude.ai preview
if (/claude/.test(location.hostname)) $("download").hidden = $("print").hidden = true;
start();
