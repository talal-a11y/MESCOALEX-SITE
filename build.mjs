import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { minify as minJS } from 'terser';
import { minify as minCSS } from 'csso';
import { minify as minHTML } from 'html-minifier-terser';
import { NAV, SERVICES, HOME, PAGES, ABOUT, TEAM, TEAM_PAGE, CONTACT } from './content.mjs';
import { seoPages } from './seo.mjs';

const OUT = 'public';
const STAMP = 'Draft 12.5 · ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = n => +n.toFixed(1);

/* Marine Consultancy is a fixed item (no page of its own), per MESCO. */
const svcHref = s => s.fixed ? `/services/#${s.slug}` : `/services/${s.slug}/`;
const CATS = ['Circular', 'News'];

const ICONS = {
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 11h8"/>',
  medical: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  scales: '<path d="M12 3v18M7 21h10M4 7h16M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
  clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  wa: '<path d="M3.6 20.4l1.2-4.4a8.4 8.4 0 1 1 3.3 3.2z"/><path d="M9.2 8.3c-.3 3.2 3.2 6.8 6.5 6.5l.9-1.5-1.900-1.100-.9.7c-.9-.4-1.700-1.200-2.100-2.100l.7-.9-1.100-1.900z"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
/* Logo mark: a ship's bow seen head-on, shaped as a shield (protection and indemnity), with survey draft marks above the waterline. */
const MARK = (light) => { const a = light ? '#fff' : '#2E3F75', b = light ? '#9CC4EC' : '#1F6FB8', c = light ? '#16224A' : '#fff';
  return `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M18 10V4h12v6z" fill="${a}"/><path d="M4 11h20v35C12 40 4 29 4 11z" fill="${a}"/><path d="M44 11H24v35c12-6 20-17 20-35z" fill="${b}"/><path d="M29 17h9M29 22h7.500M29 27h6" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M9 33q3.750-3 7.500 0t7.500 0 7.500 0 7.500 0" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`; };
const LOGO = (light) => `<a class="logo${light ? ' logo-light' : ''}" href="/" aria-label="MESCO home"><img src="/assets/logo-${light ? 'white' : 'navy'}.png" alt="MESCO — Middle East Survey &amp; Control Office" width="1400" height="395"></a>`;

/* ---------- Hero: bird's-eye view of a convoy transiting the Suez Canal ---------- */
const SEG = [[[420, 900], [760, 720], [890, 610], [1010, 470]], [[1010, 470], [1130, 330], [1200, 200], [1500, 90]]];
const LANE = 'M420 900C760 720 890 610 1010 470C1130 330 1200 200 1500 90';
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const lane = t => { const s = t < .5 ? 0 : 1, tt = t < .5 ? t * 2 : (t - .5) * 2, a = bez(SEG[s], tt), b = bez(SEG[s], Math.min(1, tt + .01)), c = bez(SEG[s], Math.max(0, tt - .01)), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy); return { x: a[0], y: a[1], nx: -dy / l, ny: dx / l, ang: Math.atan2(dy, dx) * 180 / Math.PI }; };
const at = (t, d) => { const p = lane(t); return [r1(p.x + p.nx * d), r1(p.y + p.ny * d), r1(p.ang)]; };
const off = (d, a = 0, b = 1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = at(a + (b - a) * i / n, d); return `${i ? 'L' : 'M'}${x} ${y}`; }).join('');
const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
function vessel(len, beam, hull, kind, seed) {
  const b = beam / 2, h = len / 2, pal = ['#2E3F75', '#1F6FB8', '#9CC4EC', '#F4F7FB', '#E4572E', '#16224A', '#C9D8EC', '#B7482A'];
  let deck = '';
  if (kind === 'box') { for (let x = -h + 34, i = 0; x < h - len * .2; x += 12.5, i++) for (let r = 0; r < 5; r++) deck += `<rect x="${r1(x)}" y="${r1(-b + 3 + r * (beam - 6) / 5)}" width="11" height="${r1((beam - 6) / 5 - .8)}" fill="${pal[Math.floor(rnd(i * 7 + r * 3 + seed) * pal.length)]}"/>`; }
  else { for (let x = -h + 36, i = 0; x < h - len * .22; x += 30, i++) deck += `<rect x="${x}" y="${-b + 5}" width="25" height="${beam - 10}" rx="2" fill="#B7482A"/><path d="M${x + 12.5} ${-b + 5}v${beam - 10}" stroke="#16224A" stroke-opacity=".35"/>`; }
  const hullD = `M${-h} ${-b}H${h - len * .2}Q${h - len * .05} ${-b} ${h} 0Q${h - len * .05} ${b} ${h - len * .2} ${b}H${-h}Q${-h - 6} 0 ${-h} ${-b}Z`;
  return `<path d="M${-h + 4} 0L${-h - len * .9} ${-b * 1.5}Q${-h - len * .6} 0 ${-h - len * .9} ${b * 1.5}Z" fill="url(#wk)"/><path d="M${h - 8} ${-b * .7}L${-h - len * .5} ${-b - 26}M${h - 8} ${b * .7}L${-h - len * .5} ${b + 26}" stroke="#fff" stroke-opacity=".28" stroke-width="1.500" fill="none"/>
<path d="${hullD}" transform="translate(5 7)" fill="#0B1533" opacity=".22"/><path d="${hullD}" fill="${hull}"/><path d="M${-h + 3} ${-b + 2}H${h - len * .21}Q${h - len * .08} ${-b + 2} ${h - 5} 0Q${h - len * .08} ${b - 2} ${h - len * .21} ${b - 2}H${-h + 3}Z" fill="#DCE7F5" opacity=".9"/>${deck}
<rect x="${-h + 8}" y="${-b - 2}" width="18" height="${beam + 4}" rx="1.500" fill="#fff"/><rect x="${-h + 13}" y="-4" width="8" height="8" rx="1" fill="#E4572E"/>`;
}
const convoy = (dur, begin, inner) => `<g><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto"><mpath href="#lane"/></animateMotion>${inner}</g>`;
function heroArt() {
  let palms = '', fields = '', dunes = '', km = '', grid = '', town = '';
  for (let i = 0; i < 46; i++) { const [x, y] = at(.04 + rnd(i) * .92, 128 + rnd(i + 50) * 46); palms += `<circle cx="${x}" cy="${y}" r="${r1(3 + rnd(i + 9) * 3)}"/>`; }
  for (let i = 0; i < 9; i++) { const t = .08 + i * .1, [x, y, a] = at(t, 215 + (i % 3) * 34); fields += `<rect x="${x - 34}" y="${y - 15}" width="${60 + (i % 2) * 22}" height="27" rx="3" transform="rotate(${a} ${x} ${y})" fill="${i % 2 ? '#1D2E61' : '#22366E'}"/>`; }
  for (let i = 0; i < 7; i++) { const [x, y, a] = at(.1 + i * .13, -210 - rnd(i + 3) * 190), w = 90 + rnd(i) * 120; dunes += `<path d="M${x - w} ${y}q${w * .5} ${-26 - rnd(i + 1) * 20} ${w} 0t${w} 0" transform="rotate(${a - 8} ${x} ${y})"/><path d="M${x - w * .7} ${y + 22}q${w * .4} -18 ${w * .8} 0t${w * .7} 0" transform="rotate(${a - 8} ${x} ${y})" opacity=".6"/>`; }
  [[.2, 'KM 80'], [.44, 'KM 78'], [.7, 'KM 76']].forEach(([t, l]) => { const [x, y, a] = at(t, -118); km += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0v12" stroke="#9CC4EC" stroke-width="2"/><text y="-6" text-anchor="middle">${l}</text></g>`; });
  for (let x = 180; x < 1440; x += 240) grid += `<path d="M${x} 0V820"/>`;
  for (let y = 140; y < 820; y += 240) grid += `<path d="M0 ${y}H1440"/>`;
  for (let i = 0; i < 14; i++) { const [x, y, a] = at(.52 + rnd(i + 20) * .2, 290 + rnd(i + 30) * 110); town += `<rect x="${x}" y="${y}" width="${r1(14 + rnd(i) * 16)}" height="${r1(10 + rnd(i + 2) * 10)}" transform="rotate(${a} ${x} ${y})"/>`; }
  return `<svg class="hero-art" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: bird's-eye view of a convoy of vessels transiting the Suez Canal">
<defs><path id="lane" d="${LANE}"/><linearGradient id="wk" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="sun" cx=".2" cy=".1" r="1"><stop offset="0" stop-color="#1B2B5E"/><stop offset="1" stop-color="#0E1836"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="26"/></filter></defs>
<rect width="1440" height="820" fill="url(#sun)"/>
<g stroke="#9CC4EC" stroke-opacity=".08" fill="none">${grid}</g>
<g fill="none" stroke="#2E4483" stroke-width="2" stroke-linecap="round">${dunes}</g>
${fields}<g fill="#35529A">${palms}</g><g fill="#2A4180" stroke="#3B5799">${town}</g>
<path d="${off(190)}" fill="none" stroke="#9CC4EC" stroke-width="5" opacity=".18"/><path d="${off(190)}" fill="none" stroke="#9CC4EC" stroke-opacity=".45" stroke-width="1.500" stroke-dasharray="10 12"/>
<path d="${LANE}" fill="none" stroke="#2E4483" stroke-width="224"/><path d="${LANE}" fill="none" stroke="#C9D8EC" stroke-width="210" opacity=".9"/>
<path d="${LANE}" fill="none" stroke="#8FC0EA" stroke-width="198"/><path d="${LANE}" fill="none" stroke="#3F8AD0" stroke-width="166"/><path d="${LANE}" fill="none" stroke="#1F6FB8" stroke-width="128"/><path d="${LANE}" fill="none" stroke="#1B62A6" stroke-width="70" opacity=".55"/>
<g fill="none" stroke="#fff" stroke-linecap="round" class="flow"><path d="${off(-52)}" stroke-opacity=".22" stroke-width="2"/><path d="${off(48)}" stroke-opacity=".18" stroke-width="2"/><path d="${off(-12)}" stroke-opacity=".12" stroke-width="1.500"/></g>
<text class="chart-name" dy="-78"><textPath href="#lane" startOffset="60%">SUEZ CANAL</textPath></text>
<g class="km">${km}</g>
${convoy(95, -18, vessel(250, 38, '#0E1836', 'box', 3))}
${convoy(95, -58, vessel(210, 34, '#2E3F75', 'bulk', 5))}
${convoy(95, -88, vessel(230, 36, '#7A2E1C', 'box', 11))}
${convoy(52, -9, `<g transform="translate(0 62)">${vessel(46, 13, '#fff', 'pilot', 1).replace(/<rect x="-15"[^>]*>/, '')}</g>`)}
<g fill="#9CC4EC" opacity=".08" filter="url(#soft)"><ellipse class="cloud" cx="300" cy="640" rx="260" ry="90"/><ellipse class="cloud c2" cx="900" cy="150" rx="320" ry="110"/></g>
<g class="rose" transform="translate(1330 706)"><circle r="54" fill="none" stroke="#9CC4EC" stroke-opacity=".5"/><circle r="40" fill="none" stroke="#9CC4EC" stroke-opacity=".3" stroke-dasharray="2 5"/><path d="M0 -62L9 0 0 62-9 0z" fill="#DCE9F7" opacity=".85"/><path d="M-62 0L0 -9 62 0 0 9z" fill="#9CC4EC" opacity=".4"/><text y="-70" text-anchor="middle">N</text></g>
<g class="coord"><text x="16" y="134">30°35′N</text><text x="16" y="374">30°20′N</text><text x="186" y="808">32°16′E</text><text x="426" y="808">32°20′E</text></g>
</svg>`;
}

/* ---------- Radar: three services sweep round, Marine Consultancy holds the centre ---------- */
const fixedSvc = SERVICES.find(s => s.fixed), rot = SERVICES.filter(s => !s.fixed), BEAR = [35, 155, 275];
function radar() {
  let ticks = '';
  for (let a = 0; a < 360; a += 10) ticks += `<path d="M200 ${a % 30 ? 22 : 16}V28" transform="rotate(${a} 200 200)"/>`;
  const blips = rot.map((s, i) => { const a = BEAR[i] * Math.PI / 180, x = r1(200 + Math.sin(a) * 118), y = r1(200 - Math.cos(a) * 118); return `<g class="blip" data-i="${i}" data-b="${BEAR[i]}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${esc(s.name)}"><circle r="26" class="halo"/><circle r="7"/><circle r="15" class="ring"/></g>`; }).join('');
  return `<svg class="radar" viewBox="0 0 400 400" aria-hidden="false"><defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9CC4EC" stop-opacity="0"/><stop offset="1" stop-color="#9CC4EC" stop-opacity=".5"/></linearGradient></defs>
<circle cx="200" cy="200" r="188" class="scope"/><g class="rings"><circle cx="200" cy="200" r="174"/><circle cx="200" cy="200" r="118"/><circle cx="200" cy="200" r="60"/><path d="M200 26V374M26 200H374"/></g><g class="ticks">${ticks}</g>
<g class="sweep"><path d="M200 200L200 26A174 174 0 0 0 87 68z" fill="url(#sw)"/><path d="M200 200V26" stroke="#DCE9F7" stroke-width="2"/></g>${blips}
<g class="own"><circle cx="200" cy="200" r="34"/><path d="M200 180l9 20-9 20-9-20z"/></g></svg>${rot.map((s, i) => { const a = BEAR[i] * Math.PI / 180, x = 200 + Math.sin(a) * 118, y = 200 - Math.cos(a) * 118; return `<button class="blab ${x > 200 ? 'r' : 'l'}" data-i="${i}" style="left:${r1(x / 4)}%;top:${r1(y / 4)}%">${esc(s.name)}</button>`; }).join('')}`;
}

/* ---------- Shared layout ---------- */
const header = `<header class="hd"><div class="wrap hd-in">${LOGO(true)}
<nav class="nav" id="nav" aria-label="Main">${NAV.map(([t, h]) => h === '/services/'
  ? `<div class="dd"><a href="${h}">${esc(t)}</a><div class="dd-menu">${SERVICES.filter(s => !s.fixed).map(s => `<a href="${svcHref(s)}">${esc(s.name)}</a>`).join('')}</div></div>`
  : `<a href="${h}">${esc(t)}</a>`).join('')}</nav>
<a class="sos" href="/request-assistance/"><span class="beacon"></span><span>24/7 Emergency Assistance</span></a><button class="burger" aria-label="Menu" aria-controls="nav" aria-expanded="false"><span></span><span></span><span></span></button></div></header>`;
const wave = c => `<svg class="swell ${c}" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M-240 30q60-22 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V60H-240z"/><path class="w2" d="M-240 38q60-16 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V60H-240z"/></svg>`;
const footer = `<footer class="ft">${wave('ft-swell')}<div class="wrap ft-grid"><div>${LOGO(true)}${CONTACT.offices.map(o => `<p class="ft-ad"><b>${esc(o.name)}</b>${esc(o.address)}</p>`).join('')}</div>
<div><h3>About</h3><a href="/about/">About MESCO</a><a href="/team/">Our Team</a></div>
<div><h3>Services</h3>${SERVICES.filter(s => !s.fixed).map(s => `<a href="${svcHref(s)}">${esc(s.name)}</a>`).join('')}</div>
<div><h3>Resources</h3><a href="/news/">News</a></div>
<div><h3>Contact</h3><a href="/contact/">Contact Us</a><a href="/contact/#offices">Our Offices</a><a href="/request-assistance/">24/7 Emergency Assistance</a><a href="tel:+2034868530">+20 3 4868530</a><a href="mailto:mesco@mescoalex.com">mesco@mescoalex.com</a></div>
</div><div class="wrap ft-base"><span>© 2026 Middle East Survey &amp; Control Office</span><span><a href="/privacy/">Privacy Policy</a> · <a href="/terms/">Terms &amp; Conditions</a> · <a href="/admin/">Staff login</a></span><span class="stamp">${STAMP}</span></div></footer>
<a class="sos-bar" href="/request-assistance/"><span class="beacon"></span>24/7 Emergency Assistance</a>`;

const block = ([t, v, h]) => ({
  p: () => `<p>${esc(v)}</p>`, h2: () => `<h2>${esc(v)}</h2>`, note: () => '',
  ul: () => `<ul class="plain">${v.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`,
  ticks: () => `<ul class="ticks">${v.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`,
  dl: () => `<div class="defs">${v.map((i, k) => { const [a, ...b] = i.split(' – '); return `<div class="rv"><span class="num">${String(k + 1).padStart(2, '0')}</span><div><h3>${esc(a)}</h3><p>${esc(b.join(' – '))}</p></div></div>`; }).join('')}</div>`,
  cta: () => `<a class="btn btn-sos" href="${h || '/request-assistance/'}">${esc(v)} ${icon('arrow')}</a>`,
}[t]());
const soundings = () => { let s = ''; for (let i = 0; i < 16; i++) s += `<text x="${r1(560 + rnd(i + 70) * 860)}" y="${r1(30 + rnd(i + 90) * 250)}">${Math.floor(8 + rnd(i + 40) * 30)}</text>`; return s; };
const has = f => fs.existsSync(f);
const VIDS = { home: 'Aerial view of the container terminal at the Port of Alexandria', about: 'Meeting room', trust: 'Container ship arriving at a terminal', expertise: 'Vessel alongside at a container terminal', team: 'Aerial view of a cargo vessel under way', lng: 'Aerial view of a cargo vessel under way', help: 'Ship under way at sea', surveys: 'Crew working on the deck of an offshore vessel', claims: 'Rescue boat returning to harbour' };
/* Media box: a small still paints at once (phone and desktop sizes); the clip loads behind it and fades in when it is actually playing,
   so there is never a blank or half-loaded frame. Phones get lighter clips. Clips below the fold load only when scrolled to. */
const still = (name, eager) => `<img class="vposter" src="/assets/v/${name}.jpg"${has(`media/v/${name}-m.jpg`) ? ` srcset="/assets/v/${name}-m.jpg 800w, /assets/v/${name}.jpg 1600w" sizes="100vw"` : ''} alt="" ${eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'}>`;
const vid = (name, cls = '', lazy = false) => name === 'svc-crew-medical-repatriation'
  ? `<span class="vbox xf ${cls}" role="img" aria-label="${VIDS[name]}">${['a', 'b'].map((x, i) => `<img class="vposter" src="/assets/v/crew-${x}.jpg" srcset="/assets/v/crew-${x}-m.jpg 800w, /assets/v/crew-${x}.jpg 1600w" sizes="100vw" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}</span>`
  : !has(`media/v/${name}.mp4`) ? `<span class="vbox ${cls}" role="img" aria-label="${VIDS[name]}">${still(name, !lazy)}</span>`
  : `<span class="vbox ${cls}">${still(name, !lazy)}<video data-v="${name}"${lazy ? ' data-lazy preload="none"' : ' autoplay preload="auto"'} muted loop playsinline disablepictureinpicture aria-label="${VIDS[name]}">${has(`media/v/${name}-m.mp4`) ? `<source src="/assets/v/${name}-m.mp4" type="video/mp4" media="(max-width:760px)">` : ''}<source src="/assets/v/${name}.mp4" type="video/mp4"></video></span>`;
const pageHead = (kicker, title, tagline, v = 'about', extra = '') => `<section class="ph ph-v">${vid(v, 'ph-video')}<div class="ph-veil"></div>
<div class="wrap"><p class="kicker">${esc(kicker)}</p><h1 class="split">${esc(title)}</h1>${tagline ? `<p class="tagline">${esc(tagline)}</p>` : ''}${extra}</div>${wave('ph-swell')}</section>`;

/* Service media: drop media/v/svc-<slug>.mp4 (+ .jpg poster) to replace the stand-in clip for that service. */
const SVC_FALLBACK = { claims: 'claims', 'crew-medical-repatriation': 'help', legal: 'trust', surveys: 'surveys', 'marine-insurance-brokerage': 'expertise', 'marine-consultancy': 'lng' };
const svcV = s => (has(`media/v/svc-${s.slug}.mp4`) || s.slug === 'crew-medical-repatriation') ? `svc-${s.slug}` : SVC_FALLBACK[s.slug];
Object.assign(VIDS, { 'svc-crew-medical-repatriation': 'Crew member on deck and a lifeboat drill', 'svc-legal': 'Legal documents and a statue of Justice', 'svc-marine-insurance-brokerage': 'Container ship assisted by tugs in port' });
/* Hero: media/v/home-port.mp4 (Port of Alexandria) is offered as option B at /?hero=port once supplied. */

const FORM = (kind) => `<form class="form req-form" id="req" data-kind="${kind}" novalidate><input type="hidden" name="department" value=""><label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><div class="f2"><label>Name<input name="name" required autocomplete="name"></label><label>Company<input name="company" autocomplete="organization"></label></div>
<div class="f2"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Phone<input name="phone" type="tel" autocomplete="tel"></label></div>
<div class="f2"><label>Vessel Name<input name="vessel"></label><label>Port<input name="port"></label></div>
<label>Type of incident<input name="type" maxlength="120"></label>
<label>${kind === 'Enquiry' ? 'Message' : 'Description'}<textarea name="desc" rows="5" required></textarea></label>
${kind === 'Enquiry' ? '' : `<fieldset><legend>Preferred callback</legend><label class="rd"><input type="radio" name="cb" value="Phone" checked> Phone</label><label class="rd"><input type="radio" name="cb" value="Email"> Email</label><label class="rd"><input type="radio" name="cb" value="WhatsApp"> WhatsApp</label></fieldset>`}
<button class="btn ${kind === 'Enquiry' ? 'btn-primary' : 'btn-sos'}" type="submit">${kind === 'Enquiry' ? 'Submit Enquiry' : 'Request Assistance'} ${icon('arrow')}</button><p class="form-ok" role="status" hidden></p></form>`;
/* Contact buttons: the address or number is encoded and only put together on click, so it is not readable text in the page. */
const enc = s => Buffer.from([...String(s)].reverse().join('')).toString('base64');
const attr = s => esc(s).replace(/"/g, '&quot;');
const cb = (k, v, label) => `<button type="button" class="cb cb-${k}" data-k="${k}" data-c="${enc(v)}" aria-label="${attr(label)}" title="${attr(label)}">${icon(k === 'email' ? 'mail' : k)}</button>`;
const cbtns = (name, email, phones = []) => `<div class="cbtns">${email ? cb('email', email, `Send email to ${name}`) : ''}${phones.map((p, i) => cb('phone', p, `Call ${name}${i ? ' (second number)' : ''}`)).join('')}${phones[0] ? cb('wa', phones[0], `WhatsApp ${name}`) : ''}</div>`;
const tel = n => `<a href="tel:${n.replace(/[^+\d]/g, '')}">${esc(n)}</a>`;
const mail = e => `<a href="mailto:${esc(e)}">${esc(e)}</a>`;

const pages = {};
const SITE = (process.env.SITE_URL || 'https://gesture-synth-learn.vercel.app').replace(/\/$/, '');
const clip = (t, n = 158) => { t = String(t).replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; const c = t.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.–-]+$/, '') + '…'; };
/* One search description per page, each taken from MESCO's own wording for that page. */
const DESC = {
  '/': HOME.seoDesc,
  '/services/': `MESCO services across Egypt: ${SERVICES.filter(s => !s.fixed).map(s => s.name).join(', ')}.`,
  ...Object.fromEntries(SERVICES.filter(s => !s.fixed).map(s => [`/services/${s.slug}/`, `${PAGES[s.slug].title}: ${s.overview}.`])),
  '/about/': ABOUT.paras[0], '/team/': TEAM_PAGE.intro[0], '/contact/': CONTACT.intro[0],
  '/request-assistance/': `24/7 Emergency Assistance from MESCO. ${HOME.helpSub} ${CONTACT.emergencyLead} ${CONTACT.emergency.join(', ')}.`,
  '/news/': 'News and circulars from MESCO, Middle East Survey & Control Office, Egypt.',
  '/privacy/': 'Privacy Policy of MESCO, Middle East Survey & Control Office.', '/terms/': 'Terms & Conditions of MESCO, Middle East Survey & Control Office.',
};
const P = (route, title, body, cls = '') => { pages[route] = { title, body, cls, route, desc: clip(DESC[route] || HOME.seoDesc) }; };

/* Trusted by: logos only. A club whose logo file has not arrived yet shows its name in the same tile. */
const CLUB_SRC = 'https://vxyfumdmikkuzarbetga.supabase.co/storage/v1/object/public/media/clubs/';
/* Logos still stored in the database's file store are copied into the site at build time, so the strip never waits on a second server.
   Each logo also carries its real width and height, so the row knows its size before the images arrive and cannot jump. */
const CLUB_CACHE = '.cache/clubs'; fs.mkdirSync(CLUB_CACHE, { recursive: true });
await Promise.all(HOME.appointments.filter(([, f, x]) => x && !['svg', 'png'].some(e => has(`media/clubs/${f}.${e}`)) && !has(`${CLUB_CACHE}/${f}.${x}`)).map(async ([, f, x]) => {
  try { const r = await fetch(`${CLUB_SRC}${f}.${x}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); fs.writeFileSync(`${CLUB_CACHE}/${f}.${x}`, Buffer.from(await r.arrayBuffer())); }
  catch (e) { console.warn(`club logo ${f}.${x} not copied (${e.message}); it will load from the file store`); }
}));
const dims = file => { try { const b = fs.readFileSync(file);
  if (file.endsWith('.png')) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  const t = b.toString('utf8', 0, 4000), tag = (t.match(/<svg[^>]*>/i) || [''])[0], vb = tag.match(/viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (vb) return [Math.round(+vb[1]), Math.round(+vb[2])];
  const w = tag.match(/\bwidth=["']([\d.]+)/i), h = tag.match(/\bheight=["']([\d.]+)/i); return w && h ? [Math.round(+w[1]), Math.round(+h[1])] : null; } catch (e) { return null; } };
const clubLogo = ([n, f, x]) => {
  const loc = ['svg', 'png'].find(e => has(`media/clubs/${f}.${e}`)), cached = !loc && x && has(`${CLUB_CACHE}/${f}.${x}`);
  const file = loc ? `media/clubs/${f}.${loc}` : cached ? `${CLUB_CACHE}/${f}.${x}` : '', src = file ? `/assets/clubs/${f}.${loc || x}` : x ? `${CLUB_SRC}${f}.${x}` : '', d = file && dims(file);
  return src ? `<span class="cl"><img src="${src}" alt="${esc(n)}"${d ? ` width="${d[0]}" height="${d[1]}"` : ''} decoding="async"></span>` : `<span class="cl cl-name">${esc(n)}</span>`; };
const logoRow = a => `<div class="mq mq-logos"><div class="mq-in">${a.map(clubLogo).join('')}${a.map(clubLogo).join('').replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"').replace(/class="cl/g, 'class="cl dup')}</div></div>`;

const NUMS = [["<em class=\"cnt\" data-count=\"65\">65</em>+ Years", "Of maritime excellence"], ["24/7", "Emergency response, 365 days a year"], ["Nationwide Coverage", "Across all Egyptian ports"], ["One Trusted Partner", "Surveys, claims, legal, consultancy and crew support under one roof"]];
const LINKED = SERVICES.filter(s => !s.fixed), FIXED = SERVICES.find(s => s.fixed);
P('/', HOME.seoTitle, `
<section class="hero">${vid('home', 'hero-art')}<div class="hero-veil"></div>
<div class="wrap hero-txt"><span class="hero-logo-slot"><img class="hero-logo" src="/assets/logo-white.png" alt="" width="1400" height="395"></span><h1 class="type" aria-label="Over 65 years of expertise on the ground, on board, and at sea.">Over 65 years of expertise<br>on the ground, on board,<br>and at sea.</h1><p class="lead rv">${esc(HOME.intro)}</p>
<div class="btns rv"><a class="btn btn-sos" href="/request-assistance/"><span class="beacon"></span>24/7 Emergency Response</a><a class="btn btn-ghost-l" href="/services/">Our Expertise ${icon('arrow')}</a></div></div></section>
<section class="nums"><div class="nums-in">${NUMS.map(([a, b], i) => `<div class="rv fx-l" style="--d:${i * .05}s"><b class="num">${a}</b><span>${esc(b)}</span></div>`).join('')}</div></section>
<section class="exp-sec"><span class="rule rv"></span><div class="wrap"><h2 class="st split">Our Expertise</h2><div class="cards5 cards6">${[FIXED, ...LINKED].map((s, i) => s.fixed
  ? `<div class="c5 c5-fixed rv fx-flip" id="${s.slug}" style="--d:${i * .08}s"><span class="c5-glow"></span>${icon(s.icon, 'svc-ic')}<h3>${esc(s.name)}</h3><p>${esc(s.overview)}</p></div>`
  : `<a class="c5 rv fx-flip" style="--d:${i * .08}s" href="${svcHref(s)}"><span class="c5-glow"></span>${icon(s.icon, 'svc-ic')}<h3>${esc(s.name)}</h3><p>${esc(s.overview)}</p><span class="more">View service ${icon('arrow')}</span></a>`).join('')}</div></div></section>
<section class="trust"><span class="rule rv"></span><div class="wrap trust-head"><h2 class="st split">${esc(HOME.trustedTitle)}</h2></div>
${logoRow(HOME.appointments.slice(0, 9))}${logoRow(HOME.appointments.slice(9))}</section>
<section class="team-sec"><span class="rule rv"></span><div class="wrap team-grid"><div class="team-copy"><h2 class="st split">${esc(HOME.teamTitle)}</h2><div class="rv">${HOME.team.map(p => `<p>${esc(p)}</p>`).join('')}<a class="btn btn-light" href="/team/">Meet Our Team ${icon('arrow')}</a></div></div><div class="team-v rv fx-r">${vid('team', 'portrait-v', true)}</div></div></section>`, 'home');

P('/services/', 'Services | MESCO', pageHead('MESCO', 'Services', 'Surveys • Claims • Legal • Crew Support', 'expertise') +
  `<section class="sec"><div class="wrap svc-list">${LINKED.map((s, i) => `<a class="svc-row rv" href="${svcHref(s)}"><span class="num">${String(i + 1).padStart(2, '0')}</span>${icon(s.icon, 'svc-ic')}<div><h2>${esc(s.name)}</h2><p>${esc(s.overview)}</p></div>${icon('arrow', 'go')}</a>`).join('')}</div></section>`);

for (const s of SERVICES.filter(x => !x.fixed)) {
  const p = PAGES[s.slug];
  P(`/services/${s.slug}/`, `${p.title} | MESCO`, pageHead(p.kicker, p.title, p.tagline, svcV(s)) +
    `<section class="sec"><div class="wrap two"><article class="prose">${p.blocks.map(block).join('')}</article>
<aside class="side"><h3>Services</h3>${SERVICES.filter(x => !x.fixed).map(o => `<a href="${svcHref(o)}"${o === s ? ' class="cur"' : ''}>${icon(o.icon)}${esc(o.name)}</a>`).join('')}<div class="side-sos"><b>24/7 Emergency Assistance</b><a class="btn btn-sos" href="/request-assistance/">Request Assistance</a></div></aside></div></section>`);
}

P('/about/', 'About MESCO', pageHead('Since 1960', ABOUT.title, ABOUT.tagline) +
  `<section class="sec"><div class="wrap two"><article class="prose">${ABOUT.paras.map(p => `<p>${esc(p)}</p>`).join('')}
<div class="mv"><div class="rv"><h2>Our Mission</h2><p>${esc(ABOUT.mission)}</p></div><div class="rv"><h2>Our Vision</h2><p>${esc(ABOUT.vision)}</p></div></div></article>
<aside class="side side-quote"><div class="yr"><b class="num">1960</b><span>Established by Mr. Hamdy El Sabbagh</span></div><p class="big">${esc(ABOUT.closing[0])}</p><p>${esc(ABOUT.closing[1])}</p></aside></div></section>`);

const initials = n => { const w = n.split(' '); return (w[0][0] + w[w.length - 1][0]).toUpperCase(); };
const personCard = (p, i, lead) => `<article class="ld${lead ? '' : ' ld-l'} rv" style="--d:${(i % 3) * .08}s"><span class="mono">${initials(p[0])}</span><h3>${esc(p[0])}</h3><p class="ld-r">${esc(p[1])}</p><div class="ld-c">${cbtns(p[0], p[2], p[3] ? [p[3]] : [])}</div></article>`;
P('/team/', 'Our Team | MESCO', pageHead('Meet Our Team', TEAM_PAGE.title, TEAM_PAGE.tagline, 'lng') +
  `<section class="sec team-dir"><div class="wrap"><div class="td-intro"><p class="lead">${esc(TEAM_PAGE.intro[0])}</p><p>${esc(TEAM_PAGE.intro[1])}</p></div>
<div id="team-live">${TEAM.map(g => g.dept ? `<section class="dept"><h2 class="dept-h rv">${esc(g.dept)}</h2><div class="leaders">${g.people.map((p, i) => personCard(p, i, false)).join('')}</div></section>` : `<div class="leaders">${g.people.map((p, i) => personCard(p, i, true)).join('')}</div>`).join('')}</div></div></section>`);

P('/news/', 'News | MESCO', pageHead('Resources', 'Guidelines & News', '', 'trust') +
  `<section class="sec"><div class="wrap two"><div><div class="filters" id="filters"><button class="on" data-c="">All</button>${CATS.map(c => `<button data-c="${esc(c)}">${esc(c === 'Circular' ? 'Circulars' : c)}</button>`).join('')}</div><div class="log" data-posts="all"></div></div>
<aside class="side"><h3>Receive our circulars by email</h3><form class="form sub-form" id="sub"><label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><label>Email<input type="email" required placeholder="name@company.com"></label><button class="btn btn-primary">Subscribe</button><p class="form-ok" role="status" hidden></p></form></aside></div></section>`);
P('/news/post/', 'News | MESCO', `<div id="post"></div>`);

const C = CONTACT;
const office = o => `<article class="office rv"><div class="office-map"><iframe title="Map: ${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(o.map)}&z=16&output=embed"></iframe></div>
<div class="office-t"><h3>${esc(o.name)}</h3>${o.org ? `<p class="office-org">${esc(o.org)}</p>` : ''}<p class="office-a">${icon('pin')}<span>${esc(o.address)}</span></p>
<div class="office-g"><div><p class="ofc-k">Telephone</p>${o.phones.map(tel).join('')}</div><div><p class="ofc-k">Email</p>${o.emails.map(mail).join('')}</div></div>
<a class="more" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.map)}" target="_blank" rel="noopener">Open in Google Maps ${icon('arrow')}</a></div></article>`;
const HQ = C.offices[0];

P('/contact/', 'Contact Us | MESCO', pageHead('24/7 Assistance', C.title, C.tagline, 'help') +
  `<section class="sec ct"><div class="wrap ct-grid"><div class="ct-main"><div class="ct-intro"><p class="lead">${esc(C.intro[0])}</p><p>${esc(C.intro[1])}</p></div>
<div class="panel"><h2>${esc(C.enquiryTitle)}</h2><p>${esc(C.enquiry)}</p>${FORM('Enquiry')}</div></div>
<aside class="ct-side"><div class="sos-card"><span class="morse" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b><b></b><i></i><i></i><i></i></span><h3>${esc(C.emergencyTitle)}</h3><p>${esc(C.emergencyLead.replace(' to assist with:', '.'))}</p><a class="btn btn-sos" href="/request-assistance/"><span class="beacon"></span>24/7 Emergency Assistance</a></div>
<div class="quick"><h3>${esc(HQ.name)}</h3><p>${esc(HQ.address)}</p><p class="quick-l">${icon('phone')}${tel(HQ.phones[0])}</p><p class="quick-l">${icon('mail')}${mail(HQ.emails[0])}</p><a class="more" href="#offices">Our Offices ${icon('arrow')}</a></div></aside></div></section>
<section class="sec offices" id="offices"><div class="wrap"><h2 class="st">Our Offices</h2><div class="office-grid">${C.offices.map(office).join('')}</div></div></section>`);

P('/request-assistance/', '24/7 Emergency Assistance | MESCO', pageHead('Contact Us', '24/7 Emergency Assistance', HOME.helpSub, 'help') +
  `<section class="em-band"><div class="wrap"><div class="em-head"><span class="morse" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b><b></b><i></i><i></i><i></i></span><h2>${esc(C.contactsTitle)}</h2><p>${esc(C.contactsLead)}</p></div>
<ul class="em-grid">${C.contacts.map(([n, ps], i) => `<li class="rv" style="--d:${i * .05}s"><b>${esc(n)}</b>${cbtns(n, '', ps)}</li>`).join('')}</ul></div></section>
<section class="sec"><div class="wrap em-two"><div class="em-list"><h2>${esc(C.emergencyTitle)}</h2><p>${esc(C.emergencyLead)}</p><ul class="ticks">${C.emergency.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="panel"><h2>Request Assistance</h2>${FORM('Request')}</div></div></section>`);
for (const [u, t] of [['/privacy/', 'Privacy Policy'], ['/terms/', 'Terms & Conditions']]) P(u, `${t} | MESCO`, pageHead('Legal', t, '') + `<section class="sec"><div class="wrap prose"><p class="pending">Text to follow.</p></div></section>`);
P('/admin/', 'MESCO admin', `<div id="app" data-mark='${MARK(true)}' data-markd='${MARK()}'></div>`, 'adm');

/* ---------- Assets ---------- */
const read = f => fs.readFileSync(f, 'utf8');
const css = minCSS(read('src/styles.css') + read('src/admin.css')).css;
const js = async s => (await minJS(s, { compress: true, mangle: true })).code;
const CFG = { url: process.env.SUPABASE_URL || 'https://vxyfumdmikkuzarbetga.supabase.co', key: process.env.SUPABASE_ANON_KEY || 'sb_publishable_ITsZKnMs60YcT7H-G8OMbg_1TSgggn6' };
const postsJs = await js('window.MESCO_CFG=' + JSON.stringify(CFG) + ';' + read('src/posts.js'));
const appJs = await js(read('src/app.js'));
const adminJs = await js('window.MESCO_ADMIN=function(){' + read('src/admin.js').replace("['Circular', 'Loss prevention', 'News']", JSON.stringify(CATS)) + '};');
const FONTS = { disp: '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', sans: '@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-normal.woff2', serif: '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2', serifi: '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-italic.woff2', num: '@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2' };
const favicon = MARK().replace('<svg class="mark"', '<svg xmlns="http://www.w3.org/2000/svg"');
const doc = ({ title, body, cls, desc, route }, head, tail) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title><meta name="description" content="${attr(desc || clip(HOME.seoDesc))}"><meta property="og:type" content="website"><meta property="og:site_name" content="MESCO"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(desc || clip(HOME.seoDesc))}"><meta property="og:url" content="${SITE}${route || '/'}"><meta property="og:image" content="${SITE}/assets/v/home.jpg"><meta name="twitter:card" content="summary_large_image">${head}<script>document.documentElement.className='js'</script></head>
<body class="${cls}">${header}<main id="main">${body}</main>${footer}${tail}</body></html>`;
const mini = h => minHTML(h, { collapseWhitespace: true, removeComments: true });

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(`${OUT}/assets`, { recursive: true });
for (const [k, f] of Object.entries(FONTS)) fs.copyFileSync('node_modules/' + f, `${OUT}/assets/${k}.woff2`);
for (const f of ['logo-navy.png', 'logo-white.png']) fs.copyFileSync('media/' + f, `${OUT}/assets/${f}`);
fs.mkdirSync(`${OUT}/assets/clubs`, { recursive: true }); for (const dir of ['media/clubs', CLUB_CACHE]) if (has(dir)) for (const f of fs.readdirSync(dir)) fs.copyFileSync(`${dir}/${f}`, `${OUT}/assets/clubs/${f}`);
fs.mkdirSync(`${OUT}/assets/v`, { recursive: true }); for (const f of fs.readdirSync('media/v')) fs.copyFileSync('media/v/' + f, `${OUT}/assets/v/${f}`);
fs.writeFileSync(`${OUT}/assets/favicon.svg`, favicon);

/* Versioned file names: every /assets/ address carries a short fingerprint of the file (?v=…). A changed file gets a new address,
   so browsers can keep files for a year and still pick up an update at once, with no hard refresh. */
const sha = buf => crypto.createHash('sha256').update(buf).digest();
const fp = {};
const stampRefs = txt => txt.replace(/\/assets\/[\w./-]+\.(?:mp4|jpg|png|svg|css|js|woff2)(?![\w?])/g, m => { const f = OUT + m; if (!fp[m] && fs.existsSync(f)) fp[m] = sha(fs.readFileSync(f)).toString('hex').slice(0, 10); return fp[m] ? `${m}?v=${fp[m]}` : m; });
fs.writeFileSync(`${OUT}/assets/styles.css`, stampRefs(css));
fs.writeFileSync(`${OUT}/assets/posts.js`, stampRefs(postsJs)); fs.writeFileSync(`${OUT}/assets/app.js`, stampRefs(appJs)); fs.writeFileSync(`${OUT}/assets/admin.js`, stampRefs(adminJs));
const HEAD = '<link rel="stylesheet" href="/assets/styles.css"><link rel="icon" href="/assets/favicon.svg">', TAIL = '<script src="/assets/posts.js"></script><script src="/assets/admin.js"></script><script src="/assets/app.js"></script>';
const INLINE = "document.documentElement.className='js'";
for (const [u, pg] of Object.entries(pages)) {
  fs.mkdirSync(path.join(OUT, u), { recursive: true });
  fs.writeFileSync(path.join(OUT, u, 'index.html'), stampRefs(await mini(doc(pg, HEAD, TAIL))));
}
/* Page not found */
fs.writeFileSync(`${OUT}/404.html`, stampRefs(await mini(doc({ title: 'Page not found | MESCO', cls: '', desc: 'Page not found.', route: '/', body: pageHead('Error 404', 'Page not found', 'The page you are looking for has moved or no longer exists.', 'help') +
  `<section class="sec"><div class="wrap nf"><p class="lead">Use one of the links below, or contact us for assistance.</p><div class="btns"><a class="btn btn-primary" href="/">Home ${icon('arrow')}</a><a class="btn btn-ghost-d" href="/services/">Services</a><a class="btn btn-ghost-d" href="/contact/">Contact Us</a><a class="btn btn-sos" href="/request-assistance/"><span class="beacon"></span>24/7 Emergency Assistance</a></div></div></section>` }, HEAD, TAIL))));
/* The security policy in vercel.json only lets this one inline script run; fail the build if the two ever drift apart. */
{ const want = `'sha256-${sha(INLINE).toString('base64')}'`; const vj = fs.readFileSync('vercel.json', 'utf8'); if (!vj.includes(want)) throw new Error('vercel.json Content-Security-Policy needs script hash ' + want); if (!fs.readFileSync(`${OUT}/index.html`, 'utf8').includes(`<script>${INLINE}</script>`)) throw new Error('inline script changed'); }
fs.writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nDisallow: /\n');

/* Single self-contained file for offline review: every page, font and script inside one HTML. Not deployed. */
if (process.env.VERCEL !== '1') {
  let c1 = css; for (const [k, f] of Object.entries(FONTS)) c1 = c1.replace(`/assets/${k}.woff2`, 'data:font/woff2;base64,' + fs.readFileSync('node_modules/' + f).toString('base64'));
  const map = {}; for (const [u, pg] of Object.entries(pages)) map[u] = { t: pg.title, c: pg.cls, h: await mini(pg.body) };
  const safe = s => s.replace(/<\/script/gi, '<\\/script');
  const MEDIA = { 'logo-navy.png': 'image/png', 'logo-white.png': 'image/png' }; for (const f of fs.readdirSync('media/v')) if (f.endsWith('.jpg')) MEDIA['v/' + f] = 'image/jpeg';
  const VIDEO = `<script>window.MESCO_VIDEOS=${JSON.stringify(Object.fromEntries(fs.readdirSync('media/v').filter(f => f.endsWith('.mp4')).map(f => [f.slice(0, -4), 'data:video/mp4;base64,' + fs.readFileSync('media/v/' + f).toString('base64')])))}</script>`;
  const inlineMedia = h => { h = h.replace(/<source[^>]*\/assets\/v\/[^>]*>/g, ''); for (const [f, t] of Object.entries(MEDIA)) h = h.split('/assets/' + f).join('data:' + t + ';base64,' + fs.readFileSync('media/' + f).toString('base64')); return h; };
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/MESCO-site-draft.html', inlineMedia(doc(pages['/'], `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}"><style>${c1}</style>`, VIDEO + `<script>window.MESCO_PAGES=${safe(JSON.stringify(map))}</script><script>${safe(postsJs)}</script><script>${safe(adminJs)}</script><script>${safe(appJs)}</script>`)));

  // Search pages were written against the November documents; feed them the new wording in the same shape.
  // MESCO removed the "Why Choose MESCO" list from the Surveys page (Dec 2026). The offline search-page review file still uses it; it is not deployed.
  const SURVEY_WHY = ['65+ Years of Maritime Experience', 'Coverage Across All Egyptian Ports', 'Qualified Third-Party Surveyors', 'Careful Surveyor Selection and Appointment', 'Prompt Attendance and Coordination', 'Independent and Objective Assessments', 'Comprehensive and Reliable Survey Reports', 'Practical Technical Recommendations', '24/7 Emergency Response'];
  const SEO_P = { ...PAGES, surveys: { ...PAGES.surveys, blocks: [...PAGES.surveys.blocks, ['ticks', SURVEY_WHY]] }, legal: { blocks: [...PAGES.legal.blocks, ['ticks', SURVEY_WHY]] }, 'claims-legal': { blocks: [PAGES.legal.blocks[0], PAGES.legal.blocks[1]] } };
  const SP = seoPages({ esc, icon, pageHead, HOME: { ...HOME, appointments: HOME.appointments.map(([n]) => [n]) }, PAGES: SEO_P, ABOUT });
  const ribbon = `<header class="hd"><div class="wrap hd-in">${LOGO(true)}<span class="seo-tag">Search &amp; AI visibility pages · not in the main menu</span><a class="btn btn-ghost-l" href="/">All pages</a></div></header>`;
  fs.writeFileSync('dist/MESCO-search-pages.html', inlineMedia(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>MESCO search pages</title><link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}"><style>${c1}</style><script>document.documentElement.className='js'</script></head><body class="seo">${ribbon}<main id="main"></main><footer class="ft">${wave('ft-swell')}<div class="wrap ft-base"><span>© 2026 Middle East Survey &amp; Control Office</span><span class="stamp">${STAMP}</span></div></footer><script>window.MESCO_PAGES=${safe(JSON.stringify(SP))}</script><script>${safe(postsJs)}</script><script>${safe(appJs)}</script></body></html>`));}
console.log('Built', Object.keys(pages).length, 'pages ·', STAMP);
