import { ArrowUpRight, FileText, Sparkles } from 'lucide-react';
import ResourceDisclosure from './ResourceDisclosure';
import styles from './RecentMaterials.module.css';

const formatDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export default function SemesterUpdates({ semester, updates }) {
  if (!updates.length) return null;

  return (
    <ResourceDisclosure id="whats-new" title="What’s New" subtitle={`Semester ${semester}`} icon={Sparkles}>
      <div className={styles.grid}>
        {updates.map(({ title, date, href, collection }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" data-recent-title={title} className={styles.item}>
            <FileText size={20} aria-hidden="true" />
            <span>
              <strong>{title}</strong>
              <small>{collection} · <time dateTime={date}>{formatDate.format(new Date(date))}</time></small>
            </span>
            <ArrowUpRight className={styles.openIcon} size={17} aria-hidden="true" />
          </a>
        ))}
      </div>
    </ResourceDisclosure>
  );
}
