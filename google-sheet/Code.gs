/** @OnlyCurrentDoc */
// Shared storage for the expense app. Paste this into Extensions > Apps Script of a
// new Google Sheet, then Deploy > New deployment > Web app (execute as: Me, access: Anyone).
// The sheet is for reading. Change expenses in the app, not here.

const HEAD = ['Date', 'Amount', 'Currency', 'Spent on', 'Note', 'Spent by', 'Deleted', 'Revision', 'Data (do not edit)'];

function doGet() { return reply({ ok: true, app: 'expenses' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return reply({ error: 'busy' }); }
  try {
    const q = JSON.parse(e.postData.contents), props = PropertiesService.getScriptProperties();
    const key = props.getProperty('KEY');
    if (!/^[\w-]{30,80}$/.test(String(q.key))) return reply({ error: 'key' });
    if (!key) {
      if (!q.claim) return reply({ error: 'key' });
      props.setProperty('KEY', q.key); // the first phone to connect sets the key
    } else if (key !== q.key) return reply({ error: 'key' });

    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName('Expenses');
    if (!sheet) { sheet = book.insertSheet('Expenses'); sheet.appendRow(HEAD); sheet.setFrozenRows(1); }
    if (sheet.getRange(1, 4, 1, 1).getValues()[0][0] !== HEAD[3]) sheet.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
    const n = Math.max(0, sheet.getLastRow() - 1), rows = [], at = {};
    if (n) sheet.getRange(2, 8, n, 2).getValues().forEach((v, i) => {
      try { const d = JSON.parse(v[1]); at[d.id] = rows.length; rows.push({ line: i + 2, rev: Number(v[0]) || 0, d: d }); } catch (x) {}
    });
    let rev = rows.reduce((m, r) => Math.max(m, r.rev), Number(props.getProperty('REV')) || 0);
    const fresh = [];
    (Array.isArray(q.changes) ? q.changes : []).slice(0, 300).forEach(d => {
      if (!d || !/^[\w-]{1,60}$/.test(String(d.id)) || !(Number(d.updated) > 0) || JSON.stringify(d).length > 20000) return;
      const old = d.id in at ? rows[at[d.id]] : null;
      if (old && old.d.updated >= d.updated) return; // the newest edit wins
      rev++;
      if (old) { old.d = d; old.rev = rev; old.dirty = true; }
      else { at[d.id] = rows.length; const r = { rev: rev, d: d }; rows.push(r); fresh.push(r); }
    });
    rows.forEach(r => { if (r.dirty && r.line) sheet.getRange(r.line, 1, 1, HEAD.length).setValues([cells(r)]); });
    if (fresh.length) sheet.getRange(n + 2, 1, fresh.length, HEAD.length).setValues(fresh.map(cells));
    SpreadsheetApp.flush();
    props.setProperty('REV', String(rev));
    const since = Number(q.since) || 0;
    return reply({ ok: true, rev: rev, changes: rows.filter(r => r.rev > since).map(r => r.d) });
  } catch (x) {
    return reply({ error: 'server' });
  } finally { lock.releaseLock(); }
}

function cells(r) {
  const d = r.d, who = { wife: 'Wife', hippo: 'Hippo', family: 'Family', honey: 'Lovely Creamy' };
  if (d.id === 'settings') return ['(settings)', '', text(d.currency), '', '', '', '', r.rev, JSON.stringify(d)];
  if (d.deleted) return ['', '', '', '', '', '', 'yes', r.rev, JSON.stringify(d)];
  return [text(d.date), Number(d.amount) / 100, text(d.currency), who[d.forWho] || '', text(d.note), who[d.who] || '', '', r.rev, JSON.stringify(d)];
}
// keeps a note such as "=1+1" from running as a formula
function text(s) { s = String(s == null ? '' : s); return /^[=+\-@']/.test(s) ? "'" + s : s; }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Lost every phone, or want to lock an old one out? Run this once here, then connect again with the web app address.
function resetKey() { PropertiesService.getScriptProperties().deleteProperty('KEY'); }
