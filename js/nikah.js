const btn = document.getElementById("print");
// printing is blocked inside the claude.ai preview, so the button is hidden there
if (/claude/.test(location.hostname)) btn.hidden = true;
btn.onclick = () => window.print();
