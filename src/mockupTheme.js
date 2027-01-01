const MOCKUP_CSS = `
:root {
  --rf-navy: #14283d;
  --rf-navy-2: #1d3347;
  --rf-blue: var(--rf-accent);
  --rf-blue-soft: #eef1ea;
  --rf-cream: #faf8f3;
  --rf-paper: #ffffff;
  --rf-ink: #14283d;
  --rf-muted: #5d6368;
  --rf-line: #ddd9cf;
  --rf-shadow: 0 18px 46px rgba(15,42,68,.10);
}

body {
  background: var(--rf-cream) !important;
}

body[data-restless-theme="light"] > #root > div,
body[data-restless-theme="light"] main,
body[data-restless-theme="light"] footer,
body[data-restless-theme="light"] header {
  background-color: var(--rf-cream) !important;
}

body[data-restless-theme="dark"] {
  --rf-cream: #0f1c2a;
  --rf-paper: #172a3d;
  --rf-ink: #ece7dd;
  --rf-muted: #a9b3bd;
  --rf-line: rgba(255,255,255,.10);
  --rf-blue-soft: #1d3347;
  --rf-shadow: 0 18px 46px rgba(0,0,0,.24);
  background: #0f1c2a !important;
}

header {
  border-bottom: 0 !important;
  padding-top: 14px !important;
  padding-bottom: 12px !important;
  position: relative;
  z-index: 15;
}

header > div {
  max-width: 920px !important;
  background: var(--rf-paper) !important;
  border: 1px solid var(--rf-line) !important;
  border-radius:3px !important;
  padding: 12px 14px !important;
  box-shadow: var(--rf-shadow) !important;
}

header h1 {
  color: var(--rf-navy) !important;
  font-family: 'Cormorant Garamond', Georgia, serif !important;
  font-size: 24px !important;
  font-weight: 700 !important;
  letter-spacing: -.02em !important;
}
body[data-restless-theme="dark"] header h1 { color: #fff !important; }
header h1 span { color:var(--rf-accent-text) !important; font-weight: 700 !important; }
header h1 + p { display: none !important; }
header .w-9.h-9.rounded-xl {
  background: linear-gradient(145deg,#14283d,#132538) !important;
  border-radius:3px !important;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.08) !important;
}
header .w-9.h-9.rounded-xl svg { display:none !important; }
header .w-9.h-9.rounded-xl::after {
  content: 'R.';
  color: #fff;
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 700;
  font-size: 18px;
  letter-spacing: -1px;
}
header button {
  border: 1px solid var(--rf-line) !important;
  background: var(--rf-paper) !important;
  color: var(--rf-navy) !important;
}
body[data-restless-theme="dark"] header button:not([data-rf-books]) { color:#fff !important; }
header button[data-rf-books] {
  background: var(--rf-accent) !important;
  border-color: var(--rf-accent) !important;
  color: #dcbb7c !important;
  box-shadow: 0 6px 16px rgba(20,40,61,.28) !important;
}

header [role="group"] {
  margin-top: 10px !important;
  gap: 7px !important;
}
header [role="group"] button {
  padding: 6px 11px !important;
  border-radius:3px !important;
  font-weight: 700 !important;
}
header [role="group"] button[aria-pressed="true"] {
  background: var(--rf-accent) !important;
  color: #fff !important;
  border-color: var(--rf-accent) !important;
}

main {
  padding-top: 8px !important;
  padding-bottom: 20px !important;
}
main > div {
  max-width: 920px !important;
}

main section.rounded-3xl {
  background: var(--rf-paper) !important;
  border: 1px solid var(--rf-line) !important;
  border-radius:3px !important;
  box-shadow: var(--rf-shadow) !important;
  overflow: hidden !important;
  position: relative !important;
}
main section.rounded-3xl::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 260px;
  background:
    radial-gradient(circle at 82% 24%, rgba(255,218,167,.72), transparent 27%),
    linear-gradient(135deg, rgba(238,247,255,.95), rgba(255,246,231,.9));
  pointer-events: none;
}
body[data-restless-theme="dark"] main section.rounded-3xl::before {
  background: radial-gradient(circle at 82% 24%, rgba(20,40,61,.24), transparent 27%), linear-gradient(135deg,#172a3d,#132538);
}
main section.rounded-3xl > div:first-child {
  position: relative;
  padding: 34px 30px 24px !important;
  min-height: 280px;
}
main section.rounded-3xl > div:first-child > div:first-child {
  background: rgba(255,255,255,.82) !important;
  color: var(--rf-navy) !important;
  border: 1px solid rgba(15,42,68,.08) !important;
  backdrop-filter: blur(8px);
}
body[data-restless-theme="dark"] main section.rounded-3xl > div:first-child > div:first-child { background:rgba(10,30,48,.72)!important; color:#ece7dd!important; }
main section.rounded-3xl h2 {
  max-width: 590px !important;
  color: var(--rf-navy) !important;
  font-family: 'Cormorant Garamond', Georgia, serif !important;
  font-weight: 700 !important;
  letter-spacing: -.035em !important;
  font-size: clamp(38px,7vw,62px) !important;
  line-height: 1.00 !important;
  margin-top: 18px !important;
}
body[data-restless-theme="dark"] main section.rounded-3xl h2 { color:#fff!important; }
main section.rounded-3xl h2 + p {
  color: var(--rf-muted) !important;
  font-size: 18px !important;
  line-height: 1.55 !important;
  max-width: 610px !important;
}
main section.rounded-3xl .grid.grid-cols-3 {
  margin-top: 20px !important;
  gap: 10px !important;
}
main section.rounded-3xl .grid.grid-cols-3 > div, main section.rounded-3xl .grid.grid-cols-3 > button {
  background: rgba(255,255,255,.88) !important;
  border: 1px solid var(--rf-line) !important;
  min-height: 52px !important;
  border-radius:3px !important;
  padding: 10px 12px !important;
}
body[data-restless-theme="dark"] main section.rounded-3xl .grid.grid-cols-3 > div, body[data-restless-theme="dark"] main section.rounded-3xl .grid.grid-cols-3 > button { background:rgba(15,41,65,.88)!important; }
main section.rounded-3xl .grid.grid-cols-3 svg { color:var(--rf-accent-text) !important; }
main section.rounded-3xl .grid.grid-cols-3 span { color: var(--rf-ink) !important; }

main section.rounded-3xl > div:last-child {
  position: relative;
  background: linear-gradient(180deg, rgba(234,244,255,.72), rgba(255,255,255,.96)) !important;
  border-top: 1px solid var(--rf-line) !important;
  padding: 22px 26px 26px !important;
}
body[data-restless-theme="dark"] main section.rounded-3xl > div:last-child { background:#132538!important; }
main section.rounded-3xl > div:last-child h3 { color: var(--rf-ink) !important; font-family:'Cormorant Garamond',Georgia,serif!important; }
main section.rounded-3xl > div:last-child p { color: var(--rf-muted) !important; }
main section.rounded-3xl > div:last-child svg { color:var(--rf-accent-text) !important; }
main section.rounded-3xl > div:last-child .flex.gap-2.overflow-x-auto {
  display: grid !important;
  grid-template-columns: repeat(2,minmax(0,1fr)) !important;
  overflow: visible !important;
  gap: 10px !important;
}
main section.rounded-3xl > div:last-child .flex.gap-2.overflow-x-auto button {
  white-space: normal !important;
  border-radius:3px !important;
  min-height: 54px !important;
  background: var(--rf-paper) !important;
  border: 1px solid var(--rf-line) !important;
  color: var(--rf-ink) !important;
  box-shadow: 0 8px 20px rgba(15,42,68,.05) !important;
  font-weight: 700 !important;
}

main .rounded-2xl {
  border-radius:3px !important;
}
main .space-y-4 > .flex.justify-start > div > .rounded-2xl {
  background: var(--rf-paper) !important;
  border: 1px solid var(--rf-line) !important;
  box-shadow: var(--rf-shadow) !important;
  padding: 22px !important;
}
main .space-y-4 > .flex.justify-end .rounded-2xl {
  background: var(--rf-accent) !important;
  color: #fff !important;
}
main .space-y-4 > .flex.justify-end .rounded-2xl p { color:#fff!important; }
main p, main li { color: var(--rf-ink) !important; }
main a, main button { transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease; }
main button:active { transform: scale(.985); }

footer {
  border-top: 0 !important;
  padding-top: 8px !important;
  padding-bottom: 14px !important;
}
footer > div {
  max-width: 920px !important;
  background: var(--rf-paper) !important;
  border: 1px solid var(--rf-line) !important;
  border-radius:3px !important;
  padding: 12px !important;
  box-shadow: 0 14px 34px rgba(15,42,68,.10) !important;
}
footer textarea {
  background: #ffffff !important;
  color: var(--rf-ink) !important;
  border: 1px solid var(--rf-line) !important;
  border-radius:3px !important;
}
body[data-restless-theme="dark"] footer textarea { background:#132538!important; }
footer textarea::placeholder { color:#6b7178!important; }
footer .w-12.h-12 {
  background: var(--rf-accent) !important;
  color: #fff !important;
  border-radius:3px !important;
  box-shadow: 0 8px 18px rgba(20,40,61,.25) !important;
}
footer button:not([data-rf-books]), footer a { color: var(--rf-muted) !important; }
footer button[data-rf-books] { color: #7c5e27 !important; }
body[data-restless-theme="dark"] footer button[data-rf-books] { color: #dcbb7c !important; }

.restless-mockup-strip {
  display:grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap:10px;
  margin-top:16px;
}
.restless-mockup-strip > div {
  border:1px solid var(--rf-line);
  border-radius:3px;
  padding:14px;
  background:var(--rf-paper);
  text-align:center;
}
.restless-mockup-strip strong { display:block; color:var(--rf-ink); font-size:14px; }
.restless-mockup-strip span { display:block; color:var(--rf-muted); font-size:12px; margin-top:3px; line-height:1.35; }
.restless-mockup-strip .rf-dot { width:28px;height:28px;border-radius:50%;background:var(--rf-blue-soft);display:grid;place-items:center;margin:0 auto 8px;color:var(--rf-accent-text);font-weight:900; }

@media (max-width:640px) {
  header { padding-left:10px!important; padding-right:10px!important; }
  header > div, footer > div { border-radius:3px!important; }
  main { padding-left:10px!important; padding-right:10px!important; }
  main section.rounded-3xl > div:first-child { padding:28px 20px 22px!important; }
  main section.rounded-3xl h2 { font-size:40px!important; }
  main section.rounded-3xl .grid.grid-cols-3 { grid-template-columns:1fr!important; }
  main section.rounded-3xl > div:last-child .flex.gap-2.overflow-x-auto { grid-template-columns:1fr!important; }
  .restless-mockup-strip { grid-template-columns:1fr!important; }
  footer { padding-left:10px!important; padding-right:10px!important; }
}
`;

// Copy and the body[data-restless-theme] flag are set by App.jsx.
const style = document.createElement('style');
style.id = 'restless-approved-mockup-theme';
style.textContent = MOCKUP_CSS;
document.head.appendChild(style);
