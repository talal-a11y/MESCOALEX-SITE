// Staff-only helper used once to collect club logos from their official websites into the MESCO media store.
import { sb, SB, ANON, send, wrap } from './_lib.js';
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36', Accept: '*/*' };
const EXT = { 'image/svg+xml': 'svg', 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/gif': 'gif' };

export default wrap(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'authorization,content-type'); res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
  const user = token && await sb('/auth/v1/user', { token }).catch(() => null);
  const staff = user && await sb('/rest/v1/staff?select=user_id&user_id=eq.' + user.id, { token });
  if (!staff || !staff.length) return send(res, 403, { error: 'Staff only' });
  const { page, name, url, svg, b64, mime } = req.body || {};
  if (page) {
    const r = await fetch(page, { headers: UA, redirect: 'follow' }), html = await r.text(), out = [];
    const abs = u => { try { return new URL(u.replace(/&amp;/g, '&'), r.url).href; } catch { return null; } };
    for (const m of html.matchAll(/<(img|source|link|meta|image|use)\b[^>]*>/gi)) { const t = m[0]; if (!/logo|brand|og:image|icon/i.test(t)) continue;
      for (const a of t.matchAll(/(?:src|data-src|href|content|srcset|xlink:href)=["']([^"' ]+)/gi)) { const u = abs(a[1]); if (u && /\.(svg|png|webp|jpe?g|gif)(\?|$)/i.test(u) && !out.includes(u)) out.push(u); } }
    for (const m of html.matchAll(/url\(["']?([^"')]*logo[^"')]*)/gi)) { const u = abs(m[1]); if (u && !out.includes(u)) out.push(u); }
    const inline = [...html.matchAll(/<(?:a|div|span|header)[^>]*(?:logo|brand)[^>]*>\s*(<svg[\s\S]*?<\/svg>)/gi)].map(m => m[1]).filter(s => s.length < 60000);
    return send(res, 200, { status: r.status, final: r.url, bytes: html.length, candidates: out.slice(0, 40), inlineSvg: inline.slice(0, 2).map(s => s.length), firstInline: req.body.wantInline ? inline[0] : undefined });
  }
  let buf, type;
  if (svg) { buf = Buffer.from(svg); type = 'image/svg+xml'; }
  else if (b64) { buf = Buffer.from(b64, 'base64'); type = mime; }
  else { const r = await fetch(url, { headers: { ...UA, Referer: new URL(url).origin + '/' } }); if (!r.ok) return send(res, 400, { error: 'Fetch ' + r.status }); buf = Buffer.from(await r.arrayBuffer()); type = (r.headers.get('content-type') || '').split(';')[0]; if (!EXT[type] && /\.svg(\?|$)/i.test(url)) type = 'image/svg+xml'; }
  if (!EXT[type] || buf.length > 3e6) return send(res, 400, { error: 'Not an image: ' + type + ' ' + buf.length });
  const path = `clubs/${String(name).replace(/[^a-z0-9-]/g, '')}.${EXT[type]}`;
  const up = await fetch(`${SB}/storage/v1/object/media/${path}`, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + token, 'Content-Type': type, 'x-upsert': 'true' }, body: buf });
  if (!up.ok) return send(res, 400, { error: 'Upload failed: ' + await up.text() });
  send(res, 200, { path, bytes: buf.length, type, url: `${SB}/storage/v1/object/public/media/${path}` });
});
