'use client';

import { useState } from 'react';

export function Citation({ file, page }) {
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(file.pages) || page > file.pages ||
      !/^(?:\/pdfs\/|https:\/\/)/i.test(file.source)) return null;
  return <a href={file.source.split('#')[0] + '#page=' + page} target="_blank" rel="noopener noreferrer">
    {file.title} · PDF page {page}
  </a>;
}

export default function StudyTools({ files, selected, topics }) {
  const [choice, setChoice] = useState({});
  const scope = selected ? [selected] : files;
  const cards = scope.flatMap(file => file.cards.map(card => ({ ...card, file })));
  const repeats = selected?.paper ? selected.topics : topics;
  return <>
    <details>
      <summary>Subject overview</summary>
      {files.map(f => <article key={f.rev}>
        <strong>{f.title}</strong>
        {f.summary.length ? <><p>{f.summary[0].text}</p><Citation file={f} page={f.summary[0].page} /></> : <p>Check the original PDF.</p>}
      </article>)}
      <small>Extractive highlights. Scans, equations and diagrams require the original PDF.</small>
    </details>
    <details>
      <summary>Short notes &amp; explanations</summary>
      {scope.map(file => <article key={file.rev}>
        <strong>{file.title}</strong>
        <small>{file.readable}/{file.pages} searchable pages · {file.ocr} OCR · {file.flagged} flagged for review</small>
        {file.cards.map((card,i) => <p key={i}>{card.text} <Citation file={file} page={card.page} /></p>)}
        {file.summary.map(row => <p key={row.page}>{row.ocr ? 'OCR · ' : 'Excerpt · '}{row.text} <Citation file={file} page={row.page} /></p>)}
        {!file.summary.length && <small>No reliable summary. Verify the scan.</small>}
      </article>)}
    </details>
    <details>
      <summary>Recurring exam phrases</summary>
      <small>Distinct pages in past papers, not exam counts or predictions. Check scans for OCR errors.</small>
      {!repeats.length && <p>No recurring phrases verified in this selection. Select an individual paper collection for its page counts.</p>}
      {repeats.map(({ term, count, refs }) => <article key={term}>
        <strong>{term} · {count} pages</strong>
        {refs.map(([rev,page]) => <Citation key={rev + page} file={files.find(f => f.rev === rev)} page={page} />)}
      </article>)}
    </details>
    <details>
      <summary>Practice · MCQs &amp; flashcards</summary>
      {!cards.length && <p>No reviewed cards yet for this selection.</p>}
      {cards.map((card,i) => <article key={i}>
        <strong>{card.question || card.terms[0]}</strong>
        {card.options?.map(option => <button key={option} aria-pressed={choice[i] === option}
          onClick={() => setChoice({ ...choice, [i]: option })}>{option}</button>)}
        {choice[i] && <p role="status">{choice[i] === card.correct ? 'Correct' : 'Try again'}</p>}
        <details>
          <summary>Reveal flashcard</summary>
          {card.correct && <b>{card.correct}</b>}
          <p>{card.text}</p>
          <Citation file={card.file} page={card.page} />
        </details>
      </article>)}
    </details>
  </>;
}
