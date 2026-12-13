import { ChevronDown } from 'lucide-react';
import styles from './ResourceDisclosure.module.css';

export default function ResourceDisclosure({ id, title, subtitle, icon: Icon, summary, children }) {
  return (
    <details className={styles.panel} id={id}>
      <summary className={styles.heading} data-has-summary={Boolean(summary)}>
        <span className={styles.icon}><Icon size={24} aria-hidden="true" /></span>
        <span className={styles.identity}>
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </span>
        {summary}
        <span className={styles.disclosure}><ChevronDown size={20} aria-hidden="true" /></span>
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
