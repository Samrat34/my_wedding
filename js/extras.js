/* Photo album button, wish + photo form, and the wishes wall. Settings are in config.js. */
(function(){
const by = id => document.getElementById(id);
const link = (id, url) => {
  const a = by(id); if (!a) return;
  if (url) { a.href = url; a.hidden = false; const soon = by(id + "Soon"); if (soon) soon.hidden = true; }
};
link("album", INFO.albumUrl);
const api = INFO.wishApiUrl;
if (!api) link("wishForm", INFO.wishFormUrl);   // old Google Form link still works if no API is set

const wall = by("wall");
const card = (name, text, photo) => {
  const c = document.createElement("blockquote"); c.className = "wishcard";
  if (photo) {
    const a = Object.assign(document.createElement("a"), {href: photo.replace(/sz=w\d+/, "sz=w2000"), target: "_blank", rel: "noopener"});
    a.append(Object.assign(new Image(), {src: photo, alt: "Photo shared by " + (name || "a friend"), loading: "lazy"}));
    c.append(a);
  }
  c.append(Object.assign(document.createElement("p"), {textContent: text}),
           Object.assign(document.createElement("cite"), {textContent: name || "A friend"}));
  return c;
};
const fill = cards => cards.length && wall.replaceChildren(...cards.map((c, i) => { c.style.animationDelay = Math.min(i, 10) * .1 + "s"; return c; }));

// ---- load wishes from the Apps Script web app ----
async function loadFromApi(){
  try {
    const res = await fetch(api + (api.includes("?") ? "&" : "?") + "t=" + Date.now());
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    fill(data.wishes.map(w => card(w.name, w.wish, w.photo)));
  } catch { wall.textContent = "Wishes could not be loaded right now."; }
}

// ---- old method: published CSV link (kept as a fallback) ----
function parse(text){
  const rows = [[""]]; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], row = rows[rows.length-1];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { row[row.length-1] += '"'; i++; }
      else if (ch === '"') quoted = false;
      else row[row.length-1] += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") row.push("");
    else if (ch === "\n") rows.push([""]);
    else if (ch !== "\r") row[row.length-1] += ch;
  }
  return rows;
}
async function loadFromCsv(){
  try {
    const res = await fetch(INFO.wishSheetCsvUrl);
    if (!res.ok) throw new Error(res.status);
    const [head, ...rows] = parse(await res.text());
    const n = head.findIndex(h => /name/i.test(h)), w = head.findIndex(h => /wish/i.test(h));
    if (n < 0 || w < 0) throw new Error("columns");
    fill(rows.filter(r => r[w] && r[w].trim()).reverse().slice(0, 60).map(r => card(r[n], r[w])));
  } catch { wall.textContent = "Wishes could not be loaded right now."; }
}

// ---- the form: shrinks the photo in the browser, then sends it ----
function shrink(file, max = 1280){
  return new Promise((ok, fail) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      ok(cv.toDataURL("image/jpeg", .82).split(",")[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("not an image")); };
    img.src = url;
  });
}
// backup sender: a hidden form posted into a hidden frame (works when fetch is blocked)
function viaForm(payload){
  return new Promise(done => {
    const id = "wf" + Date.now();
    const fr = Object.assign(document.createElement("iframe"), {name: id, hidden: true});
    const f = Object.assign(document.createElement("form"), {method: "POST", action: api, target: id, hidden: true});
    f.append(Object.assign(document.createElement("input"), {type: "hidden", name: "payload", value: payload}));
    document.body.append(fr, f); f.submit();
    setTimeout(() => { fr.remove(); f.remove(); done(); }, 7000);
  });
}
function setupForm(){
  const form = by("wishFormBox"); if (!form) return;
  form.hidden = false;
  const msg = by("wMsg"), send = by("wSend"), pic = by("wPhoto"), prev = by("wPreview");
  pic.onchange = () => {
    if (prev.src) URL.revokeObjectURL(prev.src);
    const f = pic.files[0]; prev.hidden = !f; if (f) prev.src = URL.createObjectURL(f);
  };
  form.onsubmit = async e => {
    e.preventDefault();
    if (by("wTrap").value) return;                      // spam trap
    send.disabled = true; msg.textContent = "Sending...";
    try {
      const hasPhoto = !!pic.files[0];
      const body = {name: by("wName").value.trim(), wish: by("wText").value.trim()};
      if (hasPhoto) {
        try { body.photo = await shrink(pic.files[0]); body.mime = "image/jpeg"; }
        catch { msg.textContent = "That photo could not be read. Please choose a JPG or PNG picture."; send.disabled = false; return; }
      }
      const payload = JSON.stringify(body);
      try { await fetch(api, {method: "POST", mode: "no-cors", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: payload}); }
      catch (err) { console.warn("fetch was blocked, using form fallback", err); await viaForm(payload); }
      msg.textContent = hasPhoto ? "Thank you! Your photo will appear on the wall after we have had a look at it." : "Thank you! Your message has been sent.";
      form.reset(); prev.hidden = true;
      setTimeout(loadFromApi, 4000);
    } catch (err) { console.error(err); msg.textContent = "Sorry, that did not send (" + (err && err.message || "network problem") + "). Please try again."; }
    send.disabled = false;
  };
}

if (wall) {
  if (api) { setupForm(); loadFromApi(); }
  else {
    const f = by("wishFormBox");
    if (f) { f.hidden = false; f.replaceChildren(Object.assign(document.createElement("p"), {textContent: "The memories form will open soon."})); }
    if (INFO.wishSheetCsvUrl) loadFromCsv();
  }
}
})();
