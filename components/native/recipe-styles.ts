// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = `
:root{
  --background:#EEF0EC;
  --surface:#FBFBF8;
  --surface-alt:#F3F4EF;
  --text:#1F2A27;
  --text-muted:#4E5D57;
  --accent:#B0182A;
  --accent-ink:#8C0F20;
  --on-accent:#FFFFFF;
  --accent-soft:#F7E4E7;
  --accent-line:#E3BCC2;
  --secondary:#146B44;
  --secondary-ink:#0D4A2E;
  --on-secondary:#FFFFFF;
  --secondary-soft:#E3EFE8;
  --secondary-line:#C3DACC;
  --ink-band:#1E3230;
  --ink-band-text:#F2F1EB;
  --ok:#146B44;
  --ok-ink:#0D4A2E;
  --ok-soft:#E3EFE8;
  --ok-line:#C3DACC;
  --warn:#8A5A00;
  --warn-ink:#6E4800;
  --warn-soft:#F7EEDC;
  --warn-line:#E0CFA4;
  --bad:#B0182A;
  --bad-ink:#8C0F20;
  --bad-soft:#F7E4E7;
  --bad-line:#E3BCC2;
  --line:#D8DBD4;
  --radius:14px;
  --radius-small:9px;
  --radius-control:9px;
  --font-serif:'Source Serif 4',Georgia,'Times New Roman',serif;
  --font-sans:'Public Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
}
body{background:var(--background);color:var(--text);font-family:var(--font-sans);line-height:1.6;margin:0}
h1,h2,h3{font-family:var(--font-serif);font-weight:600;line-height:1.15;letter-spacing:-0.01em;text-wrap:balance}
p,li{text-wrap:pretty}
a{color:var(--text);text-decoration:underline;text-decoration-color:rgba(176,24,42,.45);text-underline-offset:3px}
a:hover{text-decoration-color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* — buttons: one flat fill, geometry here, states visibly different — */
.ss-primary{background:var(--accent);color:var(--on-accent);border:0;border-radius:var(--radius-small);font:inherit;font-size:1.05rem;font-weight:700;cursor:pointer;padding:12px 24px;min-height:46px;display:inline-block;text-decoration:none}
.ss-primary:hover{background:#93121F}
.ss-primary:active{background:#7C0E1A}
.ss-primary[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
.ss-secondary{background:transparent;color:var(--text);border:2px solid #757D76;border-radius:var(--radius-small);font:inherit;font-size:1rem;font-weight:600;cursor:pointer;padding:11px 20px;min-height:44px;display:inline-block;text-decoration:none}
.ss-secondary:hover{border-color:var(--text)}
.ss-secondary:active{background:var(--surface-alt)}

/* — skip link, brand, header links, footer groups — */
.ss-skip{position:absolute;left:16px;top:-64px;z-index:80;background:var(--accent);color:#FFFFFF;padding:12px 18px;border-radius:var(--radius-small);font-weight:700;text-decoration:none}
.ss-skip:focus{top:12px}
.ss-brand{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-serif);font-weight:700;font-size:1.1rem;color:var(--text);text-decoration:none}
.ss-brand img{width:30px;height:30px;display:block}
.ss-header-link{font-weight:600;font-size:.98rem;color:var(--text);text-decoration:none;padding:9px 12px;min-height:44px;display:inline-flex;align-items:center;border-radius:8px}
.ss-header-link:hover{background:var(--surface-alt)}
.ss-header-link[aria-current="page"]{color:var(--accent-ink);background:var(--accent-soft)}
.ss-footer-group{min-width:0}
.ss-footer-title{font-family:var(--font-serif);font-weight:700;font-size:1.02rem;margin:0 0 12px}
.ss-footer-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.ss-footer-list a{color:var(--text-muted);text-decoration:none;font-size:.95rem}
.ss-footer-list a:hover{color:var(--text);text-decoration:underline;text-decoration-color:var(--accent)}

/* — the tool — */
.tool-card{background:var(--surface);color:var(--text);border-radius:var(--radius);border:1px solid var(--line);padding:clamp(18px,2.6vw,26px)}
.field-label{display:block;font-weight:700;font-size:1rem;margin:0 0 8px}
.field{border:1.5px solid #757D76;border-radius:var(--radius-small);background:var(--surface);color:var(--text);font:inherit}
.field:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.tool-paste{display:block;width:100%;min-height:200px;padding:14px 16px;font-size:1.0625rem;line-height:1.6;resize:vertical}
.tool-paste::placeholder{color:var(--text-muted)}
.counter-row{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:10px 0 0;font-size:.94rem;color:var(--text-muted)}
.link-quiet{background:none;border:0;padding:0;font:inherit;font-size:.94rem;color:var(--secondary);text-decoration:underline;cursor:pointer}
.counter[data-over]{color:var(--bad-ink);font-weight:700}
.limit-note{margin:8px 0 0;font-size:.95rem;font-weight:600;color:var(--bad-ink)}
.limit-note a{color:var(--accent-ink);font-weight:700}
.stage-line{margin:14px 0 0;font-size:.96rem;color:var(--text-muted)}
.progress{height:8px;border-radius:999px;background:var(--accent-soft);overflow:hidden;margin-top:10px}
.progress-fill{height:100%;width:0;background:var(--accent);transition:width .25s ease}
.field-error{margin:10px 0 0;font-size:.95rem;font-weight:600;color:var(--bad-ink)}
.capability-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:18px}
.privacy-note{margin:14px 0 0;font-size:.9rem;color:var(--text-muted);max-width:60ch}
.tool-heading{font-size:1.15rem;margin:0 0 10px}
.margin-empty{margin:0;font-size:.97rem;color:var(--text-muted);background:var(--surface-alt);border-radius:var(--radius-small);padding:14px 16px}
.note-count{margin:0;font-family:var(--font-serif);font-weight:700;font-size:1.1rem}
.note-list{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:12px}
.note{background:var(--surface-alt);border-radius:var(--radius-small);padding:14px 16px}
.note-cat{margin:0;font-size:.82rem;font-weight:700;color:var(--text-muted)}
.note-cat[data-cat="Spelling"]{color:var(--accent-ink)}
.note-cat[data-cat="Grammar"]{color:var(--secondary-ink)}
.note-cat[data-cat="Punctuation"]{color:var(--warn-ink)}
.markup-row{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:8px 0 0;font-size:1.05rem}
.markup-row .struck{color:var(--accent);text-decoration:line-through;text-decoration-thickness:2px}
.markup-row .fix{font-family:var(--font-serif);font-style:italic;font-weight:600;color:var(--accent-ink)}
.why{margin:8px 0 0;font-size:.94rem;color:var(--text-muted)}
.note-actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:10px}
.note-toggle{appearance:none;background:none;border:0;padding:6px 8px;min-height:36px;font:inherit;font-size:.93rem;font-weight:700;color:var(--secondary-ink);text-decoration:underline;text-underline-offset:3px;cursor:pointer;border-radius:8px}
.note-toggle:hover{background:var(--secondary-soft)}
.note-toggle:active{background:#D3E6DB}
.note-toggle.dismiss{color:var(--text-muted)}
.note-toggle.dismiss:hover{background:var(--surface)}
.accept-fix{color:var(--secondary)}
.note-state{font-size:.9rem;font-weight:600;color:var(--text-muted)}

/* — the result — */
.result{margin-top:24px}
.result-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.result-head .tool-heading{margin:0}
.result-copy{padding:9px 16px;min-height:42px;font-size:.95rem}
.result-status{margin:10px 0 0;font-weight:700;font-size:.98rem;color:var(--accent-ink)}
.corrected{margin:12px 0 0;background:var(--secondary-soft);border-radius:var(--radius-small);padding:18px;font-family:var(--font-serif);font-size:1.07rem;line-height:1.65;white-space:pre-wrap;overflow-wrap:break-word}
.output-counts{margin:10px 0 0;font-size:.9rem;color:var(--text-muted)}

/* On a phone the tool reads in the order it is used: inputs, start button, result with
   its copy control, then the corrections list — nothing long sits between the start
   button and the result (post-launch finding: 1036px gap at 390px width).
   The container query matches the layout kit's own split breakpoint (46rem), so the
   desktop two-column layout is untouched. */
@container ss-tool (width < 46rem) {
  .tool-card form{display:flex;flex-direction:column;gap:var(--ss-group)}
  .tool-card .ss-tool-body{display:contents}
  .tool-card .tool-input{order:0}
  .tool-card .result{order:1;margin-top:0}
  .tool-card .tool-margin{order:2}
}

/* — sections below the tool — */
.section-prose{max-width:68ch;margin:0}
.steps-list{list-style:none;counter-reset:ss-step;margin:18px 0 0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.steps-list li{counter-increment:ss-step;background:var(--surface-alt);border-radius:var(--radius);padding:20px}
.steps-list li::before{content:counter(ss-step) ".";font-weight:700;color:var(--text)}
.step-title{font-size:1.05rem;margin:0}
.step-body{margin:6px 0 0;color:var(--text-muted)}
/* Reading measure (QA A1): a 230px minimum ran the cards three-up at about
   40 characters a line; at a 480px minimum they read two-up, and an odd card
   spans the row like .tier-card so no half-empty row. */
.cards-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr))}
.cards-grid .ss-card:last-child:nth-child(odd){grid-column:1/-1}
/* a spanning card is twice as wide, so its paragraph keeps a ~80ch measure */
.cards-grid .ss-card:last-child:nth-child(odd) p{max-width:70ch}
.ss-card{background:var(--surface-alt);border-radius:var(--radius);padding:20px;margin:0}
.ss-card h3{font-size:1.1rem;margin:0 0 8px}
.ss-card p{margin:0;color:var(--text-muted)}
.ss-figure{margin:0;max-width:520px}
.ss-figure img{display:block;width:100%;height:auto;border-radius:var(--radius)}
.ss-figure figcaption{font-size:.88rem;color:var(--text-muted);margin-top:10px}
.ss-faq{display:grid;gap:2px;margin:14px 0 0}
.ss-faq-item{padding:12px 0}
.ss-faq-item summary{cursor:pointer;font-weight:700;font-family:var(--font-serif);font-size:1.08rem;padding:10px 0}
.ss-faq-item p{margin:10px 0 0;color:var(--text-muted);max-width:68ch}

/* — the two ink bands: the tool's stage and the closing — */
.hero-band{background:var(--ink-band);color:var(--ink-band-text)}
.hero-band .ss-hero-lead{color:#CFD6D0}
/* reading measure: 80ch of the lead's larger type runs past 90 characters a line, so cap the prose in the hero intro and the hero lead at the same smaller measure (QA A1) */
.ss-hero-intro > p{max-inline-size:68ch}
.closing-band{background:var(--ink-band);color:var(--ink-band-text);border-radius:var(--radius);padding:clamp(30px,4.5vw,48px) clamp(20px,4vw,40px)}
.closing-inner{max-width:640px;margin:0 auto;text-align:center}
.closing-inner h2{margin:0 0 10px;color:var(--ink-band-text)}
.closing-inner p{margin:0;color:#CFD6D0}
	.closing-inner p a{color:#CFD6D0}
.closing-action{margin-top:22px}

@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}

/* — inner pages: about, contact, pricing, methodology — */
.page-hero{padding:56px 0 0}
/* one vertical rhythm (QA A7): the block before a section — the page hero's or the previous section's
   padding-block-end, a band — already provides one token of room, so every later section opens with none */
:where(.ss-section):not(.ss-band):not(:first-child){padding-block-start:0}
.page-hero h1{font-size:clamp(2.1rem,4.2vw,3rem);max-width:24ch}
.page-lede{margin:16px 0 0;font-size:1.15rem;color:var(--text-muted);max-width:68ch}
.hero-cta{margin:22px 0 0}
.hero-cta .ss-primary{padding:13px 26px;font-size:1.06rem}
.split-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:36px;align-items:start}
/* Contact page's two reading columns: .split-even asks for equal columns — the
   5fr fallback column ran its prose at ~38 characters a line (QA A20). */
.split-even{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.split-aside{min-width:0}
.aside-figure{position:sticky;top:24px}
.method-index{position:sticky;top:24px;background:var(--surface-alt);border-radius:var(--radius);padding:18px 20px;font-size:.95rem}
.method-index p{margin:0 0 10px;font-weight:700}
.method-index ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.method-index a{color:var(--text-muted);text-decoration:none}
.method-index a:hover{color:var(--text);text-decoration:underline}
.method-sample{margin:18px 0 0;background:var(--surface-alt);border-radius:var(--radius);padding:18px 20px}
.method-sample-title{font-weight:700;font-size:1rem}
.method-sample-source{margin:10px 0 0;font-size:1.05rem;white-space:pre-wrap;overflow-wrap:break-word}
.method-sample-fixes{margin:12px 0 0;display:grid;gap:10px}
.method-sample-caption{font-size:.88rem;color:var(--text-muted);margin-top:12px}
.tier-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(48ch,100%),1fr));gap:16px;align-items:stretch;margin-top:18px}
.tier-card{background:var(--surface-alt);border-radius:var(--radius);padding:20px;display:flex;flex-direction:column;gap:10px}
.tier-card[data-recommended="true"]{background:var(--secondary-soft)}
/* An odd card left over by the two-up grid spans the row, so no half-empty row. */
.tier-card:last-child:nth-child(odd){grid-column:1/-1}
.tier-card h3{margin:0;font-size:1.15rem}
.tier-body{margin:0;color:var(--text-muted);flex:1;max-width:68ch}
.tier-note{margin:0;font-size:.9rem;font-weight:700;color:var(--text-muted)}
.tier-cta{align-self:flex-start}
/* The homepage's labeled synthetic example under the free-vs-deep table: a
   small card, clearly marked illustrative (never a real user's result), the
   wrong and fixed lines color-coded with the recipe's bad/ok tokens. */
.deep-example{margin:16px 0 0;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;max-width:68ch}
.deep-example-label{font-weight:700;font-size:1rem;margin:0 0 12px}
.deep-example-line{margin:6px 0 0;font-family:var(--font-serif);font-size:1.05rem;padding:10px 14px;border-radius:var(--radius-small)}
.deep-example-line.is-wrong{background:var(--bad-soft);border:1px solid var(--bad-line);color:var(--bad-ink)}
.deep-example-line.is-fixed{background:var(--ok-soft);border:1px solid var(--ok-line);color:var(--ok-ink)}
.deep-example-note{margin:12px 0 0;color:var(--text-muted);font-size:.95rem}
.deep-example-cta{margin:10px 0 0;font-weight:600}
.ss-table-figure{margin:22px 0 0}
.ss-table{width:100%;border-collapse:collapse;font-size:.95rem}
.ss-table caption{text-align:left;font-weight:700;padding:0 0 10px;font-size:1rem}
.ss-table th{text-align:left;padding:10px 12px;background:var(--surface-alt);font-size:.9rem}
.ss-table td{padding:10px 12px;border-top:1px solid var(--line);vertical-align:top}
.ss-table-wrap{overflow-x:auto}
.table-date{font-size:.85rem;color:var(--text-muted);margin:8px 0 0}
/* Reading measure (QA A20): 260px tracks gave 4 columns of ~26 characters a line
   at 1440px. A 460px minimum keeps the grid to two ~556px cards on the full
   container (~65 characters a line), one card inside a split main or a
   .doc-column, and one card in the kit's ~800px long-read main column, where a
   420px minimum still made two ~392px columns on /methodology ("Honest limits");
   the 68ch cap on the body keeps a wide single-column card's lines inside the
   45–90 measure. */
.item-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))}
.item-list li{background:var(--surface-alt);border-radius:var(--radius);padding:20px}
.item-list li:last-child:nth-child(odd){grid-column:1/-1}
.item-list h3{font-size:1.05rem;margin:0}
.item-list p{margin:4px 0 0;color:var(--text-muted);max-width:68ch}
/* QA A28: the paste-and-check checklist on /grammar-mistakes read as a wall —
   eight carded items, each opening with a bold phrase and running ~33 words.
   As .scan-list the list reads in one column in the 68ch measure: the bold
   lead sits inline with its explanation, so each item is one short paragraph
   the eye can scan past; the carded .item-list everywhere else stays. */
