/* MockupKitchen · dwg-bridge.js (ab 0.15.1): Rundlauf mit der dwg cli (`dwg mockup open`).
 *
 * dwg startet einen kleinen Server nur auf 127.0.0.1 und öffnet
 *   mockup-kitchen.html?dwg=http://127.0.0.1:<port>/__dwg/&token=<zufall>
 * Die Seite holt den Stand von <dwg>state, zeigt den Knopf „Zurück an dwg“ und schickt beim Klick die Export-Spec
 * (MK_EXPORT.buildSpec) samt Arbeitsdatei an <dwg>return. dwg führt daraus `mockup import --base` aus.
 *
 * Sicherheit: nur http(s) auf 127.0.0.1, localhost oder [::1]; das Token geht als Kopfzeile X-DWG-Token mit, nie an
 * einen anderen Server. Ohne ?dwg= tut dieses Modul nichts. Nach dem Laden verschwinden dwg und token aus der
 * Adresszeile; Neuladen im selben Tab holt die Verbindung aus dem sessionStorage und überschreibt den Stand nicht.
 *
 *   window.MK_DWG.active      true, sobald ?dwg= (oder die gemerkte Verbindung) gültig ist; Einstieg und Tour bleiben zu
 *   window.MK_DWG.ready       Promise: true, wenn der Stand geladen (oder nach Neuladen übernommen) ist
 *   window.MK_DWG.send()      Export an dwg schicken (wie der Knopf), Promise mit der Antwort von dwg
 *   window.MK_DWG.info()      { active, url, file, sent, error }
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
      try { r = await call('return', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spec, state: MK.state }) }); }
      catch (e) {
        const gone = e instanceof TypeError;   // fetch selbst gescheitert: dwg läuft nicht mehr
        API.error = gone ? 'gone' : e.message;
        toast(gone ? t('dwg.gone') : t('dwg.sendFail', { msg: e.message }));
        throw e;
      }
      API.sent++; API.error = null;
      if (MK.markClean) MK.markClean();
      toast(r.unchanged ? t('dwg.sentSame', { f: r.file || API.file }) : t('dwg.sent', { f: r.file || API.file, p: r.pages || 0, k: r.tiles || 0 }));
      return r;
    } finally { if (btn) btn.disabled = false; }
  }
  API.send = send;
  API.info = () => ({ active: API.active, url: API.url, file: API.file, sent: API.sent, error: API.error });

  // ------------------------------------------------------------------ Stand laden (nur beim ersten Aufruf im Tab)
  async function load() {
    const MK = window.MK; if (!MK) throw new Error('MockupKitchen');
    if (!fresh && conn.loaded) { mountButton(); return true; }
    let r;
    try { r = await call('state', { method: 'GET' }); }
    catch (e) { API.error = e.message; toast(t('dwg.loadFail', { msg: e instanceof TypeError ? t('dwg.goneShort') : e.message })); return false; }
    const s = r && r.state;
    if (!s || !(s.pages || s.layout) || !s.canvas) { API.error = 'state'; toast(t('dwg.loadFail', { msg: 'state' })); return false; }
    MK.state = s;
    if (s.lang && s.lang !== MK.lang && MK.setLang) MK.setLang(s.lang);
    if (MK.markClean) MK.markClean();
    conn.loaded = true; conn.file = String(r.file || ''); API.file = conn.file; ss.set(conn);
    mountButton();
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
