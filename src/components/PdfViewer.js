'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, Sparkles } from 'lucide-react';
import { PdfChat } from '@/study/StudyLauncher';
import styles from './PdfViewer.module.css';
import SavePdfOffline from './SavePdfOffline';

export default function PdfViewer({ pdfUrl, downloadUrl, downloadFileName, subject, unit, overlay, onBack }) {
  const [aiOpen, setAiOpen] = useState(false);
  const openUrl = unit.openUrl ?? pdfUrl;
  const [started, setStarted] = useState(false);
  const [resolved, setResolved] = useState(null);
  const wrapper = useRef(null);
  const source = overlay?.source || openUrl;
  const id = overlay ? overlay.id || resolved : subject.id + '/' + unit.id;
  useEffect(() => {
    if (!overlay || overlay.id) return;
    const controller = new AbortController();
    const match = files => files.find(f => f.sourceUrl === source)?.id;
    try {
      const cached = match(JSON.parse(localStorage.getItem('cseb-pdf-catalog-v1'))?.files || []);
      if (cached) { queueMicrotask(() => setResolved(cached)); return; }
    } catch { /* Catalog storage is optional. */ }
    fetch('/api/pdf-catalog', {signal:controller.signal}).then(r => r.json())
      .then(data => setResolved(match(data.files))).catch(()=>{});
    return () => controller.abort();
  }, [overlay,source]);
  useEffect(() => {
    const root = wrapper.current;
    if (!root) return;
    const viewport = window.visualViewport;
    function resize() {
      root.style.setProperty('--visible-height', (viewport?.height || window.innerHeight) + 'px');
      root.style.setProperty('--visible-top', (viewport?.offsetTop || 0) + 'px');
    }
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
    };
  }, []);
  const panel = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (!aiOpen) return;
    const dialog = panel.current;
    const mobile = window.matchMedia('(max-width: 800px), (max-height: 500px) and (pointer: coarse)');
    function layout() {
      dialog.close();
      if (mobile.matches) dialog.showModal();
      else {
        dialog.show();

      }
    }
    layout();
    mobile.addEventListener('change', layout);
    return () => {
      mobile.removeEventListener('change', layout);
      dialog.close();
    };
  }, [aiOpen]);

  const isVideo = unit.type === 'video' || unit.type === 'youtube' || !!unit.videoUrl;
  const isYouTube = unit.type === 'youtube';

  // ===================== FULL SCREEN VIDEO =====================
  if (isVideo) {
    return (
        <div
            style={{
              background: '#0a0a0a',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid #222',
              marginBottom: '16px',
            }}
        >
          {/* Toolbar */}
          <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#111',
                borderBottom: '1px solid #222',
              }}
          >
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} />
            </div>

            <span
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: '12px',
                  color: '#888',
                  fontFamily: 'monospace',
                }}
            >
            {subject.code} · {unit.name}{unit.topic ? ` · ${unit.topic}` : ''}
          </span>

            <div style={{ width: 42 }} />
          </div>

          {/* Video or YouTube iframe */}
          <div
              style={{
                background: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: isYouTube ? 'auto' : '70vh',
                padding: isYouTube ? '0' : '20px',
              }}
          >
            {isYouTube ? (
              <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%' /* 16:9 */ }}>
                <iframe
                  src={`${unit.videoUrl}?rel=0&modestbranding=1&autoplay=0`}
                  title={`${subject.code} · ${unit.topic}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                  }}
                />
              </div>
            ) : (
              <video
                  src={unit.videoUrl}
                  controls
                  controlsList="nodownload"
                  style={{
                    width: '100%',
                    maxHeight: '75vh',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
              >
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        </div>
    );
  }

  const enabled = !!id && !subject.locked && process.env.NEXT_PUBLIC_STUDY_PILOT === '1';
  const title = [subject.code, unit.name, unit.topic].filter(Boolean).join(' · ');
  function returnToPdf() {
    setAiOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={wrapper} className={styles.wrapper} aria-label={title}>
      <div className={styles.toolbar}>
        {onBack ? <button onClick={onBack} aria-label="Back"><ArrowLeft size={19} /></button>
          : <a aria-label="Back" href={'/subject/' + subject.id}><ArrowLeft size={19} /></a>}
        <a className={styles.title} href={openUrl} title="Open original PDF in a new tab" target="_blank" rel="noopener noreferrer">{title}</a>
        {!overlay?.saved && <SavePdfOffline compact catalogId={id} revision={String(unit.revision ?? unit.updatedAt ?? '')}
          url={source} title={title} />}
        {downloadUrl && <a href={downloadUrl} aria-label="Download PDF" title="Download PDF"
          download={downloadUrl.startsWith('/') || overlay?.saved ? downloadFileName : undefined}>
          <Download size={17} /><span>Download</span>
        </a>}
        {enabled && <button type="button" ref={toggle} className={styles.toggle}
          aria-pressed={aiOpen} onClick={() => { setStarted(true); setAiOpen(!aiOpen); }}>
          <Sparkles size={16} aria-hidden="true" /> AI Mode
        </button>}
      </div>
      <div className={aiOpen ? styles.split : styles.reader}>
        <iframe className={styles.document} title={title} src={openUrl} />
        {started && <dialog ref={panel} className={styles.panel} aria-label="Dhura AI Beta"
          onCancel={event => { event.preventDefault(); returnToPdf(); }}>
          <div className={styles.heading}>
            <button type="button" onClick={returnToPdf}>← Return to PDF</button>
            <strong><Sparkles size={17} aria-hidden="true" /> Dhura AI <small>BETA</small></strong>
          </div>
          <PdfChat key={source} id={id} source={source} saved={overlay?.saved ? openUrl.split('#')[0] : undefined} />
        </dialog>}
      </div>
    </section>
  );
}
