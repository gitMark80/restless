const CLEANUP_CSS = `
:root { --rf-blue:var(--rf-accent); --rf-blue-soft:#eef1ea; --rf-navy:#14283d; --rf-paper:#fff; --rf-line:#ddd9cf; --rf-light-bg:#faf8f3; }
.restless-mockup-strip{display:none!important} main section.rounded-3xl>div:last-child>.flex.items-start.gap-3{display:none!important} main section.rounded-3xl>div:last-child>p.mt-4{margin-top:0!important}[data-restless-conversion-path]{display:none!important}
/* Skip the old landing/welcome card entirely so Restless opens straight to chat. */
main>div>section.rounded-3xl{display:none!important}
body[data-restless-theme="light"]{--rf-cream:var(--rf-light-bg)!important;--rf-paper:#fff!important;--rf-ink:#14283d!important;--rf-muted:#5d6368!important;--rf-line:#ddd9cf!important;background:var(--rf-light-bg)!important}
body[data-restless-theme="light"]>#root>div,body[data-restless-theme="light"] header,body[data-restless-theme="light"] main,body[data-restless-theme="light"] footer{background:var(--rf-light-bg)!important}
body[data-restless-theme="light"] header>div,body[data-restless-theme="light"] footer>div,body[data-restless-theme="light"] main section.rounded-3xl{background-color:#fff!important}
body[data-restless-theme="light"] main section.rounded-3xl::before{background:radial-gradient(circle at 82% 22%,rgba(255,226,185,.28),transparent 27%),linear-gradient(135deg,rgba(240,248,255,.98),rgba(255,255,255,.98))!important}
body[data-restless-theme="light"] main .rounded-2xl,body[data-restless-theme="light"] main .rounded-xl,body[data-restless-theme="light"] main .space-y-2>button,body[data-restless-theme="light"] [data-restless-next-step]{background-color:#eef1ea!important;border-color:#cfd8cc!important}
body[data-restless-theme="light"] [data-restless-next-step]{box-shadow:inset 4px 0 0 #b28b49!important}
/* User question bubbles: pale Restless blue, matching the approved mobile example. */
body[data-restless-theme="light"] main .flex.justify-end>div.rounded-2xl,body[data-restless-theme="dark"] main .flex.justify-end>div.rounded-2xl{background:#dde5dc!important;border-color:#c3cfc1!important;color:var(--rf-navy)!important;box-shadow:0 8px 24px rgba(20,40,61,.14)!important}
body[data-restless-theme="light"] main .flex.justify-end>div.rounded-2xl p,body[data-restless-theme="dark"] main .flex.justify-end>div.rounded-2xl p{color:var(--rf-navy)!important}
footer textarea{border-color:rgba(85,170,242,.48)!important}body[data-restless-theme="light"] footer textarea{background:#eef1ea!important;border:1.5px solid #c3cfc1!important;color:var(--rf-navy)!important}body[data-restless-theme="dark"] footer textarea{background:#1d3347!important;border:1.5px solid #3b5670!important;color:#fff!important}body[data-restless-theme="light"] footer textarea:focus,body[data-restless-theme="dark"] footer textarea:focus{border-color:var(--rf-accent)!important;box-shadow:0 0 0 3px rgba(20,40,61,.12)!important}body[data-restless-theme="light"] footer textarea::placeholder{color:#6b7178!important}body[data-restless-theme="dark"] footer textarea::placeholder{color:#98a2ac!important}footer .w-12.h-12:not(:disabled){background:var(--rf-accent)!important;color:#fff!important}
main section.rounded-3xl .grid.grid-cols-3{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}main section.rounded-3xl .grid.grid-cols-3>div,main section.rounded-3xl .grid.grid-cols-3>button{min-width:0!important;padding:10px 7px!important;justify-content:center!important;text-align:center!important;flex-direction:column!important;gap:5px!important}main section.rounded-3xl .grid.grid-cols-3 svg{color:var(--rf-accent-text)!important;width:18px!important;height:18px!important}main section.rounded-3xl .grid.grid-cols-3 span{color:var(--rf-navy)!important;font-size:11px!important;line-height:1.1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
main svg,main a,main button,[data-restless-next-step]>p:first-child,[data-restless-next-step] a,[data-restless-next-step] button{color:var(--rf-accent-text)!important}main .space-y-2 button svg{color:var(--rf-accent-text)!important}main .space-y-2 button svg:first-child{color:#b28b49!important}
div.fixed.inset-0>div{background:var(--rf-paper)!important;border-color:var(--rf-line)!important;box-shadow:0 22px 60px rgba(15,42,68,.18)!important}div.fixed.inset-0>div h2{color:var(--rf-navy)!important;font-family:'Cormorant Garamond',Georgia,serif!important}div.fixed.inset-0>div p{color:#5d6368!important}div.fixed.inset-0>div a:not([data-rf-shelf]){background:var(--rf-accent)!important;color:#fff!important;border:0!important;box-shadow:0 8px 20px rgba(20,40,61,.22)!important}div.fixed.inset-0>div a[data-rf-shelf]{background:transparent!important}div.fixed.inset-0>div a[data-rf-shelf] p{color:inherit!important}div.fixed.inset-0>div button svg{color:var(--rf-navy)!important}body[data-restless-theme="dark"] div.fixed.inset-0>div button[aria-label] svg{color:#fff!important}body[data-restless-theme="dark"] div.fixed.inset-0>div button[aria-label]{border-color:rgba(255,255,255,.45)!important}body[data-restless-theme="dark"] div.fixed.inset-0>div{background:#172a3d!important;border-color:rgba(255,255,255,.10)!important}body[data-restless-theme="dark"] div.fixed.inset-0>div h2{color:#fff!important}body[data-restless-theme="dark"] div.fixed.inset-0>div p{color:#a9b3bd!important}
@keyframes restless-thinking-wave{0%,60%,100%{transform:translateY(0);opacity:.42}30%{transform:translateY(-5px);opacity:1}}.restless-orbit-spinner{width:auto!important;height:14px!important;display:flex!important;align-items:center!important;gap:5px!important;animation:none!important}.restless-orbit-spinner>span{position:static!important;width:7px!important;height:7px!important;background:var(--rf-accent)!important;opacity:.42;transform:none!important;animation:restless-thinking-wave 1.05s ease-in-out infinite!important}.restless-orbit-spinner>span:nth-child(2){animation-delay:.14s!important}.restless-orbit-spinner>span:nth-child(3){animation-delay:.28s!important}.restless-orbit-spinner>span:nth-child(n+4){display:none!important}span.animate-bounce{background-color:var(--rf-accent)!important}footer button[style*="font-weight: 700"]:not([data-rf-books]),footer button[style*="font-weight: 600"]{color:#5d6368!important}
@media(max-width:640px){main section.rounded-3xl>div:last-child{padding-top:18px!important}main section.rounded-3xl .grid.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))!important}main section.rounded-3xl .grid.grid-cols-3>div,main section.rounded-3xl .grid.grid-cols-3>button{min-height:64px!important}}
/* Welcome tiles: readable labels in dark mode (the rule above forces navy in both themes) and no text under 12px. */
main section.rounded-3xl .grid.grid-cols-3 span{font-size:12px!important}
body[data-restless-theme="dark"] main section.rounded-3xl .grid.grid-cols-3 span{color:#ece7dd!important}
/* Dictation and response controls sit inside the question box. */
.rf-question-composer{position:relative;min-width:0}
footer .rf-question-composer textarea{display:block;padding-right:108px!important;min-height:80px}
.rf-composer-actions{position:absolute;right:8px;bottom:8px;display:flex;gap:4px;align-items:center}
footer .rf-composer-actions button{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;flex-shrink:0}
footer .rf-composer-actions .rf-mic-button{color:#1d3347!important;background:transparent}
body[data-restless-theme="dark"] footer .rf-composer-actions .rf-mic-button{color:#ece7dd!important}
footer .rf-composer-actions .rf-mic-button[aria-pressed="true"]{background:#dde5dc;color:#14283d!important;box-shadow:0 0 0 2px var(--rf-accent)}
footer .rf-composer-actions .rf-send-button{background:var(--rf-accent);color:#fff!important}
footer .rf-composer-actions button:disabled{opacity:.45}
footer .rf-composer-actions button:focus-visible{outline:2px solid var(--rf-accent);outline-offset:3px}
/* Footer links: phone-sized tap targets, and muted text that still passes contrast on the dark footer. */
.rf-footer-links{display:flex;flex-direction:column;gap:0;margin-top:8px}
.rf-footer-row{display:flex;align-items:center;flex-wrap:wrap;gap:0 16px;min-width:0}
footer .rf-footer-row>button,footer .rf-footer-row>a{min-height:24px;display:inline-flex;align-items:center;padding:0 2px;white-space:nowrap;line-height:1.4}
.rf-footer-row>div{flex-shrink:0}
footer .rf-footer-row>div>button{height:24px;min-height:24px}
@media(max-width:480px){.rf-text-size-label{display:none}.rf-footer-row{column-gap:12px}}
@media(max-width:360px){.rf-footer-row{column-gap:6px}}
/* "Keep exploring" links under answers: same blue as the rest of the answer area. */
[data-restless-related]>p:first-child,[data-restless-related] a span[aria-hidden]{color:var(--rf-accent-text)!important}
body[data-restless-theme="dark"] footer button[style*="font-weight: 700"],body[data-restless-theme="dark"] footer button[style*="font-weight: 600"],body[data-restless-theme="dark"] footer .rf-footer-row>a{color:#a9b3bd!important}
body[data-restless-theme="dark"] footer [data-rf-books]{color:#dcbb7c!important}
/* Share Q&A buttons under answers: text link in the page's text color (white in dark mode), card link in the same gold as Books. */
main button[data-rf-share="text"]{color:var(--rf-navy)!important}
body[data-restless-theme="dark"] main button[data-rf-share="text"]{color:#fff!important}
main button[data-rf-share="card"]{color:#7c5e27!important}
body[data-restless-theme="dark"] main button[data-rf-share="card"]{color:#dcbb7c!important}
main button[data-rf-share] svg{color:inherit!important}
`;
const cleanupStyle=document.createElement('style');cleanupStyle.id='restless-mockup-cleanup';cleanupStyle.textContent=CLEANUP_CSS;document.head.appendChild(cleanupStyle);
