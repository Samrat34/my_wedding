/* Upload photos named memory1.jpg, memory2.jpg ... next to this file.
   They appear automatically. Raise MAX if you have more. */
const MAX = 40;
const $ = id => document.getElementById(id);
let current = 0;
const shots = () => [...document.querySelectorAll(".shot")];
function show(i){
  const all = shots(); current = (i + all.length) % all.length;
  const img = all[current].firstChild; $("big").src = img.src; $("big").alt = img.alt;
}
for (let n = 1; n <= MAX; n++) {
  const b = document.createElement("button"), img = new Image();
  b.className = "shot"; b.hidden = true; b.append(img); $("grid").append(b);
  img.alt = "Memory " + n;
  img.onload = () => { b.hidden = false; $("empty").hidden = true; };
  img.onerror = () => b.remove();
  img.src = "memory" + n + ".jpg";
  b.onclick = () => { show(shots().indexOf(b)); $("box").showModal(); };
}
$("prev").onclick = () => show(current - 1);
$("next").onclick = () => show(current + 1);
$("close").onclick = () => $("box").close();
$("box").onkeydown = e => { if (e.key === "ArrowLeft") show(current - 1); if (e.key === "ArrowRight") show(current + 1); };
