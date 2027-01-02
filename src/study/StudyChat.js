'use client';

import { useEffect, useRef, useState } from 'react';
import { AlignLeft, Lightbulb, ArrowUpRight } from 'lucide-react';
import Markdown from './Markdown';
import History from './History';
import styles from './StudyChat.module.css';

import StudyTools, { Citation } from './StudyTools';
import { readStudyFile } from './knowledge';

export async function resolveStudy(id, source) {
  const subject = id.split('/')[0];
  const manifest = await readStudyFile(subject);
  const files = [...new Map(manifest.files.map(f => [f.rev, f])).values()];
  if (manifest.subject !== subject || !files.length) return null;
  const original = manifest.files.find(f => f.id === id && f.source === source);
  if (source && !original) return null;
  return { manifest, files, original };
}

const promptIcons = [AlignLeft, Lightbulb];
const prompts = ['Summarize this PDF', 'Explain key concepts'];

export default function StudyChat({ manifest, files, original, saved, close, compact = false }) {
  const [selection, setSelection] = useState(original?.rev || '');
  const selected = files.find(f => f.rev === selection);
  const [turns, setTurns] = useState([]);
  const liveAvailable = compact && process.env.NEXT_PUBLIC_DHURA_LIVE === '1';
  const [consent, setConsent] = useState(false);
  const [quota, setQuota] = useState(null);
  const followScroll = useRef(true);
  const limit = quota?.limit;
  const blocked = !!limit || quota?.remaining === 0;
  function updateQuota(next) {
    setQuota(next);
    try { localStorage.setItem('dhura-quota-change', JSON.stringify(next)); } catch {}
  }
  useEffect(() => {
    if (!liveAvailable || !consent) return;
    let active=true;
    async function sync(event) {
      if (event?.type === 'storage' && event.key !== 'dhura-quota-change') return;
      try {
        const {readQuota} = await import('./live.mjs');
        const status = await readQuota();
        if (active && status) setQuota(status);
      } catch { /* Offline search still works. */ }
    }
    sync();
    window.addEventListener('focus',sync);
    window.addEventListener('storage',sync);
    const timer = quota?.reset && setTimeout(() => { setQuota(null); sync(); },Math.max(0,quota.reset-Date.now()+500));
    return () => {
      active=false; clearTimeout(timer);
      window.removeEventListener('focus',sync);
      window.removeEventListener('storage',sync);
    };
  },[consent,liveAvailable,quota?.reset]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [detail, setDetail] = useState(false);
  const [scope, setScope] = useState('notes');
  const historyKey = JSON.stringify([manifest.subject,selection,scope,files.map(f=>f.rev)]);
  const [question, setQuestion] = useState('');
  const job = useRef(null);
  const searchWorker = useRef(null);
  const history = useRef(null);
  const last = turns.at(-1);
  const supportsModel = window.isSecureContext && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined'
    && navigator.onLine && (!navigator.deviceMemory || navigator.deviceMemory >= 4);

  useEffect(() => () => {
    job.current?.stop();
    searchWorker.current?.terminate();
  }, []);
  useEffect(() => {
    if (history.current && followScroll.current) history.current.scrollTop = history.current.scrollHeight;
  }, [turns, draft]);

  function run(model, data, finish) {
    if (job.current) return;
    const fallback = model ? 'No reliable model answer. Check the source passage.' : 'Search unavailable. You can still open the PDF.';
    setNotice('');
    let worker;
    try {
      worker = model ? new Worker(new URL('./model.worker.js', import.meta.url))
        : searchWorker.current ?? new Worker(new URL('./search.worker.js', import.meta.url));
      if (!model) searchWorker.current = worker;
    } catch {
      setNotice(fallback);
      return;
    }
    function stop(reuse = false) {
      clearTimeout(timer);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      if (!reuse || model) {
        worker.terminate();
        if (!model) searchWorker.current = null;
      }
      job.current = null;
    }
    function fail() {
      stop();
      setBusy('');
      setNotice(fallback);
    }
    const timer = setTimeout(fail, model ? 90000 : 30000);
    job.current = { stop };
    worker.onerror = fail;
    worker.onmessageerror = fail;
    worker.onmessage = ({ data }) => {
      if (data.progress != null) {
        setBusy('Model download ' + data.progress + '%');
        return;
      }
      stop(true);
      setBusy('');
      if (model && !data.answer) setNotice(fallback);
      else finish(data);
    };
    setBusy(model ? 'Preparing on-device model…' : 'Searching…');
    worker.postMessage(data);
  }

  async function generate(turn) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22000);
    const current = { stop() {
      clearTimeout(timer);
      controller.abort();
      job.current = null;
      setDraft('');
    }};
    job.current = current;
    setBusy('Generating explanation…');
    try {
      const { explain } = await import('./live.mjs');
      const answer = await explain(original, turn.hits.map(r=>r.hit), turn.query, controller.signal,
        text => { if (job.current === current) setDraft(text); },updateQuota);
      if (job.current === current) setTurns(items => items.map(t => t === turn ? {...t, explanation:answer} : t));
    } catch (error) {
      if (job.current === current) setNotice(error.message === 'limit'
        ? 'Live quota reached. Showing PDF results.'
        : 'Live explanation unavailable. Showing the PDF passage.');
    } finally {
      clearTimeout(timer);
      if (job.current === current) {
        job.current = null;
        setDraft('');
        setBusy('');
      }
    }
  }

  function ask(text) {
    const query = text.trim();
    if (!ready || !query || job.current) return;
    followScroll.current = true;
    const live = liveAvailable && consent && !blocked && navigator.onLine;
    if (compact && prompts.includes(query)) {
      const concepts = query === prompts[1] && selected.cards.length > 0;
      const rows = concepts ? selected.cards : selected.summary;
      const hits = rows.filter(row=>Number.isSafeInteger(row.page) && row.page>0 && row.page<=selected.pages)
        .slice(0,3).map(row => ({
          key: selected.rev,
          hit: {page:row.page,ocr:row.ocr,excerpt:row.text,label:concepts?'Reviewed concept':'PDF highlight'},
        }));
      const turn = {query,hits,unavailable:[],partial:true};
      setTurns(items => [...items.slice(-9),turn]);
      if (live && hits.length && !concepts && !hits.some(r=>r.hit.ocr)) generate(turn);
      setQuestion('');
      setNotice('');
      return;
    }
    const sources = files.filter(f => scope === 'papers' ? f.paper :
      (!selected || f.rev === selected.rev || (scope === 'both' && f.paper)))
      .map(({ rev, parts }) => ({ rev, parts }));
    if (!sources.length) {
      setNotice('No exam papers linked here. Check the semester paper collection.');
      return;
    }
    run(false, { question: query, detail, previous: last?.topic, sources, prior: last?.hits }, results => {
      const hits = results.filter(r => r.hit).sort((a,b) => Number(!!b.hit.answer) - Number(!!a.hit.answer) || (b.hit.rank || 0) - (a.hit.rank || 0)).slice(0,3);
      const turn = { query, hits, topic: hits[0]?.hit.topic, unavailable: results.filter(r => r.unavailable).map(({key}) => ({key})) };
      setTurns(items => [...items.slice(-9), turn]);
      if (live && hits[0]?.key === original?.rev &&
          !hits[0].hit.answer && !hits[0].hit.ocr) generate(turn);
      setQuestion('');
    });
  }

  function modelAnswer() {
    const { hit } = last.hits[0];
    run(true, { question: [hit.context, last.query].join(' '), excerpt: hit.excerpt }, ({ answer }) =>
      setTurns(items => [...items.slice(0,-1), { ...last, model: answer }]));
  }

  return <section className={compact ? styles.chat + " " + styles.compact : styles.chat} aria-label={manifest.code + " study assistant"}>
    <History compact={compact} key={historyKey} scope={historyKey} turns={turns} busy={!!busy} setReady={setReady}
      restore={items => { followScroll.current=true; setTurns(items); setQuestion(''); setNotice(''); }} />
    {!compact && <>
    <header><strong>Dhura AI <small>BETA</small> · {manifest.code}</strong>
      <button onClick={close}>Close</button>
    </header>
    <small>By Dhurandhar — Your personal academic companion.</small>
    <small>Questions stay on this device. Clear local history on shared devices.</small>
    <select aria-label="Study material" value={selection} disabled={!!busy} onChange={e => {
      if (selection === e.target.value) return;
      setReady(false); setSelection(e.target.value); setTurns([]); setNotice(''); setScope('notes');
    }}>
      <option value="">Entire subject · {manifest.name}</option>
      {files.map(f => <option key={f.rev} value={f.rev}>{f.title}</option>)}
    </select>
    <StudyTools key={selection} files={files} selected={selected} topics={manifest.topics} />
    <select aria-label="Search sources" disabled={!!busy} value={scope} onChange={e => {
      if (scope === e.target.value) return;
      setReady(false); setScope(e.target.value); setTurns([]); setNotice('');
    }}>
      <option value="notes">{selected ? 'Selected document' : 'All subject documents'}</option>
      <option value="both">Selection + past papers</option>
      <option value="papers">Past papers only</option>
    </select>
    <label><input type="checkbox" checked={detail} onChange={e => setDetail(e.target.checked)} /> Detailed source context</label>
    <small>Search PDF passages with a question. Only answers marked “Reviewed summary” have been checked. Text extraction may misread diagrams, handwritten notes and equations.</small>
    </>}
    <div className={styles.history} ref={history} onScroll={e => {
      const el=e.currentTarget;
      followScroll.current=el.scrollHeight-el.scrollTop-el.clientHeight < 64;
    }} role="log" aria-label="Conversation">
      {turns.map(({ query, hits, unavailable, model, imported, explanation, partial }, i) => <article key={i}>
        <strong>{query}</strong>
        {partial && hits.length > 0 && <small>Partial PDF summary · selected passages only</small>}
        {(explanation || (draft && i === turns.length - 1)) && <div>
          <b>{explanation?.reviewed ? 'Reviewed explanation' : 'AI explanation · unreviewed'}</b>
          <Markdown text={explanation?.text || draft} />
        </div>}
        {unavailable.map(r => <p key={r.key}>{files.find(f => f.rev === r.key)?.title} partly or fully unavailable. Try opening online.</p>)}
        {imported !== undefined && <p><b>Imported · unverified</b>{imported}</p>}
        {imported === undefined && !hits.length && <p>I couldn’t find enough evidence in this PDF. Try a more specific question.</p>}
        {hits.map(({ key, hit }, index) => {
          const file = files.find(f => f.rev === key);
          const exams = file.paper;
          return <div key={key + index}>
            {hit.context && <small>Following up on {hit.context}</small>}
            {hit.answer && <p><b>Reviewed summary · checked against notes</b>{hit.answer}</p>}
            <p><b>{hit.label || (exams ? 'Exam passage' : 'Notes passage')}{hit.ocr && ' · OCR, verify scan'}</b>{hit.excerpt}</p>
            <Citation file={file} page={hit.page} />
            {key === original?.rev && saved && <a href={saved + '#page=' + hit.page} target="_blank" rel="noopener noreferrer">Saved copy · page {hit.page}</a>}
          </div>;
        })}
        {model && <p><b>Model-selected answer · unreviewed</b>{model}</p>}
      </article>)}
    </div>
    {compact && <div className={turns.length ? styles.suggestions : styles.starters}>
      {!turns.length && <strong>What would you like to study?</strong>}
      {prompts.map((text, i) => {
        const Icon = promptIcons[i];
        return <button type="button" key={text} disabled={!ready || !!busy} onClick={() => ask(text)}>
          {!turns.length && <Icon size={17} aria-hidden="true" />}
          {text}
          {!turns.length && <ArrowUpRight size={15} aria-hidden="true" />}
        </button>;
      })}
    </div>}
    {!compact && last?.hits.length > 0 && !files.find(f => f.rev === last.hits[0].key)?.paper && !last.model && <details key={turns.length}>
      <summary>Optional on-device answer</summary>
      <small>Experimental DistilBERT selects text from the first passage. Hugging Face model weights: 65,811,627 bytes plus tokenizer and runtime (~23 MB). Only model files are requested. Your question stays local. May use significant memory.</small>
      {supportsModel ? <button disabled={!!busy} onClick={modelAnswer}>Download and run on device</button> : <p>Model unavailable here. Use the passages.</p>}
    </details>}
    {liveAvailable && <label className={styles.consent}><input type="checkbox" checked={consent} disabled={!!busy}
      onChange={event => setConsent(event.target.checked)} /> Use Cloudflare AI · 5/day
      <small>Cloudflare receives your question, matched topic and approved excerpts.</small>
      {consent && <small role="status">
        {limit === 'trial' ? 'Private trial complete. ' : limit === 'platform' ? 'Shared platform budget exhausted. ' :
          limit === 'personal' ? 'Personal daily limit reached. ' : ''}
        {quota ? quota.remaining + ' of 5 left' : 'Quota unavailable'} · Resets 00:00 UTC
      </small>}
    </label>}
    <div role="status">{busy || notice}</div>
    <form onSubmit={e => { e.preventDefault(); ask(question); }}>
      <input aria-label="Study question" placeholder={compact ? "Ask about this PDF…" : "Ask about your material…"} value={question} maxLength={240} onChange={e => setQuestion(e.target.value)} disabled={!ready || !!busy} />
      {busy ? <button type="button" onClick={() => { job.current?.stop(); setBusy(''); setNotice('Cancelled.'); }}>Stop Generation</button>
        : <button disabled={!ready || !question.trim()} type="submit">Ask</button>}
    </form>
    <small>AI can make mistakes. Verify important information with your study materials.</small>
  </section>;
}
