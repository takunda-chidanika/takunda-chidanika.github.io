#!/usr/bin/env node
// Regenerates the marked sections of index.html from content.json, and
// generates one project-<slug>.html details page per project from
// project.template.html.
//
//   1. Edit content.json
//   2. Run: node build.js
//
// Each section in index.html sits between <!-- BUILD:name --> and
// <!-- /BUILD:name --> markers; everything between a pair is replaced,
// everything outside is left untouched.

const fs = require('fs');
const path = require('path');

const root = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));

const cico = icon =>
  `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.replace(/'/g, '"')}</svg>`;

// links like "#about" only work on the home page; elsewhere point back to it
let page = 'index.html';
// (#top and #contact exist on every page, so they stay local)
const everywhere = ['#top', '#contact'];
const link = href => (href.startsWith('#') && page !== 'index.html' && !everywhere.includes(href)) ? 'index.html' + href : href;

const projectFile = p => `project-${p.slug}.html`;
let current = null; // the project a details page is being built for

const pcard = (p, ix) => `      <a class="pcard reveal" href="${projectFile(p)}" style="--i:${ix - 1}">${p.diagram && p.diagram.thumb ? `
        <div class="pthumb"><img src="${p.diagram.thumb}" alt="" width="640" height="400" loading="lazy" decoding="async"></div>` : ''}
        <div class="pix mono">${String(ix).padStart(2, '0')}</div>
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        <div class="ptags">${p.tags.map(t => `<span class="ptag mono">${t}</span>`).join('')}</div>
        <span class="plink mono">${data.projects.cardLink} <span class="arr" aria-hidden="true">→</span></span>
      </a>`;

// wrap every word of a heading in a span so it can fill in word by word.
// Tags in the heading (<em>, <br>, <span>) are left as they are.
function words(html) {
  let n = 0;
  return html.split(/(<[^>]+>)/).map(part =>
    part.startsWith('<') ? part : part.replace(/[^\s]+/g, w => `<span class="w" style="--w:${n++}">${w}</span>`)
  ).join('');
}

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// hand-drawn (Excalidraw-style) box outline for the story steps: two slightly
// different passes of the same wobbly rectangle, stretched behind each step
const BOXES = [
  ['M3,4 C30,2.5 70,3.5 97.5,2.5 C98.5,30 97.5,70 98.5,96.5 C70,98 30,97 2.5,98 C1.5,70 2.5,30 3,4 Z',
   'M2,2.5 C32,4 68,2 98.5,4 C97,32 99,68 97.5,98 C68,96.5 32,98.5 1.5,96.5 C3,68 1.5,32 2,2.5'],
  ['M2.5,2.5 C30,4 70,2.5 98,3.5 C97,30 98.5,70 97.5,97.5 C70,96.5 30,98 3,97 C2,70 3,30 2.5,2.5 Z',
   'M3.5,3.5 C32,2 68,4 97,2.5 C98.5,32 97,68 98.5,96.5 C68,98.5 32,96.5 2,98 C1.5,68 3,32 3.5,3.5']
];
const sketchBox = i => {
  const [one, two] = BOXES[i % BOXES.length];
  return `<svg class="sk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="sk-fill" d="${one}"/><path d="${one}"/><path d="${two}"/></svg>`;
};
const sketchArrow = `
          <li class="farrow" aria-hidden="true"><svg viewBox="0 0 60 24" width="52" height="21"><path pathLength="1" d="M3,13 C16,9.5 36,15.5 55,11.5"/><path pathLength="1" d="M4,11.5 C18,14 38,10 54,12.5"/><path pathLength="1" d="M45,4.5 L56,12 L46,19.5"/></svg></li>
`;

// huge faint word that sits behind a section
const ghost = w => w ? `\n    <div class="ghost-wrap" aria-hidden="true"><span class="ghost">${w}</span></div>` : '';

