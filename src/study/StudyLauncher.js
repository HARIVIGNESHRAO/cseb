'use client';

import { Component, useEffect, useState } from 'react';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p role="alert">Dhura AI unavailable. You can still use the PDF.</p> : this.props.children;
  }
}

export function PdfChat({ id, source, saved }) {
  const [panel, setPanel] = useState(<p role="status">Opening Dhura AI…</p>);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { default: Chat, resolveStudy } = await import('./StudyChat');
        const study = await resolveStudy(id, source);
        if (!cancelled) setPanel(study?.original
          ? <Chat {...study} saved={saved} compact />
          : <p role="status">No study material is available for this PDF yet.</p>);
      } catch {
        if (!cancelled) setPanel(<p role="status">Couldn’t load the study material. Try again online.</p>);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, source, saved]);
  return <Boundary>{panel}</Boundary>;
}
