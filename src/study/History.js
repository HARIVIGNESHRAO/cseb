'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './StudyChat.module.css';
import { archive, parseBackup, storage } from './history.mjs';

export default function History({ scope, turns, restore, busy, setReady, compact }) {
  const [open, setOpen] = useState(false);
  const chats = useRef([]);
  const active = useRef('');
  const [list, setList] = useState([]);
  const [warning, warn] = useState('');
  const [ready, loaded] = useState(false);
  const [reading, setReading] = useState(false);
  const writable = useRef(false);

  function select(item) {
    active.current = item?.id || '';
    restore(item?.turns || []);
  }
  useEffect(() => {
    let stale = false;
    storage(scope).then(items => {
      if (stale) return;
      writable.current = true;
      chats.current = items;
      setList(items);
      if (items.length) select(items[0]);
    }).catch(() => warn('History unavailable. This chat is temporary.'))
      .finally(() => { if (!stale) { loaded(true); setReady(true); } });
    return () => { stale = true; };
    // Parent remounts this panel when material or source scope changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  const save = useCallback(items => {
    chats.current = items;
    setList(items);
    if (writable.current) storage(scope,items).catch(() => warn('History change could not be saved. Check browser storage.'));
  }, [scope]);
  useEffect(() => {
    if (!ready || !turns.length || chats.current.find(c => c.id === active.current)?.turns === turns) return;
    active.current ||= crypto.randomUUID();
    save([{id:active.current,turns}, ...chats.current.filter(c => c.id !== active.current)].slice(0,10));
  }, [turns,ready,save]);

  async function load(file) {
    if (!file) return;
    setReading(true); setReady(false);
    try {
      if (file.size > 256 * 1024) throw Error();
      select({ turns: parseBackup(await file.text(),scope) });
    } catch { warn('Invalid backup. Choose a small Dhura AI export for this material and search scope.'); }
    finally { setReading(false); setReady(true); }
  }
  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([archive(scope,turns)],{type:'application/json'}));
    link.download = 'dhura-chat.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  const current = list.find(c => c.turns === turns)?.id || '';
  if (compact) return <div className={styles.historyBar} onKeyDown={e => {
    if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); }
  }}>
    <button aria-expanded={open} onClick={() => setOpen(!open)}>History</button>
    <button disabled={busy || !ready} onClick={() => { select(); setOpen(false); }}>New Chat</button>
    <button disabled={busy || !current} onClick={() => {
      if (!confirm('Delete this chat from this device?')) return;
      const remaining = list.filter(c => c.id !== current);
      save(remaining); select(remaining[0]); setOpen(false);
    }}>Delete Chat</button>
    {warning && <small role="status">{warning}</small>}
    {open && <aside className={styles.drawer} aria-label="Conversation history">
      <strong>Chats for this PDF</strong>
      <small>Stored on this device · Last 10 chats, 10 turns each</small>
      {!list.length && <p>No saved conversations yet.</p>}
      {list.map(c => <button key={c.id} disabled={busy} aria-pressed={current === c.id}
        onClick={() => {
          const items = [c,...list.filter(item=>item.id!==c.id)];
          save(items); select(c); setOpen(false);
        }}>{c.turns[0].query.slice(0,64)}</button>)}
    </aside>}
  </div>;
  return <details>
    <summary>Chat history · this device</summary>
    <small>Last 10 chats per selection, 10 turns each. Anyone using this browser profile can read them. Backups are plain text in JSON. Imported responses are unverified.</small>
    <fieldset disabled={busy || !ready || reading}>
      <select aria-label="Saved chats" value={current} onChange={e => select(list.find(c => c.id === e.target.value))}>
        <option value="">New conversation</option>
        {list.map(c => <option key={c.id} value={c.id}>{c.turns[0].query.slice(0,50)}</option>)}
      </select>
      <button onClick={() => select()}>New chat</button>
      <button disabled={!turns.length} onClick={download}>Export chat</button>
      <button disabled={!current} onClick={() => {
        const remaining = list.filter(c => c.id !== active.current);
        save(remaining); select(remaining[0]);
      }}>Delete chat</button>
      <button onClick={() => {
        if (confirm('Delete all Dhura AI chats on this browser, across every subject?')) {
          storage(null,[]).then(() => { save([]); select(); }).catch(() => warn('Could not clear storage.'));
        }
      }}>Clear all history</button>
      <label>Import chat <input type="file" accept=".json" onChange={e => {
        load(e.target.files[0]); e.target.value = '';
      }} /></label>
    </fieldset>
    <div role="status">{warning}</div>
  </details>;
}
