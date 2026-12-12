import { semesterSections } from '@/data/semesterSections';
import { isStudyProgressUnit, isVideoUnit, supportsStudyProgress } from '@/data/subjects';
import { getUnitPdfUrl, withPdfAssetVersion } from '@/lib/pdfAssets';

const studySections = new Set(['subjects', 'syllabus', 'papers', 'lab-manuals', 'labs']);

export function getStudyPlanResources() {
  return Object.fromEntries(Object.entries(semesterSections).map(([semester, sections]) => {
    const subjects = sections
      .filter(({ id }) => studySections.has(id))
      .flatMap(({ items }) => items);
    const courses = new Map(subjects.filter(({ category }) => category === 'theory').map((subject) => [subject.id, subject]));
    const groups = new Map();
    for (const subject of subjects) {
      if (subject.locked) continue;
      for (const unit of subject.units) {
        const course = subject.category === 'question-paper'
          ? courses.get(unit.pdfDir) ?? courses.get(unit.id.replace(/-question-paper$/, ''))
          : undefined;
        const group = course ?? subject;
        if (!groups.has(group.id)) {
          groups.set(group.id, { id: group.id, name: group.name.trim(), resources: [] });
        }
        const direct = !isVideoUnit(unit) && unit.type !== 'external-links' && !unit.resources?.length;
        const href = direct
          ? withPdfAssetVersion(unit.openUrl ?? getUnitPdfUrl(subject, unit))
          : `/subject/${subject.id}/${unit.id}`;
        // Keep saved checklist and progress keys when a unit changes how it opens.
        const paperSource = subject.category === 'question-paper' && !unit.resources?.length
          ? (unit.openUrl ?? getUnitPdfUrl(subject, unit)).split('?')[0]
          : '';
        const sharedProgress = supportsStudyProgress(subject.category) && isStudyProgressUnit(unit);
        groups.get(group.id).resources.push({
          id: JSON.stringify([subject.id, unit.id, paperSource]),
          title: unit.name,
          subjectId: sharedProgress ? subject.id : `study-plan-${semester}/${subject.id}`,
          unitId: paperSource ? JSON.stringify([unit.id, paperSource]) : unit.id,
          href,
          direct,
        });
      }
    }
    return [semester, [...groups.values()]];
  }));
}
