'use client';

import Link from 'next/link';
import { ArrowUpRight, ChevronDown, ClipboardCheck, ListTodo, Plus, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { getUnitStatus, setUnitStatus, STUDY_STATUSES, useStudyProgress } from './UnitProgress';
import styles from './StudyPlan.module.css';

const STORAGE_KEY = 'cseb-study-plans-v1';
const CHANGE_EVENT = 'cseb-study-plan-change';
const EMPTY_PLAN = '{}';

function subscribe(update) {
  window.addEventListener('storage', update);
  window.addEventListener(CHANGE_EVENT, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(CHANGE_EVENT, update);
  };
}

function getSnapshot() {
  try { return localStorage.getItem(STORAGE_KEY) ?? EMPTY_PLAN; }
  catch { return EMPTY_PLAN; }
}

function readPlans(snapshot) {
  try {
    const plans = JSON.parse(snapshot);
    return plans && typeof plans === 'object' && !Array.isArray(plans) ? plans : {};
  } catch {
    return {};
  }
}

function getSelected(plans, semester) {
  return Array.isArray(plans[semester]) ? plans[semester] : [];
}

export default function StudyPlan({ semester, groups }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_PLAN);
  const progress = useStudyProgress();
  const [subjectChoice, setSubjectChoice] = useState('');
  const [choice, setChoice] = useState('');
  const [error, setError] = useState('');
  const selected = new Set(getSelected(readPlans(snapshot), semester));
  const checklist = groups.map((group) => ({
    ...group,
    resources: group.resources.filter(({ id }) => selected.has(id)),
  })).filter(({ resources }) => resources.length);
  const entries = checklist.flatMap(({ resources }) => resources);
  const statusOf = ({ subjectId, unitId }) => getUnitStatus(progress, subjectId, unitId);
  const isComplete = (resource) => statusOf(resource) === 'completed';
  const completed = entries.filter(isComplete).length;
  const available = groups.map((group) => ({
    ...group,
    resources: group.resources.filter(({ id }) => !selected.has(id)),
  })).filter(({ resources }) => resources.length);
  const activeGroup = available.find(({ id }) => id === subjectChoice);
  const canAdd = activeGroup?.resources.some(({ id }) => id === choice);

  function updatePlan(id, add) {
    try {
      const plans = readPlans(localStorage.getItem(STORAGE_KEY));
      const ids = getSelected(plans, semester);
      plans[semester] = add ? [...new Set([...ids, id])] : ids.filter((savedId) => savedId !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
      window.dispatchEvent(new Event(CHANGE_EVENT));
      setError('');
      if (add) setChoice('');
    } catch {
      setError('Could not save your study plan on this device.');
    }
  }

  function changeStatus(resource, status) {
    try {
      setUnitStatus(resource.subjectId, resource.unitId, status);
      setError('');
    } catch {
      setError('Could not save study status on this device.');
    }
  }

  return (
    <details className={styles.panel} id="study-plan">
      <summary className={styles.heading}>
        <span className={styles.planIcon}><ClipboardCheck size={24} aria-hidden="true" /></span>
        <span className={styles.identity}>
          <strong>Study Plan</strong>
          <small>Semester {semester}</small>
        </span>
        <span className={styles.progress}>
          <span className={styles.count} aria-live="polite">{completed} of {entries.length} complete</span>
          <progress aria-label="Study plan completion" value={completed} max={entries.length || 1} />
        </span>
        <span className={styles.disclosure}><ChevronDown size={20} aria-hidden="true" /></span>
      </summary>
      <div className={styles.content}>
        {available.length > 0 && (
          <form className={styles.add} onSubmit={(event) => {
            event.preventDefault();
            if (canAdd) updatePlan(choice, true);
          }}>
            <label className={styles.field}>Subject
              <select value={activeGroup?.id ?? ''} onChange={(event) => {
                setSubjectChoice(event.target.value);
                setChoice('');
              }}>
                <option value="">Choose a subject or collection</option>
                {available.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className={styles.field}>Resource
              <select disabled={!activeGroup} value={canAdd ? choice : ''} onChange={(event) => setChoice(event.target.value)}>
                <option value="">Choose a unit, syllabus, or paper</option>
                {activeGroup?.resources.map((resource) => {
                  const status = statusOf(resource);
                  return <option key={resource.id} value={resource.id}>{resource.title}{status !== 'todo' && ` (${STUDY_STATUSES[status]})`}</option>;
                })}
              </select>
            </label>
            <button type="submit" disabled={!canAdd}><Plus size={18} aria-hidden="true" />Add</button>
          </form>
        )}

        {entries.length > 0 ? (
          checklist.map(({ id, name, resources }) => (
            <section className={styles.subjectGroup} key={id} aria-label={name}>
              <div className={styles.subjectHeading}>
                <h3>{name}</h3>
                <small>{resources.filter(isComplete).length} of {resources.length} complete</small>
              </div>
              <ul className={styles.statusSummary} aria-label={`Progress for ${name}`}>
                {Object.entries(STUDY_STATUSES).map(([value, label]) => (
                  <li key={value}>{label} <strong>{resources.filter((resource) => statusOf(resource) === value).length}</strong></li>
                ))}
              </ul>
              <ul className={styles.list}>
                {resources.map((resource) => (
                  <li key={resource.id} className={styles.row} data-complete={isComplete(resource)}>
                    <label className={styles.checkbox}>
                      <input type="checkbox" checked={isComplete(resource)} onChange={(event) => changeStatus(resource, event.target.checked ? 'completed' : 'todo')} />
                      <span className={styles.srOnly}>Mark {name} — {resource.title} complete</span>
                    </label>
                    <div className={styles.resource}>
                      {resource.direct
                        ? <a href={resource.href} target="_blank" rel="noopener noreferrer" data-recent-title={resource.title}>{resource.title}<ArrowUpRight size={15} aria-hidden="true" /></a>
                        : <Link href={resource.href}>{resource.title}<ArrowUpRight size={15} aria-hidden="true" /></Link>}
                    </div>
                    <select className={styles.statusSelect} aria-label={`Study status for ${name} — ${resource.title}`} value={statusOf(resource)} onChange={(event) => changeStatus(resource, event.target.value)}>
                      {Object.entries(STUDY_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    <button type="button" className={styles.remove} aria-label={`Remove ${resource.title} from study plan`} title="Remove from plan" onClick={() => updatePlan(resource.id, false)}><X size={18} aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ) : <div className={styles.empty}>
          <ListTodo size={24} aria-hidden="true" />
          <p>{groups.length ? 'Add resources to start your checklist.' : 'Study resources for this semester will appear here when available.'}</p>
        </div>}
        {error && <p role="status">{error}</p>}
      </div>
    </details>
  );
}
