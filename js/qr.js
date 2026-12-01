/* Draws a printable card with a QR code that opens the invitation. */
const $ = id => document.getElementById(id);
const preview = /claude/.test(location.hostname);
const url = INFO.siteUrl || (location.protocol.startsWith("http") && !preview ? new URL("./", location.href).href : "");
const canvas = Object.assign(document.createElement("canvas"), {width: 1000, height: 1400});
const x = canvas.getContext("2d");

function line(t, y, size, color = "#0b4b38", font = "'Cormorant Garamond', Georgia, serif", weight = 600){
  x.font = `${weight} ${size}px ${font}`; x.textAlign = "center"; x.fillStyle = color;
  x.fillText(t, 500, y, 860);
}
async function draw(){
  await Promise.race([document.fonts.load("400 40px 'Great Vibes'").catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  const qr = new QRModel(-1, QRLevel.M);
  // pick the smallest QR size that holds the link
  for (let type = 2; type <= 20; type++) {
    try { qr.typeNumber = type; qr.dataList = []; qr.dataCache = null; qr.addData(url); qr.make(); break; }
    catch (e) { if (type === 20) throw e; }
  }
  x.fillStyle = "#0b4b38"; x.fillRect(0, 0, 1000, 1400);
  x.fillStyle = "#fcf8ea"; x.fillRect(40, 40, 920, 1320);
  x.strokeStyle = "#c39a45"; x.lineWidth = 6; x.strokeRect(62, 62, 876, 1276);
  line("You're invited", 210, 100, "#0b4b38", "'Great Vibes', cursive", 400);
  line(INFO.name1, 320, 54);  line("&", 385, 48, "#c39a45");  line(INFO.name2, 450, 54);
  const n = qr.getModuleCount(), cell = Math.floor(600 / (n + 8)), size = cell * (n + 8), left = (1000 - size) / 2, top = 520;
  x.fillStyle = "#fff"; x.fillRect(left, top, size, size);
  x.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
    if (qr.isDark(r, c)) x.fillRect(left + (c + 4) * cell, top + (r + 4) * cell, cell, cell);
  line("Scan to open our wedding invitation", 1200, 40);
  line("18 December 2026", 1270, 44);
  $("doc").src = canvas.toDataURL("image/png");
  $("doc").hidden = false; $("wait").hidden = true;
  $("download").disabled = $("print").disabled = false;
}
$("download").onclick = () => canvas.toBlob(blob => {
  const a = Object.assign(document.createElement("a"), {href: URL.createObjectURL(blob), download: "wedding-qr-card.png"});
  document.body.append(a); a.click(); a.remove();
});
$("print").onclick = () => window.print();
if (preview) $("download").hidden = $("print").hidden = true;
if (url) draw();
