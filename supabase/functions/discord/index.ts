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

async function buildMessage(ev: any) {
  const [{ data: ins }, { data: inv }, core] = await Promise.all([
    sb.from('inscripciones').select('estado, rol, personajes(nombre, clase, rol)').eq('evento_id', ev.id),
    sb.from('evento_invitados').select('nombre, clase, rol').eq('evento_id', ev.id),
    ev.core_id ? sb.from('cores').select('nombre').eq('id', ev.core_id).maybeSingle() : Promise.resolve({ data: null })
  ]);
  const list = (ins ?? []).filter((i: any) => i.personajes);
  const anot = list.filter((i: any) => i.estado === 'anotado');
  const by = (r: string) => [
    ...anot.filter((i: any) => (i.rol || i.personajes.rol) === r).map((i: any) => `${i.personajes.nombre} · ${i.personajes.clase}`),
    ...(inv ?? []).filter((g: any) => g.rol === r).map((g: any) => `${g.nombre}${g.clase ? ' · ' + g.clase : ''} (inv.)`)
  ];
  const t = Math.floor(new Date(ev.inicio).getTime() / 1000);
  const fields: any[] = [['tank', '🛡️ Tanques'], ['healer', '➕ Healers'], ['dps', '⚔️ DPS']].map(([r, n]) => {
    const l = by(r);
    return { name: `${n} (${l.length})`, value: l.length ? l.join('\n').slice(0, 1020) : '—', inline: true };
  });
  const tent = list.filter((i: any) => i.estado === 'tentativo').map((i: any) => i.personajes.nombre);
  const no = list.filter((i: any) => i.estado === 'no').map((i: any) => i.personajes.nombre);
  if (tent.length) fields.push({ name: `❔ Tentativos (${tent.length})`, value: tent.join(', ').slice(0, 1020), inline: false });
  if (no.length) fields.push({ name: `❌ No van (${no.length})`, value: no.join(', ').slice(0, 1020), inline: false });
  const total = anot.length + (inv ?? []).length;
  const link = `${WEB}/#evento-${ev.id}`;
  return {
    content: '',
    embeds: [{
      title: ev.titulo, url: link, color: ev.cerrado ? 0x6b7280 : 0xc9a45a,
      description: `**${RAIDN[ev.raid] ?? ev.raid}** · ${(core as any)?.data?.nombre ?? 'Toda la guild'}\n🗓️ <t:${t}:F> · <t:${t}:R>` +
        (ev.notas ? `\n\n${String(ev.notas).slice(0, 1500)}` : '') +
        `\n\n**${total}** anotados${ev.cerrado ? ' · 🔒 Inscripciones cerradas' : ''}`,
      fields,
      footer: { text: 'Anotate con los botones o en la web · Guild YSI' }
    }],
    components: [{
      type: 1, components: [
        { type: 2, style: 3, label: 'Anotado', emoji: { name: '✅' }, custom_id: `e:${ev.id}:anotado`, disabled: !!ev.cerrado },
        { type: 2, style: 2, label: 'Tentativo', emoji: { name: '❔' }, custom_id: `e:${ev.id}:tentativo`, disabled: !!ev.cerrado },
        { type: 2, style: 4, label: 'No voy', emoji: { name: '❌' }, custom_id: `e:${ev.id}:no`, disabled: !!ev.cerrado },
        { type: 2, style: 2, label: 'Cambiar personaje', emoji: { name: '🔁' }, custom_id: `c:${ev.id}:x`, disabled: !!ev.cerrado },
        { type: 2, style: 5, label: 'Ver en la web', url: link }
      ]
    }]
  };
}

async function sync(evId: string, del: any) {
  const { data: ev } = await sb.from('eventos').select('*').eq('id', evId).maybeSingle();
  if (!ev) {
    if (del?.msg && del?.ch) await dc('DELETE', del.ch === del.msg ? `/channels/${del.ch}` : `/channels/${del.ch}/messages/${del.msg}`).catch(() => {});
    return;
  }
  const msg = await buildMessage(ev);
  if (ev.discord_message_id && ev.discord_channel_id) {
    try { await dc('PATCH', `/channels/${ev.discord_channel_id}/messages/${ev.discord_message_id}`, msg); return; }
    catch (e) { if (!String(e).startsWith('404')) throw e; }
  }
  const channel = await cfg('channel_id');
  if (!channel) return;
  if (new Date(ev.inicio).getTime() < Date.now() - 12 * 3600e3) return; // no publicar eventos viejos
  if ((await cfg('channel_kind')) === 'forum') {
    // Canal foro: cada evento es un post; el mensaje inicial tiene el mismo id que el hilo
    const fecha = new Date(ev.inicio).toLocaleDateString('es-UY', { timeZone: 'America/Montevideo', weekday: 'short', day: 'numeric', month: 'numeric' });
    const th = await dc('POST', `/channels/${channel}/threads`, { name: `${ev.titulo} · ${fecha}`.slice(0, 100), message: msg });
    await sb.from('eventos').update({ discord_message_id: th.id, discord_channel_id: th.id }).eq('id', ev.id);
    return;
  }
  const m = await dc('POST', `/channels/${channel}/messages`, msg);
  await sb.from('eventos').update({ discord_message_id: m.id, discord_channel_id: channel }).eq('id', ev.id);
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
    if (!uid) return follow(`Todavía no entraste a la web. Entrá una vez con tu Discord en ${WEB} , cargá tu personaje y después tocá el botón de nuevo.`);
    const { data: perfil } = await sb.from('perfiles').select('rango').eq('id', uid).single();
    if (!['raider', 'officer', 'admin'].includes(perfil?.rango)) return follow('Tu cuenta todavía no está habilitada para anotarse. Hablá con un officer.');
    const { data: pjs } = await sb.from('personajes').select('id, nombre, clase, spec, rol, principal').eq('dueno', uid).order('principal', { ascending: false });
    if (!pjs?.length) return follow(`Cargá tu personaje en ${WEB} y después tocá el botón de nuevo.`);
    const { data: curRows } = await sb.from('inscripciones').select('personaje_id, estado').eq('evento_id', evId).in('personaje_id', pjs.map((p: any) => p.id));
    const cur = curRows?.[0];
    const picker = (est: string, txt: string) => follow(txt, {
      components: [{ type: 1, components: [{ type: 3, custom_id: `p:${evId}:${est}`, placeholder: 'Elegí tu personaje', options: pjs.slice(0, 25).map((p: any) => ({ label: p.nombre.slice(0, 100), description: `${p.clase} ${p.spec ?? ''} · ${ROL[p.rol] ?? ''}`.slice(0, 100), value: p.id, default: cur ? cur.personaje_id === p.id : !!p.principal })) }] }]
    });
    let pjId: string | null = null, est = est0;
    if (k === 'c') { if (pjs.length === 1) return follow('Tenés un solo personaje cargado. Los alts se suman en la web, en Mi cuenta.'); return picker(cur?.estado ?? 'anotado', '¿Con qué personaje vas?'); }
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
    if (b.action === 'post_upcoming') {
      const { data } = await sb.from('eventos').select('id').gte('inicio', new Date(Date.now() - 6 * 3600e3).toISOString()).is('discord_message_id', null);
      for (const e of data ?? []) await sync(e.id, null);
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
  if (it.type === 3) {
    const k = String(it.data?.custom_id ?? '').split(':')[0];
    // @ts-ignore EdgeRuntime existe en Supabase
    EdgeRuntime.waitUntil(handle(it));
    return json({ type: 6 });
  }
  return json({ type: 4, data: { content: 'Acción no soportada.', flags: 64 } });
});
