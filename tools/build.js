// node tools/build.js  -> escreve queue.json, cards/*.html e preview.html
// Depois: bash tools/render.sh  (Chrome headless -> img/*.jpg; IG via API so aceita JPEG)
// O workflow n8n escolhe posts[diasDesde(epoch) % posts.length], com a data de hoje em America/New_York.
// Trocar a data de inicio = editar "epoch" no queue.json, sem mexer no workflow.
const fs = require('fs');
const path = require('path');
const { posts: base, CTA, TAGS } = require('./posts');
const { dest } = require('./dest-posts');

// Fila intercalada (13/11/2026): começa no post que já saía hoje (card-winter) e alterna antigo / passeio.
const START = 'card-winter';
const k = base.findIndex(p => p.slug === START);
if (k < 0) throw new Error('START nao encontrado: ' + START);
const old = [...base.slice(k), ...base.slice(0, k)];
const posts = [];
for (let i = 0; i < Math.max(old.length, dest.length); i++) {
  if (old[i]) posts.push(old[i]);
  if (dest[i]) posts.push(dest[i]);
}

const SITE = 'https://dayvson30-alt.github.io/ngs-social/img/';
const ROOT = path.join(__dirname, '..');
const EPOCH = process.env.EPOCH || '2026-11-13';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function card(p) {
  if (p.type === 'dest') return destCard(p);
  const top = `<div class="tag">${esc(p.label)}</div><h1>${esc(p.headline)}</h1>`;
  let mid = '';
  if (p.type === 'card') mid = `<div class="accent">${esc(p.accent)}</div><p>${esc(p.body)}</p>`;
  if (p.type === 'list') mid = `<div class="box"><ul>${p.items.map(i => `<li><span>✓</span>${esc(i)}</li>`).join('')}</ul></div>`;
  if (p.type === 'price') mid = `<div class="box">${p.rows.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div><p class="note">${esc(p.note)}</p>`;
  const sub = p.lang === 'pt' ? 'Transfer privativo · Orlando · 24h' : 'Orlando airport transfers · 24/7';
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;800&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px}
body{background:#f6f1e7;font-family:Montserrat,Arial,sans-serif;color:#13294b;display:flex;flex-direction:column;padding:110px 90px 0}
main{flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px}
.tag{font-weight:700;font-size:32px;letter-spacing:5px;color:#c0392b}
h1{font-weight:800;font-size:90px;line-height:1.05}
.accent{font-weight:800;font-size:96px;line-height:1.05;color:#c0392b}
p{font-size:40px;line-height:1.4;font-weight:500;color:#4a5d7a}
.box{background:#13294b;color:#fff;border-radius:36px;padding:44px 56px}
ul{list-style:none;display:flex;flex-direction:column;gap:30px}
li{font-size:44px;font-weight:700;display:flex;gap:24px;align-items:baseline}
li span{color:#f2c14e;font-weight:800}
.row{display:flex;justify-content:space-between;align-items:baseline;font-size:46px;font-weight:500;padding:18px 0;border-top:2px solid rgba(255,255,255,.15)}
.row:first-child{border-top:none}
.row b{font-weight:800;font-size:60px;color:#f2c14e}
.note{font-size:30px}
footer{display:flex;justify-content:space-between;align-items:center;border-top:3px solid #13294b;padding:34px 0 54px;margin-top:40px}
footer b{font-weight:800;font-size:40px}
footer small{font-size:28px;font-weight:700;color:#c0392b}
/* layout com foto (p.photo): foto em cima, painel creme embaixo */
body.ph{padding:0}
.ph .photo{height:640px;background:center/cover no-repeat;flex:none}
.ph .panel{flex:1;display:flex;flex-direction:column;padding:48px 80px 0}
.ph main{gap:20px}
.ph .tag{font-size:28px}
.ph h1{font-size:72px}
.ph .accent{font-size:76px}
.ph p{font-size:34px}
.ph .box{padding:30px 48px}
.ph li{font-size:38px}
.ph ul{gap:18px}
.ph .row{font-size:40px;padding:10px 0}
.ph .row b{font-size:50px}
.ph footer{margin-top:24px;padding:28px 0 44px}
</style></head><body${p.photo ? ' class="ph"' : ''}>${p.photo
    ? `<div class="photo" style="background-image:url('../photos/${p.photo}')"></div><div class="panel"><main>${top}${mid}</main><footer><b>@ngsprivaterides</b><small>${sub}</small></footer></div>`
    : `<main>${top}${mid}</main><footer><b>@ngsprivaterides</b><small>${sub}</small></footer>`}</body></html>`;
}

// Card de passeio: foto do lugar em cima, painel com a cor do lugar, 3 dicas numeradas.
function destCard(c) {
  const tag = c.kind === 'city' ? 'FLORIDA DAY TRIP' : 'WORTH THE RIDE';
  const big = c.name.length > 18 ? 76 : c.name.length > 14 ? 84 : 112;
  return `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;800;900&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden}
body{background:${c.bg};color:${c.fg};font-family:Montserrat,Arial,sans-serif;display:flex;flex-direction:column}
.ph{position:relative;height:780px;flex:none;background:url('../photos/${c.photo}') ${c.pos || 'center'}/cover no-repeat}
.ph:after{content:'';position:absolute;left:0;right:0;bottom:0;height:160px;background:linear-gradient(transparent,${c.bg})}
.tag{position:absolute;left:80px;top:60px;background:${c.ac};color:${c.bg};font-weight:800;font-size:28px;letter-spacing:5px;padding:12px 24px;border-radius:10px;z-index:1}
.cr{position:absolute;right:20px;top:16px;font-size:16px;color:#fff;text-shadow:0 1px 3px #000;z-index:1}
.panel{flex:1;display:flex;flex-direction:column;padding:0 80px;margin-top:-40px;position:relative}
h1{font-weight:900;font-size:${big}px;line-height:.95;letter-spacing:-2px}
.drive{font-size:34px;font-weight:700;color:${c.ac};margin:16px 0 32px}
ol{list-style:none;display:flex;flex-direction:column;gap:20px;flex:1}
li{display:flex;align-items:center;gap:26px;font-size:38px;font-weight:700}
li b{flex:none;width:62px;height:62px;border-radius:50%;background:${c.ac};color:${c.bg};display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900}
footer{display:flex;justify-content:space-between;align-items:center;border-top:3px solid ${c.fg}33;padding:26px 0 40px}
footer b{font-weight:800;font-size:36px}footer small{font-size:26px;font-weight:700;color:${c.ac}}
</style></head><body><div class="ph"><div class="tag">${tag}</div>${c.credit ? `<div class="cr">${esc(c.credit)}</div>` : ''}</div>
<div class="panel"><h1>${esc(c.name)}</h1><div class="drive">${esc(c.drive)}</div><ol>${c.items.map((t, i) => `<li><b>${i + 1}</b>${esc(t)}</li>`).join('')}</ol>
<footer><b>@ngsprivaterides</b><small>Private ride from your door</small></footer></div></body></html>`;
}

// Foto CC BY exige crédito ao autor (também vai no card).
const credit = p => (p.credit ? `\n\n${p.credit} (Wikimedia Commons)` : '');

function caption(p, i) {
  const [first, second] = p.lang === 'pt' ? [p.pt, p.en] : [p.en, p.pt];
  const flag = p.lang === 'pt' ? '🇺🇸' : '🇧🇷';
  const cta = p.lang === 'pt' ? `${CTA.pt[0]}\n\n${CTA.en[0]}` : `${CTA.en[0]}\n\n${CTA.pt[0]}`;
  return `${first}\n\n${flag} ${second}\n\n${cta}${credit(p)}\n\n${p.tags || TAGS[i % TAGS.length]}`;
}

const slugs = new Set();
for (const p of posts) {
  if (slugs.has(p.slug)) throw new Error('slug repetido ' + p.slug);
  slugs.add(p.slug);
  if (!p.en || !p.pt) throw new Error('falta en/pt em ' + p.slug);
}
// Google Business: sem telefone nem hashtag (o Google rejeita); o botao Reservar leva ao booking.
function gbpText(p) {
  const [first, second] = p.lang === 'pt' ? [p.pt, p.en] : [p.en, p.pt];
  const flag = p.lang === 'pt' ? '🇺🇸' : '🇧🇷';
  return `${first}\n\n${flag} ${second}\n\nInstant quote and online booking, 24/7.${credit(p)}`;
}
const PHOTOS = SITE.replace(/img\/$/, 'photos/');
const items = posts.map((p, i) => ({
  slot: i + 1, slug: p.slug, image: SITE + p.slug + '.jpg', caption: caption(p, i), targets: ['fb', 'ig', 'gbp'],
  gbp: { text: gbpText(p), photo: p.photo ? PHOTOS + p.photo : SITE + p.slug + '.jpg' },
}));
for (const it of items) if (it.caption.length > 2200) throw new Error(`legenda > 2200 (limite IG): ${it.slug} ${it.caption.length}`);
for (const it of items) {
  if (it.gbp.text.length > 1500) throw new Error(`texto GBP > 1500: ${it.slug} ${it.gbp.text.length}`);
  if (/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}|#\w/.test(it.gbp.text)) throw new Error(`texto GBP com telefone/hashtag: ${it.slug}`);
}

fs.writeFileSync(path.join(ROOT, 'queue.json'), JSON.stringify({ epoch: EPOCH, posts: items }, null, 2) + '\n');

// cards/*.html -> tools/render.sh (Chrome headless) gera img/*.jpg
fs.mkdirSync(path.join(ROOT, 'cards'), { recursive: true });
for (const p of posts) fs.writeFileSync(path.join(ROOT, 'cards', p.slug + '.html'), card(p));

// Pagina de revisao: card + legenda + data, para aprovacao antes de ativar
const d0 = Date.parse(EPOCH);
const day = i => new Date(d0 + i * 86400000).toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>NGS fila social</title>
<style>body{font-family:system-ui;max-width:1100px;margin:auto;padding:16px;background:#f6f1e7;color:#13294b}
.p{display:flex;gap:20px;background:#fff;border-radius:12px;padding:16px;margin:16px 0}img{width:300px;border-radius:8px}
pre{white-space:pre-wrap;font:14px/1.45 system-ui;margin:0}@media(max-width:700px){.p{flex-direction:column}img{width:100%}}</style>
<h1>NGS Private Rides · fila de ${items.length} posts (início ${EPOCH}, 12:00 ET)</h1>
${items.map((it, i) => `<div class="p"><img src="img/${it.slug}.jpg"><div><b>#${it.slot} · ${day(i)} · ${it.slug}</b><pre>${esc(it.caption)}</pre></div></div>`).join('\n')}`);

items.forEach((it, i) => console.log(day(i), it.slug.padEnd(22), `(${it.caption.length} ch)`, '|', it.caption.split('\n')[0].slice(0, 60)));