.item-list.scan-list{grid-template-columns:minmax(0,1fr);gap:12px}
.item-list.scan-list li{background:none;border-radius:0;padding:0}
.item-list.scan-list h3{display:inline;font-size:1rem}
.item-list.scan-list h3::after{content:": "}
.item-list.scan-list p{display:inline;margin:0}
.faq-dl{margin:14px 0 0;display:grid;gap:14px}
.faq-dl dt{font-family:var(--font-serif);font-weight:600;font-size:1.05rem}
.faq-dl dd{margin:6px 0 0;color:var(--text-muted);max-width:68ch}
.contact-card{max-width:640px}
.contact-fields{display:grid;gap:8px}
.contact-input{min-height:44px;padding:10px 14px;font:inherit;font-size:1rem;width:100%}
.contact-message{min-height:170px}
.contact-status{margin:12px 0 0;font-size:.95rem;min-height:1.4em;font-weight:600}
/* Reading measure (QA A13): four bold-led 26-word items stacked one column
   read as a wall. Same card treatment as .item-list, with a 300px minimum so
   two ~320px columns fit inside the 80ch data-reading container this section
   sits in (each card ~40 characters a line); auto-fit keeps one column on
   mobile and a full-width last card when the count is odd. */
.contact-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.contact-list li{background:var(--surface-alt);border-radius:var(--radius);padding:20px}
.contact-list li:last-child:nth-child(odd){grid-column:1/-1}
.contact-list h3{font-size:1.02rem;margin:0}
.contact-list p{margin:4px 0 0;color:var(--text-muted);max-width:68ch}
.contact-hint{margin:6px 0 0;font-size:.88rem;color:var(--text-muted)}
@media (max-width:820px){.split-row{grid-template-columns:1fr}.aside-figure,.method-index{position:static}}
@media (max-width:720px){.tool-paste{min-height:170px}}

