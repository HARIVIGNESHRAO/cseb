import { semesterSections } from '@/data/semesterSections';
import { isVideoUnit } from '@/data/subjects';
import { getUnitPdfUrl, withPdfAssetVersion } from '@/lib/pdfAssets';

export function getSemesterUpdates() {
  return Object.fromEntries(Object.entries(semesterSections).map(([semester, sections]) => {
    const files = new Map();
    for (const { items } of sections) {
      for (const subject of items) {
        if (subject.locked) continue;
        for (const unit of subject.units) {
          if (isVideoUnit(unit) || unit.type === 'external-links') continue;
          const entries = unit.resources?.length
            ? unit.resources.filter(({ canPreview }) => canPreview)
              .map((resource) => ({ title: resource.name, date: resource.addedAt, href: resource.fileUrl }))
            : unit.addedAt
              ? [{ title: unit.name, date: unit.addedAt, href: unit.openUrl ?? getUnitPdfUrl(subject, unit) }]
              : [];
          for (const { title, date, href } of entries) {
            if (!href || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !Number.isFinite(Date.parse(date))) continue;
            if (!files.has(href) || files.get(href).date < date) {
              files.set(href, { title, date, href: withPdfAssetVersion(href), collection: subject.name.trim() });
            }
          }
        }
      }
    }
    return [semester, [...files.values()].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 3)];
  }));
}
