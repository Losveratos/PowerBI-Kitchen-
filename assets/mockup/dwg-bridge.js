/* MockupKitchen · dwg-bridge.js (ab 0.15.1): Rundlauf mit der dwg cli (`dwg mockup open`).
 *
 * dwg startet einen kleinen Server nur auf 127.0.0.1 und öffnet
 *   mockup-kitchen.html?dwg=http://127.0.0.1:<port>/__dwg/&token=<zufall>
 * Die Seite holt den Stand von <dwg>state, zeigt den Knopf „Zurück an dwg“ und schickt beim Klick die Export-Spec
 * (MK_EXPORT.buildSpec) samt Arbeitsdatei an <dwg>return. dwg führt daraus `mockup import --base` aus.
 *
 * Live in beide Richtungen (Mensch und Agent an derselben Seite): Änderungen gehen gedrosselt als Entwurf an <dwg>draft
 * (dwg liefert sie über GET state und `dwg mockup pull` an den Agenten); ein neuer Stand des Agenten (POST state,
 * `dwg mockup push`) kommt über GET state?since=<rev> alle 1,5 s, solange der Tab sichtbar ist, und wird sofort
 * übernommen (über MK.state, also mit Rückgängig).
 *
 * Sicherheit: nur http(s) auf 127.0.0.1, localhost oder [::1]; das Token geht als Kopfzeile X-DWG-Token mit, nie an
 * einen anderen Server. Ohne ?dwg= tut dieses Modul nichts. Nach dem Laden verschwinden dwg und token aus der
 * Adresszeile; Neuladen im selben Tab holt die Verbindung aus dem sessionStorage und überschreibt den Stand nicht.
 *
 *   window.MK_DWG.active      true, sobald ?dwg= (oder die gemerkte Verbindung) gültig ist; Einstieg und Tour bleiben zu
 *   window.MK_DWG.ready       Promise: true, wenn der Stand geladen (oder nach Neuladen übernommen) ist
 *   window.MK_DWG.send()      Export an dwg schicken (wie der Knopf), Promise mit der Antwort von dwg
 *   window.MK_DWG.info()      { active, url, file, sent, error, rev, drafts, pulled }
 *   window.MK_DWG.sync()      Entwurf sofort schicken (Promise), window.MK_DWG.poll() sofort nachsehen (Promise)
 */
