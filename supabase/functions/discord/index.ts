// Bot de Discord de YSI: publica los eventos con botones y anota a la gente.
import { createClient } from 'npm:@supabase/supabase-js@2';
import nacl from 'npm:tweetnacl@1.0.3';

const PUB = Deno.env.get('DISCORD_PUBLIC_KEY') ?? '';
const TOKEN = Deno.env.get('DISCORD_BOT_TOKEN') ?? '';
const SKEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { const o = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); return o.default || Object.values(o)[0]; } catch { return ''; } })();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, SKEY as string);
const WEB = 'https://ysi-guild.pages.dev';
const API = 'https://discord.com/api/v10';
const RAIDN: Record<string, string> = { onyxia: "Onyxia's Lair", hyjal: 'Hyjal Summit', barrow: 'The Barrow Deeps', otra: 'Otra actividad' };
const ROL: Record<string, string> = { tank: 'Tanque', healer: 'Healer', dps: 'DPS' };
const EST: Record<string, string> = { anotado: '✅ Anotado', tentativo: '❔ Tentativo', no: '❌ No vas' };

const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
const hex = (h: string) => new Uint8Array((h.match(/.{1,2}/g) ?? []).map((b) => parseInt(b, 16)));

async function cfg(k: string) {
  const { data } = await sb.from('config').select('value').eq('key', k).maybeSingle();
  return data?.value as string | undefined;
}
async function dc(method: string, path: string, body?: unknown) {
  const r = await fetch(API + path, { method, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(r.status + ' ' + t);
  return t ? JSON.parse(t) : null;
}

const APP = '1584477441580077118';
const EMOJIS = ['druid', 'hunter', 'mage', 'paladin', 'priest', 'rogue', 'shaman', 'warlock', 'warrior', 'tank', 'healer', 'melee', 'ranged'];
const RAIDC: Record<string, number> = { onyxia: 0xb8402c, hyjal: 0x2fc79a, barrow: 0x8a6cf0, otra: 0xc9a45a };
const UNI: Record<string, string> = { tank: '\ud83d\udee1\ufe0f', healer: '\u2795', melee: '\ud83d\udde1\ufe0f', ranged: '\ud83c\udff9' };
let EMO: Record<string, string> | null = null;
async function emo(k: string) {
  if (!EMO) { try { EMO = JSON.parse((await cfg('emojis')) || '{}'); } catch { EMO = {}; } }
  const id = EMO![k];
  return id ? `<:ysi_${k}:${id}>` : (UNI[k] ?? '\u25aa\ufe0f');
}
const ranged = (clase: string, spec: string | null) => {
  const s = (spec ?? '').toLowerCase();
  if (['Mage', 'Warlock', 'Hunter', 'Priest'].includes(clase)) return true;
  if (clase === 'Druid') return /bal|moon|boom/.test(s);
  if (clase === 'Shaman') return /ele/.test(s);
  return false;
};
const grupo = (rol: string, clase: string, spec: string | null) => rol === 'tank' ? 'tank' : rol === 'healer' ? 'healer' : ranged(clase, spec) ? 'ranged' : 'melee';
const cut = (lines: string[]) => { let out = ''; for (const l of lines) { if ((out + l).length > 1000) { out += '\n\u2026'; break; } out += (out ? '\n' : '') + l; } return out; };

async function buildMessage(ev: any) {
  const [{ data: ins }, { data: inv }, core, lider] = await Promise.all([
    sb.from('inscripciones').select('estado, rol, creado, personajes(nombre, clase, spec, rol)').eq('evento_id', ev.id).order('creado'),
    sb.from('evento_invitados').select('nombre, clase, rol, creado').eq('evento_id', ev.id).order('creado'),
    ev.core_id ? sb.from('cores').select('nombre').eq('id', ev.core_id).maybeSingle() : Promise.resolve({ data: null }),
    ev.creado_por ? Promise.all([
      sb.from('personajes').select('nombre').eq('dueno', ev.creado_por).order('principal', { ascending: false }).limit(1),
      sb.from('perfiles').select('discord_nombre').eq('id', ev.creado_por).maybeSingle()
    ]).then(([a, b]) => a.data?.[0]?.nombre ?? b.data?.discord_nombre ?? null) : Promise.resolve(null)
  ]);
  type P = { nombre: string; clase: string; spec: string | null; rol: string; estado: string; creado: string; inv?: boolean };
  const gente: P[] = [
    ...(ins ?? []).filter((i: any) => i.personajes).map((i: any) => ({ nombre: i.personajes.nombre, clase: i.personajes.clase, spec: i.personajes.spec, rol: i.rol || i.personajes.rol, estado: i.estado, creado: i.creado })),
    ...(inv ?? []).map((g: any) => ({ nombre: g.nombre, clase: g.clase, spec: null, rol: g.rol, estado: 'anotado', creado: g.creado, inv: true }))
  ].sort((x, y) => String(x.creado).localeCompare(String(y.creado)));
  const num = new Map<P, number>();
  gente.filter((g) => g.estado !== 'no').forEach((g, i) => num.set(g, i + 1));
  const linea = async (g: P, n = true) => `${await emo((g.clase || '').toLowerCase())} ${n ? '`' + num.get(g) + '` ' : ''}**${g.nombre}**${g.inv ? ' *(inv.)*' : ''}`;
  const anot = gente.filter((g) => g.estado === 'anotado');
  const col = async (k: string, titulo: string) => {
    const l = anot.filter((g) => grupo(g.rol, g.clase, g.spec) === k);
    return { name: '\u200b', value: cut([`${await emo(k)} **__${titulo}__ (${l.length})**`, ...(await Promise.all(l.map((g) => linea(g))))]), inline: true };
  };
  const tent = gente.filter((g) => g.estado === 'tentativo');
  const no = gente.filter((g) => g.estado === 'no');
  const t = Math.floor(new Date(ev.inicio).getTime() / 1000);
  const link = `${WEB}/#evento-${ev.id}`;
  const fields: any[] = [
    { name: `\ud83d\udea9 ${lider ?? 'Guild YSI'}`, value: `\ud83d\udcc5 <t:${t}:D>`, inline: true },
    { name: `\ud83d\udc65 ${anot.length} anotados`, value: `\ud83d\udd57 <t:${t}:t>`, inline: true },
    { name: `\ud83c\udff0 ${(core as any)?.data?.nombre ?? 'Toda la guild'}`, value: `\u23f3 <t:${t}:R>`, inline: true },
    await col('tank', 'Tank'), await col('melee', 'Melee'), await col('ranged', 'Ranged'),
    await col('healer', 'Healer'),
    { name: '\u200b', value: cut([`\u2754 **__Tentativo__ (${tent.length})**`, ...(await Promise.all(tent.map((g) => linea(g))))]), inline: true },
    { name: '\u200b', value: cut([`\u274c **__No van__ (${no.length})**`, ...(await Promise.all(no.map((g) => linea(g, false))))]), inline: true },
    { name: '\u200b', value: `[**Ver en la web**](${link}) | [Listas de BiS](${WEB}/#bis)`, inline: false }
  ];
  return {
    content: '',
    embeds: [{
      title: `${ev.titulo}`, url: link, color: ev.cerrado ? 0x6b7280 : (RAIDC[ev.raid] ?? 0xc9a45a),
      description: `**${RAIDN[ev.raid] ?? ev.raid}**` + (ev.notas ? `\n${String(ev.notas).slice(0, 1500)}` : ''),
      fields,
      ...(['hyjal', 'barrow', 'onyxia'].includes(ev.raid) ? { image: { url: `${WEB}/img/ev/${ev.raid}.jpg?v=1` } } : {}),
      footer: { text: ev.cerrado ? '\ud83d\udd12 Inscripciones cerradas \u00b7 Guild YSI' : 'Anotate con los botones o en la web \u00b7 Guild YSI' }
    }],
    components: [{
      type: 1, components: [
        { type: 2, style: 3, label: 'Anotado', emoji: { name: '\u2705' }, custom_id: `e:${ev.id}:anotado`, disabled: !!ev.cerrado },
        { type: 2, style: 2, label: 'Tentativo', emoji: { name: '\u2754' }, custom_id: `e:${ev.id}:tentativo`, disabled: !!ev.cerrado },
        { type: 2, style: 4, label: 'No voy', emoji: { name: '\u274c' }, custom_id: `e:${ev.id}:no`, disabled: !!ev.cerrado },
        { type: 2, style: 2, label: 'Cambiar personaje', emoji: { name: '\ud83d\udd01' }, custom_id: `c:${ev.id}:x`, disabled: !!ev.cerrado },
        { type: 2, style: 5, label: 'Ver en la web', url: link }
      ]
    }]
  };
}

async function setupEmojis() {
  const cur = await dc('GET', `/applications/${APP}/emojis`);
  const map: Record<string, string> = {};
  for (const k of EMOJIS) {
    const name = 'ysi_' + k;
    const old = (cur?.items ?? []).find((e: any) => e.name === name);
    if (old) await dc('DELETE', `/applications/${APP}/emojis/${old.id}`).catch(() => {});
    const r = await fetch(`${WEB}/emojis/${name}.png?v=${Date.now()}`);
    if (!r.ok) throw new Error('no encuentro ' + name);
    const b = new Uint8Array(await r.arrayBuffer());
    let bin = ''; for (const x of b) bin += String.fromCharCode(x);
    const e = await dc('POST', `/applications/${APP}/emojis`, { name, image: 'data:image/png;base64,' + btoa(bin) });
    map[k] = e.id;
  }
  await sb.from('config').upsert({ key: 'emojis', value: JSON.stringify(map) });
  return map;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function sync(evId: string, del: any) {
  for (let intento = 0; intento < 8; intento++) {
    const { data: ev } = await sb.from('eventos').select('*').eq('id', evId).maybeSingle();
    if (!ev) {
      if (del?.msg && del?.ch && del.msg !== 'pending') await dc('DELETE', del.ch === del.msg ? `/channels/${del.ch}` : `/channels/${del.ch}/messages/${del.msg}`).catch(() => {});
      return;
    }
    if (ev.discord_message_id === 'pending') { await sleep(1500); continue; } // otro aviso lo está publicando
    if (ev.discord_message_id && ev.discord_channel_id) {
      try { await dc('PATCH', `/channels/${ev.discord_channel_id}/messages/${ev.discord_message_id}`, await buildMessage(ev)); return; }
      catch (e) { if (!String(e).startsWith('404')) throw e; await sb.from('eventos').update({ discord_message_id: null, discord_channel_id: null }).eq('id', ev.id); continue; }
    }
    const channel = await cfg('channel_id');
    if (!channel) return;
    if (new Date(ev.inicio).getTime() < Date.now() - 12 * 3600e3) return; // no publicar eventos viejos
    // Reservar la publicación: solo un aviso a la vez puede crear el mensaje
    const { data: claim } = await sb.from('eventos').update({ discord_message_id: 'pending' }).eq('id', ev.id).is('discord_message_id', null).select('id');
    if (!claim?.length) { await sleep(1500); continue; }
    try {
      let msgId: string, chId: string;
      if ((await cfg('channel_kind')) === 'forum') {
        const fecha = new Date(ev.inicio).toLocaleDateString('es-UY', { timeZone: 'America/Montevideo', weekday: 'short', day: 'numeric', month: 'numeric' });
        const th = await dc('POST', `/channels/${channel}/threads`, { name: `${ev.titulo} · ${fecha}`.slice(0, 100), message: await buildMessage(ev) });
        msgId = th.id; chId = th.id;
      } else {
        const m = await dc('POST', `/channels/${channel}/messages`, await buildMessage(ev));
        msgId = m.id; chId = channel;
      }
      await sb.from('eventos').update({ discord_message_id: msgId, discord_channel_id: chId }).eq('id', ev.id);
      // Repintar por si entraron anotados mientras se publicaba
      const { data: ev2 } = await sb.from('eventos').select('*').eq('id', ev.id).maybeSingle();
      if (ev2) await dc('PATCH', `/channels/${chId}/messages/${msgId}`, await buildMessage(ev2)).catch(() => {});
    } catch (e) {
      await sb.from('eventos').update({ discord_message_id: null }).eq('id', ev.id).eq('discord_message_id', 'pending');
      throw e;
    }
    return;
  }
}

async function purge() {
  const channel = await cfg('channel_id');
  if (!channel) return 0;
  const me = await dc('GET', '/users/@me');
  const msgs = await dc('GET', `/channels/${channel}/messages?limit=100`);
  const { data: evs } = await sb.from('eventos').select('discord_message_id').not('discord_message_id', 'is', null);
  const ok = new Set((evs ?? []).map((e: any) => e.discord_message_id));
  let n = 0;
  for (const m of msgs) if (m.author?.id === me.id && !ok.has(m.id)) { await dc('DELETE', `/channels/${channel}/messages/${m.id}`).catch(() => {}); n++; }
  return n;
}

// ---- alta desde Discord (gente que nunca entró a la web) ----
const OPC: [string, string, string, string, string][] = [
  ['war_prot', 'Warrior', 'Protection', 'tank', 'Warrior Protection (tanque)'], ['war_fury', 'Warrior', 'Fury', 'dps', 'Warrior Fury'], ['war_arms', 'Warrior', 'Arms', 'dps', 'Warrior Arms'],
  ['pal_holy', 'Paladin', 'Holy', 'healer', 'Paladin Holy (healer)'], ['pal_prot', 'Paladin', 'Protection', 'tank', 'Paladin Protection (tanque)'], ['pal_ret', 'Paladin', 'Retribution', 'dps', 'Paladin Retribution'],
  ['hunter', 'Hunter', 'Marksmanship', 'dps', 'Hunter'], ['rogue', 'Rogue', 'Combat', 'dps', 'Rogue'],
  ['pri_holy', 'Priest', 'Holy', 'healer', 'Priest Holy (healer)'], ['pri_disc', 'Priest', 'Discipline', 'healer', 'Priest Discipline (healer)'], ['pri_shadow', 'Priest', 'Shadow', 'dps', 'Priest Shadow'],
  ['sha_resto', 'Shaman', 'Restoration', 'healer', 'Shaman Restoration (healer)'], ['sha_ele', 'Shaman', 'Elemental', 'dps', 'Shaman Elemental'], ['sha_enh', 'Shaman', 'Enhancement', 'dps', 'Shaman Enhancement'],
  ['mage', 'Mage', 'Frost', 'dps', 'Mage'], ['warlock', 'Warlock', 'Destruction', 'dps', 'Warlock'],
  ['dru_resto', 'Druid', 'Restoration', 'healer', 'Druid Restoration (healer)'], ['dru_tank', 'Druid', 'Feral', 'tank', 'Druid Feral (tanque)'], ['dru_cat', 'Druid', 'Feral', 'dps', 'Druid Feral (DPS)'], ['dru_bal', 'Druid', 'Balance', 'dps', 'Druid Balance']
];
const norm = (x: string) => (x || '').toLowerCase().replace(/\s+/g, '');

async function registroMenu(evId: string, est: string) {
  const options = await Promise.all(OPC.map(async ([k, c, , , label]) => {
    const e = await emo(c.toLowerCase());
    const m = e.match(/<:(\w+):(\d+)>/);
    return { label, value: k, ...(m ? { emoji: { name: m[1], id: m[2] } } : {}) };
  }));
  return { components: [{ type: 1, components: [{ type: 3, custom_id: `r:${evId}:${est}`, placeholder: 'Elegí tu clase y spec', options }] }] };
}

// Tiene que responder al instante (Discord no deja abrir un formulario después de esperar)
function modalNombre(it: any) {
  const [, evId, est] = String(it.data.custom_id).split(':');
  const k = it.data.values?.[0];
  const o = OPC.find((x) => x[0] === k);
  const u = it.member?.user ?? it.user ?? {};
  const nick = String(it.member?.nick || u.global_name || u.username || '').replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 24);
  return {
    type: 9,
    data: {
      custom_id: `m:${evId}:${est}:${k}`,
      title: `Tu personaje · ${o ? o[4] : ''}`.slice(0, 45),
      components: [{ type: 1, components: [{ type: 4, custom_id: 'nombre', label: 'Nombre del personaje en el juego', style: 1, min_length: 2, max_length: 24, required: true, ...(nick.length >= 2 ? { value: nick } : {}) }] }]
    }
  };
}

async function handleModal(it: any) {
  const app = it.application_id, tok = it.token;
  const follow = (content: string) => dc('POST', `/webhooks/${app}/${tok}`, { content, flags: 64 });
  const editOrig = (data: any) => dc('PATCH', `/webhooks/${app}/${tok}/messages/@original`, data);
  try {
    const did = it.member?.user?.id ?? it.user?.id;
    const [, evId, est, k] = String(it.data.custom_id).split(':');
    const o = OPC.find((x) => x[0] === k);
    const nombre = String(it.data.components?.[0]?.components?.[0]?.value ?? '').trim().replace(/\s+/g, ' ');
    if (!o || nombre.length < 2) return follow('Faltan datos, probá de nuevo.');
    const { data: ev } = await sb.from('eventos').select('*').eq('id', evId).maybeSingle();
    if (!ev) return follow('Este evento ya no existe.');
    if (ev.cerrado) return follow('🔒 Las inscripciones de este evento están cerradas.');
    const [, clase, spec, rol] = o;
    const { data: uid } = await sb.rpc('usuario_por_discord', { did });
    let pjId: string;
    if (uid) {
      const { count } = await sb.from('personajes').select('id', { count: 'exact', head: true }).eq('dueno', uid);
      const { data: n, error } = await sb.from('personajes').insert({ dueno: uid, nombre, clase, spec, rol, principal: !count }).select('id').single();
      if (error) return follow('No pude crear el personaje: ' + error.message);
      pjId = n.id;
    } else {
      // ¿Ya hay un personaje sin cuenta con ese nombre (por ejemplo, de las listas de BiS)?
      const { data: libres } = await sb.from('personajes').select('id, nombre, discord_id').is('dueno', null);
      const igual = (libres ?? []).find((p: any) => norm(p.nombre) === norm(nombre));
      if (igual && igual.discord_id && igual.discord_id !== did) return follow(`El personaje **${igual.nombre}** ya lo anotó otra persona. Si es tuyo, avisale a un officer.`);
      if (igual) {
        await sb.from('personajes').update({ discord_id: did, clase, spec, rol, principal: true }).eq('id', igual.id);
        pjId = igual.id;
      } else {
        const { data: n, error } = await sb.from('personajes').insert({ dueno: null, discord_id: did, nombre, clase, spec, rol, principal: true }).select('id').single();
        if (error) return follow('No pude crear el personaje: ' + error.message);
        pjId = n.id;
      }
      const { data: otros } = await sb.from('personajes').select('id').is('dueno', null).eq('discord_id', did).neq('id', pjId);
      if (otros?.length) await sb.from('inscripciones').delete().eq('evento_id', evId).in('personaje_id', otros.map((x: any) => x.id));
    }
    const { error } = await sb.from('inscripciones').upsert({ evento_id: evId, personaje_id: pjId, estado: est, rol, actualizado: new Date().toISOString() });
    if (error) return follow('No pude anotarte: ' + error.message);
    await editOrig({
      content: `${EST[est]} con **${nombre}** (${o[4]}) en ${ev.titulo}.` + (uid ? '' : `\nCuando entres a ${WEB} con este Discord, el personaje pasa a tu cuenta y vas a poder armar tu lista de BiS.`),
      components: []
    });
  } catch (e) {
    console.error(e);
    await follow('Algo falló al anotarte. Probá de nuevo o anotate en la web.').catch(() => {});
  }
}

// ---- precios de la subasta (US PvP Alliance), datos de Umbral Market ----
async function actualizarPrecios() {
  const r = await fetch('https://umbralmarket.com/api/forever/v1/items?region=us&set=A&faction=alliance');
  if (!r.ok) throw new Error('umbral ' + r.status);
  const j = await r.json();
  const f: string[] = j.fields;
  const ix = (k: string) => f.indexOf(k);
  const [iId, iName, iCls, iMin, iMkt, iMed, iQty, iChg] = ['id', 'name', 'cls', 'minp', 'mkt', 'med', 'qty', 'chg24'].map(ix);
  const ts = new Date((j.scanned || j.ts) * 1000).toISOString();
  const rows = (j.rows as any[]).filter((x) => x[iCls] === 0 && x[iMkt] > 0).map((x) => ({
    item_id: x[iId], nombre: x[iName], minp: x[iMin], mkt: x[iMkt], med: x[iMed], qty: x[iQty], chg24: x[iChg], escaneado: ts
  }));
  // un solo registro por nombre (el de más unidades)
  const by = new Map<string, any>();
  for (const x of rows) { const o = by.get(x.nombre); if (!o || x.qty > o.qty) by.set(x.nombre, x); }
  const list = [...by.values()];
  for (let i = 0; i < list.length; i += 500) {
    const { error } = await sb.from('precios').upsert(list.slice(i, i + 500), { onConflict: 'nombre' });
    if (error) throw new Error(error.message);
  }
  return { n: list.length, escaneado: ts };
}

// ---- botones ----
async function handle(it: any) {
  const app = it.application_id, tok = it.token;
  const follow = (content: string, extra: any = {}) => dc('POST', `/webhooks/${app}/${tok}`, { content, flags: 64, ...extra });
  const editOrig = (data: any) => dc('PATCH', `/webhooks/${app}/${tok}/messages/@original`, data);
  try {
    const did = it.member?.user?.id ?? it.user?.id;
    const [k, evId, est0] = String(it.data.custom_id).split(':');
    const { data: ev } = await sb.from('eventos').select('*').eq('id', evId).maybeSingle();
    if (!ev) return follow('Este evento ya no existe.');
    if (ev.cerrado) return follow('🔒 Las inscripciones de este evento están cerradas.');
    const { data: uid } = await sb.rpc('usuario_por_discord', { did });
    if (uid) {
      const { data: perfil } = await sb.from('perfiles').select('rango').eq('id', uid).single();
      if (!['raider', 'officer', 'admin'].includes(perfil?.rango)) return follow('Tu cuenta todavía no está habilitada para anotarse. Hablá con un officer.');
    }
    const q = sb.from('personajes').select('id, nombre, clase, spec, rol, principal');
    const { data: pjs } = await (uid ? q.eq('dueno', uid) : q.is('dueno', null).eq('discord_id', did)).order('principal', { ascending: false });
    if (!pjs?.length) {
      if (k === 'c') return follow('Todavía no tenés personaje. Tocá **Anotado** o **Tentativo** y te pregunto cuál es.');
      return follow('Primera vez que te anotás 👋 ¿Con qué clase y spec vas?', await registroMenu(evId, est0));
    }
    const { data: curRows } = await sb.from('inscripciones').select('personaje_id, estado').eq('evento_id', evId).in('personaje_id', pjs.map((p: any) => p.id));
    const cur = curRows?.[0];
    const picker = (est: string, txt: string) => follow(txt, {
      components: [{ type: 1, components: [{ type: 3, custom_id: `p:${evId}:${est}`, placeholder: 'Elegí tu personaje', options: pjs.slice(0, 25).map((p: any) => ({ label: p.nombre.slice(0, 100), description: `${p.clase} ${p.spec ?? ''} · ${ROL[p.rol] ?? ''}`.slice(0, 100), value: p.id, default: cur ? cur.personaje_id === p.id : !!p.principal })) }] }]
    });
    let pjId: string | null = null, est = est0;
    if (k === 'c') { if (pjs.length === 1) return follow(uid ? 'Tenés un solo personaje cargado. Los alts se suman en la web, en Mi cuenta.' : `Tenés un solo personaje. Para sumar alts entrá a ${WEB} con tu Discord.`); return picker(cur?.estado ?? 'anotado', '¿Con qué personaje vas?'); }
    if (k === 'p') pjId = it.data.values?.[0];
    if (k === 'e') {
      if (cur) pjId = cur.personaje_id;
      else if (pjs.length === 1) pjId = pjs[0].id;
      else return picker(est, '¿Con qué personaje te anotás?');
    }
    const pj = pjs.find((p: any) => p.id === pjId);
    if (!pj) return follow('No encontré ese personaje.');
    const otros = pjs.filter((p: any) => p.id !== pj.id).map((p: any) => p.id);
    if (otros.length) await sb.from('inscripciones').delete().eq('evento_id', evId).in('personaje_id', otros);
    const { error } = await sb.from('inscripciones').upsert({ evento_id: evId, personaje_id: pj.id, estado: est, rol: pj.rol, actualizado: new Date().toISOString() });
    if (error) return follow('No pude anotarte: ' + error.message);
    if (k === 'p') await editOrig({ content: `${EST[est]} con **${pj.nombre}** en ${ev.titulo}.`, components: [] });
    else await editOrig(await buildMessage(ev));
    if (k === 'e') await follow(`${EST[est]} con **${pj.nombre}** en ${ev.titulo}.`);
  } catch (e) {
    console.error(e);
    await follow('Algo falló al anotarte. Probá de nuevo o anotate en la web.').catch(() => {});
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const secret = req.headers.get('x-sync-secret');
  if (secret) {
    if (secret !== (await cfg('sync_secret'))) return new Response('no', { status: 401 });
    const b = await req.json();
    if (b.action === 'channels') {
      const gs = await dc('GET', '/users/@me/guilds');
      const out = [];
      for (const g of gs) { const ch = await dc('GET', `/guilds/${g.id}/channels`); out.push({ guild: g.name, channels: ch.filter((c: any) => c.type !== 4).map((c: any) => ({ id: c.id, name: c.name, type: c.type })) }); }
      return json(out);
    }
    if (b.action === 'setup_emojis') {
      try { return json(await setupEmojis()); } catch (e) { return json({ ok: false, error: String(e) }, 500); }
    }
    if (b.action === 'prices') { try { return json(await actualizarPrecios()); } catch (e) { return json({ ok: false, error: String(e) }, 500); } }
    if (b.action === 'purge') return json({ ok: true, n: await purge() });
    if (b.action === 'refresh_all') {
      const { data } = await sb.from('eventos').select('id').not('discord_message_id', 'is', null).gte('inicio', new Date(Date.now() - 24 * 3600e3).toISOString());
      for (const e of data ?? []) await sync(e.id, null).catch(console.error);
      return json({ ok: true, n: data?.length ?? 0 });
    }
    if (b.action === 'post_upcoming') {
      const { data } = await sb.from('eventos').select('id').gte('inicio', new Date(Date.now() - 6 * 3600e3).toISOString()).is('discord_message_id', null);
      for (const e of data ?? []) await sync(e.id, null).catch(console.error);
      return json({ ok: true, n: data?.length ?? 0 });
    }
    try { await sync(b.evento_id, b.del); } catch (e) { console.error(e); return json({ ok: false, error: String(e) }, 500); }
    return json({ ok: true });
  }
  const sig = req.headers.get('x-signature-ed25519'), ts = req.headers.get('x-signature-timestamp');
  const body = await req.text();
  let ok = false;
  try { ok = !!sig && !!ts && !!PUB && nacl.sign.detached.verify(new TextEncoder().encode(ts + body), hex(sig), hex(PUB)); } catch { ok = false; }
  if (!ok) return new Response('invalid request signature', { status: 401 });
  const it = JSON.parse(body);
  if (it.type === 1) return json({ type: 1 });
  if (it.type === 3 && String(it.data?.custom_id ?? '').startsWith('r:')) return json(modalNombre(it));
  if (it.type === 5) {
    // @ts-ignore EdgeRuntime existe en Supabase
    EdgeRuntime.waitUntil(handleModal(it));
    return json({ type: 6 });
  }
  if (it.type === 3) {
    const k = String(it.data?.custom_id ?? '').split(':')[0];
    // @ts-ignore EdgeRuntime existe en Supabase
    EdgeRuntime.waitUntil(handle(it));
    return json({ type: 6 });
  }
  return json({ type: 4, data: { content: 'Acción no soportada.', flags: 64 } });
});
