'use client';

import Link from 'next/link';
import { ArrowUpRight, ClipboardCheck, ListTodo, Plus, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { getUnitStatus, setUnitStatus, STUDY_STATUSES, useStudyProgress } from './UnitProgress';
import styles from './StudyPlan.module.css';
import ResourceDisclosure from './ResourceDisclosure';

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

function ResourceLink({ resource, onOpen, className, children }) {
  const LinkComponent = resource.direct ? 'a' : Link;
  const pdfProps = resource.direct
    ? { target: '_blank', rel: 'noopener noreferrer', 'data-recent-title': resource.title }
    : {};
  return (
    <LinkComponent
      {...pdfProps}
      href={resource.href}
      className={className}
      onClick={() => onOpen(resource.id)}
      onAuxClick={(event) => { if (event.button === 1) onOpen(resource.id); }}
    >
      {children}
    </LinkComponent>
  );
}

export default function StudyPlan({ semester, groups }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_PLAN);
  const progress = useStudyProgress();
  const [subjectChoice, setSubjectChoice] = useState('');
  const [choice, setChoice] = useState('');
  const [error, setError] = useState('');
  const [completionHighlight, setCompletionHighlight] = useState(null);
  const plans = readPlans(snapshot);
  const selected = new Set(getSelected(plans, semester));
  const checklist = groups.map((group) => ({
    ...group,
    resources: group.resources.filter(({ id }) => selected.has(id)),
  })).filter(({ resources }) => resources.length);
  const entries = checklist.flatMap(({ name, resources }) =>
    resources.map((resource) => ({ ...resource, subjectName: name })));
  const statusOf = ({ subjectId, unitId }) => getUnitStatus(progress, subjectId, unitId);
  const lastOpened = entries.find(({ id }) => id === plans.lastOpened?.[semester]);
  const nextResource = entries.find((resource) => statusOf(resource) === 'studying')
    ?? entries.find((resource) => statusOf(resource) === 'todo');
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
      if (!add && plans.lastOpened?.[semester] === id) delete plans.lastOpened[semester];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
      window.dispatchEvent(new Event(CHANGE_EVENT));
      setError('');
      if (add) setChoice('');
    } catch {
      setError('Could not save your study plan on this device.');
    }
  }

  function rememberOpened(id) {
    try {
      const plans = readPlans(localStorage.getItem(STORAGE_KEY));
      plans.lastOpened = { ...plans.lastOpened, [semester]: id };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // The resource can still open when local storage is unavailable.
    }
  }

  function changeStatus(resource, status) {
    try {
      const newlyCompleted = status === 'completed' && !isComplete(resource);
      setUnitStatus(resource.subjectId, resource.unitId, status);
      setCompletionHighlight(newlyCompleted ? resource.id : null);
      setError('');
    } catch {
      setError('Could not save study status on this device.');
    }
  }

  return (
    <ResourceDisclosure
      id="study-plan"
      title="Study Plan"
      subtitle={`Semester ${semester}`}
      icon={ClipboardCheck}
      summary={
        <span className={styles.progress}>
          <span className={styles.count} aria-live="polite">{completed} of {entries.length} complete</span>
          <span className={styles.progressTrack} role="progressbar" aria-label="Study plan completion" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={entries.length || 1}>
            <span className={styles.progressFill} aria-hidden="true" style={{ transform: `scaleX(${completed / (entries.length || 1)})` }} />
          </span>
        </span>
      }
    >
      {(lastOpened || nextResource) && (
        <nav className={styles.shortcuts} aria-label="Study shortcuts">
          {[
            { label: 'Resume studying', resource: lastOpened },
            { label: 'Continue next', resource: nextResource },
          ].map(({ label, resource }) => resource && (
            <ResourceLink key={label} resource={resource} onOpen={rememberOpened} className={styles.shortcut}>
              <span>
                <span className={styles.shortcutLabel}>{label}</span>
                <strong>{resource.title}</strong>
                <small>{resource.subjectName} · {STUDY_STATUSES[statusOf(resource)]}</small>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </ResourceLink>
          ))}
        </nav>
      )}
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
                <li key={resource.id} className={styles.row} data-complete={isComplete(resource)} data-highlight={completionHighlight === resource.id && isComplete(resource)}>
                  <label className={styles.checkbox}>
                    <input type="checkbox" checked={isComplete(resource)} onChange={(event) => changeStatus(resource, event.target.checked ? 'completed' : 'todo')} />
                    <span className={styles.srOnly}>Mark {name} — {resource.title} complete</span>
                  </label>
                  <div className={styles.resource}>
                    <ResourceLink resource={resource} onOpen={rememberOpened}>
                      {resource.title}<ArrowUpRight size={15} aria-hidden="true" />
                    </ResourceLink>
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
    </ResourceDisclosure>
  );
}
