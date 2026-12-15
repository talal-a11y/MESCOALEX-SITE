// MESCO admin — live. Sign-in, posts, files and subscribers are stored in the MESCO database (Supabase). Emails are sent through /api/send-circular.
(function () {
  var M = window.MESCO, C = M.cfg, app = document.getElementById('app'), MARK = app.dataset.mark, MARKD = app.dataset.markd, e = M.esc;
  var CATS = ['Circular', 'Loss prevention', 'News'];
  var S = { view: 'login', post: null, modal: null, posts: [], subs: [], reqs: [], team: [], tm: null, req: null, notes: [], busy: false };
  var sess = (function () { try { return JSON.parse(localStorage.getItem('mesco_sess') || 'null'); } catch (x) { return null; } })();
  function keep(s) { sess = s; try { s ? localStorage.setItem('mesco_sess', JSON.stringify(s)) : localStorage.removeItem('mesco_sess'); } catch (x) {} }

  /* ---------- API ---------- */
  function auth(path, body) {
    return fetch(C.url + '/auth/v1/' + path, { method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'Sign-in failed'); return j; }); });
  }
  function refresh() { return auth('token?grant_type=refresh_token', { refresh_token: sess.refresh_token }).then(function (j) { keep({ access_token: j.access_token, refresh_token: j.refresh_token, email: j.user.email }); }); }
  function api(path, opt, retried) {
    opt = opt || {};
    var h = { apikey: C.key, Authorization: 'Bearer ' + (sess && sess.access_token) };
    if (opt.json !== undefined) { h['Content-Type'] = 'application/json'; opt.body = JSON.stringify(opt.json); }
    for (var k in (opt.headers || {})) h[k] = opt.headers[k];
    return fetch(path.charAt(0) === '/' && path.indexOf('/api/') !== 0 ? C.url + path : path, { method: opt.method || 'GET', headers: h, body: opt.body })
      .then(function (r) {
        if (r.status === 401 && !retried && sess && sess.refresh_token) return refresh().then(function () { return api(path, opt, true); }, function () { signout('Your session expired. Sign in again.'); throw new Error('Session expired'); });
        return r.text().then(function (t) { var j; try { j = t ? JSON.parse(t) : null; } catch (x) { j = t; } if (!r.ok) throw new Error((j && (j.error || j.message || j.msg)) || 'Request failed (' + r.status + ')'); return j; });
      });
  }
  function upload(file, name) {
    var p = 'uploads/' + Date.now() + '-' + name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    return api('/storage/v1/object/media/' + p, { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'true' } })
      .then(function () { return C.url + '/storage/v1/object/public/media/' + p; });
  }
  function loadAll() {
    return Promise.all([
      api('/rest/v1/posts?select=*&order=date.desc,created_at.desc'),
      api('/rest/v1/subscribers?select=*&order=created_at.desc'),
      api('/rest/v1/requests?select=*&order=created_at.desc'),
      api('/rest/v1/team_members?select=*&order=sort.asc,created_at.asc'),
    ]).then(function (r) { S.posts = r[0].map(M.map); S.subs = r[1]; S.reqs = r[2]; S.team = r[3]; });
  }
  var active = function () { return S.subs.filter(function (s) { return s.status === 'active'; }); };

  function toast(t, bad) { var d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4200); }
  function fail(x) { S.busy = false; toast(x.message || 'Something went wrong', true); render(); }
  function blank() { return { id: null, cat: 'Circular', date: new Date().toISOString().slice(0, 10), status: 'draft', title: '', summary: '', body: '', cover: '', pdfUrl: '', pdf: '', notify: true }; }

  /* ---------- Views ---------- */
  function login() {
    return '<div class="lg"><form class="lg-card form" data-form="login"><div class="lg-logo">' + MARKD + '<div><b>MESCO</b><span>Site admin</span></div></div><h1>Sign in</h1><p>Publish news, circulars and guidelines, and email them to subscribers.</p>' +
      '<label>Email<input type="email" name="email" autocomplete="username" required></label><label>Password<input type="password" name="pw" autocomplete="current-password" required></label>' +
      '<button class="btn btn-primary">' + (S.busy ? 'Signing in…' : 'Sign in') + '</button><a href="#" data-act="forgot">Forgot password?</a></form></div>';
  }
  function resetView() {
    return '<div class="lg"><form class="lg-card form" data-form="reset"><div class="lg-logo">' + MARKD + '<div><b>MESCO</b><span>Site admin</span></div></div><h1>Choose a new password</h1><p>At least 10 characters. You will sign in with it straight after.</p>' +
      '<label>New password<input type="password" name="pw1" autocomplete="new-password" minlength="10" required></label><label>Repeat it<input type="password" name="pw2" autocomplete="new-password" minlength="10" required></label>' +
      '<button class="btn btn-primary"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Saving…' : 'Save password') + '</button><a href="/admin/">Back to sign in</a></form></div>';
  }
  function shell(inner) {
    var item = function (v, label, n) { return '<button data-go="' + v + '"' + (S.view === v || (v === 'posts' && S.view === 'edit') || (v === 'reqs' && S.view === 'req') ? ' class="on"' : '') + '>' + label + (n != null ? '<i>' + n + '</i>' : '') + '</button>'; };
    var fresh = S.reqs.filter(function (r) { return r.status !== 'Resolved'; }).length;
    return '<div class="ad"><aside class="ad-side"><div class="ad-logo">' + MARK + '<div><b>MESCO</b><span>Site admin</span></div></div>' +
      '<nav class="ad-nav">' + item('posts', 'News &amp; circulars', S.posts.length) + item('subs', 'Subscribers', active().length) + item('team', 'Team', S.team.length) + item('reqs', 'Requests', fresh) + '</nav>' +
      '<div class="ad-foot"><small class="ad-who">' + e(sess && sess.email) + '</small><a href="/" target="_blank">View site <span aria-hidden="true">↗</span></a><button data-act="logout">Sign out</button></div></aside><main class="ad-main">' + inner + '</main></div>' + (S.modal ? S.modal() : '');
  }
  function posts() {
    return '<div class="ad-h"><div><h1>News &amp; circulars</h1><p>Everything published here appears on the Guidelines &amp; News page straight away.</p></div><button class="btn btn-primary" data-act="new">+ New post</button></div>' +
      '<div class="tbl"><div class="tr th"><span>Title</span><span>Category</span><span>Date</span><span>Status</span><span></span></div>' + (S.posts.length ? S.posts.map(function (p) {
        return '<div class="tr"><span><b>' + e(p.title || 'Untitled') + '</b></span><span>' + e(p.cat) + '</span><span>' + M.fmt(p.date) + '</span><span><em class="st ' + p.status + '">' + (p.status === 'published' ? 'Published' : 'Draft') + '</em></span><span class="acts"><button data-act="edit" data-id="' + p.id + '">Edit</button>' + (p.status === 'published' ? '<button data-act="send" data-id="' + p.id + '">Email</button>' : '') + '<button data-act="del" data-id="' + p.id + '">Delete</button></span></div>';
      }).join('') : '<div class="tr"><span>No posts yet. Press “New post”.</span></div>') + '</div>';
  }
  function editor() {
    var p = S.post;
    return '<div class="ad-h"><div><button class="back" data-go="posts">← All posts</button><h1>' + (p.id ? 'Edit post' : 'New post') + '</h1></div><div class="acts"><button class="btn btn-ghost" data-act="save"' + (S.busy ? ' disabled' : '') + '>Save draft</button><button class="btn btn-primary" data-act="publish"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Saving…' : 'Publish') + '</button></div></div>' +
      '<div class="ed"><div class="ed-form form">' +
      '<div class="step"><b>1</b> Details</div><label>Title<input id="f-title" value="' + e(p.title) + '" placeholder="e.g. Circular 12/2026: Port update"></label>' +
      '<div class="f2"><label>Category<select id="f-cat">' + CATS.map(function (c) { return '<option' + (c === p.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label><label>Date<input id="f-date" type="date" value="' + p.date + '"></label></div>' +
      '<label>Summary <small>shown in the list and the email — max 200 characters (<span id="cnt">' + p.summary.length + '</span>/200)</small><textarea id="f-sum" rows="2" maxlength="200">' + e(p.summary) + '</textarea></label>' +
      '<div class="step"><b>2</b> Cover image</div><label class="drop" id="drop">' + (p.cover ? '<img src="' + e(p.cover) + '" alt="">' : '<span>Click to choose an image<small>JPG or PNG. Resized automatically.</small></span>') + '<input type="file" id="f-cover" accept="image/*" hidden></label>' + (p.cover ? '<button class="back" data-act="nocover">Remove cover image</button>' : '') +
      '<div class="step"><b>3</b> Text</div><div class="rte"><div class="tb"><button data-cmd="bold"><b>B</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="formatBlock" data-val="h2">Heading</button><button data-cmd="formatBlock" data-val="p">Text</button><button data-cmd="insertUnorderedList">• List</button><button data-cmd="createLink">Link</button><button data-act="img">+ Image</button><input type="file" id="f-img" accept="image/*" hidden></div><div class="rte-body" id="f-body" contenteditable="true" data-ph="Write or paste the full text here…">' + p.body + '</div></div>' +
      '<div class="step"><b>4</b> PDF and email</div><label class="pdf"><span>' + (p.pdf ? '📎 ' + e(p.pdf) : 'Attach the PDF version (optional)') + '</span><input type="file" id="f-pdf" accept="application/pdf" hidden><em>Choose file</em></label>' +
      '<label class="ck"><input type="checkbox" id="f-notify"' + (p.notify !== false ? ' checked' : '') + '> After publishing, open the email step (' + active().length + ' subscribers)</label>' +
      '</div><div class="ed-prev"><p class="pv-l">Live preview — list card</p><div id="pv-card"></div><p class="pv-l">Live preview — page</p><div class="pv-page" id="pv-page"></div></div></div>';
  }
  function preview() {
    var p = S.post, c = document.getElementById('pv-card'); if (!c) return;
    c.innerHTML = '<div class="post"><div class="cover"' + (p.cover ? ' style="background-image:url(' + e(p.cover) + ')"' : '') + '></div><div class="post-b"><div class="meta"><span class="chip">' + e(p.cat) + '</span>' + M.fmt(p.date) + '</div><h3>' + e(p.title || 'Post title') + '</h3><p>' + e(p.summary || 'The summary appears here.') + '</p></div></div>';
    document.getElementById('pv-page').innerHTML = '<h2>' + e(p.title || 'Post title') + '</h2>' + (p.body || '<p class="pending">The full text appears here.</p>');
  }
  function subsView() {
    var l = S.subs;
    return '<div class="ad-h"><div><h1>Subscribers</h1><p>Collected from the subscribe box on the site. Every email carries a one-click unsubscribe link.</p></div><div class="acts"><button class="btn btn-ghost" data-act="csv">Export CSV</button></div></div>' +
      '<form class="add form" data-form="addsub"><input type="email" placeholder="Add an email address" required><button class="btn btn-primary">Add</button></form>' +
      '<div class="tbl"><div class="tr th t2"><span>Email</span><span></span></div>' + (l.length ? l.map(function (s) { return '<div class="tr t2"><span>' + e(s.email) + (s.status !== 'active' ? ' <em class="st draft">Unsubscribed</em>' : '') + ' <small style="opacity:.6">' + new Date(s.created_at).toLocaleDateString('en-GB') + '</small></span><span class="acts"><button data-act="rmsub" data-id="' + s.id + '">Remove</button></span></div>'; }).join('') : '<div class="tr t2"><span>No subscribers yet.</span></div>') + '</div>';
  }
  var TOP = 'Leadership (top cards)';
  function depts() { var o = []; S.team.forEach(function (p) { if (o.indexOf(p.dept || '') < 0) o.push(p.dept || ''); }); return o; }
  function teamView() {
    var ds = depts();
    return '<div class="ad-h"><div><h1>Team</h1><p>Everyone on the Our Team page. Changes show on the site straight away.</p></div><button class="btn btn-primary" data-act="tnew">+ Add person</button></div>' +
      (ds.length ? ds.map(function (dn) {
        var l = S.team.filter(function (p) { return (p.dept || '') === dn; });
        return '<h3 class="tm-dept">' + e(dn || TOP) + ' <small>' + l.length + '</small></h3><div class="tbl">' + l.map(function (p, i) {
          return '<div class="tr t3"><span class="tm-who">' + (p.photo_url ? '<img src="' + e(p.photo_url) + '" alt="">' : '') + '<b>' + e(p.name) + '</b></span><span>' + e(p.role) + '</span><span class="acts"><button data-act="tup" data-id="' + p.id + '"' + (i ? '' : ' disabled') + ' aria-label="Move up">↑</button><button data-act="tdown" data-id="' + p.id + '"' + (i < l.length - 1 ? '' : ' disabled') + ' aria-label="Move down">↓</button><button data-act="tedit" data-id="' + p.id + '">Edit</button><button data-act="tdel" data-id="' + p.id + '">Remove</button></span></div>';
        }).join('') + '</div>';
      }).join('') : '<p class="hint">No team members yet. Press “Add person”.</p>');
  }
  function teamModal() {
    var p = S.tm, ds = depts().filter(function (x) { return x; });
    return '<div class="ov"><form class="md form" data-form="team"><button type="button" class="x" data-act="close">×</button><h2>' + (p.id ? 'Edit person' : 'Add person') + '</h2>' +
      '<label>Full name<input id="t-name" required value="' + e(p.name) + '"></label><label>Position<input id="t-role" value="' + e(p.role) + '" placeholder="e.g. Senior Claims Handler"></label>' +
      '<div class="f2"><label>Email<input id="t-email" type="email" value="' + e(p.email) + '"></label><label>Phone<input id="t-phone" value="' + e(p.phone) + '" placeholder="+20 …"></label></div>' +
      '<label>Department <small>leave empty to show this person in the top row of cards</small><input id="t-dept" list="t-depts" value="' + e(p.dept) + '" placeholder="e.g. Claims"><datalist id="t-depts">' + ds.map(function (x) { return '<option value="' + e(x) + '">'; }).join('') + '</datalist></label>' +
      '<label class="tm-photo">' + (p.photo_url ? '<img src="' + e(p.photo_url) + '" alt="">' : '<i></i>') + '<span>' + (p.photo_url ? 'Change photo' : 'Add a photo (optional)') + '<small>Square or portrait, face centred. Resized automatically.</small></span><input type="file" id="t-photo" accept="image/*" hidden></label>' +
      (p.photo_url ? '<button type="button" class="back" data-act="tnophoto">Remove photo</button>' : '') +
      '<div class="acts"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-primary"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Saving…' : 'Save') + '</button></div></form></div>';
  }
  function pullTm() { var g = function (i) { var x = document.getElementById(i); return x ? x.value.trim() : null; }; if (g('t-name') === null || !S.tm) return; S.tm.name = g('t-name'); S.tm.role = g('t-role'); S.tm.email = g('t-email'); S.tm.phone = g('t-phone'); S.tm.dept = g('t-dept'); }
  var when = function (t) { return new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  var stTag = function (r) { return '<em class="st ' + (r.status === 'Resolved' ? 'published' : 'open') + '">' + e(r.status) + '</em>'; };
  function reqsView() {
    var open = S.reqs.filter(function (r) { return r.status !== 'Resolved'; }).length;
    return '<div class="ad-h"><div><h1>Requests &amp; enquiries</h1><p>Everything sent from the site. ' + open + ' not resolved. Open one to see the details, add comments and mark it resolved.</p></div><button class="btn btn-ghost" data-act="reload">Refresh</button></div>' +
      (S.reqs.length ? '<div class="tbl">' + S.reqs.map(function (r) {
        return '<button class="tr rq" data-act="ropen" data-id="' + r.id + '"><span><b>' + e(r.ref) + '</b> <small>' + e(r.kind || 'Request') + (r.department ? ' · ' + e(r.department) + ' team' : '') + '</small></span><span>' + e(r.name) + (r.company ? ' · ' + e(r.company) : '') + '</span><span>' + e(r.type) + (r.port ? ' · ' + e(r.port) : '') + '</span><span><small>' + when(r.created_at) + '</small></span><span>' + stTag(r) + '</span></button>';
      }).join('') + '</div>' : '<p class="hint">No requests yet.</p>');
  }
  function reqView() {
    var r = S.req, row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; }, done = r.status === 'Resolved';
    return '<div class="ad-h"><div><button class="back" data-go="reqs">← All requests</button><h1>' + e(r.ref) + ' ' + stTag(r) + '</h1><p>' + e(r.kind === 'Enquiry' ? 'Enquiry' : 'Emergency request') + (r.department ? ' for the ' + e(r.department) + ' team' : '') + ' · received ' + when(r.created_at) + '</p></div></div>' +
      '<div class="rq-grid"><section class="rq-card"><h2>Details</h2><dl class="rq-dl">' + row('Name', e(r.name)) + row('Company', e(r.company)) + row('Email', '<a href="mailto:' + e(r.email) + '?subject=' + encodeURIComponent('Re: ' + r.ref) + '">' + e(r.email) + '</a>') + row('Phone', r.phone ? '<a href="tel:' + e(r.phone.replace(/[^+\d]/g, '')) + '">' + e(r.phone) + '</a>' : '') + row('Vessel', e(r.vessel)) + row('Port', e(r.port)) + row('Type', e(r.type)) + row('Preferred callback', e(r.callback)) + '</dl><h3>' + (r.kind === 'Enquiry' ? 'Message' : 'Description') + '</h3><p class="rq-desc">' + e(r.description) + '</p></section>' +
      '<aside><section class="rq-card rq-status' + (done ? ' done' : '') + '"><h2>Status</h2><div class="rq-toggle"><button data-act="rstatus" data-v="Not resolved"' + (done ? '' : ' class="on"') + (S.busy ? ' disabled' : '') + '>Not resolved</button><button data-act="rstatus" data-v="Resolved"' + (done ? ' class="on"' : '') + (S.busy ? ' disabled' : '') + '>Resolved</button></div>' +
      (done ? '<p class="rq-by">Resolved by <b>' + e(r.resolved_by || '') + '</b><br><small>' + when(r.resolved_at) + '</small></p>' : '<p class="rq-by"><small>When you mark this resolved, it is recorded under your name (' + e(S.me || sess.email) + ') and the time. This cannot be edited.</small></p>') + '</section>' +
      '<section class="rq-card"><h2>Comments</h2>' + (S.notes.length ? '<ul class="rq-notes">' + S.notes.map(function (n) { return '<li><p>' + e(n.body) + '</p><small><b>' + e(n.author) + '</b> · ' + when(n.created_at) + '</small></li>'; }).join('') + '</ul>' : '<p class="hint" style="margin:0 0 12px">No comments yet.</p>') +
      '<form class="form" data-form="note"><label>Add a comment<textarea id="n-body" rows="3" required placeholder="What was done, who was called, next step…"></textarea></label><button class="btn btn-primary"' + (S.busy ? ' disabled' : '') + '>Add comment</button></form></section></aside></div>';
  }
  function openReq(r) { S.req = r; S.notes = []; S.view = 'req'; S.modal = null; render(); history.replaceState(null, '', '#req=' + encodeURIComponent(r.ref)); return api('/rest/v1/request_comments?select=*&request_id=eq.' + r.id + '&order=created_at.asc').then(function (n) { S.notes = n; if (S.view === 'req') render(); }).catch(fail); }
  function hashReq() { var m = /req=([^&]+)/.exec(location.hash); if (!m) return false; var ref = decodeURIComponent(m[1]), r = S.reqs.filter(function (x) { return x.ref === ref; })[0]; if (r) { openReq(r); return true; } return false; }
  function sendModal() {
    var p = S.post, n = active().length;
    return '<div class="ov"><div class="md"><button class="x" data-act="close">×</button><h2>Email to subscribers</h2><p>Preview of the email your ' + n + ' subscriber' + (n === 1 ? '' : 's') + ' receive.</p>' +
      '<div class="em"><div class="em-h">' + MARK + '<b>MESCO</b><span>' + e(p.cat) + '</span></div>' + (p.cover ? '<img src="' + e(p.cover) + '" alt="">' : '') + '<div class="em-b"><small>' + M.fmt(p.date) + '</small><h3>' + e(p.title || 'Untitled') + '</h3><p>' + e(p.summary) + '</p><span class="btn btn-primary">Read the full ' + e(p.cat.toLowerCase()) + '</span>' + (p.pdf ? '<span class="em-pdf">📎 ' + e(p.pdf) + '</span>' : '') + '</div><div class="em-f">Middle East Survey &amp; Control Office · Alexandria, Egypt<br>You receive this because you subscribed on the MESCO website · <u>Unsubscribe</u></div></div>' +
      '<div class="acts"><button class="btn btn-ghost" data-act="test"' + (S.busy ? ' disabled' : '') + '>Send test to ' + e(sess.email) + '</button><button class="btn btn-primary" data-act="sendall"' + (S.busy || !n ? ' disabled' : '') + '>' + (S.busy ? 'Sending…' : n ? 'Send to ' + n + ' subscriber' + (n === 1 ? '' : 's') : 'No subscribers yet') + '</button></div></div></div>';
  }
  function render() {
    var v = { login: login, posts: posts, edit: editor, subs: subsView, team: teamView, reqs: reqsView, req: reqView, reset: resetView }[S.view]();
    app.innerHTML = S.view === 'login' || S.view === 'reset' ? v : shell(v);
    if (S.view === 'edit') preview();
    var on = app.querySelector('.ad-nav .on'); if (on && on.scrollIntoView && innerWidth <= 900) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }

  /* ---------- Helpers ---------- */
  function pull() { var p = S.post, g = function (i) { return document.getElementById(i); }; if (!g('f-title')) return; p.title = g('f-title').value; p.cat = g('f-cat').value; p.date = g('f-date').value || p.date; p.summary = g('f-sum').value; p.body = g('f-body').innerHTML; p.notify = g('f-notify').checked; }
  function shrink(file, max, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, max / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(cb, 'image/jpeg', .82); }; im.src = r.result; }; r.readAsDataURL(file); }
  function store(status) {
    pull(); var p = S.post; if (!p.title.trim()) { toast('Add a title first.', true); return Promise.reject(new Error('Add a title first.')); }
    var row = { cat: p.cat, date: p.date, title: p.title.trim(), summary: p.summary, body: p.body, cover_url: p.cover || null, pdf_url: p.pdfUrl || null, pdf_name: p.pdf || null, status: status, updated_at: new Date().toISOString() };
    S.busy = true; render();
    var q = p.id ? api('/rest/v1/posts?id=eq.' + p.id, { method: 'PATCH', json: row, headers: { Prefer: 'return=representation' } }) : api('/rest/v1/posts', { method: 'POST', json: row, headers: { Prefer: 'return=representation' } });
    return q.then(function (r) { var n = M.map(r[0]); n.notify = p.notify; S.post = n; S.busy = false; return loadAll(); });
  }
  function sendNow(test) {
    S.busy = true; render();
    api('/api/send-circular', { method: 'POST', json: { post_id: S.post.id, test: !!test } })
      .then(function (j) { S.busy = false; if (!test) S.modal = null; render(); toast(test ? 'Test email sent to ' + j.to + '.' : 'Sent to ' + j.sent + ' subscriber' + (j.sent === 1 ? '' : 's') + '.'); })
      .catch(fail);
  }
  function enter() { S.view = 'posts'; app.innerHTML = '<div class="lg"><p>Loading…</p></div>'; Promise.all([loadAll(), api('/rest/v1/rpc/staff_label', { method: 'POST', json: {} }).then(function (n) { S.me = n; }, function () {})]).then(function () { if (!hashReq()) render(); }, function (x) { signout(x.message); }); }
  function signout(msg) { keep(null); S.view = 'login'; S.modal = null; S.busy = false; render(); if (msg) toast(msg, true); }

  /* ---------- Events ---------- */
  app.addEventListener('submit', function (ev) {
    ev.preventDefault(); var f = ev.target.dataset.form;
    if (f === 'login') {
      var em = ev.target.email.value.trim(), pw = ev.target.pw.value; S.busy = true; render();
      auth('token?grant_type=password', { email: em, password: pw })
        .then(function (j) { keep({ access_token: j.access_token, refresh_token: j.refresh_token, email: j.user.email }); S.busy = false; return api('/rest/v1/staff?select=user_id'); })
        .then(function (r) { if (!r.length) { signout('This account is not on the MESCO staff list.'); return; } enter(); })
        .catch(function (x) { S.busy = false; render(); toast(/invalid/i.test(x.message) ? 'Email or password is incorrect.' : x.message, true); });
    }
    if (f === 'team') {
      pullTm(); var p = S.tm; if (!p.name) { toast('Add a name first.', true); return; }
      var row = { name: p.name, role: p.role, email: p.email, phone: p.phone, dept: p.dept, photo_url: p.photo_url || null };
      if (!p.id || p.dept !== p._dept) { var same = S.team.filter(function (x) { return (x.dept || '') === p.dept && x.id !== p.id; }), all = S.team.map(function (x) { return x.sort; }); row.sort = same.length ? Math.max.apply(null, same.map(function (x) { return x.sort; })) + 10 : (all.length ? Math.floor(Math.max.apply(null, all) / 100) * 100 + 110 : 10); }
      S.busy = true; render();
      (p.id ? api('/rest/v1/team_members?id=eq.' + p.id, { method: 'PATCH', json: row }) : api('/rest/v1/team_members', { method: 'POST', json: row }))
        .then(loadAll).then(function () { S.busy = false; S.modal = null; S.tm = null; render(); toast('Saved. The Our Team page is updated.'); }).catch(fail);
    }
    if (f === 'note') { var nb = document.getElementById('n-body').value.trim(); if (!nb) return; S.busy = true; render();
      api('/rest/v1/request_comments', { method: 'POST', json: { request_id: S.req.id, body: nb } }).then(function () { return api('/rest/v1/request_comments?select=*&request_id=eq.' + S.req.id + '&order=created_at.asc'); }).then(function (n) { S.notes = n; S.busy = false; render(); toast('Comment added.'); }).catch(fail); }
    if (f === 'reset') {
      var p1 = ev.target.pw1.value, p2 = ev.target.pw2.value; if (p1 !== p2) { toast('The two passwords do not match.', true); return; } if (p1.length < 10) { toast('Use at least 10 characters.', true); return; }
      S.busy = true; render();
      fetch('/api/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: S.resetToken, password: p1 }) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not change the password.'); }); })
        .then(function () { S.busy = false; S.resetToken = null; S.view = 'login'; history.replaceState(null, '', location.pathname); render(); toast('Password changed. Sign in with the new one.'); }).catch(fail);
    }
    if (f === 'addsub') {
      var v = ev.target.querySelector('input').value.trim().toLowerCase();
      api('/rest/v1/subscribers?on_conflict=email', { method: 'POST', json: { email: v, status: 'active' }, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } })
        .then(loadAll).then(function () { render(); toast('Subscriber added.'); }).catch(fail);
    }
  });
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-go],[data-act],[data-cmd]'); if (!b || b.disabled) return;
    if (b.dataset.cmd) { ev.preventDefault(); var val = b.dataset.val || null; if (b.dataset.cmd === 'createLink') { val = prompt('Link address', 'https://'); if (!val) return; } document.getElementById('f-body').focus(); document.execCommand(b.dataset.cmd, false, val); pull(); preview(); return; }
    if (b.dataset.go) { S.view = b.dataset.go; S.modal = null; if (location.hash) history.replaceState(null, '', location.pathname); render(); return; }
    var a = b.dataset.act, id = b.dataset.id, find = function () { return S.posts.filter(function (p) { return p.id === id; })[0]; };
    if (a === 'forgot') {
      ev.preventDefault(); var em = (app.querySelector('[name=email]') || {}).value;
      if (!em) { toast('Type your email address first, then press “Forgot password?”.', true); return; }
      fetch('/api/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em }) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not send the reset email.'); }); }).then(function () { toast('If that address is a staff account, a reset link is on its way. It expires in one hour.'); }).catch(fail);
    }
    if (a === 'logout') { fetch(C.url + '/auth/v1/logout', { method: 'POST', headers: { apikey: C.key, Authorization: 'Bearer ' + sess.access_token } }); signout(); }
    if (a === 'new') { S.post = blank(); S.view = 'edit'; render(); }
    if (a === 'edit') { S.post = JSON.parse(JSON.stringify(find())); S.post.notify = false; S.view = 'edit'; render(); }
    if (a === 'del') { if (confirm('Delete this post? It is removed from the site straight away.')) api('/rest/v1/posts?id=eq.' + id, { method: 'DELETE' }).then(loadAll).then(function () { render(); toast('Post deleted.'); }).catch(fail); }
    if (a === 'send') { S.post = find(); S.modal = sendModal; render(); }
    if (a === 'save') store('draft').then(function () { render(); toast('Draft saved. Drafts are not visible on the site.'); }, fail);
    if (a === 'publish') { var nt = S.post.notify; store('published').then(function () { if (nt) { S.modal = sendModal; } else S.view = 'posts'; render(); toast('Published. It is now live on the Guidelines & News page.'); }, fail); }
    if (a === 'close') { S.modal = null; S.tm = null; if (S.view === 'edit') S.view = 'posts'; render(); }
    if (a === 'test') sendNow(true);
    if (a === 'sendall') { if (confirm('Send this email to ' + active().length + ' subscribers now? This cannot be undone.')) sendNow(false); }
    if (a === 'rmsub') { if (confirm('Remove this subscriber?')) api('/rest/v1/subscribers?id=eq.' + id, { method: 'DELETE' }).then(loadAll).then(render).catch(fail); }
    if (a === 'csv') { var link = document.createElement('a'); link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('email,status,subscribed\n' + S.subs.map(function (s) { return s.email + ',' + s.status + ',' + s.created_at.slice(0, 10); }).join('\n')); link.download = 'mesco-subscribers.csv'; link.click(); }
    if (a === 'img') { ev.preventDefault(); document.getElementById('f-img').click(); }
    if (a === 'nocover') { ev.preventDefault(); pull(); S.post.cover = ''; render(); }
    if (a === 'reload') loadAll().then(render).catch(fail);
    if (a === 'ropen') openReq(S.reqs.filter(function (r) { return r.id === id; })[0]);
    if (a === 'rstatus') { var want = b.dataset.v; if (want === S.req.status) return; S.busy = true; render();
      api('/rest/v1/requests?id=eq.' + S.req.id, { method: 'PATCH', json: { status: want }, headers: { Prefer: 'return=representation' } }).then(function (rows) { S.req = rows[0]; S.busy = false; return loadAll(); }).then(function () { render(); toast(want === 'Resolved' ? 'Marked resolved by ' + (S.req.resolved_by || 'you') + '.' : 'Marked not resolved.'); }).catch(fail); }
    var tfind = function () { return S.team.filter(function (p) { return p.id === id; })[0]; };
    if (a === 'tnew') { S.tm = { id: null, name: '', role: '', email: '', phone: '', dept: '', photo_url: '', _dept: null }; S.modal = teamModal; render(); }
    if (a === 'tedit') { S.tm = JSON.parse(JSON.stringify(tfind())); S.tm._dept = S.tm.dept; S.modal = teamModal; render(); }
    if (a === 'tnophoto') { pullTm(); S.tm.photo_url = ''; render(); }
    if (a === 'tdel') { var tp = tfind(); if (confirm('Remove ' + tp.name + ' from the Our Team page?')) api('/rest/v1/team_members?id=eq.' + id, { method: 'DELETE' }).then(loadAll).then(function () { render(); toast('Removed.'); }).catch(fail); }
    if (a === 'tup' || a === 'tdown') {
      var me = tfind(), grp = S.team.filter(function (p) { return (p.dept || '') === (me.dept || ''); }), ix = grp.indexOf(me), other = grp[ix + (a === 'tup' ? -1 : 1)]; if (!other) return;
      var s1 = me.sort, s2 = other.sort; if (s1 === s2) s2 = s1 + (a === 'tup' ? -1 : 1);
      Promise.all([api('/rest/v1/team_members?id=eq.' + me.id, { method: 'PATCH', json: { sort: s2 } }), api('/rest/v1/team_members?id=eq.' + other.id, { method: 'PATCH', json: { sort: s1 } })]).then(loadAll).then(render).catch(fail);
    }
  });
  app.addEventListener('change', function (ev) {
    var t = ev.target;
    var f = t.files && t.files[0]; if (!f) return;
    if (t.id === 'f-cover') { toast('Uploading image…'); shrink(f, 1600, function (bl) { upload(bl, 'cover.jpg').then(function (u) { pull(); S.post.cover = u; render(); }).catch(fail); }); }
    if (t.id === 'f-img') { toast('Uploading image…'); shrink(f, 1400, function (bl) { upload(bl, 'image.jpg').then(function (u) { document.getElementById('f-body').focus(); document.execCommand('insertImage', false, u); pull(); preview(); }).catch(fail); }); }
    if (t.id === 't-photo') { toast('Uploading photo…'); pullTm(); shrink(f, 900, function (bl) { upload(bl, 'team.jpg').then(function (u) { S.tm.photo_url = u; render(); }).catch(fail); }); }
    if (t.id === 'f-pdf') { if (f.size > 20e6) { toast('PDF is over 20 MB. Please compress it first.', true); return; } toast('Uploading PDF…'); upload(f, f.name).then(function (u) { pull(); S.post.pdfUrl = u; S.post.pdf = f.name; render(); toast('PDF attached.'); }).catch(fail); }
  });
  app.addEventListener('input', function (ev) { if (S.view !== 'edit') return; pull(); if (ev.target.id === 'f-sum') document.getElementById('cnt').textContent = ev.target.value.length; preview(); });

  // Reset links from the site's own email land here: /admin/#reset=TOKEN
  var rt = /reset=([0-9a-f]{64})/.exec(location.hash);
  if (rt) { keep(null); S.resetToken = rt[1]; S.view = 'reset'; render(); return; }
  if (sess && sess.access_token) enter(); else render();
})();
