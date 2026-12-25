import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { LOOT, TOKG } from './loot-data.js?v=23';

const sb = createClient('https://oltpuwzjijosqapzxxnq.supabase.co', 'sb_publishable_EBAZJe6Xtm7xPjGNIZE_Yg_DiWDMhZA');
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CC = { Warrior: '#C69B6D', Paladin: '#F48CBA', Hunter: '#AAD372', Rogue: '#FFF468', Priest: '#F4F4F4', Shaman: '#3d9bff', Mage: '#3FC7EB', Warlock: '#9a9bff', Druid: '#FF7C0A' };
const SPECS = { Warrior: ['Arms', 'Fury', 'Protection'], Paladin: ['Holy', 'Protection', 'Retribution'], Hunter: ['Beast Mastery', 'Marksmanship', 'Survival'], Rogue: ['Assassination', 'Combat', 'Subtlety'], Priest: ['Discipline', 'Holy', 'Shadow'], Shaman: ['Elemental', 'Enhancement', 'Restoration'], Mage: ['Arcane', 'Fire', 'Frost'], Warlock: ['Affliction', 'Demonology', 'Destruction'], Druid: ['Balance', 'Feral', 'Restoration'] };
const ROLDEF = s => /Protection|Feral/.test(s) ? 'tank' : /Holy|Restoration|Discipline/.test(s) ? 'healer' : 'dps';
const ROL = { tank: 'Tanque', healer: 'Healer', dps: 'DPS' };
const EST = { anotado: ['Anotado', 'ok'], tentativo: ['Tentativo', 'warn'], no: ['No voy', 'bad'] };
const RANGO = { pendiente: 'Pendiente', raider: 'Raider', officer: 'Officer', admin: 'Admin' };
const B = window.YSIB || {};
const RAIDS = {
  onyxia: { n: "Onyxia's Lair", c: '#ff7a4a', b: ['Onyxia'], img: 'img/ev/onyxia.jpg?v=1' },
  hyjal: { n: 'Hyjal Summit', c: '#5ee8b4', b: B.hyjal || [], img: 'img/ev/hyjal.jpg?v=1' },
  barrow: { n: 'The Barrow Deeps', c: '#a98bff', b: LOOT.barrow.map(x => x[0]), img: 'img/ev/barrow.jpg?v=1' },
  otra: { n: 'Otra actividad', c: '#8fb2ff', b: [] }
};
const pjh = p => p ? '<span class="pj" style="color:' + (CC[p.clase] || '#fff') + '">' + esc(p.nombre) + '</span>' : '<span class="mute">—</span>';
const fdt = d => new Date(d).toLocaleString('es-UY', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const fdts = d => new Date(d).toLocaleString('es-UY', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const toLocalInput = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
const DISCORD_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18a19.9 19.9 0 0 0 6 3l1.3-2.1a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1L18 21a19.8 19.8 0 0 0 6-3c.5-5.1-.8-9.6-3.7-13.6zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>';

const S = { user: null, perfil: null, mios: [], cores: [], evId: null, evTab: 'prox', ofTab: 'cuentas', editPj: null, editEv: false };
const isMiembro = () => ['raider', 'officer', 'admin'].includes(S.perfil?.rango);
const isOfficer = () => ['officer', 'admin'].includes(S.perfil?.rango);
const isAdmin = () => S.perfil?.rango === 'admin';
const err = (el, e) => { el.innerHTML = '<div class="msg err">' + esc(e?.message || e) + '</div>'; };


/* ---------- catálogo y BiS ---------- */
const catOf = raid => LOOT[raid] || null;
const allCat = () => Object.entries(LOOT).flatMap(([raid, bs]) => bs.map(([boss, items]) => ({ raid, boss, items })));
const findItem = n => { for (const c of allCat()) { const it = c.items.find(i => i[0].toLowerCase() === String(n).toLowerCase()); if (it) return { ...c, it }; } return null; };
const sameBoss = (a, b) => { a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase(); return !!a && !!b && (a.includes(b) || b.includes(a) || a.split(' ')[0] === b.split(' ')[0]); };
const itemLabel = i => i[0] + (i[1] || i[2] ? ' (' + [i[1], i[2]].filter(Boolean).join(' · ') + ')' : '');
function bisIndex(pjs, rows) {
  const idx = {}; const add = (item, pid) => { const k = String(item).toLowerCase(); (idx[k] = idx[k] || new Set()).add(pid); };
  for (const r of rows || []) add(r.item, r.personaje_id);
  const st = window.YSIBIS || []; const withRows = new Set((rows || []).map(r => r.personaje_id));
  for (const p of pjs) {
    if (withRows.has(p.id)) continue;
    const e = st.find(x => sameName(x.n, p.nombre)); if (!e) continue;
    for (const it of e.items) {
      add(it.n, p.id);
      if (it.tier) for (const c of allCat()) if (sameBoss(c.boss, it.boss)) for (const i of c.items) if (i[3] && i[1] === it.slot && (TOKG[i[0].split(' ').pop()] || []).includes(p.clase)) add(i[0], p.id);
    }
  }
  return idx;
}
const sameName = (a, b) => { a = a.toLowerCase().trim(); b = b.toLowerCase().trim(); return a === b || a.replace(/\s+/g, '') === b.replace(/\s+/g, '') || a.split(/\s+/)[0] === b.split(/\s+/)[0]; };
const bisOf = (idx, item) => idx[String(item || '').toLowerCase()] || new Set();

/* ---------- vistas y navegación ---------- */
function mountViews() {
  const raids = $('.raids');
  raids.insertAdjacentHTML('beforeend', '<button data-raid="eventos" aria-pressed="false" hidden>Eventos<small>anotarse y loot por raid</small></button><button data-raid="officers" aria-pressed="false" hidden>Officers<small>cuentas, cores y registro</small></button>');
  const anchor = $('#raid-home');
  anchor.insertAdjacentHTML('beforebegin', '<div id="raid-eventos" class="raidv app" hidden><div class="aw" id="evw"></div></div><div id="raid-cuenta" class="raidv app" hidden><div class="aw" id="cuw"></div></div><div id="raid-officers" class="raidv app" hidden><div class="aw" id="ofw"></div></div>');
  const me = $('#me'); me.title = 'Mi cuenta';
  me.replaceWith(me.cloneNode(true));
  $('#me').addEventListener('click', () => { window.raid('cuenta'); YSIS.hash('cuenta'); renderCuenta(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-raid]'); if (!b) return;
    if (b.dataset.raid === 'eventos') { S.evId = null; YSIS.hash('eventos'); renderEventos(); }
    if (b.dataset.raid === 'officers') renderOfficers();
    if (b.dataset.raid === 'cuenta') renderCuenta();
  });
}
function refreshNav() {
  document.querySelector('.raids button[data-raid=eventos]').hidden = !S.perfil;
  document.querySelector('.raids button[data-raid=officers]').hidden = !isOfficer();
  const main = S.mios.find(p => p.principal) || S.mios[0];
  const me = $('#me'); me.textContent = 'Hola, ' + (main?.nombre || S.perfil?.discord_nombre || ''); me.hidden = false;
}

/* ---------- gate: login + primer personaje ---------- */
function gate(html) { document.body.classList.add('locked'); $('#gstep').innerHTML = html; }
function gateLogin(msg) {
  gate('<p>Entrá con tu cuenta de Discord para ver las guías, anotarte a las raids y ver el loot.</p>' + (msg ? '<p class="gerr">' + esc(msg) + '</p>' : '') + '<button type="button" class="dbtn" id="dlogin">' + DISCORD_SVG + 'Entrar con Discord</button>');
  $('#dlogin').onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: location.origin + location.pathname, scopes: 'identify' } });
    if (error) gateLogin(error.message);
  };
}
function pjForm(p) {
  p = p || {};
  const cl = p.clase || 'Warrior', specs = SPECS[cl];
  return '<label>Nombre del personaje<input name="nombre" maxlength="24" required value="' + esc(p.nombre) + '" autocomplete="off"></label>'
    + '<label>Clase<select name="clase">' + Object.keys(SPECS).map(c => '<option' + (c === cl ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></label>'
    + '<label>Spec<select name="spec">' + specs.map(s => '<option' + (s === p.spec ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></label>'
    + '<label>Rol<select name="rol">' + Object.entries(ROL).map(([k, v]) => '<option value="' + k + '"' + (k === (p.rol || ROLDEF(p.spec || specs[0])) ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>';
}
function wirePjForm(f) {
  f.clase.onchange = () => { f.spec.innerHTML = SPECS[f.clase.value].map(s => '<option>' + s + '</option>').join(''); f.rol.value = ROLDEF(f.spec.value); };
  f.spec.onchange = () => { f.rol.value = ROLDEF(f.spec.value); };
}
const pjData = f => ({ nombre: f.nombre.value.replace(/\s+/g, ' ').trim().slice(0, 24), clase: f.clase.value, spec: f.spec.value, rol: f.rol.value });
function gatePj() {
  gate('<p>Hola, <b>' + esc(S.perfil?.discord_nombre || '') + '</b>. Cargá tu personaje principal. Los alts los podés sumar después desde tu cuenta.</p><form class="gf" id="gpj">' + pjForm() + '<p class="gerr" id="gpjerr" aria-live="polite"></p><button>Entrar</button><button type="button" class="lnk" id="gout">Salir</button></form>');
  const f = $('#gpj'); wirePjForm(f);
  $('#gout').onclick = logout;
  f.onsubmit = async e => {
    e.preventDefault(); const d = pjData(f);
    if (d.nombre.length < 2) { $('#gpjerr').textContent = 'Escribí el nombre del personaje.'; return; }
    const cl = await sb.rpc('reclamar_personaje', { p_nombre: d.nombre, p_clase: d.clase, p_spec: d.spec, p_rol: d.rol });
    const { error } = cl.data ? { error: null } : await sb.from('personajes').insert({ ...d, dueno: S.user.id, principal: true });
    if (error) { $('#gpjerr').textContent = /duplicate|unique/i.test(error.message) ? 'Ese personaje ya está cargado por otra cuenta. Hablá con un officer.' : error.message; return; }
    await loadMe(); enter();
  };
}
async function logout() { await sb.auth.signOut(); S.user = S.perfil = null; S.mios = []; refreshNavOut(); gateLogin(); }
function refreshNavOut() { for (const k of ['eventos', 'officers']) document.querySelector('.raids button[data-raid=' + k + ']').hidden = true; $('#me').hidden = true; }

async function loadMe() {
  // Personajes que se anotaron desde Discord antes de entrar a la web
  await sb.rpc('reclamar_por_discord').then(() => {}, () => {});
  const [{ data: perfil }, { data: mios }] = await Promise.all([
    sb.from('perfiles').select('*').eq('id', S.user.id).maybeSingle(),
    sb.from('personajes').select('*').eq('dueno', S.user.id).order('principal', { ascending: false }).order('creado')
  ]);
  S.perfil = perfil; S.mios = mios || [];
  if (isMiembro()) { const { data } = await sb.from('cores').select('*').order('nombre'); S.cores = data || []; }
}
function enter() {
  document.body.classList.remove('locked'); refreshNav();
  if (isMiembro()) loadBis().catch(e => console.error(e));
  try { if (!sessionStorage.getItem('ysi-ing')) { sb.from('ingresos').insert({ usuario: S.user.id }).then(() => {}); sessionStorage.setItem('ysi-ing', '1'); } } catch (e) {}
  const h = location.hash.slice(1);
  if (h.startsWith('evento-')) { S.evId = h.slice(7); window.raid('eventos'); renderEventos(); }
  else if (h === 'eventos') { window.raid('eventos'); renderEventos(); }
  else if (h.startsWith('officers') && isOfficer()) { const t = h.split('-')[1]; if (['cuentas', 'cores', 'notas', 'ingresos', 'registro'].includes(t)) S.ofTab = t; window.raid('officers'); renderOfficers(); }
  else if (h === 'cuenta') { window.raid('cuenta'); renderCuenta(); }
  setTimeout(() => window.YSIS && YSIS.restore(document.documentElement.dataset.raid, 25), 250);
}
async function boot() {
  $('#gstep').innerHTML = '<p>Cargando…</p>';
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { gateLogin(); return; }
  S.user = session.user;
  if (location.search.includes('code=') || location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
  await loadMe();
  if (!S.perfil) { gateLogin('No se pudo crear tu perfil. Probá de nuevo.'); return; }
  if (!S.mios.length) { gatePj(); return; }
  enter();
}
sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_OUT') { S.user = null; } });

/* ---------- mi cuenta ---------- */
function renderCuenta() {
  const w = $('#cuw');
  w.innerHTML = '<h1>Mi cuenta</h1><p class="mute">Discord: <b>' + esc(S.perfil.discord_nombre) + '</b> · Rango: <span class="tag">' + RANGO[S.perfil.rango] + '</span></p>'
    + (S.perfil.rango === 'pendiente' ? '<div class="msg">Tu cuenta está esperando que un officer la apruebe. Mientras tanto podés ver las guías; los eventos y el loot se habilitan cuando te aprueben.</div>' : '')
    + '<h2>Mis personajes</h2><div class="tw"><table><thead><tr><th>Personaje</th><th>Spec</th><th>Rol</th><th>Core</th><th></th></tr></thead><tbody>'
    + S.mios.map(p => '<tr><td>' + pjh(p) + (p.principal ? ' <span class="tag">Main</span>' : '') + '</td><td>' + esc(p.spec) + '</td><td>' + ROL[p.rol] + '</td><td>' + esc(S.cores.find(c => c.id === p.core_id)?.nombre || '—') + '</td><td class="row">'
      + '<button class="btn sm" data-pjed="' + p.id + '">Editar</button>' + (p.principal ? '' : '<button class="btn sm" data-pjmain="' + p.id + '">Hacer main</button><button class="btn sm dan" data-pjdel="' + p.id + '">Borrar</button>') + '</td></tr>').join('')
    + '</tbody></table></div><div class="pnl" style="margin-top:14px"><h3>' + (S.editPj ? 'Editar personaje' : 'Sumar un alt') + '</h3><form id="pjf" class="frm">' + pjForm(S.mios.find(p => p.id === S.editPj)) + '<div class="row"><button class="btn pri">' + (S.editPj ? 'Guardar' : 'Agregar') + '</button>' + (S.editPj ? '<button type="button" class="btn" id="pjcancel">Cancelar</button>' : '') + '</div></form><div id="pjmsg"></div></div>'
    + '<h2>Mi BiS</h2><p class="mute">Tu lista de BiS está en <b>Loot → Listas de BiS</b>. Ahí elegís tu personaje y tocás <b>Editar lista</b>.</p><div class="row">' + S.mios.map(p => '<button class="btn" data-gobis="' + p.id + '">Editar BiS de ' + esc(p.nombre) + '</button>').join('') + '</div>'
    + '<button class="btn" id="logout" style="margin-top:20px">Salir de la cuenta</button>';
  const f = $('#pjf'); wirePjForm(f);
  f.onsubmit = async e => {
    e.preventDefault(); const d = pjData(f); if (d.nombre.length < 2) return err($('#pjmsg'), 'Escribí el nombre.');
    let q;
    if (S.editPj) q = sb.from('personajes').update(d).eq('id', S.editPj);
    else { const cl = await sb.rpc('reclamar_personaje', { p_nombre: d.nombre, p_clase: d.clase, p_spec: d.spec, p_rol: d.rol }); q = cl.data ? Promise.resolve({ error: null }) : sb.from('personajes').insert({ ...d, dueno: S.user.id, principal: false }); }
    const { error } = await q; if (error) return err($('#pjmsg'), /unique/i.test(error.message) ? 'Ese nombre ya está cargado.' : error);
    S.editPj = null; await loadMe(); refreshNav(); renderCuenta();
  };
  if ($('#pjcancel')) $('#pjcancel').onclick = () => { S.editPj = null; renderCuenta(); };
  $('#logout').onclick = logout;
  w.onclick = async e => {
    const gb = e.target.closest('[data-gobis]');
    if (gb) { await loadBis(); const pl = window.YSIBISAPP.players().find(x => x.pjId === gb.dataset.gobis); window.raid('bis'); window.YSIBISAPP.go(pl ? pl.id : 'home'); if (pl) openBisEditor(pl.id); else window.YSIBISAPP.nav(); setTimeout(() => document.getElementById('bis-top')?.scrollIntoView(), 50); return; }
    const t = e.target.closest('[data-pjed],[data-pjmain],[data-pjdel]'); if (!t) return;
    if (t.dataset.pjed) { S.editPj = t.dataset.pjed; renderCuenta(); $('#pjf').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.dataset.pjmain) { await sb.from('personajes').update({ principal: false }).eq('dueno', S.user.id); await sb.from('personajes').update({ principal: true }).eq('id', t.dataset.pjmain); }
    if (t.dataset.pjdel && confirm('¿Borrar este personaje? Se borran también sus inscripciones.')) await sb.from('personajes').delete().eq('id', t.dataset.pjdel);
    await loadMe(); refreshNav(); renderCuenta();
  };
}


async function renderMiBis() {
  const el = $('#mibis'); if (!el) return;
  if (!S.bisPj || !S.mios.some(p => p.id === S.bisPj)) S.bisPj = (S.mios.find(p => p.principal) || S.mios[0])?.id;
  const pj = S.mios.find(p => p.id === S.bisPj); if (!pj) { el.innerHTML = ''; return; }
  const { data: rows, error } = await sb.from('bis').select('*').eq('personaje_id', pj.id).order('creado');
  if (error) return err(el, error);
  const st = (window.YSIBIS || []).find(x => sameName(x.n, pj.nombre));
  const cats = allCat();
  const bossOpts = cats.map((c, i) => '<option value="' + i + '"' + (i === (S.bisBoss || 0) ? ' selected' : '') + '>' + esc((RAIDN[c.raid] || c.raid) + ' · ' + c.boss) + '</option>').join('');
  el.innerHTML = '<p class="mute small">Marcá los items que querés. Cuando caen, los officers ven una ★ y tu nombre al lado del item.</p>'
    + (S.mios.length > 1 ? '<div class="tabs" role="tablist">' + S.mios.map(p => '<button role="tab" data-bispj="' + p.id + '" aria-selected="' + (p.id === pj.id) + '">' + esc(p.nombre) + '</button>').join('') + '</div>' : '')
    + (st && !rows.length ? '<div class="msg small">Tu lista de la guía (Loot → Listas de BiS, ' + st.items.length + ' items) ya cuenta para la ★. Acá podés sumar más.</div>' : '')
    + '<div class="pnl"><form id="bisf" class="frm"><label>Raid y boss<select name="boss">' + bossOpts + '</select></label><label>Item<select name="item"></select></label><div class="row"><button class="btn pri">Agregar a mi BiS</button></div></form><div id="bismsg"></div></div>'
    + (rows.length ? '<div class="tw"><table><thead><tr><th>Item</th><th>Slot</th><th>Boss</th><th></th></tr></thead><tbody>' + rows.map(r => { const f = findItem(r.item); return '<tr><td><b>' + esc(r.item) + '</b></td><td>' + esc(f ? [f.it[1], f.it[2]].filter(Boolean).join(' · ') : '') + '</td><td>' + esc((r.raid ? RAIDS[r.raid]?.n + ' · ' : '') + (r.boss || '')) + '</td><td><button class="btn sm dan" data-bisdel="' + r.id + '">Quitar</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Todavía no agregaste items.</div>');
  const f = $('#bisf');
  const fill = () => { const c = cats[+f.boss.value]; S.bisBoss = +f.boss.value; f.item.innerHTML = c.items.filter(i => i[1] !== 'Fragmento').map(i => '<option value="' + esc(i[0]) + '"' + (rows.some(r => r.item === i[0]) ? ' disabled' : '') + '>' + esc(itemLabel(i)) + (rows.some(r => r.item === i[0]) ? ' ✓' : '') + '</option>').join(''); };
  f.boss.onchange = fill; fill();
  f.onsubmit = async e => {
    e.preventDefault(); const c = cats[+f.boss.value]; if (!f.item.value) return;
    const { error } = await sb.from('bis').insert({ personaje_id: pj.id, item: f.item.value, raid: c.raid, boss: c.boss });
    if (error) return err($('#bismsg'), /duplicate|unique/i.test(error.message) ? 'Ya lo tenés en tu BiS.' : error);
    renderMiBis();
  };
  el.onclick = async e => {
    const t = e.target.closest('[data-bispj],[data-bisdel]'); if (!t) return;
    e.stopPropagation();
    if (t.dataset.bispj) { S.bisPj = t.dataset.bispj; return renderMiBis(); }
    await sb.from('bis').delete().eq('id', t.dataset.bisdel); renderMiBis();
  };
}



/* qué puede equipar cada clase */
const ARMOR_MAX = { Warrior: 4, Paladin: 4, Hunter: 3, Shaman: 3, Rogue: 2, Druid: 2, Priest: 1, Mage: 1, Warlock: 1 };
const ARMOR_RANK = { Cloth: 1, Leather: 2, Mail: 3, Plate: 4 };
const W = s => new Set(s.split(','));
const WEAPONS = {
  Warrior: W('Dagger,Fist Weapon,Axe,Mace,Sword,2H Axe,2H Mace,2H Sword,2H Polearm,2H Staff,Shield,Bow,Gun,Crossbow,Thrown'),
  Paladin: W('Axe,Mace,Sword,2H Axe,2H Mace,2H Sword,2H Polearm,Shield,Libram'),
  Hunter: W('Dagger,Fist Weapon,Axe,Sword,2H Axe,2H Sword,2H Polearm,2H Staff,Bow,Gun,Crossbow,Thrown'),
  Rogue: W('Dagger,Fist Weapon,Mace,Sword,Bow,Gun,Crossbow,Thrown'),
  Priest: W('Dagger,Mace,2H Staff,Wand'),
  Shaman: W('Dagger,Fist Weapon,Axe,Mace,2H Axe,2H Mace,2H Staff,Shield,Totem'),
  Mage: W('Dagger,Sword,2H Staff,Wand'),
  Warlock: W('Dagger,Sword,2H Staff,Wand'),
  Druid: W('Dagger,Fist Weapon,Mace,2H Mace,2H Staff,2H Polearm,Idol')
};
const WEAPON_TYPES = W('Dagger,Fist Weapon,Axe,Mace,Sword,Polearm,Staff,Shield,Bow,Gun,Crossbow,Thrown,Wand,Idol,Libram,Totem');
function canUse(clase, slot, typ) {
  typ = typ || '';
  if (!clase) return true;
  if (typ.startsWith('Token')) return typ.includes(clase);
  if (slot === 'Back') return true;
  if (ARMOR_RANK[typ]) return ARMOR_RANK[typ] <= (ARMOR_MAX[clase] || 4);
  if (slot === 'Off Hand' && WEAPON_TYPES.has(typ) && typ !== 'Shield') return DUAL.has(clase) && (WEAPONS[clase] || new Set()).has(typ);
  if (WEAPON_TYPES.has(typ)) return (WEAPONS[clase] || new Set()).has((slot === 'Two-Hand' ? '2H ' : '') + typ);
  return true;
}

/* ---------- listas de BiS (base de datos) ---------- */
const PIECES = ['Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Finger 1', 'Finger 2', 'Trinket 1', 'Trinket 2', 'Main Hand', 'Off Hand', 'Ranged'];
const PIECE_ES = { Head: 'Cabeza', Neck: 'Cuello', Shoulder: 'Hombros', Back: 'Capa', Chest: 'Pecho', Wrist: 'Muñecas', Hands: 'Manos', Waist: 'Cintura', Legs: 'Piernas', Feet: 'Pies', 'Finger 1': 'Anillo 1', 'Finger 2': 'Anillo 2', 'Trinket 1': 'Trinket 1', 'Trinket 2': 'Trinket 2', 'Main Hand': 'Mano principal / 2M', 'Off Hand': 'Mano secundaria', Ranged: 'Rango / Reliquia' };
const RAIDN = { onyxia: "Onyxia's Lair", hyjal: 'Hyjal Summit', barrow: 'The Barrow Deeps', otros: 'Fuera de raid' };
const DUAL = new Set(['Warrior', 'Rogue', 'Hunter']);
const piecesFor = (slot, clase) => {
  if (slot === 'Finger' || slot === 'Trinket') return [slot + ' 1', slot + ' 2'];
  if (slot === 'Two-Hand' || slot === 'Main Hand') return ['Main Hand'];
  if (slot === 'One-Hand') return !clase || DUAL.has(clase) ? ['Main Hand', 'Off Hand'] : ['Main Hand'];
  if (slot === 'Off Hand' || slot === 'Held In Off-hand') return ['Off Hand'];
  if (['Ranged', 'Relic', 'Thrown', 'Wand'].includes(slot)) return ['Ranged'];
  return slot ? [slot] : [];
};
function assignPieces(list) { // list: [{slot}] -> piece por item
  const used = new Set(); const order = x => ['Two-Hand', 'Main Hand'].includes(x.slot) ? 0 : x.slot === 'One-Hand' ? 1 : 2;
  const out = new Map();
  for (const it of [...list].sort((a, b) => order(a) - order(b))) { const c = piecesFor(it.slot); const p = c.find(x => !used.has(x)) || c[0] || null; if (p) used.add(p); out.set(it, p); }
  return out;
}
const staticPlayers = () => (window.YSIBISAPP?.D.P) || [];
const staticDet = name => { for (const p of staticPlayers()) { const it = p.items.find(i => i.n.toLowerCase() === String(name).toLowerCase()); if (it) return it; } return null; };
const orderBoss = (raidName, boss) => { const L = (window.YSIBISAPP?.D.ORDER || {})[raidName] || []; return L.find(b => b === boss) || L.find(b => sameBoss(b, boss)) || boss; };
function itemInfo(name, row) {
  const d = staticDet(name); if (d) return { ...d };
  const f = findItem(name);
  if (f) return { n: f.it[0], slot: f.it[1], typ: f.it[2], raid: RAIDN[f.raid], boss: orderBoss(RAIDN[f.raid], f.boss), tier: !!f.it[3], lite: true, stats: [] };
  return { n: name, slot: '', lite: true, stats: [], raid: 'Fuera de raid', boss: row?.boss || 'Sin dato' };
}
const tokenFor = (it, clase) => { if (!it.tier) return null; for (const c of allCat()) if (sameBoss(c.boss, it.boss)) for (const i of c.items) if (i[3] && i[1] === it.slot && (TOKG[i[0].split(' ').pop()] || []).includes(clase)) return { name: i[0], raid: c.raid, boss: c.boss }; return null; };
function rowsFromStatic(st, pj) {
  const pieces = assignPieces(st.items);
  return st.items.map(it => {
    const t = tokenFor(it, pj.clase); const f = t ? null : findItem(it.n);
    return { personaje_id: pj.id, item: t ? t.name : it.n, raid: t ? t.raid : f ? f.raid : null, boss: t ? t.boss : f ? f.boss : it.boss, slot: pieces.get(it), ench: it.ench || null };
  });
}
S.bis = { rows: [], pjs: [] };
async function loadBis() {
  if (!window.YSIBISAPP) return;
  // importar la lista de la guía a mis personajes que todavía no tienen BiS cargado
  for (const pj of S.mios) {
    const st = staticPlayers().find(x => sameName(x.n, pj.nombre)); if (!st) continue;
    const { count } = await sb.from('bis').select('id', { count: 'exact', head: true }).eq('personaje_id', pj.id);
    if (!count) await sb.from('bis').insert(rowsFromStatic(st, pj));
  }
  if (isAdmin()) {
    const { data: all } = await sb.from('personajes').select('id, nombre');
    const SPEC = { Resto: 'Restoration', Tanque: 'Feral', Shadow: 'Shadow' };
    for (const st of staticPlayers()) {
      if ((all || []).some(p => sameName(st.n, p.nombre))) continue;
      const { data: np, error } = await sb.from('personajes').insert({ nombre: st.n, clase: st.cls, spec: SPEC[st.spec] || null, rol: st.rol || 'dps', dueno: null, principal: false }).select().single();
      if (!error && np) await sb.from('bis').insert(rowsFromStatic(st, np));
    }
  }
  const [{ data: pjs }, { data: rows }, { data: dr }] = await Promise.all([
    sb.from('personajes').select('id, dueno, nombre, clase, spec, rol, principal').order('nombre'),
    sb.from('bis').select('*').order('creado'),
    sb.from('drops').select('personaje_id, item, creado, eventos(titulo, inicio)').not('personaje_id', 'is', null).order('creado')
  ]);
  const gotMap = {}; for (const d of dr || []) gotMap[d.personaje_id + '|' + d.item.toLowerCase()] = d;
  S.bis = { rows: rows || [], pjs: pjs || [], gotMap };
  // completar la pieza en filas viejas que no la tienen
  const fix = [];
  for (const pj of S.bis.pjs) {
    const mine = S.bis.rows.filter(r => r.personaje_id === pj.id); if (!mine.length || mine.every(r => r.slot)) continue;
    if (!(isAdmin() || S.mios.some(m => m.id === pj.id))) continue;
    const st = staticPlayers().find(x => sameName(x.n, pj.nombre));
    const infos = mine.map(r => { const sti = st?.items.find(i => i.n === r.item || tokenFor(i, pj.clase)?.name === r.item); return { r, slot: sti?.slot || itemInfo(r.item, r).slot, ench: sti?.ench } });
    const pcs = assignPieces(infos);
    for (const x of infos) if (!x.r.slot) { x.r.slot = pcs.get(x); x.r.ench = x.r.ench || x.ench || null; fix.push(x.r); }
  }
  for (const r of fix) await sb.from('bis').update({ slot: r.slot, ench: r.ench }).eq('id', r.id);
  window.YSIBISAPP.set(bisPlayers());
}
function bisPlayers() {
  const out = []; const usedStatic = new Set();
  for (const pj of S.bis.pjs) {
    const rows = S.bis.rows.filter(r => r.personaje_id === pj.id); if (!rows.length && !(pj.dueno && pj.principal)) continue;
    const st = staticPlayers().find(x => sameName(x.n, pj.nombre)); if (st) usedStatic.add(st.id);
    out.push({
      id: st ? st.id : 'pj-' + pj.id.slice(0, 8), pjId: pj.id, dueno: pj.dueno, sinCuenta: !pj.dueno, n: pj.nombre, cls: pj.clase, spec: pj.spec || '', rol: pj.rol, col: CC[pj.clase] || '#fff',
      items: rows.map(r => { const d = itemInfo(r.item, r); if (r.raid && r.raid !== 'otra') { d.raid = RAIDN[r.raid] || d.raid; d.boss = orderBoss(d.raid, r.boss || d.boss); } const gd = S.bis.gotMap[pj.id + '|' + r.item.toLowerCase()]; return { ...d, rid: r.id, piece: r.slot || null, ench: r.ench || d.ench || null, got: !!(gd || r.got), gotBy: gd ? 'drop' : r.got ? 'manual' : null, gotEv: gd?.eventos?.titulo || null }; })
    });
  }
  for (const st of staticPlayers()) if (!usedStatic.has(st.id) && !S.bis.pjs.some(pj => sameName(st.n, pj.nombre) && S.bis.rows.some(r => r.personaje_id === pj.id))) out.push({ ...st, sinCuenta: true });
  return out.sort((a, b) => a.n.localeCompare(b.n));
}
window.YSIBISEDIT = {
  can: p => !!p.pjId && (isAdmin() || S.mios.some(m => m.id === p.pjId)),
  open: id => openBisEditor(id),
  setGot: async (rid, val) => { const { error } = await sb.from('bis').update({ got: val }).eq('id', rid); if (error) { alert(error.message); return; } const cur = window.YSIBISAPP.cur(); await loadBis(); window.YSIBISAPP.go(cur); }
};
function candidates(piece, clase) {
  const out = new Map();
  for (const c of allCat()) for (const i of c.items) if (i[1] !== 'Fragmento' && piecesFor(i[1], clase).includes(piece) && canUse(clase, i[1], i[2])) out.set(i[0], { n: i[0], from: RAIDN[c.raid] + ' · ' + c.boss, info: [i[1], i[2]].filter(Boolean).join(' · ') });
  for (const p of staticPlayers()) for (const it of p.items) if (!out.has(it.n) && !it.tier && piecesFor(it.slot, clase).includes(piece) && canUse(clase, it.slot, it.typ)) out.set(it.n, { n: it.n, from: it.raid + ' · ' + it.boss, info: [it.slot, it.typ].filter(Boolean).join(' · ') });
  return [...out.values()].sort((a, b) => a.n.localeCompare(b.n));
}

function combo(input, list, items, onPick) {
  let act = -1, shown = [];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); act = -1; };
  const draw = () => {
    const q = norm(input.value.trim());
    shown = items.filter(x => !q || norm(x.n + ' ' + x.from).includes(q)).slice(0, 60);
    list.innerHTML = shown.length ? shown.map((x, k) => '<li role="option" data-k="' + k + '"' + (k === act ? ' class="on" aria-selected="true"' : '') + '><b>' + esc(x.n) + '</b><span>' + esc(x.from) + (x.info ? ' · ' + esc(x.info) : '') + '</span></li>').join('') : '<li class="none">Ningún ítem de este slot coincide</li>';
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const pick = k => { const x = shown[k]; if (!x) return; input.value = x.n; close(); onPick && onPick(); };
  input.addEventListener('focus', () => { act = -1; draw(); });
  input.addEventListener('input', () => { act = -1; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) draw(); act = Math.min(act + 1, shown.length - 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(act - 1, 0); draw(); }
    else if (e.key === 'Enter') { if (!list.hidden && act >= 0) { e.preventDefault(); pick(act); } }
    else if (e.key === 'Escape') close();
  });
  input.addEventListener('blur', () => setTimeout(close, 150));
  list.addEventListener('mousedown', e => { const li = e.target.closest('li[data-k]'); if (li) { e.preventDefault(); pick(+li.dataset.k); } });
}
function openBisEditor(id) {
  const p = window.YSIBISAPP.players().find(x => x.id === id); if (!p || !window.YSIBISEDIT.can(p)) return;
  const cur = Object.fromEntries(p.items.filter(i => i.piece).map(i => [i.piece, i]));
  const loose = p.items.filter(i => !i.piece);
  const el = document.getElementById('bis-main');
  el.innerHTML = '<div class="app bis-ed"><div class="row sp"><div><h3 style="margin:0">Editando la lista de <span style="color:' + p.col + '">' + esc(p.n) + '</span></h3><p class="mute small">Escribí en cada pieza: solo aparecen los ítems de ese slot que un ' + esc(p.cls) + ' puede usar.' + (isAdmin() ? ' Como admin también podés escribir uno que no esté cargado.' : '') + '</p></div><div class="row"><button class="btn pri" id="bised-save">Guardar</button><button class="btn" id="bised-cancel">Cancelar</button></div></div>'
    + (loose.length ? '<div class="msg small">Sin pieza asignada: ' + loose.map(i => esc(i.n)).join(', ') + '. Asignalos abajo o se van a borrar al guardar.</div>' : '')
    + '<div class="tw"><table><thead><tr><th>Pieza</th><th>Ítem</th><th>Sale de</th><th>Enchant</th><th></th></tr></thead><tbody>'
    + PIECES.map(pc => {  const it = cur[pc]; return '<tr data-piece="' + pc + '"><td>' + PIECE_ES[pc] + '</td><td class="cbw"><input class="bi" value="' + esc(it?.n || '') + '" placeholder="Buscar ítem…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-label="Ítem para ' + PIECE_ES[pc] + '"><ul class="cbl" role="listbox" hidden></ul></td><td class="small mute bf">' + esc(it ? it.raid + ' · ' + it.boss : '') + '</td><td><input class="be" value="' + esc(it?.ench || '') + '" placeholder="Opcional"></td><td><button class="btn sm" data-clear aria-label="Vaciar ' + PIECE_ES[pc] + '">×</button></td></tr>'; }).join('')
    + '</tbody></table></div><div id="bised-msg"></div></div>';
  const from = name => { const c = findItem(name); if (c) return RAIDN[c.raid] + ' · ' + c.boss; const d = staticDet(name); return d ? d.raid + ' · ' + d.boss : (name ? 'Fuera de las listas cargadas' : ''); };
  el.querySelectorAll('tr[data-piece]').forEach(tr => { const i = tr.querySelector('.bi'); combo(i, tr.querySelector('.cbl'), candidates(tr.dataset.piece, p.cls), () => i.oninput()); i.oninput = () => { const v = i.value.trim(); const okv = !v || candidates(tr.dataset.piece, p.cls).some(x => x.n.toLowerCase() === v.toLowerCase()); i.classList.toggle('bad', !okv); tr.querySelector('.bf').textContent = okv ? from(v) : (findItem(v) || staticDet(v) ? 'No va en este slot o tu clase no lo usa' : (isAdmin() ? 'No está cargado (se guarda igual)' : 'No está en las listas cargadas')); }; tr.querySelector('[data-clear]').onclick = () => { i.value = ''; tr.querySelector('.be').value = ''; i.oninput(); }; });
  document.getElementById('bised-cancel').onclick = () => window.YSIBISAPP.nav();
  document.getElementById('bised-save').onclick = async () => {
    const rows = []; const seen = new Set();
    for (const tr of el.querySelectorAll('tr[data-piece]')) {
      const n = tr.querySelector('.bi').value.trim(); if (!n) continue;
      const canon = findItem(n)?.it[0] || staticDet(n)?.n || n;
      const ok = candidates(tr.dataset.piece, p.cls).some(x => x.n.toLowerCase() === canon.toLowerCase());
      const known = !!(findItem(canon) || staticDet(canon));
      if (!ok && (known || !isAdmin())) return err(document.getElementById('bised-msg'), known ? canon + ' no va en ' + PIECE_ES[tr.dataset.piece] + ' o un ' + p.cls + ' no lo puede usar.' : canon + ' no está en las listas cargadas. Elegí uno de la lista o pedile a un officer que lo cargue.');
      if (seen.has(canon.toLowerCase())) return err(document.getElementById('bised-msg'), canon + ' está dos veces.');
      seen.add(canon.toLowerCase());
      const f = findItem(canon); const d = staticDet(canon);
      rows.push({ personaje_id: p.pjId, item: canon, raid: f ? f.raid : null, boss: f ? f.boss : d ? d.boss : null, slot: tr.dataset.piece, ench: tr.querySelector('.be').value.trim() || null });
    }
    const b = document.getElementById('bised-save'); b.disabled = true; b.textContent = 'Guardando…';
    const del = await sb.from('bis').delete().eq('personaje_id', p.pjId);
    if (del.error) { b.disabled = false; b.textContent = 'Guardar'; return err(document.getElementById('bised-msg'), del.error); }
    if (rows.length) { const ins = await sb.from('bis').insert(rows); if (ins.error) { b.disabled = false; b.textContent = 'Guardar'; return err(document.getElementById('bised-msg'), ins.error); } }
    await loadBis(); window.YSIBISAPP.go(p.id);
  };
}

/* ---------- eventos ---------- */
const coreN = id => S.cores.find(c => c.id === id)?.nombre || 'Toda la guild';
function evForm(ev) {
  ev = ev || {}; const def = new Date(); def.setDate(def.getDate() + 1); def.setHours(21, 0, 0, 0);
  return '<form id="evf" class="frm"><label>Título<input name="titulo" required maxlength="80" value="' + esc(ev.titulo || '') + '" placeholder="Hyjal semana 3"></label>'
    + '<label>Raid<select name="raid">' + Object.entries(RAIDS).map(([k, r]) => '<option value="' + k + '"' + (k === ev.raid ? ' selected' : '') + '>' + r.n + '</option>').join('') + '</select></label>'
    + '<label>Core<select name="core"><option value="">Toda la guild</option>' + S.cores.map(c => '<option value="' + c.id + '"' + (c.id === ev.core_id ? ' selected' : '') + '>' + esc(c.nombre) + '</option>').join('') + '</select></label>'
    + '<label>Fecha y hora (tu horario)<input type="datetime-local" name="inicio" required value="' + toLocalInput(ev.inicio || def) + '"></label>'
    + '<label class="full">Notas<textarea name="notas" maxlength="1000">' + esc(ev.notas || '') + '</textarea></label>'
    + '<div class="row full"><button class="btn pri">' + (ev.id ? 'Guardar cambios' : 'Crear evento') + '</button><button type="button" class="btn" id="evcancel">Cancelar</button></div></form><div id="evmsg"></div>';
}
const evData = f => ({ titulo: f.titulo.value.trim(), raid: f.raid.value, core_id: f.core.value || null, inicio: new Date(f.inicio.value).toISOString(), notas: f.notas.value.trim() || null });

async function renderEventos() {
  const w = $('#evw');
  if (!isMiembro()) { w.innerHTML = '<h1>Eventos</h1><div class="msg">Tu cuenta está esperando que un officer la apruebe. Cuando te aprueben vas a poder anotarte acá.</div>'; return; }
  if (S.evId) return renderEvento(S.evId);
  w.innerHTML = '<div class="row sp"><div><h1>Eventos</h1><p class="mute">Anotate a las raids y mirá qué cayó en cada una.</p></div>' + (isOfficer() ? '<button class="btn pri" id="evnew">Nuevo evento</button>' : '') + '</div><div id="evformw"></div>'
    + '<div class="tabs" role="tablist">' + [['prox', 'Próximos'], ['pas', 'Pasados'], ['hist', 'Historial de loot']].map(([k, n]) => '<button role="tab" data-evtab="' + k + '" aria-selected="' + (S.evTab === k) + '">' + n + '</button>').join('') + '</div><div id="evlist"><p class="mute">Cargando…</p></div>';
  w.onclick = e => {
    const t = e.target.closest('[data-evtab],[data-ev],#evnew'); if (!t) return;
    if (t.id === 'evnew') { $('#evformw').innerHTML = '<div class="pnl">' + evForm() + '</div>'; wireEvForm(); return; }
    if (t.dataset.evtab) { S.evTab = t.dataset.evtab; renderEventos(); return; }
    if (t.dataset.ev) { S.evId = t.dataset.ev; renderEvento(S.evId); window.scrollTo(0, 0); }
  };
  if (S.evTab === 'hist') return renderHist();
  const now = new Date(Date.now() - 6 * 3600e3).toISOString();
  let q = sb.from('eventos').select('*, inscripciones(estado, rol)');
  q = S.evTab === 'prox' ? q.gte('inicio', now).order('inicio') : q.lt('inicio', now).order('inicio', { ascending: false }).limit(60);
  const { data, error } = await q; if (error) return err($('#evlist'), error);
  $('#evlist').innerHTML = data.length ? '<div class="evs">' + data.map(ev => {
    const a = ev.inscripciones.filter(i => i.estado === 'anotado'), n = r => a.filter(i => i.rol === r).length;
    return '<button class="ev" data-ev="' + ev.id + '" style="--c:' + RAIDS[ev.raid]?.c + '">' + (RAIDS[ev.raid]?.img ? '<span class="evimg" style="background-image:url(' + RAIDS[ev.raid].img + ')"></span>' : '') + '<b>' + esc(ev.titulo) + '</b><span class="mute">' + (RAIDS[ev.raid]?.n || ev.raid) + ' · ' + esc(coreN(ev.core_id)) + '</span><span>' + fdt(ev.inicio) + (ev.cerrado ? ' <span class="tag">Cerrado</span>' : '') + '</span><span class="cnt"><span>' + n('tank') + ' tanques</span><span>' + n('healer') + ' healers</span><span>' + n('dps') + ' DPS</span><span class="mute">' + ev.inscripciones.filter(i => i.estado === 'tentativo').length + ' tent.</span></span></button>';
  }).join('') + '</div>' : '<div class="empty">' + (S.evTab === 'prox' ? 'No hay eventos próximos.' : 'Todavía no hay eventos pasados.') + '</div>';
}
function wireEvForm(ev) {
  $('#evcancel').onclick = () => ev ? renderEvento(ev.id) : ($('#evformw').innerHTML = '');
  $('#evf').onsubmit = async e => {
    e.preventDefault(); const d = evData(e.target); if (!d.titulo) return;
    const r = ev ? await sb.from('eventos').update(d).eq('id', ev.id) : await sb.from('eventos').insert(d).select().single();
    if (r.error) return err($('#evmsg'), r.error);
    S.evId = ev ? ev.id : r.data.id; renderEvento(S.evId);
  };
}

async function renderEvento(id) {
  const w = $('#evw'); YSIS.hash('evento-' + id); if (!w.children.length) w.innerHTML = '<p class="mute">Cargando…</p>';
  const [{ data: ev, error }, { data: ins }, { data: drops }, { data: pjs }, { data: invs }, { data: bisRows }] = await Promise.all([
    sb.from('eventos').select('*').eq('id', id).single(),
    sb.from('inscripciones').select('*, personajes(*)').eq('evento_id', id),
    sb.from('drops').select('*, personajes(nombre, clase)').eq('evento_id', id).order('creado'),
    sb.from('personajes').select('id, nombre, clase, rol, core_id').order('nombre'),
    sb.from('evento_invitados').select('*').eq('evento_id', id).order('creado'),
    sb.from('bis').select('personaje_id, item, got')
  ]);
  const { data: allDr } = await sb.from('drops').select('personaje_id, item').not('personaje_id', 'is', null);
  if (error) return err(w, error);
  const BISALL = bisIndex(pjs || [], bisRows || []);
  const tengo = new Set((allDr || []).map(d => d.personaje_id + '|' + d.item.toLowerCase()));
  const BIS = bisIndex(pjs || [], (bisRows || []).filter(r => !r.got && !tengo.has(r.personaje_id + '|' + r.item.toLowerCase())));
  for (const r of bisRows || []) if (r.got || tengo.has(r.personaje_id + '|' + r.item.toLowerCase())) { const k = r.item.toLowerCase(); if (BIS[k]) BIS[k].delete(r.personaje_id); }
  const pjById = Object.fromEntries((pjs || []).map(p => [p.id, p]));
  const cat = catOf(ev.raid);
  const R = RAIDS[ev.raid] || RAIDS.otra;
  const inv = invs || [];
  // +1 de esta raid: cada raid arranca con todos en +0; solo suma MS
  const key = d => d.personaje_id ? 'p:' + d.personaje_id : d.invitado && d.invitado !== 'Invitado' ? 'i:' + d.invitado.toLowerCase() : null;
  const plus = {}; for (const d of drops) if (d.tipo === 'MS' && key(d)) plus[key(d)] = (plus[key(d)] || 0) + 1;
  const pp = k => plus[k] || 0;
  // En la guild no hay +1: solo se usa cuando la raid lleva pugs (invitados)
  const conPug = inv.length > 0 || drops.some(d => d.invitado);
  const pt = k => conPug ? ' (+' + pp(k) + ')' : '';
  const pm = k => conPug ? ' <span class="mute">+' + pp(k) + '</span>' : '';
  const badge = k => conPug ? '<span class="tag' + (pp(k) ? ' warn' : '') + '" title="+1 de esta raid (hay pugs)">+' + pp(k) + '</span>' : '';
  const mine = ins.filter(i => S.mios.some(p => p.id === i.personaje_id));
  const cur = mine[0]; const selPj = cur?.personaje_id || (S.mios.find(p => p.principal) || S.mios[0]).id;
  const by = (est, rol) => ins.filter(i => i.estado === est && (!rol || (i.rol || i.personajes.rol) === rol));
  const li = i => '<li><span>' + pjh(i.personajes) + ' <span class="mute small">' + esc(i.personajes.spec || '') + (i.nota ? ' · ' + esc(i.nota) : '') + '</span></span><span class="row">' + (i.estado === 'anotado' ? badge('p:' + i.personaje_id) : '') + (isOfficer() ? '<button class="btn sm dan" data-insdel="' + i.personaje_id + '" aria-label="Quitar">×</button>' : '') + '</span></li>';
  const ili = g => '<li><span>' + pjh(g) + ' <span class="tag">Invitado</span> <span class="mute small">' + esc(g.nota || '') + '</span></span><span class="row">' + badge('i:' + g.nombre.toLowerCase()) + (isAdmin() ? '<button class="btn sm dan" data-invdel="' + g.id + '" aria-label="Quitar invitado">×</button>' : '') + '</span></li>';
  const invR = r => inv.filter(g => g.rol === r);
  const total = by('anotado').length + inv.length;
  const order = [...new Set([...R.b, ...drops.map(d => d.boss)])];
  const who = d => d.personaje_id ? pjh(d.personajes) : d.invitado ? pjh({ nombre: d.invitado, clase: inv.find(g => g.nombre.toLowerCase() === d.invitado.toLowerCase())?.clase }) + ' <span class="mute small">(inv.)</span>' : '<span class="mute">—</span>';
  w.innerHTML = '<button class="btn sm" id="evback">← Eventos</button>'
    + (R.img ? '<div class="evban" style="--c:' + R.c + ';background-image:url(' + R.img + ')"><span>' + R.n + '</span></div>' : '')
    + '<div class="row sp" style="margin-top:12px"><div><h1>' + esc(ev.titulo) + '</h1><p class="mute">' + R.n + ' · ' + esc(coreN(ev.core_id)) + ' · ' + fdt(ev.inicio) + (ev.cerrado ? ' · <span class="tag">Cerrado</span>' : '') + '</p></div>'
    + (isOfficer() ? '<div class="row"><button class="btn" id="eved">Editar</button><button class="btn" id="evclose">' + (ev.cerrado ? 'Reabrir' : 'Cerrar inscripciones') + '</button><button class="btn dan" id="evdel">Borrar</button></div>' : '') + '</div>'
    + (ev.notas ? '<div class="pnl" style="white-space:pre-wrap">' + esc(ev.notas) + '</div>' : '') + '<div id="evformw"></div>'
    + '<h2>Mi inscripción</h2>' + (ev.cerrado && !isOfficer() ? '<p class="mute">Las inscripciones están cerradas.' + (cur ? ' Estás como <b>' + EST[cur.estado][0] + '</b>.' : '') + '</p>' :
      '<div class="pnl"><form id="insf" class="frm"><label>Personaje<select name="pj">' + S.mios.map(p => '<option value="' + p.id + '"' + (p.id === selPj ? ' selected' : '') + '>' + esc(p.nombre) + ' (' + esc(p.spec) + ')</option>').join('') + '</select></label>'
      + '<label>Rol en esta raid<select name="rol">' + Object.entries(ROL).map(([k, v]) => '<option value="' + k + '"' + (k === (cur?.rol || S.mios.find(p => p.id === selPj)?.rol) ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>'
      + '<label class="full">Nota (opcional)<input name="nota" maxlength="120" value="' + esc(cur?.nota || '') + '" placeholder="Llego 15 min tarde"></label>'
      + '<div class="row full">' + Object.entries(EST).map(([k, [n]]) => '<button class="btn' + (k === 'anotado' ? ' pri' : '') + '" name="est" value="' + k + '"' + (cur?.estado === k ? ' aria-pressed="true"' : '') + '>' + n + '</button>').join('') + (cur ? '<span class="mute small">Ahora: <b>' + EST[cur.estado][0] + '</b> con ' + esc(cur.personajes.nombre) + '</span>' : '') + '</div></form><div id="insmsg"></div></div>')
    + '<h2>Anotados (' + total + ')' + (inv.length ? ' <span class="mute small">' + inv.length + ' invitado' + (inv.length > 1 ? 's' : '') + '</span>' : '') + '</h2><p class="mute small">' + (conPug ? 'Hay pugs: se usa <b>+1</b>. El número al lado de cada uno es su +1 de esta raid; solo suma lo que gana para MS y arranca en +0.' : 'Raid de guild: sin +1. El loot va <b>MS → OS (si lo usa en algún boss) → DE para el banco</b>.') + '</p>'
    + '<div class="roster">' + ['tank', 'healer', 'dps'].map(r => '<div class="pnl"><h3>' + ROL[r] + ' · ' + (by('anotado', r).length + invR(r).length) + '</h3><ul>' + by('anotado', r).map(li).join('') + invR(r).map(ili).join('') + '</ul></div>').join('') + '</div>'
    + (isAdmin() ? '<div class="pnl"><h3>Agregar invitado</h3><form id="invf" class="frm"><label>Nombre<input name="nombre" required maxlength="24" autocomplete="off"></label><label>Clase<select name="clase">' + Object.keys(SPECS).map(c => '<option>' + c + '</option>').join('') + '</select></label><label>Rol<select name="rol">' + Object.entries(ROL).map(([k, v]) => '<option value="' + k + '"' + (k === 'dps' ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label><label>Nota<input name="nota" maxlength="80" placeholder="Pug de otra guild"></label><div class="row full"><button class="btn pri">Agregar invitado</button></div></form><div id="invmsg"></div></div>' : '')
    + (by('tentativo').length ? '<h3>Tentativos</h3><div class="roster"><ul>' + by('tentativo').map(li).join('') + '</ul></div>' : '')
    + (by('no').length ? '<h3 style="margin-top:14px">No van</h3><div class="roster"><ul>' + by('no').map(li).join('') + '</ul></div>' : '')
    + '<h2>Loot</h2>' + (isOfficer() ? '<div class="pnl"><form id="dropf" class="frm">'
      + (cat ? '<label>Boss<select name="boss">' + R.b.map(b => '<option' + (b === S.lastBoss ? ' selected' : '') + '>' + esc(b) + '</option>').join('') + (R.b.includes('Trash') ? '' : '<option>Trash</option>') + '</select></label>'
        : '<label>Boss<input name="boss" list="bosslist" required value="' + esc(S.lastBoss || R.b[0] || '') + '"><datalist id="bosslist">' + R.b.map(b => '<option value="' + esc(b) + '">').join('') + '</datalist></label>')
      + '<label>Item' + (cat ? '<input type="hidden" name="itemsel"><div class="ipk"><button type="button" class="ipk-btn" aria-haspopup="listbox" aria-expanded="false"></button><div class="ipk-pop" hidden><input class="ipk-q" placeholder="Buscar ítem…" autocomplete="off" spellcheck="false" aria-label="Buscar ítem"><div class="ipk-list" role="listbox"></div></div></div>' : '') + '<input name="item" maxlength="80" placeholder="Nombre del item"' + (cat ? ' hidden' : ' required') + '></label>'
      + '<label>Se lo llevó<select name="pj"></select><input name="invn" maxlength="24" placeholder="Nombre del invitado" hidden></label>'
      + '<label>Tipo<select name="tipo"><option>MS</option><option>OS</option><option value="libre">Libre</option><option>DE</option><option value="banco">Banco</option></select></label>'
      + '<div id="bisbox" class="full small"></div>'
      + '<div class="row full"><button class="btn pri">Agregar drop</button>' + (cat ? '<span class="mute small">★ = alguien de la guild lo tiene en su BiS' + (conPug ? ' · (+N) = su +1 en esta raid' : '') + '</span>' : '') + '</div></form><div id="dropmsg"></div></div>' : '')
    + (drops.length ? order.filter(b => drops.some(d => d.boss === b)).map(b => '<div class="pnl"><h3>' + esc(b) + '</h3>' + drops.filter(d => d.boss === b).map(d => '<div class="drop"><span>' + (d.personaje_id && bisOf(BISALL, d.item).has(d.personaje_id) ? '<span class="star" title="Lo tenía en su BiS: queda marcado como conseguido">★</span> ' : '') + esc(d.item) + '</span><span>' + who(d) + '</span><span class="tag">' + esc(d.tipo) + '</span>' + (isOfficer() ? '<button class="btn sm dan" data-dropdel="' + d.id + '" aria-label="Borrar drop">×</button>' : '<span></span>') + '</div>').join('') + '</div>').join('') : '<div class="empty">Todavía no se cargó loot para este evento.</div>');

  $('#evback').onclick = () => { S.evId = null; YSIS.hash('eventos'); renderEventos(); window.scrollTo(0, 0); };
  const invf = $('#invf');
  if (invf) invf.onsubmit = async e => {
    e.preventDefault(); const n = invf.nombre.value.replace(/\s+/g, ' ').trim().slice(0, 24); if (n.length < 2) return;
    const { error } = await sb.from('evento_invitados').insert({ evento_id: id, nombre: n, clase: invf.clase.value, rol: invf.rol.value, nota: invf.nota.value.trim() || null });
    if (error) return err($('#invmsg'), /duplicate|unique/i.test(error.message) ? 'Ese invitado ya está en el evento.' : error); renderEvento(id);
  };
  if (isOfficer()) {
    $('#eved').onclick = () => { $('#evformw').innerHTML = '<div class="pnl">' + evForm(ev) + '</div>'; wireEvForm(ev); };
    $('#evclose').onclick = async () => { await sb.from('eventos').update({ cerrado: !ev.cerrado }).eq('id', id); renderEvento(id); };
    $('#evdel').onclick = async () => { if (!confirm('¿Borrar el evento con sus inscripciones y su loot?')) return; await sb.from('eventos').delete().eq('id', id); S.evId = null; renderEventos(); };
    const f = $('#dropf');
    const anot = by('anotado');
    let noCat = !cat;
    const curItem = () => !noCat && f.itemsel.value && f.itemsel.value !== '__otro' ? f.itemsel.value : f.item.value;
    const fillPj = () => {
      const item = curItem();
      const bs = [...bisOf(BIS, item)].map(pid => pjById[pid]).filter(Boolean).sort((a, b) => pp('p:' + a.id) - pp('p:' + b.id));
      const keep = f.pj.value;
      const opt = p => '<option value="p:' + p.id + '">' + esc(p.nombre) + pt('p:' + p.id) + '</option>';
      const anotPjs = anot.map(i => pjById[i.personaje_id] || i.personajes);
      f.pj.innerHTML = '<option value="">Nadie (DE / banco)</option>' + (bs.length ? '<optgroup label="★ Lo tienen en BiS">' + bs.map(opt).join('') + '</optgroup>' : '')
        + '<optgroup label="Anotados">' + anotPjs.map(opt).join('') + '</optgroup>'
        + '<optgroup label="Invitados">' + inv.map(g => '<option value="i:' + esc(g.nombre) + '">' + esc(g.nombre) + pt('i:' + g.nombre.toLowerCase()) + '</option>').join('') + '<option value="__invanon">Invitado (sin nombre)</option><option value="__inv">Invitado (escribir nombre)…</option></optgroup>'
        + '<optgroup label="Todos">' + pjs.filter(p => !anotPjs.some(a => a.id === p.id)).map(opt).join('') + '</optgroup>';
      if (keep && [...f.pj.options].some(o => o.value === keep)) f.pj.value = keep; else if (bs.length) f.pj.value = 'p:' + bs[0].id;
      f.invn.hidden = f.pj.value !== '__inv'; f.invn.required = f.pj.value === '__inv';
      $('#bisbox').innerHTML = item ? (bs.length ? '<span class="star">★</span> En BiS de: ' + bs.map(p => pjh(p) + pm('p:' + p.id)).join(' · ') + (bs.some(p => anot.some(i => i.personaje_id === p.id)) ? '' : ' <span class="mute">(ninguno anotado en este evento)</span>') : '<span class="mute">Nadie lo tiene en su BiS.</span>') : '';
    };
    f.pj.onchange = () => { const o = f.pj.value === '__inv'; f.invn.hidden = !o; f.invn.required = o; if (o) f.invn.focus(); };
    const ipk = f.querySelector('.ipk'), ibtn = f.querySelector('.ipk-btn'), ipop = f.querySelector('.ipk-pop'), iq = f.querySelector('.ipk-q'), ilist = f.querySelector('.ipk-list');
    let curItems = [];
    const whoHas = n => [...bisOf(BIS, n)].map(pid => pjById[pid]).filter(Boolean).sort((a, b) => pp('p:' + a.id) - pp('p:' + b.id));
    const clsU = p => '<span class="cl" style="color:' + (CC[p.clase] || '#fff') + '">' + esc(p.nombre) + '</span>';
    const label = () => {
      const v = f.itemsel.value;
      if (v === '__otro') { ibtn.innerHTML = '<span class="ipk-n">Otro (escribir)…</span><span class="ipk-car">▾</span>'; return; }
      const i = curItems.find(x => x[0] === v); if (!i) { ibtn.innerHTML = '<span class="ipk-n mute">Elegí un ítem</span><span class="ipk-car">▾</span>'; return; }
      const w = whoHas(i[0]);
      ibtn.innerHTML = '<span class="ipk-n">' + esc(i[0]) + '</span>' + (w.length ? '<span class="ipk-bis">★ BiS</span>' : '') + '<span class="ipk-car">▾</span>';
    };
    const row = (i, k) => { const w = whoHas(i[0]); return '<button type="button" role="option" class="ipk-o' + (w.length ? ' bis' : '') + (f.itemsel.value === i[0] ? ' on' : '') + '" data-v="' + esc(i[0]) + '"><span class="ipk-l"><b>' + esc(i[0]) + '</b><small>' + esc([i[1], i[2]].filter(Boolean).join(' · ')) + '</small></span>' + (w.length ? '<span class="ipk-who"><span class="ipk-bis">★ BiS</span> ' + w.map(p => clsU(p) + pm('p:' + p.id)).join(', ') + '</span>' : '') + '</button>'; };
    const drawList = () => {
      const q = iq.value.trim().toLowerCase();
      const its = curItems.filter(i => !q || (i[0] + ' ' + i[1] + ' ' + i[2]).toLowerCase().includes(q));
      const yes = its.filter(i => bisOf(BIS, i[0]).size), no = its.filter(i => !bisOf(BIS, i[0]).size);
      ilist.innerHTML = (yes.length ? '<div class="ipk-g">En la lista de BiS de alguien</div>' + yes.map(row).join('') : '') + (no.length ? '<div class="ipk-g">' + (yes.length ? 'Resto del loot' : 'Loot') + '</div>' + no.map(row).join('') : '') + '<button type="button" role="option" class="ipk-o" data-v="__otro"><span class="ipk-l"><b>Otro…</b><small>Escribir un ítem que no está en la lista</small></span></button>';
    };
    const openI = o => { ipop.hidden = !o; ibtn.setAttribute('aria-expanded', String(o)); if (o) { iq.value = ''; drawList(); iq.focus(); } };
    const pickI = v => { f.itemsel.value = v; const o = v === '__otro'; f.item.hidden = !o; f.item.required = o; label(); openI(false); if (o) f.item.focus(); fillPj(); };
    if (ipk) {
      ibtn.onclick = () => openI(ipop.hidden);
      iq.oninput = drawList;
      iq.onkeydown = e => { if (e.key === 'Escape') { openI(false); ibtn.focus(); } if (e.key === 'ArrowDown') { e.preventDefault(); ilist.querySelector('.ipk-o')?.focus(); } if (e.key === 'Enter') { e.preventDefault(); const b = ilist.querySelector('.ipk-o'); if (b) pickI(b.dataset.v); } };
      ilist.onkeydown = e => { const os = [...ilist.querySelectorAll('.ipk-o')]; const k = os.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (os[k + 1] || os[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); k <= 0 ? iq.focus() : os[k - 1].focus(); } else if (e.key === 'Escape') { openI(false); ibtn.focus(); } };
      ilist.onclick = e => { const b = e.target.closest('.ipk-o'); if (b) pickI(b.dataset.v); };
      document.addEventListener('mousedown', e => { if (!ipop.hidden && !e.target.closest('.ipk')) openI(false); });
    }
    const fillItems = () => {
      const c = cat.find(x => sameBoss(x[0], f.boss.value) && (x[0] === f.boss.value || x[0] !== 'Trash'));
      if (!c) { noCat = true; ipk.hidden = true; f.itemsel.value = ''; f.item.hidden = false; f.item.required = true; f.item.value = ''; fillPj(); return; }
      noCat = false; ipk.hidden = false; curItems = c[1];
      const first = c[1].find(i => bisOf(BIS, i[0]).size) || c[1][0];
      f.itemsel.value = first ? first[0] : ''; f.item.hidden = true; f.item.required = false; label(); fillPj();
    };
    if (cat) {
      f.boss.onchange = fillItems;
      f.item.oninput = fillPj; fillItems();
    } else { f.item.oninput = fillPj; fillPj(); }
    f.onsubmit = async e => {
      e.preventDefault(); S.lastBoss = f.boss.value.trim();
      const item = (curItem() || '').trim(); if (!item) return;
      const v = f.pj.value; let personaje_id = null, invitado = null;
      if (v.startsWith('p:')) personaje_id = v.slice(2);
      else if (v.startsWith('i:')) invitado = v.slice(2);
      else if (v === '__invanon') invitado = 'Invitado';
      else if (v === '__inv') { invitado = f.invn.value.replace(/\s+/g, ' ').trim().slice(0, 24); if (!invitado) return; }
      const { error } = await sb.from('drops').insert({ evento_id: id, boss: S.lastBoss, item, personaje_id, invitado, tipo: f.tipo.value });
      if (error) return err($('#dropmsg'), error); renderEvento(id);
    };
  }
  const insf = $('#insf');
  if (insf) {
    insf.pj.onchange = () => { insf.rol.value = S.mios.find(p => p.id === insf.pj.value)?.rol || 'dps'; };
    insf.onsubmit = async e => {
      e.preventDefault(); const est = e.submitter?.value || 'anotado';
      const others = mine.filter(i => i.personaje_id !== insf.pj.value).map(i => i.personaje_id);
      if (others.length) await sb.from('inscripciones').delete().eq('evento_id', id).in('personaje_id', others);
      const { error } = await sb.from('inscripciones').upsert({ evento_id: id, personaje_id: insf.pj.value, estado: est, rol: insf.rol.value, nota: insf.nota.value.trim() || null, actualizado: new Date().toISOString() });
      if (error) return err($('#insmsg'), error); renderEvento(id);
    };
  }
  w.onclick = async e => {
    const t = e.target.closest('[data-insdel],[data-dropdel],[data-invdel]'); if (!t) return;
    if (t.dataset.insdel) await sb.from('inscripciones').delete().eq('evento_id', id).eq('personaje_id', t.dataset.insdel);
    if (t.dataset.dropdel) await sb.from('drops').delete().eq('id', t.dataset.dropdel);
    if (t.dataset.invdel) await sb.from('evento_invitados').delete().eq('id', t.dataset.invdel);
    renderEvento(id);
  };
}

async function renderHist() {
  const el = $('#evlist');
  const [{ data, error }, { data: plus }, { data: pjs }] = await Promise.all([
    sb.from('drops').select('*, personajes(nombre, clase), eventos(titulo, raid, inicio, core_id)').order('creado', { ascending: false }).limit(1000),
    sb.from('loot_mas_uno').select('*'),
    sb.from('personajes').select('id, nombre, clase')
  ]);
  if (error) return err(el, error);
  const pm = Object.fromEntries(pjs.map(p => [p.id, p]));
  const top = (plus || []).filter(p => pm[p.personaje_id]).sort((a, b) => b.ms - a.ms || b.total - a.total);
  el.innerHTML = '<div class="pnl"><div class="frm"><label>Jugador<input id="hq" placeholder="Nombre"></label><label>Raid<select id="hr"><option value="">Todas</option>' + Object.entries(RAIDS).map(([k, r]) => '<option value="' + k + '">' + r.n + '</option>').join('') + '</select></label><label>Core<select id="hc"><option value="">Todos</option>' + S.cores.map(c => '<option value="' + c.id + '">' + esc(c.nombre) + '</option>').join('') + '</select></label><label>Boss o item<input id="hb" placeholder="Buscar"></label></div></div><div class="tw"><table><thead><tr><th>Fecha</th><th>Evento</th><th>Boss</th><th>Item</th><th>Jugador</th><th>Tipo</th></tr></thead><tbody id="hbody"></tbody></table></div>'
    + '<h2>Items ganados por jugador (todas las raids)</h2><p class="mute small">Total histórico de ítems ganados. El +1 solo se usa en raids con pugs.</p><div class="tw"><table><thead><tr><th>Jugador</th><th>MS</th><th>Total</th><th>Último</th></tr></thead><tbody>' + top.map(p => '<tr><td>' + pjh(pm[p.personaje_id]) + '</td><td><b>' + p.ms + '</b></td><td>' + p.total + '</td><td>' + fdts(p.ultimo) + '</td></tr>').join('') + '</tbody></table></div>';
  const draw = () => {
    const q = $('#hq').value.toLowerCase(), r = $('#hr').value, c = $('#hc').value, b = $('#hb').value.toLowerCase();
    const rows = data.filter(d => (!q || (d.personajes?.nombre || d.invitado || '').toLowerCase().includes(q)) && (!r || d.eventos?.raid === r) && (!c || d.eventos?.core_id === c) && (!b || (d.boss + ' ' + d.item).toLowerCase().includes(b)));
    $('#hbody').innerHTML = rows.map(d => '<tr><td>' + fdts(d.eventos?.inicio || d.creado) + '</td><td>' + esc(d.eventos?.titulo) + '</td><td>' + esc(d.boss) + '</td><td>' + esc(d.item) + '</td><td>' + (d.personaje_id ? pjh(d.personajes) : d.invitado ? esc(d.invitado) + ' <span class="mute small">(inv.)</span>' : '<span class="mute">—</span>') + '</td><td><span class="tag">' + esc(d.tipo) + '</span></td></tr>').join('') || '<tr><td colspan="6" class="mute">Sin resultados.</td></tr>';
  };
  for (const i of ['#hq', '#hr', '#hc', '#hb']) $(i).oninput = draw; draw();
}

/* ---------- officers ---------- */
async function renderOfficers() {
  const w = $('#ofw'); if (!isOfficer()) { w.innerHTML = ''; return; }
  w.style.minHeight = w.offsetHeight + 'px'; setTimeout(() => { w.style.minHeight = ''; }, 1500);
  w.innerHTML = '<h1>Officers</h1><p class="mute">Solo lo ven officers y admins.</p><div class="tabs" role="tablist">' + [['cuentas', 'Cuentas'], ['cores', 'Cores'], ['notas', 'Notas'], ['ingresos', 'Ingresos'], ['registro', 'Registro']].map(([k, n]) => '<button role="tab" data-oftab="' + k + '" aria-selected="' + (S.ofTab === k) + '">' + n + '</button>').join('') + '</div><div id="ofb"><p class="mute">Cargando…</p></div>';
  YSIS.hash('officers-' + S.ofTab);
  w.onclick = e => { const t = e.target.closest('[data-oftab]'); if (t) { S.ofTab = t.dataset.oftab; renderOfficers(); } };
  ({ cuentas: ofCuentas, cores: ofCores, notas: ofNotas, ingresos: ofIngresos, registro: ofRegistro })[S.ofTab]();
}
async function ofCuentas() {
  const el = $('#ofb');
  const [{ data: per, error }, { data: pjs }] = await Promise.all([sb.from('perfiles').select('*').order('creado'), sb.from('personajes').select('*').order('principal', { ascending: false })]);
  if (error) return err(el, error);
  const ord = { pendiente: 0, admin: 1, officer: 2, raider: 3 };
  per.sort((a, b) => ord[a.rango] - ord[b.rango]);
  el.innerHTML = (per.some(p => p.rango === 'pendiente') ? '<div class="msg">Hay cuentas pendientes de aprobar: pasalas a <b>Raider</b> para que puedan anotarse.</div>' : '')
    + '<div class="tw"><table><thead><tr><th>Discord</th><th>Personajes</th><th>Rango</th><th>Alta</th></tr></thead><tbody>' + per.map(p => '<tr><td>' + esc(p.discord_nombre) + '</td><td>' + pjs.filter(x => x.dueno === p.id).map(x => pjh(x) + ' <span class="mute small">' + esc(x.spec) + '</span>').join('<br>') + '</td><td>'
      + (isAdmin() && p.id !== S.user.id ? '<select data-rango="' + p.id + '" aria-label="Rango de ' + esc(p.discord_nombre) + '">' + Object.entries(RANGO).map(([k, v]) => '<option value="' + k + '"' + (k === p.rango ? ' selected' : '') + '>' + v + '</option>').join('') + '</select>' : '<span class="tag">' + RANGO[p.rango] + '</span>')
      + '</td><td class="small mute">' + fdts(p.creado) + '</td></tr>').join('') + '</tbody></table></div>' + (isAdmin() ? '' : '<p class="mute small">Los rangos solo los cambia un admin.</p>') + '<div id="ofmsg"></div>';
  const sueltos = pjs.filter(x => !x.dueno);
  if (sueltos.length) el.insertAdjacentHTML('beforeend', '<h2>Personajes sin cuenta</h2><p class="mute small">Se crean para guardar listas de BiS de quien todavía no entró a la web. Cuando el jugador entra y carga un personaje con el mismo nombre, pasa a ser suyo solo. También podés asignarlo a mano.</p><div class="tw"><table><thead><tr><th>Personaje</th><th>Spec</th><th>Asignar a</th><th></th></tr></thead><tbody>' + sueltos.map(x => '<tr><td>' + pjh(x) + '</td><td>' + esc(x.spec || '') + '</td><td>' + (isAdmin() ? '<select data-asignar="' + x.id + '" aria-label="Asignar ' + esc(x.nombre) + ' a una cuenta"><option value="">Sin cuenta</option>' + per.map(pf => '<option value="' + pf.id + '">' + esc(pf.discord_nombre) + '</option>').join('') + '</select>' : '—') + '</td><td>' + (isAdmin() ? '<button class="btn sm dan" data-pjsuelto="' + x.id + '">Borrar</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>');
  el.onclick = async e => { const b = e.target.closest('[data-pjsuelto]'); if (!b || !confirm('¿Borrar este personaje y su lista de BiS?')) return; await sb.from('personajes').delete().eq('id', b.dataset.pjsuelto); ofCuentas(); };
  el.onchange = async e => {
    const asg = e.target.closest('[data-asignar]');
    if (asg) { if (!asg.value) return; const { error } = await sb.from('personajes').update({ dueno: asg.value }).eq('id', asg.dataset.asignar); if (error) return err($('#ofmsg'), error); return ofCuentas(); }
    const s = e.target.closest('[data-rango]'); if (!s) return; const { error } = await sb.from('perfiles').update({ rango: s.value }).eq('id', s.dataset.rango); if (error) return err($('#ofmsg'), error); ofCuentas(); };
}
async function ofCores() {
  const el = $('#ofb');
  const [{ data: cores }, { data: pjs }] = await Promise.all([sb.from('cores').select('*').order('nombre'), sb.from('personajes').select('*').order('nombre')]);
  S.cores = cores || [];
  el.innerHTML = '<div class="pnl"><form id="coref" class="frm"><label>Nuevo core<input name="n" required maxlength="40" placeholder="Core 1"></label><label>Descripción<input name="d" maxlength="120" placeholder="Hyjal 20 · miércoles"></label><div class="row"><button class="btn pri">Crear core</button></div></form><div id="coremsg"></div></div>'
    + '<div class="roster">' + S.cores.map(c => { const m = pjs.filter(p => p.core_id === c.id); return '<div class="pnl"><div class="row sp"><h3>' + esc(c.nombre) + ' · ' + m.length + '</h3><button class="btn sm dan" data-coredel="' + c.id + '">Borrar</button></div><p class="mute small">' + esc(c.descripcion || '') + '</p><p class="small">' + ['tank', 'healer', 'dps'].map(r => m.filter(p => p.rol === r).length + ' ' + ROL[r]).join(' · ') + '</p><ul>' + m.map(p => '<li>' + pjh(p) + '<span class="mute small">' + esc(p.spec) + '</span></li>').join('') + '</ul></div>'; }).join('') + '</div>'
    + '<h2>Asignar personajes a cores</h2><div class="tw"><table><thead><tr><th>Personaje</th><th>Spec</th><th>Rol</th><th>Core</th></tr></thead><tbody>' + pjs.map(p => '<tr><td>' + pjh(p) + '</td><td>' + esc(p.spec) + '</td><td>' + ROL[p.rol] + '</td><td><select data-pjcore="' + p.id + '" aria-label="Core de ' + esc(p.nombre) + '"><option value="">Sin core</option>' + S.cores.map(c => '<option value="' + c.id + '"' + (c.id === p.core_id ? ' selected' : '') + '>' + esc(c.nombre) + '</option>').join('') + '</select></td></tr>').join('') + '</tbody></table></div>';
  $('#coref').onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('cores').insert({ nombre: e.target.n.value.trim(), descripcion: e.target.d.value.trim() || null }); if (error) return err($('#coremsg'), error); ofCores(); };
  el.onchange = async e => { const s = e.target.closest('[data-pjcore]'); if (!s) return; await sb.from('personajes').update({ core_id: s.value || null }).eq('id', s.dataset.pjcore); ofCores(); };
  el.onclick = async e => { const t = e.target.closest('[data-coredel]'); if (!t || !confirm('¿Borrar este core? Los personajes quedan sin core.')) return; await sb.from('cores').delete().eq('id', t.dataset.coredel); ofCores(); };
}
async function ofNotas() {
  const el = $('#ofb');
  const { data, error } = await sb.from('notas_officers').select('*, perfiles(discord_nombre)').order('creado', { ascending: false });
  if (error) return err(el, error);
  el.innerHTML = '<div class="pnl"><form id="notaf" class="frm"><label class="full">Título<input name="t" required maxlength="80"></label><label class="full">Contenido<textarea name="c" maxlength="4000"></textarea></label><div class="row"><button class="btn pri">Guardar nota</button></div></form></div>'
    + (data.length ? data.map(n => '<div class="pnl"><div class="row sp"><h3>' + esc(n.titulo) + '</h3><button class="btn sm dan" data-notadel="' + n.id + '">Borrar</button></div><p class="mute small">' + esc(n.perfiles?.discord_nombre || '') + ' · ' + fdts(n.creado) + '</p><div style="white-space:pre-wrap">' + esc(n.contenido || '') + '</div></div>').join('') : '<div class="empty">Sin notas todavía.</div>');
  $('#notaf').onsubmit = async e => { e.preventDefault(); await sb.from('notas_officers').insert({ titulo: e.target.t.value.trim(), contenido: e.target.c.value.trim() }); ofNotas(); };
  el.onclick = async e => { const t = e.target.closest('[data-notadel]'); if (!t || !confirm('¿Borrar la nota?')) return; await sb.from('notas_officers').delete().eq('id', t.dataset.notadel); ofNotas(); };
}
async function ofIngresos() {
  const el = $('#ofb');
  const { data, error } = await sb.from('ingresos').select('fecha, usuario, perfiles(discord_nombre)').order('fecha', { ascending: false }).limit(300);
  if (error) return err(el, error);
  el.innerHTML = '<p class="mute small">Últimas 300 entradas a la web.</p><div class="tw"><table><thead><tr><th>Fecha</th><th>Cuenta</th></tr></thead><tbody>' + data.map(i => '<tr><td>' + fdts(i.fecha) + '</td><td>' + esc(i.perfiles?.discord_nombre) + '</td></tr>').join('') + '</tbody></table></div>';
}
async function ofRegistro() {
  const el = $('#ofb');
  const [{ data, error }, { data: per }] = await Promise.all([sb.from('auditoria').select('*').order('fecha', { ascending: false }).limit(300), sb.from('perfiles').select('id, discord_nombre')]);
  if (error) return err(el, error);
  const pn = Object.fromEntries(per.map(p => [p.id, p.discord_nombre]));
  const AC = { INSERT: 'creó', UPDATE: 'cambió', DELETE: 'borró' };
  const desc = a => { const r = a.despues || a.antes || {}; return esc(r.titulo || r.nombre || r.item || (r.estado ? r.estado : '') || r.rango || ''); };
  el.innerHTML = '<p class="mute small">Últimos 300 cambios: quién creó, cambió o borró cada cosa.</p><div class="tw"><table><thead><tr><th>Fecha</th><th>Quién</th><th>Acción</th><th>Tabla</th><th>Detalle</th></tr></thead><tbody>' + data.map(a => '<tr><td>' + fdts(a.fecha) + '</td><td>' + esc(pn[a.usuario] || 'sistema') + '</td><td>' + AC[a.accion] + '</td><td>' + esc(a.tabla) + '</td><td>' + desc(a) + '</td></tr>').join('') + '</tbody></table></div>';
}

mountViews();
boot();
