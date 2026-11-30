// Generates the Work page grid and filters, the seven project detail pages,
// and syncs project card wording on the homepage and service pages.
// Run by hand from the repo root:  node scripts/build-projects.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'projects.json'), 'utf8'));
const P = data.projects;
const byId = Object.fromEntries(P.map((p) => [p.id, p]));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
// Replace with a pattern; throw if the pattern matches nothing, so a stale pattern can never pass silently.
const mustReplace = (src, re, repl, what, file) => {
  let hits = 0;
  const out = src.replace(re, (...args) => { hits++; return typeof repl === 'function' ? repl(...args) : repl; });
  if (hits === 0) throw new Error(`build-projects: no match in ${file} for ${what} (pattern ${re})`);
  return out;
};
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s.replace(/\n/g, '\r\n'), 'utf8'); };

const LINE = 'fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const NODE = 'fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.6)" stroke-width="1.5"';
const HUB = 'fill="rgba(13,229,158,.25)" stroke="#0DE59E" stroke-width="1.5"';
const VIS = {
  'inbox-agent': `<g ${LINE}><path d="M200 46V70M200 110V128M200 128H120V142M200 128H280V142"/></g><rect x="150" y="14" width="100" height="32" rx="10" ${NODE}/><rect x="150" y="70" width="100" height="40" rx="12" ${HUB}/><rect x="60" y="142" width="120" height="22" rx="8" ${NODE}/><rect x="220" y="142" width="120" height="22" rx="8" ${NODE}/>`,
  'loop': `<g ${LINE}><path d="M74 85H140M240 85H250L300 48M250 85L300 122"/></g><circle cx="60" cy="85" r="16" ${NODE}/><rect x="140" y="58" width="100" height="54" rx="14" ${HUB}/><circle cx="320" cy="44" r="16" ${NODE}/><circle cx="320" cy="126" r="16" ${NODE}/>`,
  'sources-report': `<g ${LINE}><path d="M66 40H90L130 85M66 85H130M66 130H90L130 85M240 85H262"/></g><circle cx="50" cy="40" r="14" ${NODE}/><circle cx="50" cy="85" r="14" ${NODE}/><circle cx="50" cy="130" r="14" ${NODE}/><rect x="130" y="48" width="110" height="74" rx="10" ${HUB}/><g ${LINE}><path d="M150 72H220M150 88H220M150 104H196"/></g><circle cx="340" cy="85" r="16" ${NODE}/>`,
  'hub': `<g ${LINE}><path d="M200 85L90 40M200 85L200 20M200 85L310 40M200 85L90 130M200 85L200 150M200 85L310 130"/></g><g ${NODE}><circle cx="90" cy="40" r="12"/><circle cx="200" cy="20" r="12"/><circle cx="310" cy="40" r="12"/><circle cx="90" cy="130" r="12"/><circle cx="200" cy="150" r="12"/><circle cx="310" cy="130" r="12"/></g><circle cx="200" cy="85" r="24" ${HUB}/>`,
  'portal': `<g ${LINE}><path d="M200 60V84H80V104M200 84V104M200 84H320V104"/></g><g ${NODE}><circle cx="80" cy="120" r="16"/><circle cx="200" cy="120" r="16"/><circle cx="320" cy="120" r="16"/></g><rect x="140" y="20" width="120" height="40" rx="10" ${HUB}/>`,
  'nodes': `<g ${LINE}><path d="M200 85L110 52M200 85L290 52M200 85L110 118M200 85L290 118"/></g><rect x="54" y="34" width="112" height="36" rx="12" ${NODE}/><rect x="234" y="34" width="112" height="36" rx="12" ${NODE}/><rect x="54" y="100" width="112" height="36" rx="12" ${NODE}/><rect x="234" y="100" width="112" height="36" rx="12" ${NODE}/><circle cx="200" cy="85" r="22" ${HUB}/>`,
  'product': `<g ${LINE}><path d="M130 85H176M224 85L270 48M224 85H270M224 85L270 122"/></g><rect x="36" y="60" width="94" height="50" rx="12" ${NODE}/><circle cx="200" cy="85" r="24" ${HUB}/><rect x="270" y="34" width="96" height="28" rx="9" ${NODE}/><rect x="270" y="71" width="96" height="28" rx="9" ${NODE}/><rect x="270" y="108" width="96" height="28" rx="9" ${NODE}/>`,
};
const svgFor = (key, cls) => {
  if (!VIS[key]) throw new Error('unknown visual ' + key);
  return `<svg class="${cls}" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${VIS[key]}</svg>`;
};
const ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const labelFor = (p) => (p.kind === 'internal' ? 'Internal Innovation' : 'Illustrative Scenario');
const TONES = ['t1', 't2', 't3'];

