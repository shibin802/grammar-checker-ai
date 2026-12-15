// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = `
:root{
  --background:#EFEFE9;
  --surface:#FCFCF9;
  --surface-alt:#F3F4EF;
  --text:#1D2622;
  --text-muted:#4C5652;
  --accent:#B0182A;
  --accent-ink:#93121F;
  --on-accent:#FFFFFF;
  --accent-soft:#F7E4E7;
  --accent-line:#E3BCC2;
  --secondary:#146B44;
  --secondary-ink:#0D4A2E;
  --on-secondary:#FFFFFF;
  --secondary-soft:#E3EFE8;
  --secondary-line:#C3DACC;
  --ink-band:#1D2622;
  --ink-band-text:#FCFCF9;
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
/* The kit's frame.css sets .ss-tool-body to one column; the comp's two-column
   proofreader body needs an explicit grid, with min-width:0 so the textarea and
   the margin column shrink instead of overflowing. */
.ss-tool .ss-tool-body{display:grid!important;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:clamp(18px,2.2vw,24px);align-items:start}
.ss-tool-body > .ss-tool-part{min-width:0}
/* the proofreader's margin column, as the comp draws it */
.tool-margin{border-left:3px solid var(--accent);padding-left:18px}
.tool-card .capability-actions .ss-primary{flex:1}
@media (max-width:900px){.ss-tool .ss-tool-body{grid-template-columns:1fr}.tool-margin{border-left-width:2px;padding-left:14px}}
@media (max-width:600px){.tool-card{padding:18px}.tool-card .capability-actions .ss-primary{width:100%;flex:none}}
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

/* — sections below the tool — */
.section-prose{max-width:68ch;margin:0}
.steps-list{list-style:none;counter-reset:ss-step;margin:18px 0 0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.steps-list li{counter-increment:ss-step;background:var(--surface-alt);border-radius:var(--radius);padding:20px}
.steps-list li::before{content:counter(ss-step) ".";font-weight:700;color:var(--text)}
.step-title{font-size:1.05rem;margin:0}
.step-body{margin:6px 0 0;color:var(--text-muted)}
.cards-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}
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
.hero-band{background:var(--ink-band);color:var(--ink-band-text);padding-block-start:52px}
.hero-band .ss-hero-head h1{color:var(--ink-band-text);font-size:clamp(34px,4vw,50px)}
.hero-band .ss-hero-lead{color:#DDE3DF}
.hero-band .tool-card{box-shadow:0 18px 40px rgba(12,20,18,.35)}
/* reading measure: 80ch of the lead's larger type runs past 90 characters a line, so cap the prose in the hero intro and the hero lead at the same smaller measure (QA A1) */
.ss-hero-intro > p{max-inline-size:68ch}
.closing-band{background:var(--ink-band);color:var(--ink-band-text);border-radius:var(--radius);padding:clamp(30px,4.5vw,48px) clamp(20px,4vw,40px)}
.closing-inner{max-width:640px;margin:0 auto;text-align:center}
.closing-inner h2{margin:0 0 10px;color:var(--ink-band-text)}
.closing-inner p{margin:0;color:#CFD6D0}
	.closing-inner p a{color:#CFD6D0}
.closing-action{margin-top:22px}
.closing-actions{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}
.closing-actions .ss-secondary{color:var(--ink-band-text);border-color:#8A9C93}

@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}

/* — inner pages: about, contact, pricing, methodology — */
.page-hero{padding:56px 0 0}
/* one vertical rhythm (QA A7): the block before a section — the page hero's or the previous section's
   padding-block-end, a band — already provides one token of room, so every later section opens with none */
:where(.ss-section):not(.ss-band):not(:first-child){padding-block-start:0}
.page-hero h1{font-size:clamp(2.1rem,4.2vw,3rem);max-width:24ch}
.page-lede{margin:16px 0 0;font-size:1.15rem;color:var(--text-muted);max-width:56ch}
.hero-cta{margin:22px 0 0}
.hero-cta .ss-primary{padding:13px 26px;font-size:1.06rem}
.split-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:36px;align-items:start}
.about-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,340px);gap:44px;align-items:center}
.about-hero-figure{max-width:none;margin:0}
/* The workspace photograph's own ratio is portrait and drove a 636px hero —
   dead space under the lede beside it. A 380px crop keeps the photo a column
   beside the title instead of a tower. */
.about-hero-figure img{width:100%;height:380px;object-fit:cover;border-radius:var(--radius)}
.about-row{margin-top:36px}
.about-aside-card{background:var(--surface-alt);border-radius:var(--radius);padding:22px 24px}
.about-aside-card h2{margin:0;font-size:1.25rem}
.about-aside-card p{margin:10px 0 0;color:var(--text-muted)}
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
.faq-dl{margin:14px 0 0;display:grid;gap:14px}
.faq-dl dt{font-family:var(--font-serif);font-weight:600;font-size:1.05rem}
.faq-dl dd{margin:6px 0 0;color:var(--text-muted);max-width:68ch}
.contact-card{max-width:640px}
/* The contact row: the working form is the eye's landing point, beside what to
   write about and what the site cannot help with (the page's approved intent).
   On a phone the guidance stacks under the form. */
.contact-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:36px;align-items:start;margin-top:28px}
.contact-form-col .contact-card{max-width:none}
.contact-fields{display:grid;gap:8px}
.contact-input{min-height:44px;padding:10px 14px;font:inherit;font-size:1rem;width:100%}
.contact-message{min-height:170px}
.contact-status{margin:12px 0 0;font-size:.95rem;min-height:1.4em;font-weight:600}
.contact-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:16px}
.contact-list h3{font-size:1.02rem;margin:0}
.contact-list p{margin:4px 0 0;color:var(--text-muted)}
.contact-hint{margin:6px 0 0;font-size:.88rem;color:var(--text-muted)}
@media (max-width:820px){.split-row{grid-template-columns:1fr}.contact-row{grid-template-columns:1fr}.aside-figure,.method-index{position:static}.about-hero{grid-template-columns:1fr}.about-aside{order:-1}}
@media (max-width:720px){.tool-paste{min-height:170px}}