// minimal Java colouring for the code card
function java(line) {
  const re = /("[^"]*")|\b(public|class|implements|return|new)\b|\b([A-Z]\w*)\b|\b([a-z]\w*)(?=\()/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    const cls = m[1] ? 'c-str' : m[2] ? 'c-kw' : m[3] ? 'c-type' : 'c-fn';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}

// code-editor card that introduces the person as a small Java class, The page
// script types it out when it scrolls in.
function codeCard(c) {
  return `      <div class="code reveal">
        <div class="code-bar" aria-hidden="true"><i></i><i></i><i></i>${c.file}</div>
<pre class="code-src">${c.lines.map(java).join('\n')}</pre>
      </div>`;
}

// loop diagram for the intro: stages sit on an ellipse, joined by arrows,
// clockwise from the top
function loopDiagram(loop) {
  const CX = 250, CY = 200, RX = 182, RY = 146, GAP = 21;
  const f = v => v.toFixed(1);
  const at = deg => { const r = deg * Math.PI / 180; return [CX + RX * Math.cos(r), CY + RY * Math.sin(r)]; };
  const n = loop.stages.length, stepDeg = 360 / n;

  const arrows = loop.stages.map((_, i) => {
    const from = -90 + i * stepDeg + GAP, to = -90 + (i + 1) * stepDeg - GAP, mid = (from + to) / 2;
    const [sx, sy] = at(from), [ex, ey] = at(to), [mx, my] = at(mid);
    const r = to * Math.PI / 180, ang = Math.atan2(RY * Math.cos(r), -RX * Math.sin(r));
    const wing = da => `${f(ex - 10 * Math.cos(ang + da))},${f(ey - 10 * Math.sin(ang + da))}`;
    return `                  <path d="M${f(sx)},${f(sy)} Q${f(2 * mx - (sx + ex) / 2)},${f(2 * my - (sy + ey) / 2)} ${f(ex)},${f(ey)}"/><path d="M${wing(0.5)} L${f(ex)},${f(ey)} L${wing(-0.5)}"/>`;
  }).join('\n');

  const nodes = loop.stages.map((label, i) => {
    const [x, y] = at(-90 + i * stepDeg), w = Math.max(84, label.length * 8.6 + 36), h = 40;
    return `                <g class="loop-node" style="--i:${i}"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${h}" rx="${h / 2}"/><text x="${f(x)}" y="${f(y + 5.5)}">${label}</text></g>`;
  }).join('\n');

  const track = `M${CX},${CY - RY} A${RX},${RY} 0 1 1 ${CX - 0.1},${CY - RY}`;
  return `              <svg class="loop" viewBox="0 0 500 400" role="img" aria-label="${loop.label}" style="--n:${n}">
                <g class="loop-arrows">
${arrows}
                </g>
                <circle class="loop-dot" r="5" style="offset-path:path('${track}')"/>
${nodes}
${loop.center ? `                <text class="loop-center" x="${CX}" y="${CY + 6}">${loop.center}</text>
` : ''}${loop.caption ? `                <text class="loop-caption" x="${CX}" y="${loop.center ? CY + 36 : CY + 5}">${loop.caption}</text>
` : ''}              </svg>`;
}

const sections = {

  nav(d) {
    const c = d.nav.cta;
    return `      <a class="pill pill-solid nav-cta" href="${link(c.href)}">${c.label}</a>`;
  },

  menu(d) {
    const groups = d.menu.groups.map((g, i) => {
      const links = [
        ...(g.projects ? d.projects.items.map(p => ({ label: p.title, desc: p.summary, href: projectFile(p) })) : []),
        ...(g.links || [])
      ];
      return `      <div class="mg">
        <div class="mg-n">${String(i + 1).padStart(2, '0')}</div>
        <a class="mg-t" href="${link(g.href)}">${g.title}</a>
        <ul>
${links.map(l => `          <li><a href="${link(l.href)}"${l.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="ml-t">${l.label}</span><span class="ml-d">${l.desc}</span></a></li>`).join('\n')}
        </ul>
      </div>`;
    }).join('\n');
    return `  <div class="wrap">
    <div class="menu-grid">
${groups}
    </div>
  </div>`;
  },

  hero(d) {
    const h = d.hero;
    return `      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="kicker">${h.kicker}</div>
            <h1 class="reveal wt">${words(h.title)}</h1>
            <p class="lede reveal">${h.lede}</p>
            <div class="hero-actions reveal">
              <a class="btn btn-light" href="${h.primaryCta.href}"${h.primaryCta.download ? ' download' : ''}>${h.primaryCta.label} <span class="arr" aria-hidden="true">→</span></a>
${h.secondaryCta ? `              <a class="pill" href="${h.secondaryCta.href}"${h.secondaryCta.download ? ' download' : ''}>${h.secondaryCta.label}</a>\n` : ''}            </div>
            <div class="hero-social mono reveal">
${h.social.map(s => `              <a href="${s.href}" target="_blank" rel="noopener noreferrer">${s.label} <span class="ar" aria-hidden="true">↗</span></a>`).join('\n')}
            </div>
          </div>
          <div class="hero-visual reveal">
            <div class="hero-loop">
${loopDiagram(h.loop)}
              <span class="hv-badge"><span class="lv"></span>${h.badge}</span>
              <span class="hv-tag">${h.tag}</span>
            </div>
          </div>
        </div>${h.trust && h.trust.length ? `
        <div class="hero-trust mono reveal">
${h.trust.map(t => `          <span><span class="tick">✓</span> ${t}</span>`).join('\n')}
        </div>` : ''}
      </section>`;
  },



  about(d) {
    const a = d.about;
    const paras = list => list.map(p => `        <p>${p}</p>`).join('\n');
    return `  <section id="about">${ghost(a.ghost)}
    <div class="sec-label mono"><span class="ix">00</span> / ${a.label}</div>
    <h2 class="sec-title reveal wt">${words(a.title)}</h2>
    <div class="about-grid">
      <div class="about-body reveal">${a.photo ? `
        <div class="me">
          <span class="ph"><img src="${a.photo.src}" alt="${a.photo.alt}" width="112" height="112" loading="lazy" decoding="async"></span>
          <div><div class="me-n">${a.photo.name}</div><div class="me-r">${a.photo.role}</div></div>
        </div>` : ''}
${paras(a.paragraphs)}
      </div>
${a.code ? codeCard(a.code) : ''}
    </div>${a.steps && a.steps.length ? `
    <div class="story reveal">
      <h3 class="story-h">${a.stepsHeading}</h3>
      <ol class="flow">
${a.steps.map((s, i) => `${i ? sketchArrow.replace('<li class="farrow"', `<li class="farrow" style="--i:${i - 1}"`) : ''}
          <li class="fstep${i === a.steps.length - 1 ? ' fstep-end' : ''}" style="--i:${i}">${sketchBox(i)}<div class="sn">${i + 1}.</div><h4>${s.h}</h4><p>${s.p}</p></li>`).join('')}
      </ol>
    </div>` : ''}${a.closing && a.closing.length ? `
    <div class="about-body reveal" style="margin-top:48px">
${paras(a.closing)}
    </div>` : ''}
  </section>`;
  },

  experience(d) {
    const e = d.experience;
    const items = e.items.map(j => `      <li class="tl-item reveal">
        <div class="tl-when mono">${j.when}</div>
        <div>
          <div class="tl-role">${j.role}</div>
          <div class="tl-co mono">${j.org}</div>
          <p class="tl-desc">${j.desc}</p>
        </div>
      </li>`).join('\n');
    return `  <section id="experience">${ghost(e.ghost)}
    <div class="sec-label mono"><span class="ix">03</span> / ${e.label}</div>
    <h2 class="sec-title reveal wt">${words(e.title)}</h2>
    <ol class="tl">
${items}
    </ol>
  </section>`;
  },

  skills(d) {
    const s = d.skills;
    const rows = s.rows.map(r =>
      `        <div class="skill-row"><div class="sk mono">${r.label}</div><div class="skill-chips">${r.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div></div>`
    ).join('\n');
    const groups = s.sidebar.groups.map(g => `        <div class="edu">
          <div class="eh mono">${g.heading}</div>
${g.items.map(i => `          <div class="edu-item"><b>${i.title}${i.note ? `<span class="etag mono">${i.note}</span>` : ''}</b><span class="em mono">${i.meta}</span></div>`).join('\n')}
        </div>`).join('\n');
    return `  <section id="skills">${ghost(s.ghost)}
    <div class="sec-label mono"><span class="ix">04</span> / ${s.label}</div>
    <h2 class="sec-title reveal wt">${words(s.title)}</h2>
    <div class="grid-2">
      <div class="reveal">
${rows}
      </div>
      <aside class="cert reveal">
        <div class="cseal"><div class="ring mono">${s.sidebar.ring}</div><div><h4>${s.sidebar.title}</h4><div class="cmeta mono">${s.sidebar.meta}</div></div></div>
${groups}
      </aside>
    </div>
  </section>`;
  },

  projects(d) {
    const p = d.projects;
    return `  <section id="work">${ghost(p.ghost)}
    <div class="sec-label mono"><span class="ix">00</span> / ${p.label}</div>
    <div class="sec-head">
      <h2 class="sec-title reveal wt">${words(p.title)}</h2>
      <div class="hl-nav" data-hlist-nav>
        <button class="car-btn car-btn-light" type="button" data-dir="-1" aria-label="${p.labels.left}"><span aria-hidden="true">←</span></button>
        <button class="car-btn car-btn-light" type="button" data-dir="1" aria-label="${p.labels.right}"><span aria-hidden="true">→</span></button>
      </div>
    </div>
    <div class="pgrid" data-hlist tabindex="0" role="group" aria-label="${p.labels.list}">
${p.items.map((it, i) => pcard(it, i + 1)).join('\n')}
    </div>
    <div class="hl-bar" aria-hidden="true"><i></i></div>
  </section>`;
  },

  projecthead(d) {
    const p = current;
    return `      <section class="page-head">
        <a class="back-link mono" href="index.html#work"><span aria-hidden="true">←</span> ${d.projects.back}</a>
        <div class="kicker">${p.type}</div>
        <h1 class="reveal wt">${words(p.title)}</h1>
        <p class="lede reveal">${p.summary}</p>
        <div class="page-actions reveal">
${p.link ? `          <a class="pill pill-accent" href="${p.link.href}" target="_blank" rel="noopener noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>
            ${p.link.label} <span aria-hidden="true">↗</span>
          </a>
` : ''}          <button class="pill pill-on-dark copy-link" type="button" data-copy="https://takundachidanika.com/${projectFile(p)}" data-done="${d.projects.copy.done}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>
            <span class="copy-t">${d.projects.copy.label}</span>
          </button>
          <span class="sr-only" role="status" aria-live="polite"></span>
        </div>
      </section>`;
  },

  projectbody(d) {
    const p = current, all = d.projects.items;
    const next = all[(all.indexOf(p) + 1) % all.length];
    const L = d.projects.labels;
    // the diagram first, then at most 4 screens
    const slides = [p.diagram, ...(p.shots || []).slice(0, 4)].filter(Boolean);
    const many = slides.length > 1;
    const heading = (p.shots && p.shots.length) ? L.gallery : L.architecture;
    const media = slides.length ? `
    <div class="pmedia reveal">
      <h2 class="pmedia-h mono">${heading}</h2>
      <div class="car"${many ? ' data-carousel' : ''}>
        <div class="car-track"${many ? ` tabindex="0" aria-label="${heading}"` : ''}>
${slides.map((f, i) => `          <figure class="car-slide${i ? '' : ' is-active'}${f === p.diagram ? ' car-dark' : ''}">
            <a class="car-frame ph" href="${f.src}" target="_blank" rel="noopener" title="${L.open}"><img src="${f.src}" alt="${esc(f.alt)}" width="${f.w}" height="${f.h}" loading="${i ? 'lazy' : 'eager'}" decoding="async"></a>
            <figcaption>${f.caption}</figcaption>
          </figure>`).join('\n')}
        </div>${many ? `
        <div class="car-progress" aria-hidden="true"><i></i></div>
        <div class="car-nav">
          <button class="car-btn" type="button" data-dir="-1" aria-label="${L.prev}"><span aria-hidden="true">←</span></button>
          <span class="car-count mono"><b data-cur>1</b> / ${slides.length}</span>
          <button class="car-btn" type="button" data-dir="1" aria-label="${L.next}"><span aria-hidden="true">→</span></button>
          <button class="car-btn car-toggle" type="button" data-toggle data-pause="${L.pause}" data-play="${L.play}" aria-label="${L.pause}"><span aria-hidden="true">❚❚</span></button>
        </div>` : ''}
      </div>
    </div>` : '';
    return `  <section class="pdetail">
    <div class="pdetail-grid">
      <div class="about-body reveal">
${p.body.map(t => `        <p>${t}</p>`).join('\n')}
      </div>
      <aside class="pfacts reveal">
        <div class="pfact"><div class="pfl mono">Type</div><div>${p.type}</div></div>
        <div class="pfact"><div class="pfl mono">Tags</div><div class="ptags">${p.tags.map(t => `<span class="ptag mono">${t}</span>`).join('')}</div></div>${p.stack ? `
        <div class="pfact"><div class="pfl mono">${L.stack}</div><div class="ptags">${p.stack.map(t => `<span class="ptag mono">${t}</span>`).join('')}</div></div>` : ''}
      </aside>
    </div>${media}
    <a class="pnext reveal" href="${projectFile(next)}">
      <span class="pfl mono">Next project</span>
      <span class="pnext-t">${next.title} <span class="arr" aria-hidden="true">→</span></span>
    </a>
  </section>`;
  },

  contact(d) {
    const c = d.contact;
    const links = c.links.map(l => {
      const inner = `<div class="cl mono">${cico(l.icon)}${l.label}</div><div class="cv">${l.value}</div>`;
      if (!l.href) return `          <div class="clink">${inner}</div>`;
      const ext = l.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `          <a class="clink" href="${l.href}"${ext}>${inner}</a>`;
    }).join('\n');
    return `      <div class="contact-in">
        <div class="ck mono">${c.kicker}</div>
        <h2 class="reveal wt">${words(c.title)}</h2>
        <div class="crow reveal">
          <a class="btn btn-light" href="${c.cta.href}">${c.cta.label} <span class="arr" aria-hidden="true">→</span></a>
        </div>
        <div class="clinks reveal">
${links}
        </div>
      </div>`;
  },

  footer(d) {
    const f = d.footer;
    const site = f.siteLinks.map(l => `          <a href="${link(l.href)}">${l.label}</a>`).join('\n');
    const contact = f.contactLinks.map(l =>
      `          <a href="${l.href}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}${l.download ? ' download' : ''}>${l.label}</a>`
    ).join('\n');
    return `    <div class="wrap">
      <div class="footer-grid">
        <div class="f-brand">
          <a class="brand" href="${link('#top')}"><span class="dot"></span>${f.brand}</a>
          <p>${f.blurb}</p>
        </div>
        <nav class="f-col" aria-label="Footer">
          <div class="fh">Site</div>
${site}
        </nav>
        <div class="f-col">
          <div class="fh">Contact</div>
${contact}
        </div>
      </div>
      <div class="footer-in mono">
        <span>${f.copyright}</span>
        <span>${f.tagline}</span>
      </div>
    </div>`;
  }
};

const used = new Set();

// fill every BUILD block found in the html, then number the section labels
// (/ 00, / 01, ...) by document order so sections can be reordered freely
function fill(html) {
  let count = 0;
  for (const [section, render] of Object.entries(sections)) {
    const re = new RegExp(`(<!-- BUILD:${section} -->)[\\s\\S]*?(<!-- /BUILD:${section} -->)`);
    if (!re.test(html)) continue;
    const body = render(data);
    html = html.replace(re, (_, open, close) => `${open}\n${body}\n${close}`);
    used.add(section);
    count++;
  }
  let ix = 0;
  html = html.replace(/<span class="ix">\d{2}<\/span>/g,
    () => `<span class="ix">${String(ix++).padStart(2, '0')}</span>`);
  return { html, count };
}

// home page: rebuilt in place
page = 'index.html';
const home = path.join(root, page);
const built = fill(fs.readFileSync(home, 'utf8'));
fs.writeFileSync(home, built.html);
console.log(`index.html rebuilt from content.json (${built.count} sections).`);

// one details page per project, generated from project.template.html
const template = fs.readFileSync(path.join(root, 'project.template.html'), 'utf8');
const attr = t => t.replace(/<[^>]*>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
for (const p of data.projects.items) {
  current = p;
  page = projectFile(p);
  const out = fill(template).html
    .replace(/%%TITLE%%/g, attr(p.title))
    .replace(/%%DESC%%/g, attr(p.summary))
    .replace(/%%FILE%%/g, page);
  fs.writeFileSync(path.join(root, page), out);
  console.log(`${page} generated.`);
}

// sitemap: home page only, dated today. Project pages are noindex
// (see project.template.html) while their content is still changing.
const SITE = 'https://takundachidanika.com/';
const today = new Date().toISOString().slice(0, 10);
const urls = [''];
fs.writeFileSync(path.join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n') +
  `\n</urlset>\n`);
console.log(`sitemap.xml written (${urls.length} pages).`);

// service worker: saves the site in the visitor's browser so it works offline.
// The version changes whenever any saved file changes, which refreshes the copy.
const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(dir + '/' + e.name) : [dir + '/' + e.name]);
const pagesToSave = ['index.html', ...data.projects.items.map(projectFile), 'offline.html'];
const filesToSave = ['assets/site.css', 'assets/celebrate.js', 'assets/takunda.jpg', ...walk('assets/projects')];
const fontCss = (built.html.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/) || [])[1].replace(/&amp;/g, '&');
const version = require('crypto').createHash('sha1')
  .update([...pagesToSave, ...filesToSave].map(f => fs.readFileSync(path.join(root, f))).reduce((a, b) => Buffer.concat([a, b])))
  .digest('hex').slice(0, 10);
fs.writeFileSync(path.join(root, 'sw.js'), fs.readFileSync(path.join(root, 'sw.template.js'), 'utf8')
  .replace('%%VERSION%%', version)
  .replace('%%PAGES%%', JSON.stringify(pagesToSave))
  .replace('%%FILES%%', JSON.stringify(filesToSave))
  .replace('%%FONTS%%', fontCss));
console.log(`sw.js written (version ${version}, ${pagesToSave.length + filesToSave.length} files).`);

const missing = Object.keys(sections).filter(s => !used.has(s));
if (missing.length) {
  console.warn(`WARNING - markers not found in any page for: ${missing.join(', ')}`);
}
