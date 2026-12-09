import { FONTS } from './types'
import type { Portfolio, SectionKey, Settings } from './types'

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (value = '') => value.replace(/[&<>"']/g, (c) => ESC[c])

export function safeUrl(value: string): string {
  const v = value.trim()
  if (!v) return ''
  if (/^(https?:|mailto:)/i.test(v)) return v
  if (/^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(v)) return `https://${v}`
  return ''
}
const safeImage = (value: string) => (/^(data:image\/(png|jpe?g|webp|gif);base64,|https:\/\/)/i.test(value.trim()) ? value.trim() : '')

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex)
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [224, 91, 67]
}
export const onColor = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#14110f' : '#ffffff'
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '··'
export const slug = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio'

export function visibleSections(data: Portfolio, settings: Settings): SectionKey[] {
  const has: Record<SectionKey, boolean> = {
    skills: data.skills.length > 0,
    projects: data.projects.some((p) => p.name || p.description),
    experience: data.experience.some((e) => e.role || e.company),
    education: data.education.some((e) => e.degree || e.institution),
    certifications: data.certifications.some((c) => c.name),
    achievements: data.achievements.length > 0,
    contact: !!(data.personal.email || data.personal.phone || Object.values(data.social).some(Boolean)),
  }
  return (Object.keys(has) as SectionKey[]).filter((k) => has[k] && !settings.hidden.includes(k))
}

export function buildResume(data: Portfolio, settings: Settings): string {
  const p = data.personal
  const visible = visibleSections(data, settings)
  const section = (key: SectionKey, heading: string, content: string) => visible.includes(key) ? `<section><h2>${heading}</h2>${content}</section>` : ''
  const dates = (start: string, end: string) => esc([start, end].filter(Boolean).join(' - '))
  const experience = data.experience.filter((item) => item.role || item.company).map((item) => `<article><h3>${esc(item.role)}</h3><div class="detail">${esc(item.company)} <span>${dates(item.startDate, item.endDate)}</span></div>${item.description ? `<p>${esc(item.description)}</p>` : ''}</article>`).join('')
  const education = data.education.filter((item) => item.degree || item.institution).map((item) => `<article><h3>${esc(item.degree)}</h3><div class="detail">${esc(item.institution)} <span>${dates(item.startDate, item.endDate)}</span></div></article>`).join('')
  const projects = data.projects.filter((item) => item.name || item.description).map((item) => {
    const image = safeImage(item.image)
    return `<article class="project">${image ? `<img class="project-image" src="${esc(image)}" alt="${esc(item.name)} project image">` : ''}<div><h3>${esc(item.name)}</h3>${item.description ? `<p>${esc(item.description)}</p>` : ''}${item.technologies.length ? `<p>${esc(item.technologies.join(', '))}</p>` : ''}</div></article>`
  }).join('')
  const portrait = safeImage(p.profileImage)
  const contact = [p.location, isEmail(p.email) ? p.email : '', p.phone].filter((value) => value.trim()).map(esc).join(' | ')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.name)} - Resume</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${FONTS[settings.font].google}&display=swap"><style>
