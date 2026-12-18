/* Hisaab: shared bits for the Goals and Gifts pages.
   These two pages were moved here from deepu-life as they were. Only two
   things changed: the top bar now leads back to Hisaab, and the data comes
   from the Hisaab backend, which checks your Google sign-in against the
   People list (Gifts answers only the admin). This file holds no data. */
(() => {
  const API = 'https://script.google.com/macros/s/AKfycbySrbY2kf6_wInOi4mVRKJBk06-uBxXcgD2NRcw66HG_fERT15vV9mw-iLalp2Ga9B35Q/exec';
  const CLIENT_ID = '197207142971-nnc12thqu9seog6pn96o3pi60t6ob9c9.apps.googleusercontent.com';
  const KEY = 'hisaab_t';

  function token() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.t && s.exp * 1000 > Date.now() + 60000) return s.t; } catch (e) {}
    return null;
  }
  function save(cred) {
    try { const p = JSON.parse(atob(cred.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); localStorage.setItem(KEY, JSON.stringify({ t: cred, exp: p.exp })); } catch (e) {}
  }
  function signOut() { try { localStorage.removeItem(KEY); } catch (e) {} location.href = './'; }

  async function call(action, body) {
    const t = token();
    if (!t) throw new Error('sign-in expired, sign in again');
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action, idToken: t }, body || {})) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    if (d && d.error) {
      if (d.error === 'signin') { try { localStorage.removeItem(KEY); } catch (e) {} throw new Error('sign-in expired, sign in again'); }
      if (d.error === 'not_allowed') throw new Error('This Google account is not on Hisaab.');
      if (d.error === 'not_yours') throw new Error('Only Sai can see this.');
      throw new Error(d.message || d.error);
    }
    return d;
  }

  /* The page's own Sign in button: signed in on Hisaab already = go straight on;
     otherwise Google's button appears in its place. */
  function gate(btn, onIn) {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;justify-content:center;min-height:44px';
    btn.insertAdjacentElement('afterend', box);
    const show = () => {
      if (!(window.google && google.accounts && google.accounts.id)) { setTimeout(show, 200); return; }
      google.accounts.id.initialize({ client_id: CLIENT_ID, callback: (r) => { save(r.credential); onIn(); } });
      btn.hidden = true; btn.style.display = 'none';
      google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with' });
    };
    btn.addEventListener('click', () => { if (token()) onIn(); else show(); });
    if (token()) onIn(); else show();
  }

  window.HA = { token, call, gate, signOut };

  /* Top bar in place of the deepu-life nav. */
  class Nav extends HTMLElement {
    connectedCallback() {
      this.innerHTML = '<nav aria-label="Primary"><a class="nav-logo" href="./">\u2039 Hisa<span>ab</span></a>'
        + '<div class="nav-right"><button class="theme-toggle" aria-label="Toggle theme" title="Toggle theme">\u2600\ufe0f</button>'
        + '<button class="theme-toggle" type="button" id="ha-out" aria-label="Sign out" title="Sign out">\u21aa</button></div></nav>';
      this.querySelector('#ha-out').addEventListener('click', signOut);
    }
  }
  if (!customElements.get('deepu-nav')) customElements.define('deepu-nav', Nav);
  const st = document.createElement('style');
  st.textContent = 'body{margin-left:0!important}';
  document.head.appendChild(st);
})();