/* — pricing tier cards, document columns, refund page — */
.doc-column{max-width:80ch;margin:0}
/* The kit's long-read rule (frame.css) reserves an index column beside each
   section's container. Inside a narrow .doc-column or .split-main that column
   has no index to hold — the page's index is the aside beside the whole row —
   and it only squeezed the prose to ~37 characters a line. One column here:
   the measure comes from .doc-column and .split-main themselves. */
.doc-column .ss-container,.split-main .ss-container{grid-template-columns:minmax(0,1fr)}
/* A section draws its own three-line grid, so inside a narrow column — a split
   main, a sticky aside, a .doc-column — its container sat 36px inside the
   column's edge, and the first section kept a full section step of top padding,
   so the columns' tops and the page's one left edge broke (about, methodology,
   guides, contact, legal pages — measured 2026-12-15). Block layout puts each
   section's container on its column's own edges; the row's own gap gives the
   step between the hero and the first section. */
.split-main .ss-section,.split-aside .ss-section,.method-aside .ss-section,.contact-side .ss-section,.doc-column .ss-section{display:block}
.split-main .ss-section:first-child,.split-aside .ss-section:first-child,.method-aside .ss-section:first-child,.contact-side .ss-section:first-child,.doc-column .ss-section:first-child{padding-block-start:0}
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

/* — pricing: billing toggle (plain CSS radios; both price sets stay in the HTML) — */
.billing-scope{position:relative}
.ss-toggle-input{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.pricing-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:28px;align-items:start}
.pricing-hero .billing-tabs{grid-column:2;grid-row:1;position:sticky;top:12px;z-index:40;justify-self:end}
.pricing-hero .page-lede{grid-column:1/-1}
.pricing-hero > .ss-section{grid-column:1/-1}
.billing-tabs{display:inline-flex;align-items:center;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:4px}
.billing-tabs label{padding:8px 20px;border-radius:999px;min-height:40px;display:inline-flex;align-items:center;font-weight:600;font-size:.98rem;color:var(--text-muted);cursor:pointer}
.billing-tabs label:hover{color:var(--text)}
#billing-monthly:checked ~ .billing-tabs label[for="billing-monthly"],
#billing-yearly:checked ~ .billing-tabs label[for="billing-yearly"]{background:var(--accent);color:var(--on-accent)}
#billing-monthly:focus-visible ~ .billing-tabs label[for="billing-monthly"],
#billing-yearly:focus-visible ~ .billing-tabs label[for="billing-yearly"]{outline:2px solid var(--accent);outline-offset:2px}
#billing-yearly:checked ~ #plans .pro-monthly-view{display:none}
#billing-monthly:checked ~ #plans .pro-yearly-view{display:none}
.tier-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.tier-grid-3 .tier-card:last-child:nth-child(odd){grid-column:auto}
.tier-card[data-recommended="true"]{background:var(--surface);border:2px solid var(--accent-line);padding:24px 20px}
.tier-flag{margin:0;font-size:.9rem;font-weight:700;color:var(--accent-ink)}
.tier-price{margin:0;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.tier-figure{font-family:var(--font-serif);font-weight:700;font-size:2.6rem;line-height:1;color:var(--text)}
.tier-period{color:var(--text-muted);font-size:.98rem;max-width:32ch}
.tier-btn-free{background:var(--accent);color:var(--on-accent);border:0}
.tier-btn-free:hover{background:var(--accent-ink)}
.tier-btn-free:active{background:#7C0E1A}
.choose-list{grid-template-columns:repeat(3,minmax(0,1fr))}
.choose-list li:last-child:nth-child(odd){grid-column:auto}
.choose-cta{margin:16px 0 0}
@media (max-width:900px){
  .pricing-hero{grid-template-columns:minmax(0,1fr)}
  .pricing-hero .billing-tabs{grid-column:1;grid-row:auto;justify-self:start}
  .tier-grid-3,.choose-list{grid-template-columns:1fr}
}

/* — methodology: numbered steps and the sticky aside — */
.check-steps{list-style:none;counter-reset:step;margin:16px 0 0;padding:0;display:grid;gap:14px;max-width:68ch}
.check-steps li{counter-increment:step;position:relative;padding-left:44px}
.check-steps li::before{content:counter(step);position:absolute;left:0;top:2px;width:30px;height:30px;border-radius:50%;background:var(--secondary-soft);color:var(--secondary-ink);display:flex;align-items:center;justify-content:center;font-weight:700;font-family:var(--font-serif)}
.check-steps h3{margin:0;font-size:1.05rem}
.check-steps p{margin:4px 0 0;color:var(--text-muted)}
.check-handoff{margin-top:18px}
.method-aside{position:sticky;top:24px;align-self:start;display:grid;gap:8px}
.method-aside h2{font-size:1.3rem}
@media (max-width:820px){.method-aside{position:static}}
.closing-inner h2{margin:0}
.closing-inner p{margin:10px 0 0;color:var(--ink-band-text);opacity:.85;max-width:60ch}
`;
