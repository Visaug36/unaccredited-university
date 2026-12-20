// Moodle-style Messages: campus-wide room + direct messages, live via Supabase Realtime.
import { supabase } from '../lib/supabase.js';
import { S, sendMessage, profileName, profileColor, profileStatus } from '../lib/store.js';
import { esc, text, avatar, clock, timeAgo, toast, $ } from '../lib/util.js';
import { setCrumbs, refreshUnread } from '../app.js';

const ROOM = 'room';

export async function messages(page, [target = ROOM]) {
  setCrumbs([['Messages', '#/messages'], ...(target === ROOM ? [['Campus room']] : [[profileName(S.profiles.get(target))]])]);
  page.innerHTML = `
  <div class="msg-layout ${target !== ROOM ? 'has-chat' : ''}">
    <aside class="msg-list card">
      <input class="search" id="msg-search" placeholder="Search people…">
      <a class="msg-conv ${target === ROOM ? 'active' : ''}" href="#/messages/${ROOM}"><span class="avatar room-av">🏛</span><div><strong>Campus room</strong><div class="small muted">Everyone on campus</div></div></a>
      <div id="conv-list"><div class="loading">Loading…</div></div>
    </aside>
    <section class="chat card">
      <div class="chat-head" id="chat-head"></div>
      <div class="chat-body" id="chat-body"><div class="loading">Loading messages…</div></div>
      <form class="chat-input" id="chat-form"><textarea rows="1" maxlength="2000" placeholder="Write a message… (Enter to send)" required></textarea><button class="btn btn-primary">Send</button></form>
    </section>
  </div>`;
  await renderConvList(target);
  $('#msg-search').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('#conv-list .msg-conv').forEach((el) => { el.style.display = el.dataset.name.includes(q) ? '' : 'none'; });
  });
  await openChat(target);
}

// Debounced: a burst of messages refreshes the conversation list once, not once per message.
let convTimer;
function renderConvListSoon(target) {
  clearTimeout(convTimer);
  convTimer = setTimeout(() => renderConvList(target), 1200);
}

let roomChannel;
function leaveRoom() { if (roomChannel) { supabase.removeChannel(roomChannel); roomChannel = null; } }

async function renderConvList(target) {
  const { data } = await supabase.from('messages').select('sender_id, recipient_id, created_at, seen_at, body')
    .not('recipient_id', 'is', null).or(`sender_id.eq.${S.user.id},recipient_id.eq.${S.user.id}`)
    .order('created_at', { ascending: false }).limit(500);
  const last = new Map(), unread = new Map();
  for (const m of data || []) {
    const other = m.sender_id === S.user.id ? m.recipient_id : m.sender_id;
    if (!last.has(other)) last.set(other, m);
    if (m.recipient_id === S.user.id && !m.seen_at) unread.set(other, (unread.get(other) || 0) + 1);
  }
  const people = [...S.profiles.values()].filter((p) => p.id !== S.user.id)
    .sort((a, b) => (last.get(b.id)?.created_at || '').localeCompare(last.get(a.id)?.created_at || '') || profileName(a).localeCompare(profileName(b)));
  const box = $('#conv-list');
  if (!box) return;
  box.innerHTML = people.map((p) => {
    const m = last.get(p.id);
    const u = unread.get(p.id);
    return `<a class="msg-conv ${p.id === target ? 'active' : ''}" href="#/messages/${esc(p.id)}" data-name="${esc(profileName(p).toLowerCase())}">
      <span class="av-wrap">${avatar({ name: profileName(p), photo: p.avatar_url, color: profileColor(p), size: 36 })}${S.online.has(p.id) ? '<span class="dot on-av"></span>' : ''}</span>
      <div class="conv-main"><strong>${esc(profileName(p))}</strong>${p.role === 'bot' ? ' <span class="pill">advisor</span>' : ''}
      <div class="small muted ellipsis">${m ? esc((m.sender_id === S.user.id ? 'You: ' : '') + m.body) : esc(profileStatus(p))}</div></div>
      ${u ? `<span class="badge inline">${u}</span>` : m ? `<span class="small muted">${timeAgo(m.created_at)}</span>` : ''}</a>`;
  }).join('');
}