/* — pricing tier cards, document columns, refund page — */
.doc-column{max-width:76ch;margin:0 auto}
/* The kit's long-read rule (frame.css) reserves an index column beside each
   section's container. Inside a narrow .doc-column or .split-main that column
   has no index to hold — the page's index is the aside beside the whole row —
   and it only squeezed the prose to ~37 characters a line. One column here:
   the measure comes from .doc-column and .split-main themselves. */
.doc-column .ss-container,.split-main .ss-container{grid-template-columns:minmax(0,1fr)}
.doc-updated{margin:10px 0 0;font-size:.92rem;color:var(--text-muted)}
.cta-row{display:flex;gap:12px;flex-wrap:wrap;margin-top:16px}
.tier-price{margin:0;font-family:var(--font-serif);font-weight:700;font-size:1.5rem;line-height:1.25}
.tier-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border-radius:var(--radius);font-weight:600;text-decoration:none;border:1.5px solid var(--secondary);color:var(--text);background:transparent}
.tier-btn-soon{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border-radius:var(--radius);font-weight:600;background:var(--surface);color:var(--text-muted);cursor:default}
.tier-btn-soon.tier-btn{border:0}
.table-note{font-size:.85rem;color:var(--text-muted);margin:8px 0 0}
.offer-notes{margin:18px 0 0;display:grid;gap:6px}
.offer-refund,.results-proof{margin:0;font-size:.92rem;color:var(--text-muted);max-width:68ch}
.offer-refund a{color:var(--accent-ink);font-weight:700}
.results-proof[data-results]{font-weight:600}
.closing-updated{margin:12px 0 0;font-size:.85rem;color:#9FB0A4}
.closing-inner .results-proof{color:#CFD6D0}
.method-sample-source,.markup-row{white-space:pre-wrap}
`;