// ---------- Work page ----------
function workCard(p, i) {
  const tags = p.tags.map((t) => `<span>${esc(t)}</span>`).join('');
  const res = p.kind === 'internal'
    ? `<p class="result"><span class="res-k">Status</span>${esc(p.status)}</p>`
    : `<p class="result"><span class="res-k">Illustrative Result:</span>${esc(p.result)}</p>`;
  return `      <article id="${p.id}" class="work rv" data-cat="${p.filter}">
        <div class="work-top ${TONES[i % 3]}">${svgFor(p.visual, 'work-art')}${tags}</div>
        <div class="work-body">
          <p class="illus-tag">${labelFor(p)}</p>
          <h3><a href="projects/${p.id}.html" data-track="project_click" data-project="${p.id}">${esc(p.title)}</a></h3>
          <p>${esc(p.description)}</p>
          ${res}
          <a class="more" href="projects/${p.id}.html" data-track="project_click" data-project="${p.id}">View Project ${ARROW}</a>
        </div>
      </article>`;
}
const FILTERS = [['all', 'All'], ['ai', 'AI &amp; Automation'], ['crm', 'CRM &amp; Systems'], ['digital', 'Digital Solutions'], ['internal', 'Internal Innovation']];
const groupHead = (label, key) => `<p class="kicker wgroup" role="heading" aria-level="3" data-group="${key}">${label}</p>
`;
// Group headings: illustrative projects first, then the internal product. The filter hides them unless All is selected.
const workCards = () => P.map((p, i) => {
  let pre = '';
  if (i === 0 && p.kind !== 'internal') pre += groupHead('Illustrative Scenarios', 'illustrative');
  if (p.kind === 'internal' && (i === 0 || P[i - 1].kind !== 'internal')) pre += groupHead('Internal Innovation', 'internal');
  return pre + workCard(p, i);
}).join('\n');
function workMain() {
  const btns = FILTERS.map(([k, l], i) => `<button class="fbtn${i === 0 ? ' on' : ''}" data-filter="${k}" type="button">${l}</button>`).join('');
  return `<section class="hero phero single" id="top">
  <canvas id="net" aria-hidden="true"></canvas>
  <div class="aurora" aria-hidden="true"><i></i><i></i></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="crumbs in" style="--d:0s">Work</p>
      <p class="eyebrow in" style="--d:.05s"><span class="dot"></span>Our Work</p>
      <h1 class="h1 in" style="--d:.2s">Real business challenges. Practical technology solutions.</h1>
      <p class="hero-sub in" style="--d:.7s">Explore how AI, CRM and digital solutions can address business challenges, alongside innovations we are developing at Han Global.</p>
      <div class="ctas in" style="--d:.85s"><a class="btn btn-neon mag" href="contact.html" data-track="discovery_call_click">Book a Discovery Call ${ARROW}</a><a class="btn btn-ghost mag" href="services.html">Our Services</a></div>
    </div>
  </div>
</section><section class="sec cream" aria-labelledby="wk"><div class="wrap"><p class="kicker rv">Portfolio</p><h2 class="h2 rv" id="wk" style="max-width:720px">Real business challenges. Practical technology solutions.</h2><p class="fine-d">All projects are illustrative scenarios, except HAN Insight, which is an internal Han Global product in development.</p><div class="filters rv" role="group" aria-label="Filter projects">${btns}</div><div class="work-grid" id="wgrid">
${workCards()}
</div></div></section><section class="cta" id="contact-cta">
  <div class="aurora" aria-hidden="true"><i></i><i></i></div>
  <div class="wrap">
    <h2 class="cta-h rv">Have a project<br><span>in mind?</span></h2>
    <p class="rv">Tell us what you are trying to solve.</p>
    <div class="mt rv"><a class="btn btn-neon btn-lg mag" href="contact.html" data-track="discovery_call_click">Book a Discovery Call ${ARROW}</a></div>
  </div>
</section>
`;
}
function buildWorkPage() {
  const src = read('work.html');
  const mStart = src.indexOf('<main id="main">');
  const mEnd = src.indexOf('</main>');
  if (mStart < 0 || mEnd < 0) throw new Error('main markers not found in work.html');
  const head = src.slice(0, mStart);
  const tail = src.slice(mEnd);
  return head + '<main id="main">\n' + workMain() + tail;
}