const bubble = (m, isRoom) => {
  const mine = m.sender_id === S.user.id;
  const u = S.profiles.get(m.sender_id);
  const ticks = !isRoom && mine ? `<span class="ticks ${m.seen_at ? 'seen' : ''}" title="${m.seen_at ? 'Seen ' + clock(m.seen_at) : 'Sent'}">${m.seen_at ? '✓✓' : '✓'}</span>` : '';
  return `<div class="bubble-row ${mine ? 'mine' : ''}" data-mid="${m.id}">
    ${!mine && isRoom ? avatar({ name: profileName(u), photo: u?.avatar_url, color: profileColor(u), size: 28 }) : ''}
    <div class="bubble">${!mine && isRoom ? `<div class="b-name">${esc(profileName(u))}</div>` : ''}<div>${text(m.body)}</div>
    <div class="b-meta">${clock(m.created_at)} ${ticks}</div></div></div>`;
};

async function openChat(target) {
  const isRoom = target === ROOM;
  const other = isRoom ? null : S.profiles.get(target);
  const head = $('#chat-head'), body = $('#chat-body');
  if (!isRoom && !other) { body.innerHTML = '<div class="empty">That person doesn\'t exist. Prof. Pocketson may have "borrowed" them.</div>'; return; }
  head.innerHTML = isRoom
    ? '<a class="back-link" href="#/messages">←</a><strong>🏛 Campus room</strong> <span class="small muted">everyone can read this</span>'
    : `<a class="back-link" href="#/messages">←</a>${avatar({ name: profileName(other), photo: other.avatar_url, color: profileColor(other), size: 32 })}<div><strong>${esc(profileName(other))}</strong><div class="small muted">${S.online.has(other.id) ? '🟢 online · ' : ''}${esc(profileStatus(other))}</div></div>`;
  let q = supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(100);
  q = isRoom ? q.is('recipient_id', null) : q.or(`and(sender_id.eq.${S.user.id},recipient_id.eq.${target}),and(sender_id.eq.${target},recipient_id.eq.${S.user.id})`);
  const { data, error } = await q;
  if (error) { body.innerHTML = `<div class="alert alert-danger">${esc(error.message)}</div>`; return; }
  const msgs = (data || []).reverse();
  body.innerHTML = msgs.map((m) => bubble(m, isRoom)).join('') || `<div class="empty">${isRoom ? 'Nobody has said anything yet. Say hello.' : other.role === 'bot' ? 'Say something. ADVISOR-9000 will read it. ✓✓' : 'No messages yet. Say hello.'}</div>`;
  body.scrollTop = body.scrollHeight;
  if (!isRoom) markSeen(target);

  const form = $('#chat-form');
  const ta = form.querySelector('textarea');
  ta.focus();
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = ta.value.trim(); if (!v) return;
    ta.value = '';
    try {
      const m = await sendMessage(v, isRoom ? null : target);
      append(m);
    } catch (err) { toast(err.message, 'err'); ta.value = v; }
  });

  const append = (m) => {
    if (!document.body.contains(body) || body.querySelector(`[data-mid="${m.id}"]`)) return;
    body.querySelector('.empty')?.remove();
    body.insertAdjacentHTML('beforeend', bubble(m, isRoom));
    body.scrollTop = body.scrollHeight;
  };
  const onMsg = (e) => {
    if (!document.body.contains(body)) { cleanup(); return; }
    const m = e.detail;
    const belongs = isRoom ? m.recipient_id === null
      : (m.sender_id === target && m.recipient_id === S.user.id) || (m.sender_id === S.user.id && m.recipient_id === target);
    if (belongs) { append(m); if (!isRoom && m.sender_id === target) markSeen(target); }
    if (m.recipient_id) renderConvListSoon(target);
  };
  const onUpd = (e) => {
    if (!document.body.contains(body)) { cleanup(); return; }
    const m = e.detail;
    const row = body.querySelector(`[data-mid="${m.id}"]`);
    if (row) row.outerHTML = bubble(m, isRoom);
  };
  const cleanup = () => { document.removeEventListener('az:message', onMsg); document.removeEventListener('az:message-update', onUpd); leaveRoom(); };
  document.addEventListener('az:message', onMsg);
  document.addEventListener('az:message-update', onUpd);

  // The campus room has its own live feed, only while it is open.
  leaveRoom();
  if (isRoom) {
    roomChannel = supabase.channel(`campus-room-${S.user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        if (!document.body.contains(body) || !location.hash.startsWith('#/messages')) { cleanup(); return; }
        if (payload.new.recipient_id === null) append(payload.new);
      })
      .subscribe();
  }
}

async function markSeen(from) {
  const { error } = await supabase.from('messages').update({ seen_at: new Date().toISOString() })
    .eq('sender_id', from).eq('recipient_id', S.user.id).is('seen_at', null);
  if (!error) refreshUnread();
}