@page{margin:16mm}*{box-sizing:border-box}body{--p:${settings.primary};--a:${settings.accent};--bg:#fbf9f5;--fg:#1f1b17;--muted:#6b645a;--line:#e6e0d5;max-width:800px;margin:0 auto;padding:24px;background:var(--bg);color:var(--fg);font:11pt/1.5 ${FONTS[settings.font].stack};overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body[data-theme=dark]{--bg:#12100e;--fg:#f4efe8;--muted:#a39b8f;--line:#2e2a25}@media(prefers-color-scheme:dark){body[data-theme=system]{--bg:#12100e;--fg:#f4efe8;--muted:#a39b8f;--line:#2e2a25}}
h1{font-size:26pt;line-height:1.1;margin:0;font-weight:800}header{border-bottom:1px solid var(--line);padding-bottom:14px;display:flex;align-items:center;gap:18px}header>div{min-width:0}header p{margin:4px 0;color:var(--muted)}header .title{color:var(--p);font-weight:700;font-size:13pt}.portrait{width:80px;height:100px;object-fit:cover;border-radius:8px;flex:none}.project{display:flex;gap:14px;align-items:flex-start}.project>div{min-width:0}.project-image{width:100px;height:64px;object-fit:cover;border-radius:4px;flex:none}section{margin-top:16px}h2{font-size:12pt;color:var(--p);border-bottom:1px solid var(--line);margin:0 0 8px;padding-bottom:4px}h3{font-size:11pt;margin:0}p{margin:4px 0;white-space:pre-wrap}article{margin:0 0 10px;break-inside:avoid}.detail{color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:0 12px}.detail span{white-space:nowrap}ul{padding-left:20px;margin:4px 0}li::marker{color:var(--a)}
.t-minimal h1{font-weight:500}.t-minimal .portrait{filter:grayscale(1);border-radius:4px}.t-creative h1,.t-creative h2{text-transform:uppercase}.t-creative h1{font-weight:800}.t-professional h2{border-left:4px solid var(--p);padding-left:8px}.t-developer{--bg:#f6f8fa;--fg:#1f2328;--muted:#59636e;--line:#d1d9e0}.t-developer[data-theme=dark]{--bg:#0d1117;--fg:#e6edf3;--muted:#8b949e;--line:#30363d}@media(prefers-color-scheme:dark){.t-developer[data-theme=system]{--bg:#0d1117;--fg:#e6edf3;--muted:#8b949e;--line:#30363d}}.t-developer h1,.t-developer h2{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.t-developer h2::before{content:'// '}.t-editorial h1,.t-editorial h2,.t-classic h1,.t-classic h2,.t-classic h3{font-family:Georgia,serif}.t-editorial h1,.t-editorial h2{font-weight:400}.t-centered header{flex-direction:column;text-align:center}.t-centered .portrait{width:80px;height:80px;border-radius:50%}.t-centered h2{text-align:center}.t-classic header{border-bottom:4px double var(--line)}
@media print{body{padding:0}}</style></head><body class="t-${settings.template.toLowerCase()}" data-theme="${settings.theme}"><header>${portrait ? `<img class="portrait" src="${esc(portrait)}" alt="Portrait of ${esc(p.name)}">` : ''}<div><h1>${esc(p.name)}</h1>${p.title ? `<p class="title">${esc(p.title)}</p>` : ''}${contact ? `<p>${contact}</p>` : ''}</div></header>${p.bio ? `<section><h2>Profile</h2><p>${esc(p.bio)}</p></section>` : ''}${section('experience', 'Experience', experience)}${section('education', 'Education', education)}${section('skills', 'Skills', `<p>${esc(data.skills.join(' | '))}</p>`)}${section('projects', 'Projects', projects)}${section('certifications', 'Certifications', `<ul>${data.certifications.filter((item) => item.name).map((item) => `<li>${esc([item.name, item.issuer, item.year].filter(Boolean).join(' - '))}</li>`).join('')}</ul>`)}${section('achievements', 'Achievements', `<ul>${data.achievements.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`)}</body></html>`
}

const CSS = (s: Settings) => `
*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth;scroll-padding-top:60px;-webkit-text-size-adjust:100%}
:root{--p:${s.primary};--a:${s.accent};--on-p:${onColor(s.primary)};--font:${FONTS[s.font].stack};--r:18px;--bg:#fbf9f5;--fg:#1f1b17;--muted:#6b645a;--card:#fff;--line:#e6e0d5;--soft:#f3eee6}
[data-theme=dark]{--bg:#12100e;--fg:#f4efe8;--muted:#a39b8f;--card:#1b1815;--line:#2e2a25;--soft:#201d19}
body{font-family:var(--font);background:var(--bg);color:var(--fg);line-height:1.65;font-size:17px;overflow-x:hidden;transition:background .3s,color .3s}
img{max-width:100%;display:block}a{color:inherit}
.wrap{width:min(1120px,100% - 40px);margin:auto}
nav.top{position:sticky;top:0;z-index:20;backdrop-filter:blur(14px);background:color-mix(in srgb,var(--bg) 82%,transparent);border-bottom:1px solid var(--line)}
nav.top .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
.logo{font-weight:800;text-decoration:none;letter-spacing:-.02em}
.links{display:flex;align-items:center;gap:22px}.links a{text-decoration:none;font-size:.9rem;color:var(--muted);transition:color .2s}.links a:hover{color:var(--p)}
.icon-btn{border:1px solid var(--line);background:var(--card);color:var(--fg);width:38px;height:38px;border-radius:50%;cursor:pointer;font-size:16px;transition:transform .2s,border-color .2s}.icon-btn:hover{transform:rotate(18deg);border-color:var(--p)}
.menu-btn{display:none}
.hero{padding:clamp(56px,10vw,130px) 0 clamp(48px,8vw,96px);position:relative}
.hero .wrap>*{min-width:0}.hero .wrap{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:clamp(28px,6vw,80px);align-items:center}
.badge{display:inline-flex;align-items:center;gap:9px;padding:7px 14px;border:1px solid var(--line);border-radius:99px;font-size:.82rem;color:var(--muted);background:var(--card);margin-bottom:22px}
.badge i{width:8px;height:8px;border-radius:50%;background:#2fb457;box-shadow:0 0 0 0 #2fb45788;animation:pulse 2s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 9px #2fb45700}100%{box-shadow:0 0 0 0 #2fb45700}}
h1{overflow-wrap:anywhere;hyphens:auto;font-size:clamp(2.1rem,6.4vw,5rem);line-height:1.02;letter-spacing:-.035em;font-weight:800}
h1 em{display:block;font-style:normal;color:var(--p)}
.lede{margin-top:22px;max-width:56ch;color:var(--muted);font-size:1.08rem;overflow-wrap:anywhere}
.meta{margin-top:16px;color:var(--muted);font-size:.92rem}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:13px 24px;border-radius:99px;font-weight:700;font-size:.95rem;text-decoration:none;border:1.5px solid var(--p);background:var(--p);color:var(--on-p);cursor:pointer;font-family:inherit;transition:transform .2s,box-shadow .2s}
.btn:hover{transform:translateY(-2px);box-shadow:0 10px 26px -10px var(--p)}
.btn.ghost{background:transparent;color:var(--fg);border-color:var(--line)}.btn.ghost:hover{border-color:var(--p);box-shadow:none}
.portrait{position:relative;justify-self:center;width:min(100%,340px);aspect-ratio:4/5}
.portrait::before{content:"";position:absolute;inset:14px -14px -14px 14px;border-radius:var(--r);background:linear-gradient(135deg,var(--p),var(--a));opacity:.9}
.portrait img,.portrait .mono{position:relative;width:100%;height:100%;object-fit:cover;border-radius:var(--r);background:var(--soft)}
.portrait .mono{display:grid;place-items:center;font-size:5rem;font-weight:800;color:var(--p);border:1px solid var(--line)}
section.block{padding:clamp(44px,7vw,92px) 0;border-top:1px solid var(--line)}
.label{display:flex;align-items:center;gap:12px;font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--p);font-weight:800;margin-bottom:12px}
.label::after{content:"";height:1px;width:46px;background:var(--p);opacity:.5}
h2{font-size:clamp(1.7rem,3.8vw,2.7rem);letter-spacing:-.025em;line-height:1.15;margin-bottom:34px}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips span{padding:9px 17px;border:1px solid var(--line);background:var(--card);border-radius:99px;font-size:.92rem;font-weight:600;transition:transform .2s,border-color .2s,color .2s}.chips span:hover{transform:translateY(-3px);border-color:var(--p);color:var(--p)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:24px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column;transition:transform .3s,box-shadow .3s,border-color .3s}
.card:hover{transform:translateY(-6px);box-shadow:0 24px 40px -26px #0006;border-color:var(--p)}
.card .shot{aspect-ratio:16/10;background:linear-gradient(135deg,var(--p),var(--a));overflow:hidden;display:grid;place-items:center;color:var(--on-p);font-size:2.4rem;font-weight:800}
.card .shot img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.card:hover .shot img{transform:scale(1.06)}
.card .body{padding:22px;display:flex;flex-direction:column;gap:10px;flex:1}.card h3{font-size:1.2rem;letter-spacing:-.01em}.card p{color:var(--muted);font-size:.95rem}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tags span{font-size:.74rem;padding:3px 10px;border-radius:99px;background:var(--soft);color:var(--muted);font-weight:700}
.card .row{margin-top:auto;display:flex;gap:16px;padding-top:8px;font-weight:700;font-size:.9rem}.card .row a{color:var(--p);text-decoration:none}.card .row a:hover{text-decoration:underline}
.timeline{display:grid;gap:0;border-left:2px solid var(--line);margin-left:6px}
.t-item{position:relative;padding:0 0 34px 30px}.t-item::before{content:"";position:absolute;left:-8px;top:7px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--p)}
.t-item h3{font-size:1.15rem}.t-item .org{color:var(--p);font-weight:700}.t-item time{display:block;font-size:.84rem;color:var(--muted);margin:2px 0 8px}.t-item p{color:var(--muted);max-width:68ch}
.list{display:grid;gap:12px;padding:0;list-style:none}.list li{display:flex;gap:14px;align-items:flex-start;padding:16px 20px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.list li::before{content:"✦";color:var(--a)}
.list small{display:block;color:var(--muted)}
.contact{display:grid;grid-template-columns:1fr 1.1fr;gap:clamp(28px,5vw,64px)}
.contact ul{list-style:none;padding:0;display:grid;gap:12px;margin-top:20px}.contact a{text-decoration:none;color:var(--p);font-weight:700;word-break:break-word}.contact a:hover{text-decoration:underline}
form{display:grid;gap:14px}form label{display:grid;gap:6px;font-size:.85rem;font-weight:700}
form input,form textarea{font:inherit;padding:13px 15px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--fg);transition:border-color .2s,box-shadow .2s}
form input:focus,form textarea:focus{outline:0;border-color:var(--p);box-shadow:0 0 0 4px color-mix(in srgb,var(--p) 18%,transparent)}
footer{padding:36px 0;border-top:1px solid var(--line);color:var(--muted);font-size:.88rem}footer .wrap{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}
.js-on .rv{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease}.js-on .rv.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}.js-on .rv{opacity:1;transform:none}}
@media(max-width:820px){
.hero .wrap,.contact{grid-template-columns:minmax(0,1fr)}.portrait{order:-1;width:min(62%,240px);justify-self:start;margin:0 14px 14px 0}.t-creative .portrait{transform:none}.hero{padding-top:36px}
.menu-btn{display:grid;place-items:center}
.links{position:absolute;top:68px;left:0;right:0;flex-direction:column;align-items:stretch;gap:0;background:var(--bg);border-bottom:1px solid var(--line);padding:6px 20px 14px;display:none}
.links.open{display:flex}.links a{padding:12px 0;border-bottom:1px solid var(--line)}.links .icon-btn{margin-top:10px;width:100%;border-radius:12px}
}
@media(max-width:520px){body{font-size:16px}.wrap{width:calc(100% - 32px)}.cta .btn{flex:1 1 100%;justify-content:center}.lede{font-size:1rem}.grid{grid-template-columns:minmax(0,1fr);gap:18px}.card .body{padding:18px}.list li{padding:14px}.t-creative h1{font-size:clamp(2rem,11vw,3rem)}.contact{gap:24px}footer .wrap{flex-direction:column}.chips span{font-size:.85rem;padding:7px 13px}.t-item{padding-left:22px}}
/* Minimal */
.t-minimal{--r:4px}.t-minimal h1{font-weight:500;letter-spacing:-.05em}.t-minimal .portrait::before{display:none}.t-minimal .portrait img,.t-minimal .portrait .mono{filter:grayscale(1)}
.t-minimal .btn,.t-minimal .badge,.t-minimal .chips span,.t-minimal .icon-btn{border-radius:4px}.t-minimal .card{border:0;border-top:1px solid var(--line);background:transparent}.t-minimal .card:hover{box-shadow:none;transform:none}.t-minimal .card .shot{background:var(--soft);color:var(--p)}
/* Creative */
.t-creative{--r:34px}.t-creative h1{font-size:clamp(2.8rem,8.4vw,6.6rem);text-transform:uppercase;letter-spacing:-.045em;line-height:.92}
.t-creative .hero::before{content:"";position:absolute;right:-8vw;top:-6vw;width:38vw;height:38vw;max-width:520px;max-height:520px;border-radius:50%;background:radial-gradient(circle,var(--a),transparent 66%);opacity:.5;animation:float 9s ease-in-out infinite;pointer-events:none}
@keyframes float{50%{transform:translate(-24px,24px) scale(1.08)}}
.t-creative .portrait{transform:rotate(3deg)}.t-creative .portrait::before{inset:0;transform:rotate(-7deg)}
.t-creative h2{text-transform:uppercase}.t-creative .card:nth-child(even){transform:rotate(.7deg)}.t-creative .card:hover{transform:rotate(0) translateY(-6px)}
/* Professional */
.t-professional{--r:8px}.t-professional h1{font-size:clamp(2.2rem,5vw,3.8rem);font-weight:700}.t-professional h2{border-left:4px solid var(--p);padding-left:16px}
.t-professional .portrait::before{inset:0;transform:translate(10px,10px);background:var(--p);opacity:.14}.t-professional .btn,.t-professional .badge{border-radius:8px}
.t-professional section.block:nth-of-type(even){background:var(--soft)}
/* Developer */
.t-developer{--bg:#0d1117;--fg:#e6edf3;--muted:#8b949e;--card:#161b22;--line:#30363d;--soft:#1c222b;--r:8px;font-size:16px}
.t-developer[data-theme=light],.t-developer[data-theme=light] nav.top{--bg:#f6f8fa;--fg:#1f2328;--muted:#59636e;--card:#fff;--line:#d1d9e0;--soft:#eef1f4}
.t-developer h1,.t-developer h2,.t-developer .label,.t-developer .logo{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.t-developer h1{font-size:clamp(2rem,5vw,3.6rem);letter-spacing:-.03em}.t-developer .label::before{content:"// "}.t-developer .label::after{display:none}
.t-developer .portrait::before{display:none}.t-developer .portrait img,.t-developer .portrait .mono{border:1px solid var(--line)}
.t-developer .btn,.t-developer .badge,.t-developer .chips span,.t-developer .icon-btn{border-radius:6px}.t-developer .chips span{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem}
.t-developer .hero h1::after{content:"_";color:var(--p);animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
/* Editorial */
.t-editorial{--r:3px}.t-editorial h1,.t-editorial h2{font-family:Georgia,serif;font-weight:400;letter-spacing:0}.t-editorial .hero .wrap{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}.t-editorial .portrait{grid-column:1;grid-row:1;width:min(100%,400px)}.t-editorial .hero .wrap>div:first-child{grid-column:2}.t-editorial .portrait::before{display:none}.t-editorial .btn,.t-editorial .badge,.t-editorial .chips span{border-radius:3px}.t-editorial .card{border-radius:0}
/* Centered */
.t-centered{--r:8px}.t-centered .hero .wrap{display:flex;flex-direction:column;text-align:center}.t-centered .portrait{order:-1;width:min(45%,200px);aspect-ratio:1}.t-centered .portrait img,.t-centered .portrait .mono{border-radius:50%}.t-centered .portrait::before{display:none}.t-centered .lede{margin-left:auto;margin-right:auto}.t-centered .cta{justify-content:center}.t-centered .label{justify-content:center}.t-centered h2{text-align:center}.t-centered .chips{justify-content:center}
/* Classic */
.t-classic{--r:2px}.t-classic h1,.t-classic h2,.t-classic h3{font-family:Georgia,serif;letter-spacing:0}.t-classic .hero .wrap{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.t-classic .portrait::before{display:none}.t-classic .portrait{border:6px double var(--line);padding:6px}.t-classic .btn,.t-classic .badge,.t-classic .chips span{border-radius:2px}.t-classic .card{box-shadow:none}.t-classic section.block{padding:52px 0}
@media(max-width:820px){.t-editorial .hero .wrap,.t-classic .hero .wrap{grid-template-columns:minmax(0,1fr)}.t-editorial .portrait,.t-editorial .hero .wrap>div:first-child{grid-column:auto;grid-row:auto}.t-centered .portrait{align-self:center;margin:0}}
@media print{nav.top{position:static}.js-on .rv{opacity:1!important;transform:none!important}.card,.t-item{break-inside:avoid}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.menu-btn,.icon-btn{display:none}}
`

const SCRIPT = `
(function(){
var d=document,r=d.documentElement,pref=r.getAttribute('data-pref');
function apply(){var t=pref==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):pref;r.setAttribute('data-theme',t);d.body.setAttribute('data-theme',t);var b=d.getElementById('tt');if(b)b.textContent=t==='dark'?'☀':'☾'}
apply();
var tt=d.getElementById('tt');if(tt)tt.addEventListener('click',function(){pref=r.getAttribute('data-theme')==='dark'?'light':'dark';apply()});
var mb=d.getElementById('mb'),ln=d.getElementById('ln');if(mb)mb.addEventListener('click',function(){var o=ln.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
d.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=d.querySelector(a.getAttribute('href'));if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth'});if(ln)ln.classList.remove('open')}})});
var els=d.querySelectorAll('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});els.forEach(function(el,i){el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)})}else els.forEach(function(el){el.classList.add('in')});
var f=d.getElementById('cf');if(f)f.addEventListener('submit',function(e){e.preventDefault();var v=function(n){return encodeURIComponent(f.elements[n].value)};location.href='mailto:'+f.getAttribute('data-to')+'?subject='+encodeURIComponent('Message from '+f.elements.name.value)+'&body='+v('message')+encodeURIComponent('\\n\\n— '+f.elements.name.value+' ('+f.elements.email.value+')')});
})();`

export function buildSite(data: Portfolio, settings: Settings): string {
  const p = data.personal
  const sections = visibleSections(data, settings)
  const show = (k: SectionKey) => sections.includes(k)
  const name = p.name.trim() || 'Your Name'
  const title = p.title.trim()
  const link = (url: string, text: string) => { const u = safeUrl(url); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${text}</a>` : '' }
  const img = safeImage(p.profileImage)
  const resume = safeUrl(p.resume)
  const email = isEmail(p.email) ? p.email.trim() : ''
  const socialLabels: Record<string, string> = { github: 'GitHub', linkedin: 'LinkedIn', twitter: 'X / Twitter', website: 'Website' }
  const nav = sections.map((k) => k === 'contact' ? `<a href="#contact">Contact</a>` : `<a href="#${k}">${k[0].toUpperCase() + k.slice(1)}</a>`).join('')
  const desc = p.bio.trim().slice(0, 160) || `${name}${title ? ` - ${title}` : ''} portfolio`

  const projects = data.projects.filter((x) => x.name || x.description).map((x) => {
    const pi = safeImage(x.image)
    return `<article class="card rv"><div class="shot">${pi ? `<img src="${esc(pi)}" alt="${esc(x.name)} screenshot" loading="lazy">` : esc(initials(x.name))}</div><div class="body"><h3>${esc(x.name)}</h3><p>${esc(x.description)}</p>${x.technologies.length ? `<div class="tags">${x.technologies.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}<div class="row">${link(x.live, 'Live site ↗')}${link(x.github, 'Source ↗')}</div></div></article>`
  }).join('')
  const timeline = (items: { h: string; org: string; from: string; to: string; text?: string }[]) => `<div class="timeline">${items.map((i) => `<div class="t-item rv"><h3>${esc(i.h)}</h3><div class="org">${esc(i.org)}</div><time>${esc([i.from, i.to].filter(Boolean).join(' — '))}</time>${i.text ? `<p>${esc(i.text)}</p>` : ''}</div>`).join('')}</div>`
  const block = (id: string, label: string, heading: string, body: string) => `<section class="block" id="${id}"><div class="wrap"><div class="label rv">${label}</div><h2 class="rv">${heading}</h2>${body}</div></section>`

  const body = [
    show('skills') && block('skills', 'Expertise', 'What I work with', `<div class="chips">${data.skills.map((s) => `<span class="rv">${esc(s)}</span>`).join('')}</div>`),
    show('projects') && block('projects', 'Portfolio', 'Selected work', `<div class="grid">${projects}</div>`),
    show('experience') && block('experience', 'Career', 'Experience', timeline(data.experience.filter((e) => e.role || e.company).map((e) => ({ h: e.role, org: e.company, from: e.startDate, to: e.endDate, text: e.description })))),
    show('education') && block('education', 'Learning', 'Education', timeline(data.education.filter((e) => e.degree || e.institution).map((e) => ({ h: e.degree, org: e.institution, from: e.startDate, to: e.endDate })))),
    show('certifications') && block('certifications', 'Credentials', 'Certifications', `<ul class="list">${data.certifications.filter((c) => c.name).map((c) => `<li class="rv"><div><strong>${esc(c.name)}</strong><small>${esc([c.issuer, c.year].filter(Boolean).join(' · '))}</small></div></li>`).join('')}</ul>`),
    show('achievements') && block('achievements', 'Recognition', 'Achievements', `<ul class="list">${data.achievements.map((a) => `<li class="rv">${esc(a)}</li>`).join('')}</ul>`),
    show('contact') && block('contact', 'Contact', 'Let’s work together', `<div class="contact"><div class="rv"><p style="color:var(--muted)">${email ? 'Tell me about your project, idea or opportunity. I read every message.' : 'Find me online.'}</p><ul>${email ? `<li><a href="mailto:${esc(email)}">${esc(email)}</a></li>` : ''}${p.phone.trim() ? `<li><a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a></li>` : ''}${Object.entries(data.social).map(([k, v]) => link(v, `${socialLabels[k]} ↗`)).filter(Boolean).map((l) => `<li>${l}</li>`).join('')}</ul></div>${email ? `<form class="rv" id="cf" data-to="${esc(email)}"><label>Name<input name="name" required maxlength="80" autocomplete="name"></label><label>Email<input name="email" type="email" required maxlength="120" autocomplete="email"></label><label>Message<textarea name="message" rows="5" required maxlength="2000"></textarea></label><button class="btn" type="submit">Send message →</button></form>` : ''}</div>`),
  ].filter(Boolean).join('')

  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name, jobTitle: title || undefined, email: email || undefined, image: img.startsWith('https') ? img : undefined, sameAs: Object.values(data.social).map(safeUrl).filter(Boolean) }).replace(/</g, '\\u003c')

  return `<!doctype html><html lang="en" data-pref="${settings.theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}${title ? ` | ${esc(title)}` : ''}</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(name)}${title ? ` | ${esc(title)}` : ''}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="profile"><meta name="theme-color" content="${esc(settings.primary)}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${FONTS[settings.font].google}&display=swap"><script type="application/ld+json">${ld}</script><style>${CSS(settings)}</style></head><body class="t-${settings.template.toLowerCase()}"><nav class="top"><div class="wrap"><a class="logo" href="#top">${esc(name)}</a><div class="links" id="ln">${nav}<button class="icon-btn" id="tt" aria-label="Toggle theme" type="button">☾</button></div><button class="icon-btn menu-btn" id="mb" aria-label="Menu" aria-expanded="false" type="button">☰</button></div></nav><header class="hero" id="top"><div class="wrap"><div><div class="rv in">${p.availability.trim() ? `<span class="badge"><i></i>${esc(p.availability)}</span>` : ''}</div><h1>${esc(name)}${title ? `<em>${esc(title)}</em>` : ''}</h1>${p.bio.trim() ? `<p class="lede">${esc(p.bio)}</p>` : ''}${p.location.trim() ? `<p class="meta">${esc(p.location)}</p>` : ''}<div class="cta">${show('contact') ? `<a class="btn" href="#contact">Get in touch</a>` : ''}${show('projects') ? `<a class="btn ghost" href="#projects">View work</a>` : ''}${resume ? `<a class="btn ghost" href="${esc(resume)}" target="_blank" rel="noopener noreferrer">Resume ↗</a>` : ''}</div></div><div class="portrait">${img ? `<img src="${esc(img)}" alt="Portrait of ${esc(name)}">` : `<div class="mono">${esc(initials(p.name))}</div>`}</div></div></header>${body ? `<main>${body}</main>` : ''}<footer><div class="wrap"><span>© ${new Date().getFullYear()} ${esc(name)}</span><span>Built with FolioSpark</span></div></footer><script>document.documentElement.classList.add('js-on');${SCRIPT}</script></body></html>`
}