(function () {
  'use strict';
  const SS = 'mockupkitchen.dwg';
  const LOOPBACK = ['127.0.0.1', 'localhost', '[::1]'];
  const TOKEN_RX = /^[A-Za-z0-9_-]{16,128}$/;
  const $ = (s, r) => (r || document).querySelector(s);
  const t = (key, vars) => { try { return window.MK_I18N.t(key, vars); } catch (e) { return key; } };
  const toast = msg => { try { window.MK.toast(msg); } catch (e) { /* ohne MK */ } };
  const ss = {
    get() { try { return JSON.parse(sessionStorage.getItem(SS) || 'null'); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem(SS, JSON.stringify(v)); } catch (e) { /* privater Modus */ } },
  };

  /** Adresse prüfen: nur Loopback, nur http(s); liefert die Basis mit Schrägstrich am Ende oder null */
  function loopbackBase(raw) {
    let u; try { u = new URL(String(raw), location.href); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol) || !LOOPBACK.includes(u.hostname) || u.username || u.password) return null;
    u.search = ''; u.hash = '';
    return u.href.endsWith('/') ? u.href : u.href + '/';
  }

  // ------------------------------------------------------------------ Verbindung aus der Adresse oder dem Tab
  const API = { active: false, ready: Promise.resolve(false), url: null, file: '', sent: 0, error: null };
  let conn = null, fresh = false;
  (function detect() {
    let u = null; try { u = new URL(location.href); } catch (e) { return; }
    if (u.searchParams.has('dwg')) {
      const base = loopbackBase(u.searchParams.get('dwg')), token = u.searchParams.get('token') || '';
      // Parameter sofort aus der Adresszeile nehmen: das Token soll nicht in Lesezeichen oder geteilte Links wandern
      u.searchParams.delete('dwg'); u.searchParams.delete('token');
      try { history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams : '') + u.hash); } catch (e) { /* file:// */ }
      if (!base || !TOKEN_RX.test(token)) { API.error = base ? 'token' : 'origin'; return; }
      conn = { url: base, token, loaded: false, file: '' }; fresh = true;
      ss.set(conn);
      return;
    }
    const kept = ss.get();
    if (kept && kept.url && loopbackBase(kept.url) === kept.url && TOKEN_RX.test(kept.token || '')) conn = kept;
  })();
  if (conn) { API.active = true; API.url = conn.url; API.file = conn.file || ''; }

  async function call(path, opts) {
    const res = await fetch(conn.url + path, Object.assign({ cache: 'no-store', credentials: 'omit', mode: 'cors', redirect: 'error', referrerPolicy: 'no-referrer' }, opts, {
      headers: Object.assign({ 'X-DWG-Token': conn.token }, (opts && opts.headers) || {}),
    }));
    let body = null; try { body = await res.json(); } catch (e) { /* kein JSON */ }
    if (!res.ok) throw new Error((body && body.error) || ('HTTP ' + res.status));
    return body || {};
  }

  // ------------------------------------------------------------------ Knopf in der Kopfleiste
  let btn = null;
  function label() {
    if (!btn) return;
    btn.textContent = '⇠ ' + t('dwg.back');
    btn.title = t('dwg.backTip', { f: API.file || 'app-spec.json' });
  }
  function mountButton() {
    if (btn || !conn) return;
    const exp = $('#btnExport'); if (!exp) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'btnDwgBack'; btn.className = 'btn accent hide-present';
    exp.parentNode.insertBefore(btn, exp);
    // Der Rückweg ist die Hauptaktion: Export bleibt erreichbar, aber ohne Akzent
    exp.classList.remove('accent');
    btn.addEventListener('click', () => { send().catch(() => { /* Toast zeigt den Fehler */ }); });
    label();
  }

  async function send() {
    if (!conn) throw new Error('dwg inactive');
    if (btn) btn.disabled = true;
    try {
      const MK = window.MK, EX = window.MK_EXPORT;
      if (!MK || !EX) throw new Error('MockupKitchen');
      const spec = EX.buildSpec();
      toast(t('dwg.sending'));
      let r;
      try { r = await call('return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spec, state: MK.state, rev: conn.rev || 0 }) }); }
      catch (e) {
        const gone = e instanceof TypeError;   // fetch selbst gescheitert: dwg läuft nicht mehr
        API.error = gone ? 'gone' : e.message;
        toast(gone ? t('dwg.gone') : t('dwg.sendFail', { msg: e.message }));
        throw e;
      }
      API.sent++; API.error = null;
      if (r.rev) { conn.rev = r.rev; lastJson = JSON.stringify(MK.state); ss.set(conn); }
      if (r.stay === false) { ended = true; clearTimeout(draftT); }   // dwg endet nach der Übergabe: nicht mehr abfragen
      if (MK.markClean) MK.markClean();
      toast(r.unchanged ? t('dwg.sentSame', { f: r.file || API.file }) : t('dwg.sent', { f: r.file || API.file, p: r.pages || 0, k: r.tiles || 0 }));
      return r;
    } finally { if (btn) btn.disabled = false; }
  }
  API.send = send;
  API.info = () => ({ active: API.active, url: API.url, file: API.file, sent: API.sent, error: API.error, rev: conn ? conn.rev || 0 : 0, drafts: API.drafts, pulled: API.pulled });
  API.drafts = 0; API.pulled = 0;

  // ------------------------------------------------------------------ live: Entwurf hin, Stand des Agenten her
  let lastJson = null, draftT = null, polling = false, fails = 0, applying = false, ended = false;
  async function sync() {
    clearTimeout(draftT); draftT = null;
    const MK = window.MK, EX = window.MK_EXPORT; if (!conn || !MK || !EX || ended || API.error === 'gone') return null;
    const json = JSON.stringify(MK.state); if (json === lastJson) return null;
    let r;
    try { r = await call('draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spec: EX.buildSpec(), state: MK.state, rev: conn.rev || 0 }) }); }
    catch (e) { if (/neuerer Stand/.test(e.message)) return poll(); if (e instanceof TypeError) gone(); return null; }
    lastJson = json; conn.rev = r.rev; ss.set(conn); API.drafts++;
    return r;
  }
  API.sync = sync;
  function gone() { if (API.error !== 'gone') { API.error = 'gone'; toast(t('dwg.gone')); } }
  async function poll() {
    if (!conn || polling || ended || API.error === 'gone') return null; polling = true;
    try {
      const res = await fetch(conn.url + 'state?since=' + (conn.rev || 0), { cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', headers: { 'X-DWG-Token': conn.token } });
      fails = 0;
      if (res.status === 204 || !res.ok) return null;
      const r = await res.json();
      if (!r || !r.rev || r.rev <= (conn.rev || 0)) return null;
      if (r.origin === 'page') { conn.rev = r.rev; ss.set(conn); return null; }   // eigener Entwurf
      const MK = window.MK, s = r.state;
      if (!MK || !s || !(s.pages || s.layout) || !s.canvas) return null;
      // Tippen geht vor (C9): der neue Stand wartet, bis das Eingabefeld verlassen wird (conn.rev bleibt, die nächste Abfrage holt ihn wieder)
      if (typing()) { waitForBlur(); return null; }
      applying = true;
      try { MK.state = s; if (s.lang && s.lang !== MK.lang && MK.setLang) MK.setLang(s.lang); if (MK.markClean) MK.markClean(); }
      catch (e) { conn.rev = r.rev; ss.set(conn); API.error = 'state'; toast(t('dwg.badState')); return null; }   // kaputter Stand: alter bleibt, diese rev nicht erneut holen
      finally { applying = false; }
      lastJson = JSON.stringify(MK.state); conn.rev = r.rev; ss.set(conn); API.pulled++; if (API.error === 'state') API.error = null;
      toast(t('dwg.pushed', { r: r.rev, p: (s.pages || []).length }));
      return r;
    } catch (e) { if (++fails >= 3) gone(); return null; }
    finally { polling = false; }
  }
  API.poll = poll;
  // Fokus in einem Eingabefeld (Text, Zahl, Auswahl, Textbereich, contenteditable): dann kein fremder Stand, das Neuzeichnen
  // ersetzte sonst das Feld mitten im Tippen und der Fokus sprang weg. Nach dem Verlassen (focusout) wird sofort abgefragt.
  const NO_TYPE = /^(checkbox|radio|button|submit|reset|file|range|color|image)$/i;
  function typing() {
    const a = document.activeElement; if (!a || a === document.body || a === document.documentElement) return false;
    if (a.isContentEditable || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT') return true;
    return a.tagName === 'INPUT' && !NO_TYPE.test(a.type || 'text');
  }
  let waitBlur = false;
  function waitForBlur() {
    if (waitBlur) return; waitBlur = true; toast(t('dwg.waiting'));
    const h = () => setTimeout(() => { if (typing()) return; document.removeEventListener('focusout', h, true); waitBlur = false; poll(); }, 0);
    document.addEventListener('focusout', h, true);
  }
  function startLive(reloaded) {
    lastJson = reloaded ? null : JSON.stringify(window.MK.state);
    window.addEventListener('mk:changed', () => { if (applying) return; clearTimeout(draftT); draftT = setTimeout(sync, 800); });
    setInterval(() => { if (document.visibilityState === 'visible') poll(); }, 1500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') poll(); });
  }

  // ------------------------------------------------------------------ Stand laden (nur beim ersten Aufruf im Tab)
  async function load() {
    const MK = window.MK; if (!MK) throw new Error('MockupKitchen');
    if (!fresh && conn.loaded) { mountButton(); startLive(true); sync(); return true; }   // neu geladen: Stand der Seite melden (bei neuerem Agenten-Stand holt sync ihn)
    let r;
    try { r = await call('state', { method: 'GET' }); }
    catch (e) { API.error = e.message; toast(t('dwg.loadFail', { msg: e instanceof TypeError ? t('dwg.goneShort') : e.message })); return false; }
    const s = r && r.state;
    if (!s || !(s.pages || s.layout) || !s.canvas) { API.error = 'state'; toast(t('dwg.loadFail', { msg: 'state' })); return false; }
    try { MK.state = s; } catch (e) { API.error = 'state'; toast(t('dwg.badState')); return false; }   // kaputter Stand (W15): der bisherige bleibt
    if (s.lang && s.lang !== MK.lang && MK.setLang) MK.setLang(s.lang);
    if (MK.markClean) MK.markClean();
    conn.loaded = true; conn.file = String(r.file || ''); conn.rev = +r.rev || 0; API.file = conn.file; ss.set(conn);
    mountButton(); startLive();
    toast(t('dwg.loaded', { f: API.file, p: (s.pages || []).length }));
    return true;
  }

  if (API.error === 'origin' || API.error === 'token') {
    // Ungültige Adresse: nichts laden, nur sagen, warum (nach dem Aufbau der Seite, damit der Toast sichtbar ist)
    setTimeout(() => toast(t(API.error === 'origin' ? 'dwg.badUrl' : 'dwg.badToken')), 600);
  } else if (conn) {
    document.documentElement.classList.add('mk-dwg');
    API.ready = new Promise(resolve => {
      const go = () => load().then(resolve, err => { API.error = String(err && err.message || err); resolve(false); });
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
    });
    if (window.MK_I18N && window.MK_I18N.onChange) window.MK_I18N.onChange(label);
  }
  window.MK_DWG = API;
})();
