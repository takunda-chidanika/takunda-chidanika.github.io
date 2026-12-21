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

const svc = icon =>
  `<svg class="svc-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.replace(/'/g, '"')}</svg>`;

const cico = icon =>
  `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.replace(/'/g, '"')}</svg>`;

// links like "#about" only work on the home page; elsewhere point back to it
let page = 'index.html';
// (#top and #contact exist on every page, so they stay local)
const everywhere = ['#top', '#contact'];
const link = href => (href.startsWith('#') && page !== 'index.html' && !everywhere.includes(href)) ? './' + href : href;

const projectFile = p => `project-${p.slug}.html`;
let current = null; // the project a details page is being built for

const pcard = (p, ix) => `      <a class="pcard reveal" href="${projectFile(p)}">
        <div class="pix mono">${String(ix).padStart(2, '0')}</div>
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        <div class="ptags">${p.tags.map(t => `<span class="ptag mono">${t}</span>`).join('')}</div>
        <span class="plink mono">${data.projects.cardLink} <span class="arr" aria-hidden="true">→</span></span>
      </a>`;

const sections = {

  nav(d) {
    const n = d.nav;
    return n.links.map(l => `      <a href="${link(l.href)}">${l.label}</a>`).join('\n')
      + `\n      <a class="nav-cta" href="${link(n.cta.href)}">${n.cta.label}</a>`;
  },

  mobilenav(d) {
    const n = d.nav;
    return n.links.map(l => `    <a href="${link(l.href)}">${l.label}</a>`).join('\n')
      + `\n    <a href="${link(n.cta.href)}">contact</a>`;
  },

  hero(d) {
    const h = d.hero;
    return `      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="kicker mono">${h.kicker}</div>
            <h1 class="reveal">${h.title}</h1>
            <p class="lede reveal">${h.lede}</p>
            <div class="hero-actions reveal">
              <a class="btn btn-primary" href="${h.primaryCta.href}"${h.primaryCta.download ? ' download' : ''}>${h.primaryCta.label} <span class="arr" aria-hidden="true">→</span></a>
${h.secondaryCta ? `              <a class="btn btn-on-dark-ghost" href="${h.secondaryCta.href}"${h.secondaryCta.download ? ' download' : ''}>${h.secondaryCta.label}</a>\n` : ''}            </div>
            <div class="hero-social mono reveal">
${h.social.map(s => `              <a href="${s.href}" target="_blank" rel="noopener noreferrer">${s.label} <span class="ar" aria-hidden="true">↗</span></a>`).join('\n')}
            </div>
          </div>
          <div class="hero-visual reveal">
            <div class="hero-3d">
              <span class="eye-corner tl"></span>
              <span class="eye-corner br"></span>
              <span class="eye-badge"><span class="lv"></span>${h.badge}</span>
              <span class="eye-tag">${h.tag}</span>${h.hint ? `
              <span class="hero-hint mono" aria-hidden="true">${h.hint}</span>` : ''}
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
    return `  <section id="about">
    <div class="sec-label mono"><span class="ix">00</span> / ${a.label}</div>
    <h2 class="sec-title reveal">${a.title}</h2>
    <div class="about-grid">
      <div class="about-body reveal">
${paras(a.paragraphs)}
      </div>${a.steps && a.steps.length ? `
      <div class="story reveal">
        <h3 class="story-h mono">${a.stepsHeading}</h3>
        <ol class="steps">
${a.steps.map((s, i) => `          <li class="step"><div class="sn mono">${String(i + 1).padStart(2, '0')}</div><h4>${s.h}</h4><p>${s.p}</p></li>`).join('\n')}
        </ol>
      </div>` : ''}${a.closing && a.closing.length ? `
      <div class="about-body reveal">
${paras(a.closing)}
      </div>` : ''}
    </div>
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
    return `  <section id="experience">
    <div class="sec-label mono"><span class="ix">03</span> / ${e.label}</div>
    <h2 class="sec-title reveal">${e.title}</h2>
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
    return `  <section id="skills">
    <div class="sec-label mono"><span class="ix">04</span> / ${s.label}</div>
    <h2 class="sec-title reveal">${s.title}</h2>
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
    return `  <section id="work">
    <div class="sec-label mono"><span class="ix">00</span> / ${p.label}</div>
    <h2 class="sec-title reveal">${p.title}</h2>
    <div class="pgrid">
${p.items.map((it, i) => pcard(it, i + 1)).join('\n')}
    </div>
  </section>`;
  },

  projecthead(d) {
    const p = current;
    return `      <section class="page-head">
        <a class="back-link mono" href="./#work"><span aria-hidden="true">←</span> ${d.projects.back}</a>
        <div class="kicker mono">${p.type}</div>
        <h1 class="reveal">${p.title}</h1>
        <p class="lede reveal">${p.summary}</p>
      </section>`;
  },

  projectbody(d) {
    const p = current, all = d.projects.items;
    const next = all[(all.indexOf(p) + 1) % all.length];
    return `  <section class="pdetail">
    <div class="pdetail-grid">
      <div class="about-body reveal">
${p.body.map(t => `        <p>${t}</p>`).join('\n')}${p.link ? `
        <a class="btn btn-primary pdetail-cta" href="${p.link.href}" target="_blank" rel="noopener noreferrer">${p.link.label} <span class="arr" aria-hidden="true">↗</span></a>` : ''}
      </div>
      <aside class="pfacts reveal">
        <div class="pfact"><div class="pfl mono">Type</div><div>${p.type}</div></div>
        <div class="pfact"><div class="pfl mono">Tags</div><div class="ptags">${p.tags.map(t => `<span class="ptag mono">${t}</span>`).join('')}</div></div>
      </aside>
    </div>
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
        <h2 class="reveal">${c.title}</h2>
        <div class="crow reveal">
          <a class="btn btn-primary" href="${c.cta.href}">${c.cta.label} <span class="arr" aria-hidden="true">→</span></a>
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

const missing = Object.keys(sections).filter(s => !used.has(s));
if (missing.length) {
  console.warn(`WARNING - markers not found in any page for: ${missing.join(', ')}`);
}
