// POST /api/reset — staff password reset. {email} sends a reset link; {token, password} sets the new password.
// The link is sent by the site itself (branded, from the MESCO address) and always points back to this site's own admin page.
import { rpc, mail, layout, isEmail, site, send, wrap } from './_lib.js';

export default wrap(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const secret = process.env.RESET_SECRET; if (!secret) return send(res, 500, { error: 'Password reset is not set up.' });
  const b = req.body || {};
  if (b.token) {
    const pw = String(b.password || '');
    if (pw.length < 10) return send(res, 400, { error: 'Use at least 10 characters.' });
    const ok = await rpc('reset_finish', { p_secret: secret, p_token: String(b.token), p_password: pw });
    return ok ? send(res, 200, { ok: true }) : send(res, 400, { error: 'This reset link has expired or was already used. Request a new one.' });
  }
  const email = String(b.email || '').trim().toLowerCase();
  if (!isEmail(email)) return send(res, 400, { error: 'Enter your email address.' });
  const token = await rpc('reset_start', { p_secret: secret, p_email: email });
  if (token) {
    const base = site(req), url = `${base}/admin/#reset=${token}`;
    await mail({ to: email, subject: 'Reset your MESCO admin password', html: layout({ base, kicker: 'Site admin', title: 'Reset your password', body: '<p style="margin:0 0 14px;font-size:15px;line-height:1.6">Someone asked to reset the password for this MESCO site admin account. Press the button to choose a new one. The link works once and expires in one hour.</p><p style="margin:0 0 6px;font-size:13px;color:#5B6B82">If this was not you, ignore this email. Your password stays the same.</p>', cta: { href: url, label: 'Choose a new password' } }) });
  }
  send(res, 200, { ok: true }); // same answer whether or not the address is a staff account
});
