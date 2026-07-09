#!/usr/bin/env node
// Regenerates the marked sections of index.html from content.json.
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

const sections = {

  nav(d) {
    const n = d.nav;
    return n.links.map(l => `      <a href="${l.href}">${l.label}</a>`).join('\n')
      + `\n      <a class="nav-cta" href="${n.cta.href}">${n.cta.label}</a>`;
  },

  mobilenav(d) {
    const n = d.nav;
    return n.links.map(l => `    <a href="${l.href}">${l.label}</a>`).join('\n')
      + `\n    <a href="${n.cta.href}">contact</a>`;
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
              <a class="btn btn-on-dark-ghost" href="${h.secondaryCta.href}"${h.secondaryCta.download ? ' download' : ''}>${h.secondaryCta.label}</a>
            </div>
            <div class="hero-social mono reveal">
${h.social.map(s => `              <a href="${s.href}" target="_blank" rel="noopener noreferrer">${s.label} <span class="ar" aria-hidden="true">↗</span></a>`).join('\n')}
            </div>
          </div>
          <div class="hero-visual reveal">
            <div class="eye-frame">
              <picture>
                <source srcset="${h.image.webp}" type="image/webp" media="(prefers-reduced-motion: reduce)">
                <source srcset="${h.image.animated}" type="image/webp">
                <img src="${h.image.still}" alt="${h.image.alt}" width="${h.image.width}" height="${h.image.height}" fetchpriority="high">
              </picture>
              <span class="eye-corner tl"></span>
              <span class="eye-corner br"></span>
              <span class="eye-badge"><span class="lv"></span>${h.badge}</span>
              <span class="eye-tag">${h.tag}</span>
            </div>
          </div>
        </div>${h.trust && h.trust.length ? `
        <div class="hero-trust mono reveal">
${h.trust.map(t => `          <span><span class="tick">✓</span> ${t}</span>`).join('\n')}
        </div>` : ''}
      </section>`;
  },

  stats(d) {
    return `      <div class="stats-in">
${d.stats.map(s => `        <div class="stat reveal"><div class="n">${s.n}</div><div class="l mono">${s.l}</div></div>`).join('\n')}
      </div>`;
  },

  orgs(d) {
    return `  <div class="orgs reveal">
    <span class="oh">${d.orgs.heading}</span>
${d.orgs.names.map(n => `    <span>${n}</span>`).join('\n')}
  </div>`;
  },

  about(d) {
    const a = d.about;
    return `  <section id="about">
    <div class="sec-label mono"><span class="ix">00</span> / ${a.label}</div>
    <h2 class="sec-title reveal">${a.title}</h2>
    <div class="about-grid">
      <div class="about-body reveal">
${a.paragraphs.map(p => `        <p>${p}</p>`).join('\n')}
      </div>
      <aside class="value reveal">
${a.values.map(v => `        <div class="v"><div class="vh mono">${v.n}</div><h4>${v.h}</h4><p>${v.p}</p></div>`).join('\n')}
      </aside>
    </div>
  </section>`;
  },

  work(d) {
    const w = d.work;
    const card = (p, ix) => `          <article class="proj reveal">
            <div class="pix mono">${String(ix).padStart(2, '0')}</div>
            <div>
              <h3>${p.title}</h3>
              <p class="pdesc">${p.desc}</p>
              <div class="tags">${p.tags.map(t => `<span class="tag-d">${t}</span>`).join('')}</div>
            </div>
            <div class="metric"><div class="mv">${p.metric.v}</div><div class="ml">${p.metric.l}</div></div>
          </article>`;
    const items = w.items.map((p, i) => card(p, i + 1)).join('\n\n');
    let independent = '';
    if (w.independent && w.independent.items.length) {
      const ind = w.independent.items.map((p, i) => card(p, w.items.length + i + 1)).join('\n\n');
      independent = `

        <div class="sec-label mono reveal"><span class="ix">++</span> / ${w.independent.label}</div>
        <div class="work-list">

${ind}

        </div>`;
    }
    return `      <section id="work">
        <div class="sec-label mono"><span class="ix">01</span> / ${w.label}</div>
        <h2 class="sec-title reveal" style="color:var(--on-dark)">${w.title}</h2>
        <div class="work-list">

${items}

        </div>${independent}
      </section>`;
  },

  services(d) {
    const s = d.services;
    const items = s.items.map((v, i) =>
      `      <div class="svc reveal"><div class="si mono">[ ${String(i + 1).padStart(2, '0')} ]${svc(v.icon)}</div><h4>${v.title}</h4><p>${v.desc}</p></div>`
    ).join('\n');
    return `  <section id="services">
    <div class="sec-label mono"><span class="ix">02</span> / ${s.label}</div>
    <h2 class="sec-title reveal">${s.title}</h2>
    <div class="svc-grid">
${items}
    </div>
  </section>`;
  },

  experience(d) {
    const e = d.experience;
    const items = e.items.map(j => `      <div class="tl-item reveal">
        <div class="tl-when mono">${j.when}</div>
        <div>
          <div class="tl-role">${j.role}</div>
          <div class="tl-co mono">${j.org}</div>
          <p class="tl-desc">${j.desc}</p>
        </div>
      </div>`).join('\n');
    return `  <section id="experience">
    <div class="sec-label mono"><span class="ix">03</span> / ${e.label}</div>
    <h2 class="sec-title reveal">${e.title}</h2>
    <div class="tl">
${items}
    </div>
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
    const site = f.siteLinks.map(l => `          <a href="${l.href}">${l.label}</a>`).join('\n');
    const contact = f.contactLinks.map(l =>
      `          <a href="${l.href}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}${l.download ? ' download' : ''}>${l.label}</a>`
    ).join('\n');
    return `    <div class="wrap">
      <div class="footer-grid">
        <div class="f-brand">
          <a class="brand" href="#top"><span class="dot"></span>${f.brand}</a>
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

const file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
let missing = [];

for (const [name, render] of Object.entries(sections)) {
  const re = new RegExp(`(<!-- BUILD:${name} -->)[\\s\\S]*?(<!-- /BUILD:${name} -->)`);
  if (!re.test(html)) { missing.push(name); continue; }
  const body = render(data);
  html = html.replace(re, (_, open, close) => `${open}\n${body}\n${close}`);
}

// number section labels (/ 00, / 01, ...) by document order, so sections
// can be reordered in index.html without touching the renderers
let ix = 0;
html = html.replace(/<span class="ix">\d{2}<\/span>/g,
  () => `<span class="ix">${String(ix++).padStart(2, '0')}</span>`);

fs.writeFileSync(file, html);

if (missing.length) {
  console.warn(`WARNING - markers not found for: ${missing.join(', ')}`);
}
console.log(`index.html rebuilt from content.json (${Object.keys(sections).length - missing.length} sections).`);