// ---------- Detail pages ----------
const fixRel = (html) => html.replace(/(\s(?:href|src)=")([^"]*)"/g, (m, pre, v) =>
  /^(https?:|mailto:|tel:|#|\.\.\/|\/|data:)/.test(v) ? m : `${pre}../${v}"`);
function sectionHTML(sec, i) {
  const tones = ['cream', 'mint'];
  const cls = tones[i % 2];
  let body = '';
  if (sec.paragraphs) body = `<div class="prose rv">${sec.paragraphs.map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
  if (sec.bullets) body = `<ul class="caps rv">${sec.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (sec.chips) body = `<div class="chips rv">${sec.chips.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
  return `<section class="sec ${cls}" aria-label="${esc(sec.label)}"><div class="wrap"><p class="kicker rv" role="heading" aria-level="2">${esc(sec.label)}</p>${body}</div></section>`;
}
function detailPage(p) {
  const src = read('work.html');
  // Project pages are not Work pages: keep the body plain and the footer as before, so visits are not counted as Work visits.
  let head = mustReplace(src.slice(0, src.indexOf('<main id="main">')), /<body data-view="work">/, '<body>', 'body data-view marker', 'work.html template');
  const tail = src.slice(src.indexOf('</main>')).replace(/ data-track="service_select" data-service="[^"]*"/g, '');
  head = mustReplace(head, /<title>[\s\S]*?<\/title>/, `<title>${esc(p.pageTitle || (p.title + ' | Han Global'))}</title>`, 'page title', 'work.html template');
  head = head.replace(/<meta name="description"[^>]*>\n?/g, "");
  head = mustReplace(head, /(<meta name="robots"[^>]*>)/, (m) => `${m}\n<meta name="description" content="${esc(p.metaDescription || p.description)}">`, 'robots meta', 'work.html template');
  const headline = p.headline || p.title;
  const resultBand = p.kind === 'internal' ? '' :
    `<section class="sec mint" aria-label="Illustrative result"><div class="wrap"><p class="kicker rv" role="heading" aria-level="2">Illustrative Result</p><p class="lead-p rv">${esc(p.result)}</p></div></section>`;
  const main = `<main id="main">
<section class="hero phero single" id="top">
  <canvas id="net" aria-hidden="true"></canvas>
  <div class="aurora" aria-hidden="true"><i></i><i></i></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="crumbs in" style="--d:0s"><a href="work.html">Work</a> / ${esc(p.title)}</p>
      <p class="eyebrow in" style="--d:.05s"><span class="dot"></span>${labelFor(p)}</p>
      <h1 class="h1 in" style="--d:.2s">${esc(headline)}</h1>
      <p class="hero-sub in" style="--d:.7s">${esc(p.description)}</p>
      <div class="ctas in" style="--d:.85s"><a class="btn btn-neon mag" href="contact.html" data-track="discovery_call_click">Book a Discovery Call ${ARROW}</a><a class="btn btn-ghost mag" href="work.html">Back to Work</a></div>
    </div>
  </div>
</section>
<section class="sec cream" aria-label="Project visual"><div class="wrap"><div class="proj-visual rv">${svgFor(p.visual, 'proj-art')}</div></div></section>
${resultBand}
${p.sections.map(sectionHTML).join('\n')}
<section class="cta" id="contact-cta">
  <div class="aurora" aria-hidden="true"><i></i><i></i></div>
  <div class="wrap">
    <h2 class="cta-h rv">Have a business challenge<br><span>worth solving?</span></h2>
    <p class="rv">Tell us what you are trying to solve.</p>
    <div class="mt rv"><a class="btn btn-neon btn-lg mag" href="contact.html" data-track="discovery_call_click">Book a Discovery Call ${ARROW}</a></div>
  </div>
</section>
`;
  return fixRel(head + main + tail);
}

// ---------- Sync card wording on pages that link to Work anchors ----------
const SYNC_PAGES = ['index.html', 'ai-automation.html', 'crm-enterprise.html', 'digital-solutions.html'];
function syncPage(file) {
  const src = read(file);
  let count = 0;
  const out = src.replace(/<article class="work rv">[\s\S]*?<\/article>/g, (block) => {
    const m = block.match(/href="(?:work\.html#|projects\/)([a-z0-9-]+)(?:\.html)?"/);
    if (!m || !byId[m[1]]) return block;
    const p = byId[m[1]];
    count++;
    let b = mustReplace(block, /<svg class="work-art"[\s\S]*?<\/svg>/, () => svgFor(p.visual, 'work-art'), 'work-art svg', file);
    // Title anchor: match any attributes on the anchor (data-track, data-project, etc.)
    b = mustReplace(b, /<h3><a href="[^"]*"[^>]*>[\s\S]*?<\/a><\/h3>/, () => `<h3><a href="projects/${p.id}.html" data-track="project_click" data-project="${p.id}">${esc(p.title)}</a></h3>`, 'card title anchor', file);
    b = mustReplace(b, /(<\/h3>\s*<p>)[\s\S]*?(<\/p>)/, (x, a, c) => a + esc(p.description) + c, 'card description', file);
    // Some cards have no result line on a given page (by design); only a card that has one must match.
    if (p.result && b.includes('res-k')) b = mustReplace(b, /<span class="res-k">[^<]*<\/span>[\s\S]*?(<\/p>)/, (x, c) => '<span class="res-k">Illustrative Result:</span>' + esc(p.result) + c, 'result label', file);
    return b;
  });
  if (count === 0) throw new Error(`build-projects: no work cards found in ${file}`);
  write(file, out);
  return count;
}

// ---------- Run ----------
write('work.html', buildWorkPage());
fs.mkdirSync(path.join(root, 'projects'), { recursive: true });
for (const p of P) write(path.join('projects', p.id + '.html'), detailPage(p));
const synced = SYNC_PAGES.map((f) => `${f}: ${syncPage(f)} cards`);
console.log('work.html written; detail pages:', P.length);
console.log(synced.join('\n'));
